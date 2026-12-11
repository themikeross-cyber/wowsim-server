import { randomBytes, timingSafeEqual } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { encryptField } from "./authCrypto.js";
import { createSession, decryptToken, encryptToken, pruneAuthRowsThrottled, readSessionUser } from "./auth.js";
import { oauthAccounts, users } from "./db/schema.js";

const STATE_COOKIE = "wowsim_bnet_state";
const STATE_MAX_AGE_SECONDS = 10 * 60;
const DEFAULT_API_URL = "https://api.wowsim99.app";
const DEFAULT_APP_URL = "https://www.wowsim99.app";
const PROVIDER = "battlenet";

export class BattleNetExpiredError extends Error {
  constructor() {
    super("Battle.net session expired, sign in again");
    this.name = "BattleNetExpiredError";
  }
}

export class BattleNetFailure extends Error {
  constructor() {
    super("Could not load Battle.net characters");
    this.name = "BattleNetFailure";
  }
}

function configured(name) {
  const value = process.env[name];
  if (typeof value !== "string") return "";
  return value.trim();
}

function originFrom(name, fallback) {
  return (configured(name) || fallback).replace(/\/+$/, "");
}

export function battlenetAppUrl() {
  return originFrom("APP_URL", DEFAULT_APP_URL);
}

export function battlenetRedirectUri() {
  return `${originFrom("API_PUBLIC_URL", DEFAULT_API_URL)}/api/auth/battlenet/callback`;
}

export function battlenetConfigured() {
  return Boolean(
    configured("BLIZZARD_CLIENT_ID")
    && configured("BLIZZARD_CLIENT_SECRET")
    && configured("AUTH_TOKEN_SECRET"),
  );
}

export function normalizeBattlenetRegion(region) {
  if (region === "eu") return "eu";
  if (region === "us" || region == null || region === "") return "us";
  return null;
}

export function buildAuthorizeUrl({ region, state }) {
  normalizeBattlenetRegion(region);
  const params = new URLSearchParams({
    client_id: configured("BLIZZARD_CLIENT_ID"),
    redirect_uri: battlenetRedirectUri(),
    response_type: "code",
    scope: "wow.profile",
    state,
  });
  return `https://oauth.battle.net/authorize?${params.toString()}`;
}

