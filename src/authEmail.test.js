import assert from "node:assert/strict";
import test from "node:test";
import {
  EmailNotConfiguredError,
  clearAuthRateLimits,
  consumeAuthRateLimit,
  normalizeEmail,
  sendVerificationEmail,
  takeAuthRateLimit,
  validatePassword,
  verificationEmailPayload,
} from "./authEmail.js";

const WINDOW_MS = 15 * 60 * 1000;

test("normalizeEmail trims, lowercases, and rejects invalid or oversized addresses", () => {
  assert.equal(normalizeEmail("  Ada@Example.COM "), "ada@example.com");
  const fitted = `${"a".repeat(242)}@example.com`;
  assert.equal(fitted.length, 254);
  assert.equal(normalizeEmail(fitted), fitted);
  assert.equal(normalizeEmail(`${"a".repeat(243)}@example.com`), null);
  assert.equal(normalizeEmail("ada"), null);
  assert.equal(normalizeEmail("ada@example"), null);
  assert.equal(normalizeEmail("ada example@example.com"), null);
  assert.equal(normalizeEmail(""), null);
  assert.equal(normalizeEmail(null), null);
});

test("validatePassword accepts only strings of 10 to 128 characters", () => {
  assert.equal(validatePassword("a".repeat(9)), false);
  assert.equal(validatePassword("a".repeat(10)), true);
  assert.equal(validatePassword("a".repeat(128)), true);
  assert.equal(validatePassword("a".repeat(129)), false);
  assert.equal(validatePassword(" 123456789"), true);
  assert.equal(validatePassword(1234567890), false);
});

test("auth rate limit allows 10 requests per ip and route in 15 minutes", () => {
  clearAuthRateLimits();
  const now = 1_700_000_000_000;
  const ip = "198.51.100.10";
  for (let attempt = 0; attempt < 10; attempt += 1) {
    assert.equal(consumeAuthRateLimit(ip, "/api/auth/login", now), true);
  }
  assert.equal(consumeAuthRateLimit(ip, "/api/auth/login", now), false);
  assert.equal(consumeAuthRateLimit(ip, "/api/auth/register", now), true);
  assert.equal(consumeAuthRateLimit("198.51.100.11", "/api/auth/login", now), true);
  assert.equal(consumeAuthRateLimit(ip, "/api/auth/login", now + WINDOW_MS), true);

  for (let attempt = 0; attempt < 9; attempt += 1) {
    assert.equal(takeAuthRateLimit({ ip: "198.51.100.30" }, "/api/auth/register", now), null);
  }
  assert.equal(
    takeAuthRateLimit({ socket: { remoteAddress: "198.51.100.31" } }, "/api/auth/resend-verification", now),
    null,
  );
  for (let attempt = 0; attempt < 10; attempt += 1) {
    consumeAuthRateLimit("198.51.100.40", "/api/auth/verify-email", now);
  }
  assert.deepEqual(takeAuthRateLimit({ ip: "198.51.100.40" }, "/api/auth/verify-email", now), {
    status: 429,
    body: { error: "Too many attempts, try again later" },
  });
});

test("verification email HTML brands WoWsim99 and keeps the link inside the button", () => {
  const verifyUrl = "https://api.wowsim99.app/api/auth/verify-email?token=abc&next=1";
  const payload = verificationEmailPayload({ to: "ada@example.com", verifyUrl });
  const escapedUrl = verifyUrl.replaceAll("&", "&amp;");
  assert.equal(payload.subject, "Verify your WoWsim99 account");
  assert.equal(payload.html.includes(`href="${escapedUrl}"`), true);
  assert.equal(payload.html.includes(">Verify Email<"), true);
  assert.equal(payload.html.includes("WOWSIM99"), true);
  assert.equal(payload.html.includes("World of Warcraft Armory &amp; Simulator"), true);
  assert.equal(payload.html.includes("Verify your email address"), true);
  assert.equal(payload.html.includes("WoWsim99 · wowsim99.app"), true);
  assert.equal(payload.html.includes("#080604"), true);
  assert.equal(payload.html.includes("#120e0b"), true);
  assert.equal(payload.html.includes("#d8b24c"), true);
  const visibleHtml = payload.html.replace(/href="[^"]*"/g, "");
  assert.equal(visibleHtml.includes(verifyUrl), false);
  assert.equal(visibleHtml.includes(escapedUrl), false);
  assert.equal(visibleHtml.includes("token=abc"), false);
  assert.equal(payload.text.includes(verifyUrl), true);
  assert.equal(payload.text.includes("WOWSIM99"), true);
  assert.equal(payload.text.split(verifyUrl).length, 2);
});

test("sendVerificationEmail posts the verification link and refuses a missing Resend key", async () => {
  const previousKey = process.env.RESEND_API_KEY;
  const previousFrom = process.env.AUTH_EMAIL_FROM;
  const verifyUrl = "https://api.wowsim99.app/api/auth/verify-email?token=abc&next=1";
  try {
    delete process.env.RESEND_API_KEY;
    delete process.env.AUTH_EMAIL_FROM;
    let calls = 0;
    await assert.rejects(
      () => sendVerificationEmail({
        to: "ada@example.com",
        verifyUrl,
        fetchImpl() {
          calls += 1;
          return Promise.resolve({ ok: true });
        },
      }),
      EmailNotConfiguredError,
    );
    assert.equal(calls, 0);

    process.env.RESEND_API_KEY = "test-key";
    const seen = [];
    await sendVerificationEmail({
      to: "ada@example.com",
      verifyUrl,
      fetchImpl(url, options) {
        seen.push({ url, options });
        return Promise.resolve({ ok: true });
      },
    });
    assert.equal(seen.length, 1);
    assert.equal(seen[0].url, "https://api.resend.com/emails");
    assert.equal(seen[0].options.method, "POST");
    assert.equal(seen[0].options.headers.Authorization, "Bearer test-key");
    assert.equal(seen[0].options.headers["Content-Type"], "application/json");
    const payload = JSON.parse(seen[0].options.body);
    assert.equal(payload.from, "WoWsim99 <noreply@wowsim99.app>");
    assert.equal(payload.to, "ada@example.com");
    assert.equal(payload.subject, "Verify your WoWsim99 account");
    assert.equal(payload.text.includes(verifyUrl), true);
    assert.equal(payload.text.includes("This link expires in 24 hours."), true);
    const escapedUrl = verifyUrl.replaceAll("&", "&amp;");
    assert.equal(payload.html.includes(`href="${escapedUrl}"`), true);
    assert.equal(payload.html.includes(">Verify Email<"), true);
    assert.equal(payload.html.includes("WOWSIM99"), true);
    assert.equal(payload.html.includes(verifyUrl), false);
    const visibleHtml = payload.html.replace(/href="[^"]*"/g, "");
    assert.equal(visibleHtml.includes(escapedUrl), false);
    assert.equal(visibleHtml.includes("token=abc"), false);

    process.env.AUTH_EMAIL_FROM = "WoWsim99 <hello@wowsim99.app>";
    seen.length = 0;
    await sendVerificationEmail({
      to: "ada@example.com",
      verifyUrl,
      fetchImpl(url, options) {
        seen.push({ url, options });
        return Promise.resolve({ ok: true });
      },
    });
    assert.equal(JSON.parse(seen[0].options.body).from, "WoWsim99 <hello@wowsim99.app>");
  } finally {
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
    if (previousFrom === undefined) delete process.env.AUTH_EMAIL_FROM;
    else process.env.AUTH_EMAIL_FROM = previousFrom;
  }
});
