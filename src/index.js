import "dotenv/config";
import cors from "cors";
import express from "express";
import pg from "pg";
import { log } from "./logger.js";
import { searchCorpus } from "./search.js";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: true,
});

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN }));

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

app.get("/api/health", async (_req, res) => {
  try {
    const started = Date.now();
    await pool.query("SELECT 1");
    log.debug("db_check_ok", { ms: Math.round(Date.now() - started) });
    res.json({ status: "ok", db: "ok" });
  } catch (err) {
    log.error("request_failed", { route: "/api/health", message: err.message });
    res.status(503).json({ status: "ok", db: "error" });
  }
});

app.get("/api/search", async (req, res) => {
  const raw = req.query.q;
  const q = typeof raw === "string" ? raw.trim() : "";

  if (!q) {
    res.status(400).json({ error: "Missing q" });
    return;
  }

  if (q.length > 500) {
    res.status(400).json({ error: "Question too long" });
    return;
  }

  try {
    const started = Date.now();
    const results = await searchCorpus(pool, q, 3);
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

app.use((err, req, res, _next) => {
  log.error("request_failed", { route: req.path, message: err.message });
  res.status(500).json({ error: "Internal server error" });
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  log.info("server_started", { port });
});
