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

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "ok" });
  } catch {
    res.status(503).json({ status: "ok", db: "error" });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  log.info("server_started", { port });
});
