import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import express from "express";
import { decryptToken, encryptToken, hashPassword, pruneExpiredAuthRows, startAuthCleanup } from "./auth.js";
import { signInWithBattlenet } from "./authBattlenet.js";
import { decryptField, emailAtRest, encryptField, hmacIndex } from "./authCrypto.js";
import {
  clearAuthRateLimits,
  clearLoginFailure,
  loginWithEmail,
  noteLoginFailure,
  registerWithEmail,
  takeLoginEmailBackoff,
  takeStrictAuthRateLimit,
  validateLoginPassword,
} from "./authEmail.js";
import { emailVerificationTokens, sessions } from "./db/schema.js";
import { authNoStore, authOriginGuard, securityHeaders, setRetryAfter } from "./httpSecurity.js";

process.env.AUTH_TOKEN_SECRET = "security-test-secret";

function memoryDb(rows = []) {
  const inserts = [];
  const updates = [];
  const db = {
    inserts,
    updates,
    select() {
      const chain = {
        from() {
          return chain;
        },
        innerJoin() {
          return chain;
        },
        leftJoin() {
          return chain;
        },
        where() {
          return chain;
        },
        limit() {
          return Promise.resolve(rows.map((row) => ({ ...row })));
        },
      };
      return chain;
    },
    insert() {
      return {
        values(row) {
          inserts.push(row);
          const pending = Promise.resolve();
          pending.returning = () => Promise.resolve([{ id: 7 }]);
          return pending;
        },
      };
    },
    update() {
      return {
        set(values) {
          return {
            where() {
              updates.push(values);
              for (const row of rows) Object.assign(row, values);
              return Promise.resolve();
            },
          };
        },
      };
    },
    delete() {
      return { where: () => Promise.resolve() };
    },
  };
  return db;
}

test("hmacIndex and encryptField round-trip without storing plaintext", () => {
  const email = "  Ada@Example.COM ";
  assert.equal(hmacIndex(email), hmacIndex("ada@example.com"));
  assert.equal(hmacIndex(email).length, 64);
  assert.notEqual(hmacIndex("ada@example.com"), hmacIndex("other@example.com"));

  const encrypted = encryptField("ada@example.com");
  assert.equal(decryptField(encrypted), "ada@example.com");
  assert.notEqual(encryptField("ada@example.com"), encrypted);
  assert.equal(encrypted.includes("ada@example.com"), false);
  assert.notEqual(encrypted, encryptToken("ada@example.com"));

  const stored = emailAtRest(email);
  assert.equal(stored.email, null);
  assert.equal(stored.emailHash, hmacIndex("ada@example.com"));
  assert.equal(decryptField(stored.emailEncrypted), "ada@example.com");
  assert.equal(JSON.stringify(stored).includes("ada@example.com"), false);
  assert.throws(() => hmacIndex(null), /string/);
});

test("register stores no plaintext email and answers the same way when the email exists", async () => {
  const previousKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = "test-resend-key";
  try {
    const createdDb = memoryDb();
    let sent = 0;
    const created = await registerWithEmail(createdDb, {
      email: "Ada@Example.com",
      password: "long-password",
      fetchImpl() {
        sent += 1;
        return Promise.resolve({ ok: true, status: 200 });
      },
    });
    assert.equal(created.status, 201);
    assert.equal(sent, 1);
    const userRow = createdDb.inserts.find((row) => Object.hasOwn(row, "emailHash"));
    assert.equal(userRow.email, null);
    assert.equal(userRow.emailHash, hmacIndex("ada@example.com"));
    assert.equal(decryptField(userRow.emailEncrypted), "ada@example.com");
    assert.equal(JSON.stringify(createdDb.inserts).includes("ada@example.com"), false);

    const existing = {
      id: 3,
      email: null,
      emailHash: hmacIndex("ada@example.com"),
      emailEncrypted: encryptField("ada@example.com"),
      emailVerifiedAt: new Date(),
      passwordHash: "unused",
      battleTag: null,
      oauthAccountId: null,
      battleTagEncrypted: null,
    };
    const duplicateDb = memoryDb([existing]);
    let duplicateSends = 0;
    const duplicate = await registerWithEmail(duplicateDb, {
      email: "ada@example.com",
      password: "another-password",
      fetchImpl() {
        duplicateSends += 1;
        return Promise.resolve({ ok: true, status: 200 });
      },
    });
    assert.equal(duplicate.status, 201);
    assert.deepEqual(duplicate.body, created.body);
    assert.equal(duplicateSends, 0);
    assert.equal(duplicateDb.inserts.some((row) => Object.hasOwn(row, "emailHash")), false);
  } finally {
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
  }
});

