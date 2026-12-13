import "dotenv/config";
import cors from "cors";
import { drizzle } from "drizzle-orm/node-postgres";
import express from "express";
import pg from "pg";
import { handleAsk, isGame } from "./ask.js";
import { clearSessionCookie, deleteSession, handleDeleteAccount, readSessionUser, setSessionCookie, startAuthCleanup } from "./auth.js";
import {
  battlenetAppUrl,
  battlenetConfigured,
  buildAuthorizeUrl,
  clearBattlenetStateCookie,
  createBattlenetState,
  listUserCharacters,
  normalizeBattlenetRegion,
  setBattlenetStateCookie,
  signInWithBattlenet,
} from "./authBattlenet.js";
import { hmacIndex } from "./authCrypto.js";
import {
  clearLoginFailure,
  loginWithEmail,
  normalizeEmail,
  noteLoginFailure,
  registerWithEmail,
  resendVerificationEmail,
  takeAuthRateLimit,
  takeLoginEmailBackoff,
  takeStrictAuthRateLimit,
  verifyEmailToken,
} from "./authEmail.js";
import { handleContact } from "./contact.js";
import { authNoStore, authOriginGuard, securityHeaders, setRetryAfter } from "./httpSecurity.js";
import { BlizzardFailure, CharacterNotFound, ForeverUnavailable, fetchCharacter, fetchItemIconUrl, fetchRealms, isRegion, validateCharacterQuery } from "./character.js";
import { backfillCandidateIcons, fetchGearCatalog } from "./gearCatalog.js";
import { handleItemPreview } from "./itemPreview.js";
import { readEnchantQuery } from "./enchants.js";
import { isItemSlot, selectGearCandidates } from "./gearCandidates.js";
import { selectForeverCandidates } from "./foreverGear.js";
import { fetchSpecializations, findSpecialization } from "./specs.js";
import { log } from "./logger.js";
import { searchAppCorpus } from "./search.js";
import { getWowsimVersion } from "./foreverSim.js";
import { clearUserHistory, getUserHistory, recordSearchHistory, recordSimHistory } from "./history.js";
import { getSimcVersion } from "./simc.js";
import { getSimJob, setSimFinishedHandler, SimQueueFullError, startSim, validateSimPost } from "./simJobs.js";
import { mountMcpDoor } from "./mcpDoor.js";
import { buildSimcProfile, SimcProfileError } from "./simcProfile.js";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: true,
});

const db = drizzle(pool);

setSimFinishedHandler((job) => Promise.all(
  (job.userIds ?? []).map((userId) => recordSimHistory(db, userId, job, job.result)),
));

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(securityHeaders);
app.use(authNoStore);
startAuthCleanup(db);

function clientOrigins(value) {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter((origin) => origin.length > 0);
}

function corsOrigin() {
  const origins = clientOrigins(process.env.CLIENT_ORIGIN);
  if (origins.length === 0) return undefined;
  if (origins.length === 1) return origins[0];
  return function allowClientOrigin(origin, callback) {
    if (!origin) {
      callback(null, true);
      return;
    }
    callback(null, origins.includes(origin));
  };
}

app.use(cors({ origin: corsOrigin(), credentials: true }));
app.use(express.json());
app.use(authOriginGuard);

app.use((req, res, next) => {
  const method = req.method;
  const route = req.path;
  const started = Date.now();

  log.info("request_start", { method, route });

  res.on("finish", () => {
    log.info("request_done", {
      method,
      route,
      status: res.statusCode,
      ms: Math.round(Date.now() - started),
    });
  });

  next();
});

function finishAuth(res, started, route, status, payload, redirect, extra) {
  if (status === 429) setRetryAfter(res, extra?.retryAfter);
  const details = {
    route,
    status,
    ms: Math.round(Date.now() - started),
  };
  if (extra && Object.hasOwn(extra, "characterCount")) {
    details.characterCount = extra.characterCount;
  }
  log.info("auth_request", details);
  if (redirect) {
    res.redirect(status, redirect);
    return;
  }
  res.status(status).json(payload);
}

function blockedAuthAttempt(req, route, emailHash) {
  if (emailHash) {
    const emailBlock = takeLoginEmailBackoff(emailHash);
    if (emailBlock) return emailBlock;
  }
  return takeStrictAuthRateLimit(req, route) || takeAuthRateLimit(req, route);
}

function loginEmailHash(email) {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;
  try {
    return hmacIndex(normalized);
  } catch {
    return null;
  }
}

