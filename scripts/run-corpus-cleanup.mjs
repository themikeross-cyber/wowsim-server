import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import dotenv from "dotenv";
import pg from "pg";
import { flagChunk, proposeChunkRename, updateChunkSection } from "../src/corpusCleanup.js";

const { Pool } = pg;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readRowsSql = `SELECT id, source, chunk_index, content, game_version, section
FROM app_corpus_chunks
ORDER BY id`;
export const countChunksSql = "SELECT COUNT(*)::int FROM app_corpus_chunks";

function choreLogbookPath() {
  const override = process.env.CHORE_LOGBOOK_PATH;
  if (typeof override === "string" && override.trim()) return override.trim();
  return join(root, "logs", "chore-logbook.log");
}

function logbookTimestamp() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

function appendLogbookLine(parts) {
  const logbookPath = choreLogbookPath();
  mkdirSync(dirname(logbookPath), { recursive: true });
  appendFileSync(logbookPath, `${[logbookTimestamp(), ...parts].join("  ")}\n`, "utf8");
}

export function writeChoreRunStarted({ trigger = "manual", rowsBefore } = {}) {
  appendLogbookLine(["run_started", `trigger: ${trigger}`, `rows_before: ${rowsBefore}`]);
}

export function writeChoreRunFinished({
  rowsAfter,
  checked,
  updated,
  flagged,
  proposed,
  deleted = 0,
} = {}) {
  appendLogbookLine([
    "run_finished",
    `rows_after: ${rowsAfter}`,
    `checked: ${checked}`,
    `updated: ${updated}`,
    `flagged: ${flagged}`,
    `proposed: ${proposed}`,
    `deleted: ${deleted}`,
  ]);
}

async function countCorpusChunks(client) {
  const result = await client.query(countChunksSql);
  const row = result.rows[0] ?? {};
  return Number(Object.values(row)[0] ?? 0);
}

function headingsIn(content) {
  const headings = [];
  let inFence = false;
  for (const line of String(content ?? "").replace(/\r\n/g, "\n").split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const heading = match[2].trim();
    if (heading && !headings.includes(heading)) headings.push(heading);
  }
  return headings;
}

function collapsed(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function editDistance(left, right) {
  const a = [...left];
  const b = [...right];
  if (Math.abs(a.length - b.length) > 1) return 2;
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + cost);
      previous = current;
    }
  }
  return row[b.length];
}

function renamedWowSim(value) {
  const text = String(value ?? "");
  if (!text.includes("WowSim")) return null;
  const proposed = text.replace(/WowSim99|WowSim/g, "WoWsim99");
  return proposed === text ? null : proposed;
}

function versionMismatch(row) {
  const source = String(row.source ?? "").replace(/\\/g, "/").toLowerCase();
  const version = String(row.game_version ?? "");
  const midnight = source.includes("/midnight/") || source.includes("retail-midnight");
  const forever = source.includes("/forever/") || source.includes("forever-classic");
  if (version === "forever" && midnight && !forever) {
    return "source path names Midnight while game_version is forever";
  }
  if (version === "midnight" && forever && !midnight) {
    return "source path names Forever while game_version is midnight";
  }
  return "";
}

function isGarbledSection(value) {
  const text = String(value ?? "");
  if (text.trim() === "") return false;
  for (const char of text) {
    const code = char.codePointAt(0);
    if (code <= 0x1f || (code >= 0x7f && code <= 0x9f)) return true;
  }
  if (!/[A-Za-z]/.test(text)) return true;
  const compact = [...text].filter((char) => !/\s/u.test(char));
  if (compact.length === 0) return false;
  const noise = compact.filter((char) => !/[A-Za-z0-9]/.test(char)).length;
  return noise > compact.length / 2;
}

function truncatedHeading(section, headings) {
  const label = collapsed(section);
  if (label.length < 4) return "";
  const longer = headings.filter((heading) => heading.startsWith(label) && heading.length > label.length);
  if (longer.length !== 1) return "";
  const next = longer[0].charAt(label.length);
  if (next === " " || next === ":" || next === "-" || next === "(") return "";
  return longer[0];
}

function sectionEdits(row) {
  const section = String(row.section ?? "");
  const headings = headingsIn(row.content);
  const trimmed = collapsed(section);
  const stale = renamedWowSim(section);
  if (stale != null) {
    return [{
      type: "propose",
      field: "section",
      before: section,
      proposed: stale,
      reason: "stale WowSim name",
    }];
  }
  if (trimmed === "") {
    if (headings.length === 1) {
      return [{ type: "update", after: headings[0] }];
    }
    return [{
      type: "flag",
      field: "section",
      before: section,
      reason: headings.length === 0
        ? "blank section without a heading"
        : "blank section without a single exact heading",
    }];
  }
  if (isGarbledSection(section)) {
    return [{
      type: "flag",
      field: "section",
      before: section,
      reason: "unreadable or garbled section label - skipped without guessing",
    }];
  }
  const cutOff = truncatedHeading(section, headings);
  if (cutOff) {
    return [{
      type: "flag",
      field: "section",
      before: section,
      reason: `truncated label; full heading is "${cutOff}"`,
    }];
  }
  const caseMatches = headings.filter((heading) => collapsed(heading).toLowerCase() === trimmed.toLowerCase());
  if (caseMatches.length === 1 && caseMatches[0] !== section) {
    return [{ type: "update", after: caseMatches[0] }];
  }
  if (headings.length === 1 && editDistance(trimmed.toLowerCase(), collapsed(headings[0]).toLowerCase()) === 1 && headings[0] !== section) {
    return [{ type: "update", after: headings[0] }];
  }
  if (trimmed !== section) {
    return [{ type: "update", after: trimmed }];
  }
  return [];
}