test("login backfills plaintext email and battle tag and keeps 403 for a valid unverified password", async () => {
  const passwordHash = await hashPassword("long-password");
  const stored = {
    id: 4,
    email: "ada@example.com",
    emailHash: null,
    emailEncrypted: null,
    emailVerifiedAt: null,
    passwordHash,
    battleTag: "Pilot#1234",
    oauthAccountId: 9,
    battleTagEncrypted: null,
  };
  const db = memoryDb([stored]);
  const unverified = await loginWithEmail(db, { email: "Ada@Example.com", password: "long-password" });
  assert.equal(unverified.status, 403);
  assert.equal(unverified.body.code, "EMAIL_NOT_VERIFIED");
  assert.equal(stored.email, null);
  assert.equal(stored.emailHash, hmacIndex("ada@example.com"));
  assert.equal(decryptField(stored.emailEncrypted), "ada@example.com");
  assert.equal(stored.battleTag, null);
  assert.equal(decryptField(stored.battleTagEncrypted), "Pilot#1234");
  assert.equal(JSON.stringify(stored).includes("ada@example.com"), false);
  assert.equal(JSON.stringify(stored).includes("Pilot#1234"), false);

  stored.emailVerifiedAt = new Date();
  const signedIn = await loginWithEmail(db, { email: "ada@example.com", password: "long-password" });
  assert.equal(signedIn.status, 200);
  assert.equal(signedIn.body.user.email, "ada@example.com");
  assert.equal(signedIn.body.user.battleTag, "Pilot#1234");

  const wrong = await loginWithEmail(db, { email: "ada@example.com", password: "wrong-password" });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.body.error, "Invalid email or password");
});

test("battle.net sign-in stores an encrypted battle tag and a null legacy column", async () => {
  const previousId = process.env.BLIZZARD_CLIENT_ID;
  const previousSecret = process.env.BLIZZARD_CLIENT_SECRET;
  process.env.BLIZZARD_CLIENT_ID = "client-id";
  process.env.BLIZZARD_CLIENT_SECRET = "client-secret";
  try {
    const db = memoryDb();
    const result = await signInWithBattlenet(db, {
      code: "auth-code",
      queryState: "raw state",
      cookieHeader: `wowsim_bnet_state=${encodeURIComponent("raw state:us")}`,
      req: { headers: {} },
      fetchImpl(url) {
        if (url === "https://oauth.battle.net/token") {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ access_token: "access-token-value", expires_in: 3600 }),
          });
        }
        if (url === "https://oauth.battle.net/userinfo") {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ sub: "42", battletag: "Pilot#1234" }),
          });
        }
        throw new Error("unexpected fetch");
      },
    });
    assert.equal(result.sessionToken.length > 0, true);
    const userRow = db.inserts.find((row) => Object.hasOwn(row, "battleTag") && !Object.hasOwn(row, "provider"));
    const oauthRow = db.inserts.find((row) => row.provider === "battlenet");
    assert.equal(userRow.email, null);
    assert.equal(userRow.battleTag, null);
    assert.equal(decryptField(oauthRow.battleTagEncrypted), "Pilot#1234");
    assert.equal(decryptToken(oauthRow.accessTokenEnc), "access-token-value");
    const packed = JSON.stringify(db.inserts);
    assert.equal(packed.includes("Pilot#1234"), false);
    assert.equal(packed.includes("access-token-value"), false);
  } finally {
    if (previousId === undefined) delete process.env.BLIZZARD_CLIENT_ID;
    else process.env.BLIZZARD_CLIENT_ID = previousId;
    if (previousSecret === undefined) delete process.env.BLIZZARD_CLIENT_SECRET;
    else process.env.BLIZZARD_CLIENT_SECRET = previousSecret;
  }
});

test("auth origin guard rejects a missing or foreign origin on state-changing auth routes", async () => {
  const previousApp = process.env.APP_URL;
  const previousClient = process.env.CLIENT_ORIGIN;
  process.env.APP_URL = "https://www.wowsim99.app";
  process.env.CLIENT_ORIGIN = "http://localhost:5173, https://preview.wowsim99.app";
  function guard(method, path, headers = {}) {
    return new Promise((resolve) => {
      const req = { method, path, headers };
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(body) {
          resolve({ status: this.statusCode, body });
        },
      };
      authOriginGuard(req, res, () => resolve({ status: 200, body: null }));
    });
  }
  try {
    assert.deepEqual(await guard("POST", "/api/auth/login"), {
      status: 403,
      body: { error: "Forbidden origin" },
    });
    assert.equal((await guard("POST", "/api/auth/login", { origin: "https://evil.example" })).status, 403);
    assert.equal((await guard("DELETE", "/api/auth/history", { origin: "null" })).status, 403);
    assert.equal((await guard("POST", "/api/auth/login", { origin: "https://www.wowsim99.app" })).status, 200);
    assert.equal((await guard("PUT", "/api/auth/register", { referer: "http://localhost:5173/login" })).status, 200);
    assert.equal((await guard("PATCH", "/api/auth/login", { origin: "https://preview.wowsim99.app" })).status, 200);
    assert.equal((await guard("GET", "/api/auth/me")).status, 200);
    assert.equal((await guard("POST", "/api/character", { origin: "https://evil.example" })).status, 200);
  } finally {
    if (previousApp === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = previousApp;
    if (previousClient === undefined) delete process.env.CLIENT_ORIGIN;
    else process.env.CLIENT_ORIGIN = previousClient;
  }
});

