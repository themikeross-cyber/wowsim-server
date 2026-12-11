import { createHash } from "node:crypto";
import { and, eq, gt, or } from "drizzle-orm";
import { emailAtRest, hmacIndex } from "./authCrypto.js";
import { createSession, createToken, hashPassword, openUserRecord, pruneAuthRowsThrottled, verifyPassword } from "./auth.js";
import { emailVerificationTokens, oauthAccounts, users } from "./db/schema.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_FROM = "WoWsim99 <noreply@wowsim99.app>";
const DEFAULT_API_URL = "https://api.wowsim99.app";
const DEFAULT_APP_URL = "https://www.wowsim99.app";
const RESEND_URL = "https://api.resend.com/emails";
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const STRICT_LIMIT = 5;
const LOGIN_BACKOFF_CAP_MS = 15 * 60 * 1000;
const RATE_LIMIT_BODY = { error: "Too many attempts, try again later" };
const RESEND_MESSAGE = "If that account exists and is unverified, a new verification email was sent";
const REGISTER_MESSAGE = "Check your email to verify your account";
const STRICT_ROUTES = new Set([
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/resend-verification",
  "/api/auth/battlenet",
  "/api/auth/battlenet/callback",
]);

const rateBuckets = new Map();
const strictBuckets = new Map();
const loginFailures = new Map();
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
  return typeof value === "string" && value.length >= 10 && value.length <= 128;
}

export function validateLoginPassword(value) {
  return typeof value === "string" && value.length <= 128;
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
    "WOWSIM99",
    "World of Warcraft Armory & Simulator",
    "",
    "Verify your email address",
    "",
    "Click this link to confirm your email and sign in to WoWsim99:",
    verifyUrl,
    "",
    "This link expires in 24 hours. If you did not create a WoWsim99 account, you can safely ignore this email.",
    "",
    "WoWsim99 · wowsim99.app",
  ].join("\n");
  const safeUrl = escapeHtml(verifyUrl);
  const html = [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>Verify your email address</title>",
    "</head>",
    '<body style="margin:0;padding:0;background-color:#080604;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#080604;">',
    "<tr>",
    '<td align="center" style="padding:32px 16px;">',
    '<table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;width:100%;background-color:#120e0b;border:1px solid #4a3b1b;border-radius:12px;">',
    "<tr>",
    '<td align="center" style="padding:36px 32px 16px;font-family:Georgia,\'Times New Roman\',serif;font-size:22px;line-height:28px;font-weight:700;letter-spacing:0.28em;color:#e6c15a;">WOWSIM99</td>',
    "</tr>",
    "<tr>",
    '<td align="center" style="padding:0 32px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;letter-spacing:0.04em;color:#a89880;">World of Warcraft Armory &amp; Simulator</td>',
    "</tr>",
    "<tr>",
    '<td align="center" style="padding:0 32px 12px;font-family:Georgia,\'Times New Roman\',serif;font-size:26px;line-height:32px;font-weight:700;color:#f4efe6;">Verify your email address</td>',
    "</tr>",
    "<tr>",
    '<td align="center" style="padding:0 32px 28px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#d9d0c3;">Click the button below to confirm your email and sign in to WoWsim99.</td>',
    "</tr>",
    "<tr>",
    '<td align="center" style="padding:0 32px 28px;">',
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0">',
    "<tr>",
    '<td align="center" bgcolor="#d8b24c" style="background-color:#d8b24c;border-radius:8px;">',
    `<a href="${safeUrl}" target="_blank" style="display:inline-block;padding:14px 36px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:20px;font-weight:700;color:#120d08;text-decoration:none;border-radius:8px;">Verify Email</a>`,
    "</td>",
    "</tr>",
    "</table>",
    "</td>",
    "</tr>",
    "<tr>",
    '<td align="center" style="padding:0 32px 32px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#9c8f7a;">This link expires in 24 hours. If you did not create a WoWsim99 account, you can safely ignore this email.</td>',
    "</tr>",
    "<tr>",
    '<td align="center" style="padding:16px 32px 28px;border-top:1px solid #4a3b1b;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#8a7b66;">WoWsim99 · wowsim99.app</td>',
    "</tr>",
    "</table>",
    "</td>",
    "</tr>",
    "</table>",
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

function retryAfterSeconds(waitMs) {
  return Math.max(1, Math.ceil(waitMs / 1000));
}

export function takeStrictAuthRateLimit(req, route, now = Date.now()) {
  if (!STRICT_ROUTES.has(route)) return null;
  const key = `strict\n${route}\n${requestIp(req)}`;
  const recent = (strictBuckets.get(key) ?? []).filter((stamp) => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= STRICT_LIMIT) {
    strictBuckets.set(key, recent);
    return {
      status: 429,
      retryAfter: retryAfterSeconds(RATE_WINDOW_MS - (now - recent[0])),
      body: RATE_LIMIT_BODY,
    };
  }
  recent.push(now);
  strictBuckets.set(key, recent);
  return null;
}

export function noteLoginFailure(emailHash, now = Date.now()) {
  if (typeof emailHash !== "string" || emailHash.length === 0) return;
  const count = (loginFailures.get(emailHash)?.count ?? 0) + 1;
  const delay = Math.min(LOGIN_BACKOFF_CAP_MS, 1000 * (2 ** (count - 1)));
  loginFailures.set(emailHash, { count, until: now + delay });
}

export function clearLoginFailure(emailHash) {
  if (typeof emailHash === "string") loginFailures.delete(emailHash);
}

export function takeLoginEmailBackoff(emailHash, now = Date.now()) {
  if (typeof emailHash !== "string" || emailHash.length === 0) return null;
  const current = loginFailures.get(emailHash);
  if (!current || current.until <= now) return null;
  return {
    status: 429,
    retryAfter: retryAfterSeconds(current.until - now),
    body: RATE_LIMIT_BODY,
  };
}

export function clearAuthRateLimits() {
  rateBuckets.clear();
  strictBuckets.clear();
  loginFailures.clear();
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
      emailHash: users.emailHash,
      emailEncrypted: users.emailEncrypted,
      emailVerifiedAt: users.emailVerifiedAt,
      passwordHash: users.passwordHash,
      battleTag: users.battleTag,
      oauthAccountId: oauthAccounts.id,
      battleTagEncrypted: oauthAccounts.battleTagEncrypted,
    })
    .from(users)
    .leftJoin(
      oauthAccounts,
      and(eq(oauthAccounts.userId, users.id), eq(oauthAccounts.provider, "battlenet")),
    )
    .where(or(eq(users.emailHash, hmacIndex(email)), eq(users.email, email)))
    .limit(1);
  return openUserRecord(db, rows[0] ?? null);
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

