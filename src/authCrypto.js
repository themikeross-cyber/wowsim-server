import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  hkdfSync,
  randomBytes,
} from "node:crypto";

const INDEX_LABEL = "wowsim:email-index:v1";
const FIELD_LABEL = "wowsim:pii-field:v1";
const HKDF_SALT = Buffer.from("wowsim-auth-hkdf");

function appSecret() {
  const secret = process.env.AUTH_TOKEN_SECRET;
  if (typeof secret !== "string" || secret.length === 0) {
    throw new Error("AUTH_TOKEN_SECRET is required");
  }
  return Buffer.from(secret, "utf8");
}

function purposeKey(label) {
  return Buffer.from(hkdfSync("sha256", appSecret(), HKDF_SALT, Buffer.from(label, "utf8"), 32));
}

export function hmacIndex(value) {
  if (typeof value !== "string") throw new TypeError("hmacIndex requires a string");
  const normalized = value.trim().toLowerCase();
  return createHmac("sha256", purposeKey(INDEX_LABEL)).update(normalized).digest("hex");
}

export function encryptField(plaintext) {
  const key = purposeKey(FIELD_LABEL);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(String(plaintext), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ciphertext]).toString("base64url");
}

export function decryptField(payload) {
  const key = purposeKey(FIELD_LABEL);
  const data = Buffer.from(payload, "base64url");
  if (data.length < 28) throw new Error("Invalid ciphertext");
  const iv = data.subarray(0, 12);
  const tag = data.subarray(12, 28);
  const ciphertext = data.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

export function emailAtRest(email) {
  const normalized = String(email).trim().toLowerCase();
  return {
    email: null,
    emailHash: hmacIndex(normalized),
    emailEncrypted: encryptField(normalized),
  };
}