app.get("/api/auth/me", async (req, res) => {
  const started = Date.now();
  try {
    const user = await readSessionUser(db, req);
    log.info("auth_request", {
      route: "/api/auth/me",
      status: 200,
      ms: Math.round(Date.now() - started),
    });
    res.status(200).json({ user });
  } catch {
    log.info("auth_request", {
      route: "/api/auth/me",
      status: 500,
      ms: Math.round(Date.now() - started),
    });
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/auth/account", async (req, res) => {
  const started = Date.now();
  try {
    await handleDeleteAccount(req, res, db);
  } catch {
    if (!res.headersSent) res.status(500).json({ error: "Internal server error" });
  }
  log.info("auth_request", {
    route: "/api/auth/account",
    status: res.statusCode,
    ms: Math.round(Date.now() - started),
  });
});

app.post("/api/auth/logout", async (req, res) => {
  const started = Date.now();
  try {
    await deleteSession(db, req);
    clearSessionCookie(res);
    log.info("auth_request", {
      route: "/api/auth/logout",
      status: 200,
      ms: Math.round(Date.now() - started),
    });
    res.status(200).json({ ok: true });
  } catch {
    log.info("auth_request", {
      route: "/api/auth/logout",
      status: 500,
      ms: Math.round(Date.now() - started),
    });
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/auth/register", async (req, res) => {
  const started = Date.now();
  const route = "/api/auth/register";
  try {
    const limited = blockedAuthAttempt(req, route);
    if (limited) {
      finishAuth(res, started, route, limited.status, limited.body, null, { retryAfter: limited.retryAfter });
      return;
    }
    const body = req.body ?? {};
    const result = await registerWithEmail(db, {
      email: body.email,
      password: body.password,
    });
    finishAuth(res, started, route, result.status, result.body);
  } catch {
    finishAuth(res, started, route, 500, { error: "Internal server error" });
  }
});

app.get("/api/auth/verify-email", async (req, res) => {
  const started = Date.now();
  const route = "/api/auth/verify-email";
  try {
    const limited = takeAuthRateLimit(req, route);
    if (limited) {
      finishAuth(res, started, route, limited.status, limited.body);
      return;
    }
    const token = typeof req.query.token === "string" ? req.query.token : "";
    const result = await verifyEmailToken(db, token);
    if (result.sessionToken) setSessionCookie(res, result.sessionToken);
    finishAuth(res, started, route, result.status, null, result.redirect);
  } catch {
    finishAuth(res, started, route, 500, { error: "Internal server error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const started = Date.now();
  const route = "/api/auth/login";
  try {
    const body = req.body ?? {};
    const emailHash = loginEmailHash(body.email);
    const limited = blockedAuthAttempt(req, route, emailHash);
    if (limited) {
      finishAuth(res, started, route, limited.status, limited.body, null, { retryAfter: limited.retryAfter });
      return;
    }
    const result = await loginWithEmail(db, {
      email: body.email,
      password: body.password,
    });
    if (result.status === 401 && emailHash) noteLoginFailure(emailHash);
    if (result.status === 200 && emailHash) clearLoginFailure(emailHash);
    if (result.sessionToken) setSessionCookie(res, result.sessionToken);
    finishAuth(res, started, route, result.status, result.body);
  } catch {
    finishAuth(res, started, route, 500, { error: "Internal server error" });
  }
});

app.post("/api/auth/resend-verification", async (req, res) => {
  const started = Date.now();
  const route = "/api/auth/resend-verification";
  try {
    const limited = blockedAuthAttempt(req, route);
    if (limited) {
      finishAuth(res, started, route, limited.status, limited.body, null, { retryAfter: limited.retryAfter });
      return;
    }
    const body = req.body ?? {};
    const result = await resendVerificationEmail(db, { email: body.email });
    finishAuth(res, started, route, result.status, result.body);
  } catch {
    finishAuth(res, started, route, 500, { error: "Internal server error" });
  }
});

app.get("/api/auth/battlenet", (req, res) => {
  const started = Date.now();
  const route = "/api/auth/battlenet";
  const limited = blockedAuthAttempt(req, route);
  if (limited) {
    finishAuth(res, started, route, limited.status, limited.body, null, { retryAfter: limited.retryAfter });
    return;
  }
  const rawRegion = typeof req.query.region === "string" ? req.query.region.trim().toLowerCase() : "";
  const region = normalizeBattlenetRegion(rawRegion);
  if (!region) {
    finishAuth(res, started, route, 302, null, `${battlenetAppUrl()}/?authError=battlenet`);
    return;
  }
  if (!battlenetConfigured()) {
    finishAuth(res, started, route, 302, null, `${battlenetAppUrl()}/?authError=battlenet_unconfigured`);
    return;
  }
  const state = createBattlenetState();
  setBattlenetStateCookie(res, state, region);
  finishAuth(res, started, route, 302, null, buildAuthorizeUrl({ region, state }));
});

app.get("/api/auth/battlenet/callback", async (req, res) => {
  const started = Date.now();
  const route = "/api/auth/battlenet/callback";
  clearBattlenetStateCookie(res);
  const limited = blockedAuthAttempt(req, route);
  if (limited) {
    finishAuth(res, started, route, limited.status, limited.body, null, { retryAfter: limited.retryAfter });
    return;
  }
  try {
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const result = await signInWithBattlenet(db, {
      code,
      queryState: state,
      cookieHeader: req.headers?.cookie,
      req,
    });
    if (result.sessionToken) setSessionCookie(res, result.sessionToken);
    finishAuth(res, started, route, 302, null, result.redirect);
  } catch {
    finishAuth(res, started, route, 302, null, `${battlenetAppUrl()}/?authError=battlenet`);
  }
});

app.get("/api/auth/characters", async (req, res) => {
  const started = Date.now();
  const route = "/api/auth/characters";
  try {
    const result = await listUserCharacters(db, req);
    const characterCount = Array.isArray(result.body?.characters) ? result.body.characters.length : 0;
    finishAuth(res, started, route, result.status, result.body, null, { characterCount });
  } catch {
    finishAuth(res, started, route, 500, { error: "Internal server error" }, null, { characterCount: 0 });
  }
});

app.get("/api/auth/history", async (req, res) => {
  const started = Date.now();
  const route = "/api/auth/history";
  try {
    const user = await readSessionUser(db, req);
    if (!user) {
      finishAuth(res, started, route, 401, { error: "Not signed in" });
      return;
    }
    const history = await getUserHistory(db, user.id);
    finishAuth(res, started, route, 200, history);
  } catch {
    finishAuth(res, started, route, 500, { error: "Internal server error" });
  }
});

app.delete("/api/auth/history", async (req, res) => {
  const started = Date.now();
  const route = "/api/auth/history";
  try {
    const user = await readSessionUser(db, req);
    if (!user) {
      finishAuth(res, started, route, 401, { error: "Not signed in" });
      return;
    }
    await clearUserHistory(db, user.id);
    finishAuth(res, started, route, 200, { ok: true });
  } catch {
    finishAuth(res, started, route, 500, { error: "Internal server error" });
  }
});

app.post("/api/contact", async (req, res) => {
  const started = Date.now();
  try {
    await handleContact(req, res);
  } catch {
    if (!res.headersSent) res.status(500).json({ error: "Internal server error" });
  }
  log.info("contact_request", {
    route: "/api/contact",
    status: res.statusCode,
    ms: Math.round(Date.now() - started),
  });
});

app.get("/api/health", async (_req, res) => {
  const [simc, wowsims] = await Promise.all([getSimcVersion(), getWowsimVersion()]);
  try {
    const started = Date.now();
    await pool.query("SELECT 1");
    log.debug("db_check_ok", { ms: Math.round(Date.now() - started) });
    res.json({ status: "ok", db: "ok", simc, wowsims });
  } catch (err) {
    log.error("request_failed", { route: "/api/health", message: err.message });
    res.status(503).json({ status: "ok", db: "error", simc, wowsims });
  }
});

app.get("/api/search", async (req, res) => {
  const raw = req.query.q;
  const q = typeof raw === "string" ? raw.trim() : "";
  const rawGame = req.query.game;
  const game = typeof rawGame === "string" ? rawGame.trim() : "";

  if (!q) {
    res.status(400).json({ error: "Missing q" });
    return;
  }

  if (q.length > 500) {
    res.status(400).json({ error: "Question too long" });
    return;
  }

  if (!isGame(game)) {
    res.status(400).json({ error: "Invalid game" });
    return;
  }

  try {
    const started = Date.now();
    const results = await searchAppCorpus(pool, q, game, 3);
    const top = results[0];
    log.info("search_done", {
      ms: Math.round(Date.now() - started),
      result_count: results.length,
      top_similarity: top ? Number(top.similarity.toFixed(3)) : null,
    });
    res.json({ results });
  } catch (err) {
    log.error("request_failed", { route: "/api/search", message: err.message });
    res.status(500).json({ error: "Search failed" });
  }
});

app.post("/api/ask", (req, res) => {
  handleAsk(pool, req, res);
});

app.get("/api/character", async (req, res) => {
  const started = Date.now();
  const region = typeof req.query.region === "string" ? req.query.region.trim().toLowerCase() : "";
  const realm = typeof req.query.realm === "string" ? req.query.realm.trim() : "";
  const name = typeof req.query.name === "string" ? req.query.name.trim() : "";
  const rawGame = typeof req.query.game === "string" ? req.query.game.trim().toLowerCase() : "";
  const game = rawGame || "midnight";

  function finish(status, payload) {
    log.info("character_request", {
      route: "/api/character",
      region: isRegion(region) ? region : null,
      status,
      ms: Math.round(Date.now() - started),
    });
    res.status(status).json(payload);
  }

  const invalid = validateCharacterQuery({ region, realm, name, game });
  if (invalid) {
    finish(400, { error: invalid });
    return;
  }

  try {
    const character = await fetchCharacter({ region, realm, name, game });
    finish(200, character);
    rememberCharacterSearch(req, character);
  } catch (error) {
    if (error instanceof ForeverUnavailable) {
      finish(501, { error: "Forever character lookup isn't available yet" });
      return;
    }
    if (error instanceof CharacterNotFound) {
      finish(404, { error: "Character not found" });
      return;
    }
    if (error instanceof BlizzardFailure) {
      finish(502, { error: "Blizzard request failed" });
      return;
    }
    finish(502, { error: "Blizzard request failed" });
  }
});

app.get("/api/items/candidates", async (req, res) => {
  const started = Date.now();
  const region = typeof req.query.region === "string" ? req.query.region.trim().toLowerCase() : "";
  const realm = typeof req.query.realm === "string" ? req.query.realm.trim() : "";
  const name = typeof req.query.name === "string" ? req.query.name.trim() : "";
  const slot = typeof req.query.slot === "string" ? req.query.slot.trim() : "";
  const rawGame = typeof req.query.game === "string" ? req.query.game.trim().toLowerCase() : "";
  const game = rawGame || "midnight";

  function finish(status, payload, reason) {
    const candidateCount = Array.isArray(payload?.candidates) ? payload.candidates.length : 0;
    const details = {
      route: "/api/items/candidates",
      region: isRegion(region) ? region : null,
      status,
      ms: Math.round(Date.now() - started),
      candidateCount,
    };
    if (status === 502) details.reason = reason;
    log.info("items_candidates_request", details);
    res.status(status).json(payload);
  }

  if (!isGame(game)) {
    finish(400, { error: "Invalid game" });
    return;
  }
  const invalid = validateCharacterQuery({ region, realm, name, game });
  if (invalid) {
    finish(400, { error: invalid });
    return;
  }
  if (!isItemSlot(slot, game)) {
    finish(400, { error: "Invalid slot" });
    return;
  }

  try {
    const character = await fetchCharacter({ region, realm, name, game });
    if (game === "forever") {
      finish(200, selectForeverCandidates({ character, slot }));
      return;
    }
    if (typeof character.level !== "number" || character.level < 90) {
      finish(200, selectGearCandidates({ character, slot }));
      return;
    }
    const [catalog, specializations] = await Promise.all([
      fetchGearCatalog(region),
      fetchSpecializations(region),
    ]);
    const spec = findSpecialization(specializations, character.class, character.activeSpec);
    if (!spec) throw new BlizzardFailure();
    const result = selectGearCandidates({ character, catalog, slot, spec });
    try {
      await backfillCandidateIcons(
        catalog,
        result.candidates,
        (itemId) => fetchItemIconUrl(region, itemId),
      );
    } catch {
      // Icons are optional. The candidate list still returns when Blizzard has no icon.
    }
    finish(200, result);
  } catch (error) {
    const reason = error?.message || error?.name;
    if (error instanceof ForeverUnavailable) {
      finish(501, { error: "Forever character lookup isn't available yet" });
      return;
    }
    if (error instanceof CharacterNotFound) {
      finish(404, { error: "Character not found" });
      return;
    }
    finish(502, { error: "Blizzard request failed" }, reason);
  }
});

app.get("/api/items/preview", (req, res) => {
  handleItemPreview(req, res);
});

app.get("/api/enchants", (req, res) => {
  const result = readEnchantQuery(req.query, isItemSlot);
  log.info("enchants_request", {
    route: "/api/enchants",
    status: result.status,
  });
  res.status(result.status).json(result.body);
});

app.get("/api/sim/profile", async (req, res) => {
  const started = Date.now();
  const region = typeof req.query.region === "string" ? req.query.region.trim().toLowerCase() : "";
  const realm = typeof req.query.realm === "string" ? req.query.realm.trim() : "";
  const name = typeof req.query.name === "string" ? req.query.name.trim() : "";
  const rawGame = typeof req.query.game === "string" ? req.query.game.trim().toLowerCase() : "";
  const game = rawGame || "midnight";

  function finish(status, payload, asText = false) {
    log.info("sim_profile_request", {
      route: "/api/sim/profile",
      region: isRegion(region) ? region : null,
      status,
      ms: Math.round(Date.now() - started),
    });
    if (asText) {
      res.status(status).type("text/plain; charset=utf-8").send(payload);
      return;
    }
    res.status(status).json(payload);
  }

  if (game !== "midnight") {
    finish(400, { error: "Invalid game" });
    return;
  }

  const invalid = validateCharacterQuery({ region, realm, name, game });
  if (invalid) {
    finish(400, { error: invalid });
    return;
  }

  try {
    const character = await fetchCharacter({ region, realm, name, game });
    finish(200, buildSimcProfile(character), true);
  } catch (error) {
    if (error instanceof SimcProfileError) {
      finish(error.status, { error: error.message });
      return;
    }
    if (error instanceof CharacterNotFound) {
      finish(404, { error: "Character not found" });
      return;
    }
    if (error instanceof BlizzardFailure) {
      finish(502, { error: "Blizzard request failed" });
      return;
    }
    finish(502, { error: "Blizzard request failed" });
  }
});

function rememberCharacterSearch(req, character) {
  void readSessionUser(db, req)
    .then((user) => {
      if (!user) return null;
      return recordSearchHistory(db, user.id, character);
    })
    .catch(() => {
      // Search history is optional. The character response is already sent.
    });
}

app.post("/api/sim", async (req, res) => {
  const started = Date.now();
  const parsed = validateSimPost(req.body ?? {});

  function finish(status, payload, jobId = null) {
    log.info("sim_request", {
      route: "/api/sim",
      game: parsed.game === "midnight" || parsed.game === "forever" ? parsed.game : null,
      region: isRegion(parsed.region) ? parsed.region : null,
      status,
      ms: Math.round(Date.now() - started),
      jobId,
    });
    res.status(status).json(payload);
  }

  if (parsed.error) {
    finish(400, { error: parsed.error });
    return;
  }

  let userId = null;
  try {
    const user = await readSessionUser(db, req);
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  try {
    const { jobId } = startSim({
      region: parsed.region,
      realm: parsed.realm,
      name: parsed.name,
      game: parsed.game,
      userId,
      swaps: parsed.swaps,
    });
    finish(202, { jobId }, jobId);
  } catch (error) {
    if (error instanceof SimQueueFullError) {
      finish(429, { error: error.message });
      return;
    }
    finish(500, { error: "Internal server error" });
  }
});

app.get("/api/sim/:jobId", (req, res) => {
  const started = Date.now();
  const jobId = req.params.jobId;
  const job = getSimJob(jobId);

  log.info("sim_job_request", {
    route: "/api/sim/:jobId",
    game: job?.game === "midnight" || job?.game === "forever" ? job.game : null,
    region: job && isRegion(job.region) ? job.region : null,
    status: job ? 200 : 404,
    ms: Math.round(Date.now() - started),
    jobId,
  });

  if (!job) {
    res.status(404).json({ error: "Sim job not found" });
    return;
  }
  res.status(200).json(job.body);
});

app.get("/api/realms", async (req, res) => {
  const started = Date.now();
  const region = typeof req.query.region === "string" ? req.query.region.trim().toLowerCase() : "";

  function finish(status, payload) {
    log.info("realms_request", {
      route: "/api/realms",
      region: isRegion(region) ? region : null,
      status,
      ms: Math.round(Date.now() - started),
    });
    res.status(status).json(payload);
  }

  if (!isRegion(region)) {
    finish(400, { error: "Invalid region" });
    return;
  }

  try {
    const realms = await fetchRealms(region);
    finish(200, { realms });
  } catch {
    finish(502, { error: "Realm list isn't available right now" });
  }
});

mountMcpDoor(app);

app.use((err, req, res, next) => {
  if (err.type !== "entity.parse.failed") {
    next(err);
    return;
  }
  log.error("request_failed", { route: req.path, message: "Invalid JSON" });
  res.status(400).json({ error: "Invalid JSON" });
});

app.use((err, req, res, _next) => {
  log.error("request_failed", { route: req.path, message: err.message });
  res.status(500).json({ error: "Internal server error" });
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  log.info("server_started", { port });
});
