import { createHash } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { createSession, createToken, hashPassword, verifyPassword } from "./auth.js";
import { emailVerificationTokens, oauthAccounts, users } from "./db/schema.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_FROM = "WoWsim99 <noreply@wowsim99.app>";
const DEFAULT_API_URL = "https://api.wowsim99.app";
const DEFAULT_APP_URL = "https://www.wowsim99.app";
const RESEND_URL = "https://api.resend.com/emails";
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_BODY = { error: "Too many attempts, try again later" };
const RESEND_MESSAGE = "If that account exists and is unverified, a new verification email was sent";

const rateBuckets = new Map();
let dummyPasswordHash;

export class EmailNotConfiguredError extends Error {
  constructor() {
    super("Email sign-up is not configured yet");
    this.name = "EmailNotConfiguredError";
  }
}

export function normalizeEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length === 0 || email.length > 254) return null;
  if (!EMAIL_PATTERN.test(email)) return null;
  return email;
}

export function validatePassword(value) {
  return typeof value === "string" && value.length >= 8 && value.length <= 128;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function configuredValue(name) {
  const value = process.env[name];
  if (typeof value !== "string") return "";
  return value.trim();
}

function originFrom(name, fallback) {
  const configured = configuredValue(name);
  return (configured || fallback).replace(/\/+$/, "");
}

function emailFrom() {
  return configuredValue("AUTH_EMAIL_FROM") || DEFAULT_FROM;
}

function resendConfigured() {
  return configuredValue("RESEND_API_KEY").length > 0;
}

export function verificationEmailPayload({ to, verifyUrl }) {
  const text = [
    "Verify your WoWsim99 account",
    "",
    "Open this link to verify your email address:",
    verifyUrl,
    "",
    "If you did not create a WoWsim99 account, you can ignore this email.",
  ].join("\n");
  const safeUrl = escapeHtml(verifyUrl);
  const html = [
    "<!DOCTYPE html>",
    "<html>",
    "<body>",
    "<p>Verify your WoWsim99 account.</p>",
    `<p><a href="${safeUrl}">Verify your email</a></p>`,
    `<p>${safeUrl}</p>`,
    "<p>If you did not create a WoWsim99 account, you can ignore this email.</p>",
    "</body>",
    "</html>",
  ].join("");
  return {
    from: emailFrom(),
    to,
    subject: "Verify your WoWsim99 account",
    text,
    html,
  };
}

export async function sendVerificationEmail({ to, verifyUrl, fetchImpl = fetch }) {
  const apiKey = configuredValue("RESEND_API_KEY");
  if (!apiKey) throw new EmailNotConfiguredError();
  const payload = verificationEmailPayload({ to, verifyUrl });
  const response = await fetchImpl(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("Verification email failed");
}

export function requestIp(req) {
  if (typeof req?.ip === "string" && req.ip.length > 0) return req.ip;
  const remote = req?.socket?.remoteAddress;
  if (typeof remote === "string" && remote.length > 0) return remote;
  return "unknown";
}

export function consumeAuthRateLimit(ip, route, now = Date.now()) {
  const key = `${route}\n${ip}`;
  const recent = (rateBuckets.get(key) ?? []).filter((stamp) => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    rateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  return true;
}

export function takeAuthRateLimit(req, route, now = Date.now()) {
  if (consumeAuthRateLimit(requestIp(req), route, now)) return null;
  return { status: 429, body: RATE_LIMIT_BODY };
}

export function clearAuthRateLimits() {
  rateBuckets.clear();
}

function verificationLink(token) {
  const apiUrl = originFrom("API_PUBLIC_URL", DEFAULT_API_URL);
  return `${apiUrl}/api/auth/verify-email?token=${encodeURIComponent(token)}`;
}

function appRedirect(query) {
  const appUrl = originFrom("APP_URL", DEFAULT_APP_URL);
  return `${appUrl}/?${query}`;
}

function hashVerificationToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function toPublicUser(row) {
  return {
    id: row.id,
    email: row.email,
    emailVerified: Boolean(row.emailVerifiedAt),
    battleTag: row.battleTag,
    hasBattlenet: row.oauthAccountId != null,
  };
}

function isUniqueViolation(err) {
  return err?.code === "23505" || err?.cause?.code === "23505";
}

async function findUserByEmail(db, email) {
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      emailVerifiedAt: users.emailVerifiedAt,
      passwordHash: users.passwordHash,
      battleTag: users.battleTag,
      oauthAccountId: oauthAccounts.id,
    })
    .from(users)
    .leftJoin(
      oauthAccounts,
      and(eq(oauthAccounts.userId, users.id), eq(oauthAccounts.provider, "battlenet")),
    )
    .where(eq(users.email, email))
    .limit(1);
  return rows[0] ?? null;
}

async function passwordMatches(password, passwordHash) {
  if (typeof passwordHash === "string" && passwordHash.length > 0) {
    return verifyPassword(password, passwordHash);
  }
  if (!dummyPasswordHash) dummyPasswordHash = await hashPassword("not-a-real-password");
  await verifyPassword(password, dummyPasswordHash);
  return false;
}

async function issueVerificationToken(db, userId) {
  const { token, tokenHash } = createToken();
  await db.delete(emailVerificationTokens).where(eq(emailVerificationTokens.userId, userId));
  await db.insert(emailVerificationTokens).values({
    userId,
    tokenHash,
    expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS),
  });
  return token;
}