export function planCorpusCleanup(rows) {
  const actions = [];
  for (const row of rows) {
    const content = String(row.content ?? "");
    if (content.trim() === "") {
      actions.push({
        type: "flag",
        id: row.id,
        field: "content",
        before: content,
        reason: "empty content",
      });
    }
    const mismatch = versionMismatch(row);
    if (mismatch) {
      actions.push({
        type: "flag",
        id: row.id,
        field: "game_version",
        before: row.game_version,
        reason: mismatch,
      });
    }
    const sourceRename = renamedWowSim(row.source);
    if (sourceRename != null) {
      actions.push({
        type: "propose",
        id: row.id,
        field: "source",
        before: row.source,
        proposed: sourceRename,
        reason: "stale WowSim name",
      });
    }
    for (const edit of sectionEdits(row)) {
      actions.push({ ...edit, id: row.id });
    }
  }

  const groups = new Map();
  for (const row of rows) {
    const content = String(row.content ?? "");
    if (content === "") continue;
    const ids = groups.get(content) ?? [];
    ids.push(row.id);
    groups.set(content, ids);
  }
  for (const ids of groups.values()) {
    if (ids.length < 2) continue;
    const listed = ids.join(", ");
    for (const id of ids) {
      const row = rows.find((item) => item.id === id);
      actions.push({
        type: "flag",
        id,
        field: "section",
        before: row?.section ?? "",
        reason: `exact-content duplicate group: ${listed}`,
      });
    }
  }
  return actions;
}

export async function applyCorpusCleanup(client, rows, author = "chore-run") {
  const applied = [];
  for (const action of planCorpusCleanup(rows)) {
    if (action.type === "update") {
      applied.push(await updateChunkSection(client, { id: action.id, after: action.after, author }));
      continue;
    }
    if (action.type === "propose") {
      applied.push(proposeChunkRename({
        id: action.id,
        field: action.field,
        before: action.before,
        proposed: action.proposed,
        reason: action.reason,
        author,
      }));
      continue;
    }
    applied.push(flagChunk({
      id: action.id,
      field: action.field,
      before: action.before,
      reason: action.reason,
      author,
    }));
  }
  return {
    checked: rows.length,
    touches: applied,
  };
}

function touchCounts(touches) {
  return {
    updated: touches.filter((touch) => touch.action === "updated").length,
    flagged: touches.filter((touch) => touch.action === "flagged").length,
    proposed: touches.filter((touch) => touch.action === "rename_proposed_not_applied").length,
    deleted: 0,
  };
}

export async function runCorpusCleanupLogged(client, author = "chore-run") {
  const rowsBefore = await countCorpusChunks(client);
  writeChoreRunStarted({ trigger: "manual", rowsBefore });
  const result = await client.query(readRowsSql);
  const summary = await applyCorpusCleanup(client, result.rows, author);
  const counts = touchCounts(summary.touches);
  const rowsAfter = await countCorpusChunks(client);
  writeChoreRunFinished({
    rowsAfter,
    checked: summary.checked,
    ...counts,
  });
  return {
    ...summary,
    rowsBefore,
    rowsAfter,
    ...counts,
  };
}

function reportBody(summary) {
  const lines = [
    `# Corpus cleanup ${new Date().toISOString().slice(0, 10)}`,
    "",
    `Checked ${summary.checked} rows.`,
    "",
    "## Changes",
    "",
  ];
  const updates = summary.touches.filter((touch) => touch.action === "updated");
  if (updates.length === 0) lines.push("No section labels were changed.");
  for (const touch of updates) {
    lines.push(`- ${touch.record} ${touch.field}: "${touch.before}" -> "${touch.after}" (${touch.author})`);
  }
  lines.push("", "## Flags and proposed renames", "");
  const held = summary.touches.filter((touch) => touch.action !== "updated");
  if (held.length === 0) lines.push("No rows were flagged or proposed.");
  for (const touch of held) {
    const proposed = touch.proposed === undefined ? "" : ` proposed "${touch.proposed}"`;
    lines.push(`- ${touch.record} ${touch.field} ${touch.action}: "${touch.before}" -> "${touch.after}"${proposed}. ${touch.reason} (${touch.author})`);
  }
  lines.push("");
  return lines.join("\n");
}

function databaseFailure(error) {
  console.error("Database request failed");
  if (error && typeof error === "object" && error.code) console.error(error.code);
}

async function main() {
  dotenv.config({ path: join(root, ".env"), quiet: true });
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set");
    return 1;
  }
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true,
  });
  pool.on("error", () => {});
  const client = await pool.connect();
  try {
    const summary = await runCorpusCleanupLogged(client);
    const reportPath = join(root, "reports", `corpus-cleanup-${new Date().toISOString().slice(0, 10)}.md`);
    mkdirSync(dirname(reportPath), { recursive: true });
    writeFileSync(reportPath, reportBody(summary), "utf8");
    console.log(`Checked ${summary.checked} rows. Updated ${summary.updated}. Flagged ${summary.flagged}. Proposed ${summary.proposed}.`);
    console.log(reportPath);
    return 0;
  } catch (error) {
    databaseFailure(error);
    return 1;
  } finally {
    client.release();
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main();
}
