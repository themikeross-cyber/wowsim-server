import { requestIp } from "./authEmail.js";
import { setRetryAfter } from "./httpSecurity.js";

const CONTACT_LIMIT = 3;
const WINDOW_MS = 15 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "WoWsim99 <noreply@wowsim99.app>";
const RATE_LIMIT_BODY = { error: "Too many messages, try again later" };

const contactBuckets = new Map();

function configuredValue(name) {
  const value = process.env[name];
  if (typeof value !== "string") return "";
  return value.trim();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function retryAfterSeconds(waitMs) {
  return Math.max(1, Math.ceil(waitMs / 1000));
}

export function clearContactRateLimits() {
  contactBuckets.clear();
}

export function takeContactRateLimit(req, now = Date.now()) {
  const key = requestIp(req);
  const recent = (contactBuckets.get(key) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= CONTACT_LIMIT) {
    contactBuckets.set(key, recent);
    return {
      status: 429,
      retryAfter: retryAfterSeconds(WINDOW_MS - (now - recent[0])),
      body: RATE_LIMIT_BODY,
    };
  }
  recent.push(now);
  contactBuckets.set(key, recent);
  return null;
}

export function contactConfigured() {
  return configuredValue("CONTACT_TO_EMAIL").length > 0 && configuredValue("RESEND_API_KEY").length > 0;
}

function trimmedString(value) {
  return typeof value === "string" ? value.trim() : null;
}

export function validateContact({ name, email, message }) {
  const cleanName = trimmedString(name);
  if (!cleanName || cleanName.length > 100) return "Name must be 1 to 100 characters";
  const cleanEmail = trimmedString(email);
  if (!cleanEmail || cleanEmail.length > 254 || !EMAIL_PATTERN.test(cleanEmail)) return "Invalid email";
  const cleanMessage = trimmedString(message);
  if (!cleanMessage || cleanMessage.length < 10 || cleanMessage.length > 2000) {
    return "Message must be 10 to 2000 characters";
  }
  return "";
}

function subjectName(name) {
  return name.replaceAll("\r", "").replaceAll("\n", "");
}

export function contactEmailPayload({ name, email, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, "<br>");
  const text = [
    "WOWSIM99",
    "World of Warcraft Armory & Simulator",
    "",
    "New contact message",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    "",
    message,
    "",
    "WoWsim99 · wowsim99.app",
  ].join("\n");
  const html = [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>New contact message</title>",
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
    '<td align="center" style="padding:0 32px 12px;font-family:Georgia,\'Times New Roman\',serif;font-size:26px;line-height:32px;font-weight:700;color:#f4efe6;">New contact message</td>',
    "</tr>",
    "<tr>",
    `<td style="padding:0 32px 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#a89880;">Name</td>`,
    "</tr>",
    "<tr>",
    `<td style="padding:0 32px 16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#f4efe6;">${safeName}</td>`,
    "</tr>",
    "<tr>",
    '<td style="padding:0 32px 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#a89880;">Email</td>',
    "</tr>",
    "<tr>",
    `<td style="padding:0 32px 16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#f4efe6;">${safeEmail}</td>`,
    "</tr>",
    "<tr>",
    '<td style="padding:0 32px 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#a89880;">Message</td>',
    "</tr>",
    "<tr>",
    `<td style="padding:0 32px 32px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#d9d0c3;">${safeMessage}</td>`,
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
    from: configuredValue("EMAIL_FROM") || DEFAULT_FROM,
    to: configuredValue("CONTACT_TO_EMAIL"),
    reply_to: email,
    subject: `[WoWsim99 Contact] Message from ${subjectName(name)}`,
    text,
    html,
  };
}

function honeypotFilled(website) {
  return typeof website === "string" && website.trim().length > 0;
}

export async function submitContact({ name, email, message, website, fetchImpl = fetch } = {}) {
  if (honeypotFilled(website)) return { status: 200, body: { ok: true } };
  if (!contactConfigured()) return { status: 503, body: { error: "Contact form is not configured" } };
  const error = validateContact({ name, email, message });
  if (error) return { status: 400, body: { error } };

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanMessage = message.trim();
  const payload = contactEmailPayload({ name: cleanName, email: cleanEmail, message: cleanMessage });
  try {
    const response = await fetchImpl(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${configuredValue("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return { status: 502, body: { error: "Could not send message" } };
  } catch {
    return { status: 502, body: { error: "Could not send message" } };
  }
  return { status: 200, body: { ok: true } };
}

export async function handleContact(req, res, fetchImpl) {
  const limited = takeContactRateLimit(req);
  if (limited) {
    setRetryAfter(res, limited.retryAfter);
    res.status(limited.status).json(limited.body);
    return;
  }
  const body = req.body ?? {};
  const result = await submitContact({
    name: body.name,
    email: body.email,
    message: body.message,
    website: body.website,
    fetchImpl,
  });
  res.status(result.status).json(result.body);
}
