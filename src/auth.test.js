import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import {
  clearSessionCookie,
  createSession,
  createToken,
  decryptToken,
  deleteSession,
  encryptToken,
  hashPassword,
  readSessionUser,
  setSessionCookie,
  verifyPassword,
} from "./auth.js";

const SESSION_MAX_AGE = String(30 * 24 * 60 * 60);

function cookieResponse() {
  const headers = [];
  return {
    headers,
    append(name, value) {
      headers.push([name, value]);
    },
  };
}

test("hashPassword verifies the same password and rejects a different one", async () => {
  const stored = await hashPassword("correct horse");
  assert.equal(await verifyPassword("correct horse", stored), true);
  assert.equal(await verifyPassword("wrong horse", stored), false);
  const again = await hashPassword("correct horse");
  assert.notEqual(stored, again);
  assert.equal(await verifyPassword("correct horse", "not-a-hash"), false);
});

test("createToken returns a 32-byte base64url token and its sha256 hex hash", () => {
  const { token, tokenHash } = createToken();
  assert.equal(Buffer.from(token, "base64url").length, 32);
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  assert.equal(tokenHash, createHash("sha256").update(token).digest("hex"));
  assert.notEqual(createToken().token, token);
});

test("createSession stores the token hash and a 30-day expiry", async () => {
  const stored = [];
  const db = {
    insert() {
      return {
        values(row) {
          stored.push(row);
          return Promise.resolve();
        },
      };
    },
  };
  const before = Date.now();
  const token = await createSession(db, 4);
  assert.equal(stored.length, 1);
  assert.equal(stored[0].userId, 4);
  assert.equal(stored[0].tokenHash, createHash("sha256").update(token).digest("hex"));
  const ttl = stored[0].expiresAt.getTime() - before;
  assert.ok(ttl >= 30 * 24 * 60 * 60 * 1000);
  assert.ok(ttl < 30 * 24 * 60 * 60 * 1000 + 5000);
});

test("readSessionUser maps a joined row and returns null without a session", async () => {
  assert.equal(await readSessionUser({ select() {} }, { headers: {} }), null);

  const verifiedAt = new Date("2026-01-02T00:00:00.000Z");
  const rows = [
    {
      id: 9,
      email: "pilot@example.com",
      emailVerifiedAt: verifiedAt,
      battleTag: "Pilot#1234",
      oauthAccountId: 3,
    },
  ];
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
      return Promise.resolve(rows);
    },
  };
  const user = await readSessionUser(
    {
      select() {
        return chain;
      },
    },
    { headers: { cookie: "wowsim_session=abc123" } },
  );
  assert.deepEqual(user, {
    id: 9,
    email: "pilot@example.com",
    emailVerified: true,
    battleTag: "Pilot#1234",
    hasBattlenet: true,
  });

  const empty = {
    from() {
      return empty;
    },
    innerJoin() {
      return empty;
    },
    leftJoin() {
      return empty;
    },
    where() {
      return empty;
    },
    limit() {
      return Promise.resolve([]);
    },
  };
  const missing = await readSessionUser(
    {
      select() {
        return empty;
      },
    },
    { headers: { cookie: "wowsim_session=missing" } },
  );
  assert.equal(missing, null);
});

test("deleteSession removes the hashed cookie session and skips a missing cookie", async () => {
  let deleted = 0;
  const db = {
    delete() {
      deleted += 1;
      return {
        where() {
          return Promise.resolve();
        },
      };
    },
  };
  await deleteSession(db, { headers: {} });
  assert.equal(deleted, 0);
  await deleteSession(db, { headers: { cookie: "wowsim_session=abc123" } });
  assert.equal(deleted, 1);
});

test("encryptToken round-trips and refuses to run without AUTH_TOKEN_SECRET", () => {
  const previous = process.env.AUTH_TOKEN_SECRET;
  try {
    process.env.AUTH_TOKEN_SECRET = "test-secret";
    const plaintext = "blizzard-access-token";
    const encrypted = encryptToken(plaintext);
    assert.equal(decryptToken(encrypted), plaintext);
    assert.notEqual(encryptToken(plaintext), encrypted);

    delete process.env.AUTH_TOKEN_SECRET;
    assert.throws(() => encryptToken(plaintext), /AUTH_TOKEN_SECRET is required/);
    assert.throws(() => decryptToken(encrypted), /AUTH_TOKEN_SECRET is required/);
  } finally {
    if (previous === undefined) delete process.env.AUTH_TOKEN_SECRET;
    else process.env.AUTH_TOKEN_SECRET = previous;
  }
});

test("session cookies are HttpOnly, Lax, and 30 days, with Secure and Domain only when configured", () => {
  const previousEnv = process.env.NODE_ENV;
  const previousDomain = process.env.AUTH_COOKIE_DOMAIN;
  try {
    delete process.env.NODE_ENV;
    delete process.env.AUTH_COOKIE_DOMAIN;
    const set = cookieResponse();
    setSessionCookie(set, "raw token");
    assert.deepEqual(set.headers, [
      [
        "Set-Cookie",
        `wowsim_session=raw%20token; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE}`,
      ],
    ]);

    process.env.NODE_ENV = "production";
    process.env.AUTH_COOKIE_DOMAIN = "wowsim99.app";
    const secure = cookieResponse();
    setSessionCookie(secure, "abc");
    assert.equal(
      secure.headers[0][1],
      `wowsim_session=abc; HttpOnly; SameSite=Lax; Path=/; Secure; Max-Age=${SESSION_MAX_AGE}; Domain=wowsim99.app`,
    );

    const cleared = cookieResponse();
    clearSessionCookie(cleared);
    assert.equal(
      cleared.headers[0][1],
      "wowsim_session=; HttpOnly; SameSite=Lax; Path=/; Secure; Max-Age=0; Domain=wowsim99.app",
    );
  } finally {
    if (previousEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnv;
    if (previousDomain === undefined) delete process.env.AUTH_COOKIE_DOMAIN;
    else process.env.AUTH_COOKIE_DOMAIN = previousDomain;
  }
});
