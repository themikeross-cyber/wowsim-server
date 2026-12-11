import assert from "node:assert/strict";
import { createServer, request as httpRequest } from "node:http";
import test from "node:test";
import express from "express";
import { handleDeleteAccount } from "./auth.js";
import {
  clearContactRateLimits,
  contactEmailPayload,
  handleContact,
  submitContact,
  takeContactRateLimit,
} from "./contact.js";
import { users } from "./db/schema.js";
import { authNoStore, authOriginGuard } from "./httpSecurity.js";

const validBody = {
  name: "Ada",
  email: "ada@example.com",
  message: "Hello from the contact form.",
};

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

function httpJson(port, { method, path, origin, headers = {}, body }) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const req = httpRequest(
      {
        hostname: "127.0.0.1",
        port,
        path,
        method,
        headers: {
          ...(origin ? { origin } : {}),
          ...headers,
          ...(payload
            ? { "content-type": "application/json", "content-length": payload.length }
            : {}),
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          let json = null;
          if (text) json = JSON.parse(text);
          resolve({
            status: res.statusCode,
            json,
            headers: {
              get(name) {
                const value = res.headers[name.toLowerCase()];
                if (Array.isArray(value)) return value.join(", ");
                return value ?? null;
              },
            },
          });
        });
      },
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function sessionDb() {
  const deleted = [];
  const row = {
    id: 4,
    email: null,
    emailHash: null,
    emailEncrypted: null,
    emailVerifiedAt: new Date(),
    battleTag: null,
    oauthAccountId: null,
    battleTagEncrypted: null,
  };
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
      return Promise.resolve([{ ...row }]);
    },
  };
  return {
    deleted,
    select() {
      return chain;
    },
    delete(table) {
      return {
        where() {
          deleted.push(table);
          return Promise.resolve();
        },
      };
    },
  };
}