function registerAccepted() {
  return { status: 201, body: { ok: true, message: REGISTER_MESSAGE } };
}

export async function registerWithEmail(db, { email, password, fetchImpl } = {}) {
  const normalized = normalizeEmail(email);
  if (!normalized) return { status: 400, body: { error: "Invalid email" } };
  if (!validatePassword(password)) {
    return { status: 400, body: { error: "Password must be 10 to 128 characters" } };
  }
  if (!resendConfigured()) {
    return { status: 503, body: { error: "Email sign-up is not configured yet" } };
  }

  await pruneAuthRowsThrottled(db);
  const [passwordHash, existing] = await Promise.all([
    hashPassword(password),
    findUserByEmail(db, normalized),
  ]);
  if (existing) {
    if (!existing.emailVerifiedAt) {
      try {
        const token = await issueVerificationToken(db, existing.id);
        await sendVerificationEmail({
          to: normalized,
          verifyUrl: verificationLink(token),
          fetchImpl,
        });
      } catch {
        // The response stays the same when the address is already registered.
      }
    }
    return registerAccepted();
  }

  const stored = emailAtRest(normalized);
  let userId;
  try {
    const inserted = await db
      .insert(users)
      .values({
        email: stored.email,
        emailHash: stored.emailHash,
        emailEncrypted: stored.emailEncrypted,
        passwordHash,
      })
      .returning({ id: users.id });
    userId = inserted[0]?.id;
  } catch (err) {
    if (isUniqueViolation(err)) return registerAccepted();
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

  return registerAccepted();
}

export async function verifyEmailToken(db, token) {
  const invalid = { status: 302, redirect: appRedirect("verifyError=invalid") };
  await pruneAuthRowsThrottled(db);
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
  if (!validateLoginPassword(password)) {
    return { status: 400, body: { error: "Password must be at most 128 characters" } };
  }

  await pruneAuthRowsThrottled(db);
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
  await pruneAuthRowsThrottled(db);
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