function cookieDomain() {
  const domain = process.env.AUTH_COOKIE_DOMAIN;
  if (typeof domain !== "string") return null;
  const trimmed = domain.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function stateCookie(value, maxAge) {
  const parts = [
    `${STATE_COOKIE}=${encodeURIComponent(value)}`,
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

export function createBattlenetState() {
  return randomBytes(32).toString("base64url");
}

export function setBattlenetStateCookie(res, state, region) {
  res.append("Set-Cookie", stateCookie(`${state}:${region}`, STATE_MAX_AGE_SECONDS));
}

export function clearBattlenetStateCookie(res) {
  res.append("Set-Cookie", stateCookie("", 0));
}

export function parseBattlenetState(value) {
  if (typeof value !== "string" || value.length === 0) return null;
  const separator = value.indexOf(":");
  if (separator <= 0) return null;
  const state = value.slice(0, separator);
  const region = value.slice(separator + 1);
  if (region !== "us" && region !== "eu") return null;
  return { state, region };
}

function readCookie(header, name) {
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

function sameString(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function validateBattlenetState(cookieValue, queryState) {
  const parsed = parseBattlenetState(cookieValue);
  if (!parsed || typeof queryState !== "string" || queryState.length === 0) return null;
  if (!sameString(parsed.state, queryState)) return null;
  return parsed;
}

export function readBattlenetStateCookie(req) {
  return parseBattlenetState(readCookie(req?.headers?.cookie, STATE_COOKIE));
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    throw new BattleNetFailure();
  }
}

export async function exchangeCodeForToken({ code, fetchImpl = fetch }) {
  const basic = Buffer.from(`${configured("BLIZZARD_CLIENT_ID")}:${configured("BLIZZARD_CLIENT_SECRET")}`).toString("base64");
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: battlenetRedirectUri(),
  });
  const response = await fetchImpl("https://oauth.battle.net/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });
  if (response.status === 401) throw new BattleNetExpiredError();
  if (!response.ok) throw new BattleNetFailure();
  const data = await readJson(response);
  if (typeof data?.access_token !== "string" || data.access_token.length === 0) {
    throw new BattleNetFailure();
  }
  const expiresIn = Number(data.expires_in);
  return {
    accessToken: data.access_token,
    refreshToken: typeof data.refresh_token === "string" && data.refresh_token.length > 0 ? data.refresh_token : null,
    expiresIn: Number.isFinite(expiresIn) && expiresIn >= 0 ? expiresIn : 0,
  };
}

export async function fetchBattleNetUserInfo({ accessToken, fetchImpl = fetch }) {
  const response = await fetchImpl("https://oauth.battle.net/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 401) throw new BattleNetExpiredError();
  if (!response.ok) throw new BattleNetFailure();
  const data = await readJson(response);
  if (data?.sub == null || data.sub === "") throw new BattleNetFailure();
  return {
    sub: String(data.sub),
    battleTag: data.battletag || null,
  };
}

function levelRank(level) {
  const value = typeof level === "number" ? level : Number(level);
  return Number.isFinite(value) ? value : Number.NEGATIVE_INFINITY;
}

function sortCharacters(characters) {
  characters.sort((left, right) => {
    const byLevel = levelRank(right.level) - levelRank(left.level);
    if (byLevel !== 0) return byLevel;
    return String(left.name ?? "").localeCompare(String(right.name ?? ""), "en");
  });
  return characters;
}

function characterSlugFromHref(href) {
  if (typeof href !== "string" || href.length === 0) return null;
  const path = href.split("?")[0].split("#")[0];
  const segments = path.split("/").filter((segment) => segment.length > 0);
  const last = segments[segments.length - 1];
  if (!last) return null;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

function titleCaseWord(word) {
  if (typeof word !== "string" || word.length === 0) return "";
  return word.charAt(0).toLocaleUpperCase("en-US") + word.slice(1).toLocaleLowerCase("en-US");
}

function isSingleWord(value) {
  return value.length > 0 && !/\s/.test(value) && !value.includes("-");
}

function foreverDisplayName(character, characterSlug) {
  const rawName = typeof character?.name === "string" ? character.name.trim() : "";
  const surname = typeof character?.surname === "string" ? character.surname.trim() : "";
  if (surname) {
    const first = rawName.split(/\s+/)[0] || "";
    const last = surname.split(/\s+/).filter(Boolean).map(titleCaseWord).join(" ");
    return [titleCaseWord(first), last].filter(Boolean).join(" ");
  }
  if (!isSingleWord(rawName) || typeof characterSlug !== "string") return character?.name;
  const parts = characterSlug.split(/[-\s]+/).filter((part) => part.length > 0);
  if (parts.length >= 2 && parts[parts.length - 1] === "forever") parts.pop();
  if (parts.length < 2) return character?.name;
  return parts.map(titleCaseWord).join(" ");
}

export function mapUserCharacters(payload, region, game) {
  const accounts = Array.isArray(payload?.wow_accounts) ? payload.wow_accounts : [];
  const characters = [];
  for (const account of accounts) {
    const list = Array.isArray(account?.characters) ? account.characters : [];
    for (const character of list) {
      const entry = {
        name: character?.name,
        realm: character?.realm?.name,
        realmSlug: character?.realm?.slug,
        level: character?.level,
        className: character?.playable_class?.name || null,
        faction: character?.faction?.name || null,
        region,
        game,
      };
      if (game === "forever") {
        const characterSlug = characterSlugFromHref(character?.character?.href);
        entry.characterSlug = characterSlug;
        entry.name = foreverDisplayName(character, characterSlug);
      }
      characters.push(entry);
    }
  }
  return sortCharacters(characters);
}

function profileUrl(region, namespace) {
  return `https://${region}.api.blizzard.com/profile/user/wow?namespace=${namespace}&locale=en_US`;
}

export async function fetchBattleNetCharacters({ accessToken, region, fetchImpl = fetch }) {
  const headers = { Authorization: `Bearer ${accessToken}` };
  const [midnight, forever] = await Promise.all([
    fetchImpl(profileUrl(region, `profile-${region}`), { headers }),
    fetchImpl(profileUrl(region, `profile-forever-${region}`), { headers }),
  ]);
  if (midnight.status === 401 || forever.status === 401) throw new BattleNetExpiredError();
  if (!midnight.ok) throw new BattleNetFailure();
  if (forever.status !== 404 && !forever.ok) throw new BattleNetFailure();
  const foreverPayload = forever.status === 404 ? { wow_accounts: [] } : await readJson(forever);
  return sortCharacters([
    ...mapUserCharacters(await readJson(midnight), region, "midnight"),
    ...mapUserCharacters(foreverPayload, region, "forever"),
  ]);
}

function tokenExpiresAt(expiresIn) {
  return new Date(Date.now() + expiresIn * 1000);
}

function accountFields({ accessToken, refreshToken, expiresIn, region, battleTag }) {
  const fields = {
    accessTokenEnc: encryptToken(accessToken),
    tokenExpiresAt: tokenExpiresAt(expiresIn),
    region,
  };
  if (refreshToken) fields.refreshTokenEnc = encryptToken(refreshToken);
  if (typeof battleTag === "string" && battleTag.length > 0) {
    fields.battleTagEncrypted = encryptField(battleTag);
  }
  return fields;
}

export async function signInWithBattlenet(db, { code, queryState, cookieHeader, req, fetchImpl } = {}) {
  const failure = { redirect: `${battlenetAppUrl()}/?authError=battlenet` };
  const parsed = validateBattlenetState(readCookie(cookieHeader, STATE_COOKIE), queryState);
  if (typeof code !== "string" || code.length === 0 || !parsed) return failure;

  await pruneAuthRowsThrottled(db);
  const token = await exchangeCodeForToken({ code, fetchImpl });
  const profile = await fetchBattleNetUserInfo({ accessToken: token.accessToken, fetchImpl });
  const fields = accountFields({
    accessToken: token.accessToken,
    refreshToken: token.refreshToken,
    expiresIn: token.expiresIn,
    region: parsed.region,
    battleTag: profile.battleTag,
  });

  const existingRows = await db
    .select({
      id: oauthAccounts.id,
      userId: oauthAccounts.userId,
    })
    .from(oauthAccounts)
    .where(and(eq(oauthAccounts.provider, PROVIDER), eq(oauthAccounts.providerAccountId, profile.sub)))
    .limit(1);
  const existing = existingRows[0];
  let userId;

  if (existing) {
    userId = existing.userId;
    await db.update(oauthAccounts).set(fields).where(eq(oauthAccounts.id, existing.id));
    if (fields.battleTagEncrypted) {
      await db.update(users).set({ battleTag: null }).where(eq(users.id, userId));
    }
  } else {
    const sessionUser = await readSessionUser(db, req);
    if (sessionUser) {
      userId = sessionUser.id;
      await db.insert(oauthAccounts).values({
        userId,
        provider: PROVIDER,
        providerAccountId: profile.sub,
        ...fields,
      });
      await db.update(users).set({ battleTag: null }).where(eq(users.id, userId));
    } else {
      const inserted = await db.insert(users).values({
        email: null,
        battleTag: null,
      }).returning({ id: users.id });
      userId = inserted[0]?.id;
      if (userId == null) throw new BattleNetFailure();
      await db.insert(oauthAccounts).values({
        userId,
        provider: PROVIDER,
        providerAccountId: profile.sub,
        ...fields,
      });
    }
  }

  const sessionToken = await createSession(db, userId);
  return { redirect: `${battlenetAppUrl()}/?signedIn=battlenet`, sessionToken };
}

function expiredCharacters() {
  return {
    status: 401,
    body: { error: "Battle.net session expired, sign in again", code: "BATTLENET_EXPIRED" },
  };
}

function expiresMs(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export async function listUserCharacters(db, req, fetchImpl = fetch) {
  const sessionUser = await readSessionUser(db, req);
  if (!sessionUser) return { status: 401, body: { error: "Not signed in" } };

  const rows = await db
    .select({
      accessTokenEnc: oauthAccounts.accessTokenEnc,
      tokenExpiresAt: oauthAccounts.tokenExpiresAt,
      region: oauthAccounts.region,
    })
    .from(oauthAccounts)
    .where(and(eq(oauthAccounts.userId, sessionUser.id), eq(oauthAccounts.provider, PROVIDER)))
    .orderBy(desc(oauthAccounts.id))
    .limit(1);
  const account = rows[0];
  if (!account) return { status: 200, body: { connected: false, characters: [] } };
  if (!account.accessTokenEnc || expiresMs(account.tokenExpiresAt) <= Date.now()) return expiredCharacters();

  const region = account.region === "eu" ? "eu" : "us";
  let accessToken;
  try {
    accessToken = decryptToken(account.accessTokenEnc);
  } catch {
    return expiredCharacters();
  }

  try {
    const characters = await fetchBattleNetCharacters({ accessToken, region, fetchImpl });
    return { status: 200, body: { connected: true, region, characters } };
  } catch (err) {
    if (err instanceof BattleNetExpiredError) return expiredCharacters();
    return { status: 502, body: { error: "Could not load Battle.net characters" } };
  }
}