test("contact validation, honeypot, configuration, and Resend payload", async () => {
  const previousTo = process.env.CONTACT_TO_EMAIL;
  const previousKey = process.env.RESEND_API_KEY;
  const previousFrom = process.env.EMAIL_FROM;
  delete process.env.CONTACT_TO_EMAIL;
  delete process.env.RESEND_API_KEY;
  delete process.env.EMAIL_FROM;
  try {
    let calls = 0;
    const unconfigured = await submitContact({
      ...validBody,
      fetchImpl() {
        calls += 1;
        return Promise.resolve({ ok: true });
      },
    });
    assert.equal(unconfigured.status, 503);
    assert.deepEqual(unconfigured.body, { error: "Contact form is not configured" });
    assert.equal(calls, 0);

    process.env.RESEND_API_KEY = "test-key";
    const stillUnconfigured = await submitContact({ ...validBody, fetchImpl() { calls += 1; return Promise.resolve({ ok: true }); } });
    assert.equal(stillUnconfigured.status, 503);
    assert.equal(calls, 0);

    process.env.CONTACT_TO_EMAIL = "inbox@wowsim99.app";
    const honeypot = await submitContact({
      ...validBody,
      website: " https://spam.example ",
      fetchImpl() {
        calls += 1;
        return Promise.resolve({ ok: true });
      },
    });
    assert.equal(honeypot.status, 200);
    assert.deepEqual(honeypot.body, { ok: true });
    assert.equal(calls, 0);

    assert.deepEqual(
      (await submitContact({ ...validBody, name: "  ", fetchImpl() { return Promise.resolve({ ok: true }); } })).body,
      { error: "Name must be 1 to 100 characters" },
    );
    assert.deepEqual(
      (await submitContact({ ...validBody, name: "a".repeat(101) })).body,
      { error: "Name must be 1 to 100 characters" },
    );
    assert.deepEqual(
      (await submitContact({ ...validBody, email: "not-an-email" })).body,
      { error: "Invalid email" },
    );
    assert.deepEqual(
      (await submitContact({ ...validBody, message: "too short" })).body,
      { error: "Message must be 10 to 2000 characters" },
    );

    const seen = [];
    const sent = await submitContact({
      name: " Ada\r\n<script> ",
      email: " ada&bob@example.com ",
      message: " Hello\n<script>alert(1)</script> ",
      website: "   ",
      fetchImpl(url, options) {
        seen.push({ url, options });
        return Promise.resolve({ ok: true });
      },
    });
    assert.equal(sent.status, 200);
    assert.equal(seen.length, 1);
    assert.equal(seen[0].url, "https://api.resend.com/emails");
    assert.equal(seen[0].options.headers.Authorization, "Bearer test-key");
    const payload = JSON.parse(seen[0].options.body);
    assert.equal(payload.from, "WoWsim99 <noreply@wowsim99.app>");
    assert.equal(payload.to, "inbox@wowsim99.app");
    assert.equal(payload.reply_to, "ada&bob@example.com");
    assert.equal(payload.subject, "[WoWsim99 Contact] Message from Ada<script>");
    assert.equal(payload.subject.includes("\n"), false);
    assert.equal(payload.subject.includes("\r"), false);
    assert.equal(payload.html.includes("&lt;script&gt;"), true);
    assert.equal(payload.html.includes("ada&amp;bob@example.com"), true);
    assert.equal(payload.html.includes("Hello<br>&lt;script&gt;"), true);
    assert.equal(payload.html.includes("<script>"), false);
    assert.equal(payload.html.includes("WOWSIM99"), true);
    assert.equal(payload.html.includes("#080604"), true);
    assert.equal(payload.html.includes("#d8b24c") || payload.html.includes("#e6c15a"), true);
    assert.equal(payload.text.includes("ada&bob@example.com"), true);
    assert.equal(JSON.stringify(payload).includes("inbox@wowsim99.app"), true);

    const failed = await submitContact({
      ...validBody,
      fetchImpl() {
        return Promise.resolve({ ok: false, status: 500 });
      },
    });
    assert.equal(failed.status, 502);
    assert.deepEqual(failed.body, { error: "Could not send message" });

    const thrown = await submitContact({
      ...validBody,
      fetchImpl() {
        throw new Error("network");
      },
    });
    assert.equal(thrown.status, 502);
  } finally {
    if (previousTo === undefined) delete process.env.CONTACT_TO_EMAIL;
    else process.env.CONTACT_TO_EMAIL = previousTo;
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
    if (previousFrom === undefined) delete process.env.EMAIL_FROM;
    else process.env.EMAIL_FROM = previousFrom;
  }
});

test("contact email subject strips newlines and the html escapes the message", () => {
  const previousTo = process.env.CONTACT_TO_EMAIL;
  process.env.CONTACT_TO_EMAIL = "inbox@wowsim99.app";
  try {
    const payload = contactEmailPayload({
      name: "Ann\r\nSmith",
      email: "ann@example.com",
      message: "Line one\nLine <two>",
    });
    assert.equal(payload.subject, "[WoWsim99 Contact] Message from AnnSmith");
    assert.equal(payload.reply_to, "ann@example.com");
    assert.equal(payload.html.includes("Line one<br>Line &lt;two&gt;"), true);
    assert.equal(payload.html.includes("Line <two>"), false);
  } finally {
    if (previousTo === undefined) delete process.env.CONTACT_TO_EMAIL;
    else process.env.CONTACT_TO_EMAIL = previousTo;
  }
});

