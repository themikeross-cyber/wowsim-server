import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { decryptField, encryptField, hmacIndex } from "./authCrypto.js";
import { emailVerificationTokens, oauthAccounts, sessions, users } from "./db/schema.js";

const PASSWORD_KEYLEN = 64;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
const COOKIE_NAME = "wowsim_session";
const PRUNE_INTERVAL_MS = 60 * 60 * 1000;
let lastPruneAt = 0;

function scryptAsync(password, salt) {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, PASSWORD_KEYLEN, (err, derived) => {
      if (err) reject(err);
      else resolve(derived);
    });
  });
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scryptAsync(password, salt);
  return `scrypt$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export async function verifyPassword(password, stored) {
  if (typeof password !== "string" || typeof stored !== "string") return false;
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const salt = Buffer.from(parts[1], "base64url");
  const expected = Buffer.from(parts[2], "base64url");
  if (salt.length !== 16 || expected.length !== PASSWORD_KEYLEN) return false;
  const derived = await scryptAsync(password, salt);
  return timingSafeEqual(derived, expected);
}

export function createToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function pruneExpiredAuthRows(db, now = new Date()) {
  if (typeof db?.delete !== "function") return;
  await db.delete(sessions).where(lt(sessions.expiresAt, now));
  await db.delete(emailVerificationTokens).where(lt(emailVerificationTokens.expiresAt, now));
}

export async function pruneAuthRowsThrottled(db, now = Date.now()) {
  if (now - lastPruneAt < PRUNE_INTERVAL_MS) return;
  lastPruneAt = now;
  try {
    await pruneExpiredAuthRows(db, new Date(now));
  } catch {
    // Expired-row cleanup must not fail the auth write that triggered it.
  }
}

export function startAuthCleanup(db) {
  const timer = setInterval(() => {
    pruneExpiredAuthRows(db).catch(() => {});
  }, PRUNE_INTERVAL_MS);
  if (typeof timer.unref === "function") timer.unref();
  return timer;
}

export async function createSession(db, userId) {
  await pruneAuthRowsThrottled(db);
  const { token, tokenHash } = createToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(sessions).values({ userId, tokenHash, expiresAt });
  return token;
}

function readCookie(req, name) {
  const header = req?.headers?.cookie;
  if (typeof header !== "string" || header.length === 0) return null;
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() !== name) continue;
    const raw = part.slice(separator + 1).trim();
    if (!raw) return null;
    try {
      return decodeURIComponent(raw);
    } catch {
      return null;
    }
  }
  return null;
}

export async function readSessionUser(db, req) {
  const token = readCookie(req, COOKIE_NAME);
  if (!token) return null;
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      emailHash: users.emailHash,
      emailEncrypted: users.emailEncrypted,
      emailVerifiedAt: users.emailVerifiedAt,
      battleTag: users.battleTag,
      oauthAccountId: oauthAccounts.id,
      battleTagEncrypted: oauthAccounts.battleTagEncrypted,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .leftJoin(
      oauthAccounts,
      and(eq(oauthAccounts.userId, users.id), eq(oauthAccounts.provider, "battlenet")),
    )
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  const opened = await openUserRecord(db, row);
  return {
    id: opened.id,
    email: opened.email,
    emailVerified: Boolean(opened.emailVerifiedAt),
    battleTag: opened.battleTag,
    hasBattlenet: opened.oauthAccountId != null,
  };
}

function revealedEmail(row) {
  if (typeof row.emailEncrypted === "string" && row.emailEncrypted.length > 0) {
    try {
      return decryptField(row.emailEncrypted).trim().toLowerCase();
    } catch {
      // Fall through to a leftover plaintext column.
    }
  }
  if (typeof row.email === "string" && row.email.length > 0) return row.email.trim().toLowerCase();
  return null;
}

function revealedBattleTag(row) {
  if (typeof row.battleTagEncrypted === "string" && row.battleTagEncrypted.length > 0) {
    try {
      return decryptField(row.battleTagEncrypted);
    } catch {
      // Fall through to a leftover plaintext column.
    }
  }
  if (typeof row.battleTag === "string" && row.battleTag.length > 0) return row.battleTag;
  return null;
}

export async function openUserRecord(db, row) {
  if (!row) return null;
  const email = revealedEmail(row);
  const battleTag = revealedBattleTag(row);
  if (typeof db?.update === "function") {
    try {
      if (typeof row.email === "string" && row.email.length > 0 && email) {
        await db.update(users).set({
          email: null,
          emailHash: hmacIndex(email),
          emailEncrypted: encryptField(email),
        }).where(eq(users.id, row.id));
      }
      const leftoverTag = typeof row.battleTag === "string" && row.battleTag.length > 0;
      const storedTag = typeof row.battleTagEncrypted === "string" && row.battleTagEncrypted.length > 0;
      if (leftoverTag && battleTag && row.oauthAccountId != null && !storedTag) {
        await db.update(oauthAccounts).set({
          battleTagEncrypted: encryptField(battleTag),
        }).where(eq(oauthAccounts.id, row.oauthAccountId));
        await db.update(users).set({ battleTag: null }).where(eq(users.id, row.id));
      } else if (leftoverTag && storedTag) {
        await db.update(users).set({ battleTag: null }).where(eq(users.id, row.id));
      }
    } catch {
      // A missing key or a fake db must still return the row the caller already has.
    }
  }
  return { ...row, email, battleTag };
}

export async function deleteSession(db, req) {
  const token = readCookie(req, COOKIE_NAME);
  if (!token) return;
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}

export async function deleteUserAccount(db, req) {
  const user = await readSessionUser(db, req);
  if (!user) return { status: 401, body: { error: "Not signed in" } };
  await db.delete(users).where(eq(users.id, user.id));
  return { status: 200, body: { ok: true } };
}

export async function handleDeleteAccount(req, res, db) {
  const result = await deleteUserAccount(db, req);
  if (result.status === 200) clearSessionCookie(res);
  res.status(result.status).json(result.body);
}

function cookieDomain() {
  const domain = process.env.AUTH_COOKIE_DOMAIN;
  if (typeof domain !== "string") return null;
  const trimmed = domain.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function sessionCookie(token, maxAge) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
  ];
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  parts.push(`Max-Age=${maxAge}`);
  const domain = cookieDomain();
  if (domain) parts.push(`Domain=${domain}`);
  return parts.join("; ");
}

export function setSessionCookie(res, token) {
  res.append("Set-Cookie", sessionCookie(token, SESSION_MAX_AGE_SECONDS));
}

export function clearSessionCookie(res) {
  res.append("Set-Cookie", sessionCookie("", 0));
}

function encryptionKey() {
  const secret = process.env.AUTH_TOKEN_SECRET;
  if (typeof secret !== "string" || secret.length === 0) {
    throw new Error("AUTH_TOKEN_SECRET is required");
  }
  return createHash("sha256").update(secret).digest();
}

export function encryptToken(plaintext) {
  const key = encryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ciphertext]).toString("base64url");
}

export function decryptToken(payload) {
  const key = encryptionKey();
  const data = Buffer.from(payload, "base64url");
  const iv = data.subarray(0, 12);
  const tag = data.subarray(12, 28);
  const ciphertext = data.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
