const STATE_CHANGING = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const DEFAULT_APP_URL = "https://www.wowsim99.app";

function originOf(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed === "null") return null;
  try {
    return new URL(trimmed).origin;
  } catch {
    return null;
  }
}

export function allowedFrontendOrigins() {
  const origins = new Set();
  const addList = (value) => {
    if (typeof value !== "string") return;
    for (const part of value.split(",")) {
      const origin = originOf(part.trim().replace(/\/+$/, ""));
      if (origin) origins.add(origin);
    }
  };
  addList(process.env.APP_URL || DEFAULT_APP_URL);
  addList(process.env.CLIENT_ORIGIN);
  return origins;
}

function headerValue(req, name) {
  if (typeof req.get === "function") {
    const fromGetter = req.get(name);
    if (typeof fromGetter === "string" && fromGetter.length > 0) return fromGetter;
  }
  const headers = req.headers ?? {};
  const direct = headers[name] ?? headers[name.toLowerCase()];
  return typeof direct === "string" ? direct : null;
}

export function requestSourceOrigin(req) {
  const origin = originOf(headerValue(req, "origin"));
  if (origin) return origin;
  return originOf(headerValue(req, "referer") ?? headerValue(req, "referrer"));
}

export function securityHeaders(_req, res, next) {
  res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
  res.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
}

export function authNoStore(req, res, next) {
  const path = req.path || "";
  if (path.startsWith("/api/auth/")) {
    res.set("Cache-Control", "no-store");
    res.set("Pragma", "no-cache");
  }
  next();
}

function requiresOriginGuard(path, method) {
  if (!STATE_CHANGING.has(method)) return false;
  return path.startsWith("/api/auth/") || path === "/api/contact";
}

export function authOriginGuard(req, res, next) {
  const path = req.path || "";
  const method = String(req.method || "GET").toUpperCase();
  if (!requiresOriginGuard(path, method)) {
    next();
    return;
  }
  const origin = requestSourceOrigin(req);
  if (!origin || !allowedFrontendOrigins().has(origin)) {
    res.status(403).json({ error: "Forbidden origin" });
    return;
  }
  next();
}

export function setRetryAfter(res, seconds) {
  const value = Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : 900;
  res.set("Retry-After", String(value));
}
