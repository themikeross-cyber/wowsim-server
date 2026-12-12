import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pino from "pino";

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  base: undefined,
  timestamp: () => `,"timestamp":${JSON.stringify(new Date().toISOString())}`,
  formatters: {
    level(label) {
      return { level: label };
    },
  },
});

function write(level, event, details) {
  if (details === undefined) {
    logger[level]({ event });
    return;
  }

  logger[level]({ event, details });
}

export const log = {
  debug(event, details) {
    write("debug", event, details);
  },
  info(event, details) {
    write("info", event, details);
  },
  warn(event, details) {
    write("warn", event, details);
  },
  error(event, details) {
    write("error", event, details);
  },
};

function choreLogbookPath() {
  const override = process.env.CHORE_LOGBOOK_PATH;
  if (typeof override === "string" && override.trim()) return override.trim();
  return join(dirname(fileURLToPath(import.meta.url)), "..", "logs", "chore-logbook.log");
}

function logbookTimestamp() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

function showLogbookValue(value) {
  return String(value ?? "").replace(/\r?\n/g, " ").replace(/"/g, "'");
}

function logbookLine({ timestamp, record, field, before, after, action, reason, proposed, author }) {
  const parts = [
    timestamp,
    record,
    `${field}: "${showLogbookValue(before)}" -> "${showLogbookValue(after)}"`,
  ];
  if (action === "flagged" || action === "rename_proposed_not_applied") {
    parts.push(action);
    if (proposed !== undefined) parts.push(`proposed: "${showLogbookValue(proposed)}"`);
    if (reason !== undefined) parts.push(`reason: "${showLogbookValue(reason)}"`);
  }
  parts.push(author);
  return parts.join("  ");
}

export function logChoreTouch({
  record,
  field,
  before,
  after,
  action,
  reason,
  proposed,
  author = "chore-run",
} = {}) {
  const details = { record, field, before, after, action, author };
  if (reason !== undefined) details.reason = reason;
  if (proposed !== undefined) details.proposed = proposed;
  log.info("chore.touch", details);
  const logbookPath = choreLogbookPath();
  mkdirSync(dirname(logbookPath), { recursive: true });
  appendFileSync(logbookPath, `${logbookLine({
    timestamp: logbookTimestamp(),
    record,
    field,
    before,
    after,
    action,
    reason,
    proposed,
    author,
  })}\n`, "utf8");
}
