import "dotenv/config";
import cors from "cors";
import express from "express";
import pg from "pg";
import { log } from "./logger.js";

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

app.use((err, req, res, _next) => {
  log.error("request_failed", { route: req.path, message: err.message });
  res.status(500).json({ error: "Internal server error" });
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  log.info("server_started", { port });
});