test("security headers and auth no-store are set, and other routes stay cacheable", async () => {
  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(authNoStore);
  app.get("/api/auth/me", (_req, res) => {
    res.json({ ok: true });
  });
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = server.address();
    const auth = await fetch(`http://127.0.0.1:${port}/api/auth/me`);
    assert.equal(auth.headers.get("x-powered-by"), null);
    assert.equal(auth.headers.get("strict-transport-security"), "max-age=31536000; includeSubDomains; preload");
    assert.equal(auth.headers.get("x-content-type-options"), "nosniff");
    assert.equal(auth.headers.get("x-frame-options"), "DENY");
    assert.equal(auth.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.equal(auth.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()");
    assert.equal(auth.headers.get("cache-control"), "no-store");
    assert.equal(auth.headers.get("pragma"), "no-cache");
    const health = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(health.headers.get("x-frame-options"), "DENY");
    assert.equal(health.headers.get("cache-control"), null);
    assert.equal(health.headers.get("pragma"), null);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("login rejects passwords longer than 128 characters before a query", async () => {
  assert.equal(validateLoginPassword("a".repeat(128)), true);
  assert.equal(validateLoginPassword("a".repeat(129)), false);
  let queried = 0;
  const db = {
    select() {
      queried += 1;
      throw new Error("should not query");
    },
  };
  const result = await loginWithEmail(db, {
    email: "ada@example.com",
    password: "a".repeat(129),
  });
  assert.equal(result.status, 400);
  assert.equal(result.body.error, "Password must be at most 128 characters");
  assert.equal(queried, 0);

  const short = await registerWithEmail({}, { email: "ada@example.com", password: "a".repeat(9) });
  assert.equal(short.status, 400);
  assert.equal(short.body.error, "Password must be 10 to 128 characters");
});

test("strict login rate limit and email-hash backoff return 429 with retry after", () => {
  clearAuthRateLimits();
  const now = 1_800_000_000_000;
  const req = { ip: "203.0.113.10" };
  for (let attempt = 0; attempt < 5; attempt += 1) {
    assert.equal(takeStrictAuthRateLimit(req, "/api/auth/login", now), null);
  }
  const blocked = takeStrictAuthRateLimit(req, "/api/auth/login", now);
  assert.equal(blocked.status, 429);
  assert.deepEqual(blocked.body, { error: "Too many attempts, try again later" });
  assert.equal(blocked.retryAfter, 15 * 60);
  assert.equal(takeStrictAuthRateLimit(req, "/api/auth/register", now), null);
  assert.equal(takeStrictAuthRateLimit({ ip: "203.0.113.11" }, "/api/auth/battlenet", now), null);

  const headers = [];
  setRetryAfter({ set(name, value) { headers.push([name, value]); } }, blocked.retryAfter);
  assert.deepEqual(headers, [["Retry-After", "900"]]);

  const emailHash = hmacIndex("ada@example.com");
  assert.equal(takeLoginEmailBackoff(emailHash, now), null);
  noteLoginFailure(emailHash, now);
  const backoff = takeLoginEmailBackoff(emailHash, now);
  assert.equal(backoff.status, 429);
  assert.equal(backoff.retryAfter, 1);
  noteLoginFailure(emailHash, now);
  assert.equal(takeLoginEmailBackoff(emailHash, now).retryAfter, 2);
  clearLoginFailure(emailHash);
  assert.equal(takeLoginEmailBackoff(emailHash, now), null);
});

test("expired sessions and verification tokens are pruned, and the cleanup timer is unref'd", async () => {
  const seen = [];
  const db = {
    delete(table) {
      return {
        where() {
          seen.push(table);
          return Promise.resolve();
        },
      };
    },
  };
  await pruneExpiredAuthRows(db, new Date("2026-01-01T00:00:00.000Z"));
  assert.deepEqual(seen, [sessions, emailVerificationTokens]);
  await pruneExpiredAuthRows({ select() {} });

  const timer = startAuthCleanup({ delete() { throw new Error("not called yet"); } });
  assert.equal(timer.hasRef(), false);
  clearInterval(timer);
});