test("contact and account deletion reject a missing or foreign origin", async () => {
  const previousApp = process.env.APP_URL;
  const previousClient = process.env.CLIENT_ORIGIN;
  process.env.APP_URL = "https://www.wowsim99.app";
  delete process.env.CLIENT_ORIGIN;
  try {
    assert.deepEqual(await guard("POST", "/api/contact"), {
      status: 403,
      body: { error: "Forbidden origin" },
    });
    assert.equal((await guard("POST", "/api/contact", { origin: "https://evil.example" })).status, 403);
    assert.equal((await guard("POST", "/api/contact", { origin: "https://www.wowsim99.app" })).status, 200);
    assert.deepEqual(await guard("DELETE", "/api/auth/account"), {
      status: 403,
      body: { error: "Forbidden origin" },
    });
    assert.equal((await guard("DELETE", "/api/auth/account", { referer: "https://www.wowsim99.app/account" })).status, 200);
    assert.equal((await guard("GET", "/api/contact")).status, 200);
  } finally {
    if (previousApp === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = previousApp;
    if (previousClient === undefined) delete process.env.CLIENT_ORIGIN;
    else process.env.CLIENT_ORIGIN = previousClient;
  }
});

test("contact rate limit returns 429 with Retry-After", async () => {
  clearContactRateLimits();
  const now = 1_800_000_000_000;
  const req = { ip: "203.0.113.77" };
  for (let attempt = 0; attempt < 3; attempt += 1) {
    assert.equal(takeContactRateLimit(req, now), null);
  }
  const blocked = takeContactRateLimit(req, now);
  assert.equal(blocked.status, 429);
  assert.deepEqual(blocked.body, { error: "Too many messages, try again later" });
  assert.equal(blocked.retryAfter, 15 * 60);
  assert.equal(takeContactRateLimit({ ip: "203.0.113.78" }, now), null);

  const previousTo = process.env.CONTACT_TO_EMAIL;
  const previousKey = process.env.RESEND_API_KEY;
  const previousApp = process.env.APP_URL;
  process.env.CONTACT_TO_EMAIL = "inbox@wowsim99.app";
  process.env.RESEND_API_KEY = "test-key";
  const app = express();
  app.use(express.json());
  app.use(authOriginGuard);
  app.post("/api/contact", (request, response) => handleContact(request, response, () => Promise.resolve({ ok: true })));
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = server.address();
    const origin = `http://127.0.0.1:${port}`;
    process.env.APP_URL = origin;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await httpJson(port, { method: "POST", path: "/api/contact", origin, body: validBody });
      assert.equal(response.status, 200);
    }
    const limited = await httpJson(port, { method: "POST", path: "/api/contact", origin, body: validBody });
    assert.equal(limited.status, 429);
    assert.equal(Number(limited.headers.get("retry-after")) > 0, true);
    assert.deepEqual(limited.json, { error: "Too many messages, try again later" });
  } finally {
    clearContactRateLimits();
    await new Promise((resolve) => server.close(resolve));
    if (previousTo === undefined) delete process.env.CONTACT_TO_EMAIL;
    else process.env.CONTACT_TO_EMAIL = previousTo;
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
    if (previousApp === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = previousApp;
  }
});

test("delete account requires a session, then clears the cookie", async () => {
  const previousApp = process.env.APP_URL;
  const app = express();
  app.use(authNoStore);
  app.use(authOriginGuard);
  const db = sessionDb();
  app.delete("/api/auth/account", (req, res) => handleDeleteAccount(req, res, db));
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = server.address();
    const origin = `http://127.0.0.1:${port}`;
    process.env.APP_URL = origin;
    const signedOut = await httpJson(port, { method: "DELETE", path: "/api/auth/account", origin });
    assert.equal(signedOut.status, 401);
    assert.deepEqual(signedOut.json, { error: "Not signed in" });
    assert.equal(signedOut.headers.get("cache-control"), "no-store");
    assert.equal(db.deleted.length, 0);

    const signedIn = await httpJson(port, {
      method: "DELETE",
      path: "/api/auth/account",
      origin,
      headers: { cookie: "wowsim_session=abc123" },
    });
    assert.equal(signedIn.status, 200);
    assert.deepEqual(signedIn.json, { ok: true });
    assert.equal(signedIn.headers.get("cache-control"), "no-store");
    const cookie = signedIn.headers.get("set-cookie") ?? "";
    assert.equal(cookie.includes("wowsim_session="), true);
    assert.equal(cookie.includes("Max-Age=0"), true);
    assert.equal(cookie.includes("HttpOnly"), true);
    assert.equal(cookie.includes("SameSite=Lax"), true);
    assert.deepEqual(db.deleted, [users]);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (previousApp === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = previousApp;
  }
});