export async function registerWithEmail(db, { email, password, fetchImpl } = {}) {
  const normalized = normalizeEmail(email);
  if (!normalized) return { status: 400, body: { error: "Invalid email" } };
  if (!validatePassword(password)) {
    return { status: 400, body: { error: "Password must be 8 to 128 characters" } };
  }
  const existing = await findUserByEmail(db, normalized);
  if (existing) {
    return { status: 409, body: { error: "An account with that email already exists" } };
  }

  const passwordHash = await hashPassword(password);
  let userId;
  try {
    const inserted = await db
      .insert(users)
      .values({ email: normalized, passwordHash })
      .returning({ id: users.id });
    userId = inserted[0]?.id;
  } catch (err) {
    if (isUniqueViolation(err)) {
      return { status: 409, body: { error: "An account with that email already exists" } };
    }
    throw err;
  }
  if (userId == null) throw new Error("Could not create account");

  const token = await issueVerificationToken(db, userId);
  try {
    await sendVerificationEmail({
      to: normalized,
      verifyUrl: verificationLink(token),
      fetchImpl,
    });
  } catch (err) {
    if (err instanceof EmailNotConfiguredError) {
      await db.delete(users).where(eq(users.id, userId));
      return { status: 503, body: { error: "Email sign-up is not configured yet" } };
    }
    throw err;
  }

  return {
    status: 201,
    body: { ok: true, message: "Check your email to verify your account" },
  };
}

export async function verifyEmailToken(db, token) {
  const invalid = { status: 302, redirect: appRedirect("verifyError=invalid") };
  if (typeof token !== "string" || token.length === 0) return invalid;
  const rows = await db
    .select({
      userId: emailVerificationTokens.userId,
    })
    .from(emailVerificationTokens)
    .where(
      and(
        eq(emailVerificationTokens.tokenHash, hashVerificationToken(token)),
        gt(emailVerificationTokens.expiresAt, new Date()),
      ),
    )
    .limit(1);
  const row = rows[0];
  if (!row) return invalid;

  await db.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, row.userId));
  await db.delete(emailVerificationTokens).where(eq(emailVerificationTokens.userId, row.userId));
  const sessionToken = await createSession(db, row.userId);
  return { status: 302, redirect: appRedirect("verified=1"), sessionToken };
}

export async function loginWithEmail(db, { email, password } = {}) {
  const normalized = normalizeEmail(email);
  if (!normalized) return { status: 400, body: { error: "Invalid email" } };
  if (!validatePassword(password)) {
    return { status: 400, body: { error: "Password must be 8 to 128 characters" } };
  }

  const user = await findUserByEmail(db, normalized);
  const matches = await passwordMatches(password, user?.passwordHash);
  if (!user || !matches) {
    return { status: 401, body: { error: "Invalid email or password" } };
  }
  if (!user.emailVerifiedAt) {
    return {
      status: 403,
      body: {
        error: "Please verify your email before signing in",
        code: "EMAIL_NOT_VERIFIED",
      },
    };
  }

  const sessionToken = await createSession(db, user.id);
  return { status: 200, body: { user: toPublicUser(user) }, sessionToken };
}

export async function resendVerificationEmail(db, { email, fetchImpl } = {}) {
  const ok = { status: 200, body: { ok: true, message: RESEND_MESSAGE } };
  const normalized = normalizeEmail(email);
  if (!normalized || !resendConfigured()) return ok;
  const user = await findUserByEmail(db, normalized);
  if (!user || user.emailVerifiedAt) return ok;

  const token = await issueVerificationToken(db, user.id);
  try {
    await sendVerificationEmail({
      to: normalized,
      verifyUrl: verificationLink(token),
      fetchImpl,
    });
  } catch {
    return ok;
  }
  return ok;
}
