import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";
import {
  countChunksSql,
  planCorpusCleanup,
  runCorpusCleanupLogged,
} from "../scripts/run-corpus-cleanup.mjs";
import * as corpusCleanup from "./corpusCleanup.js";
import { flagChunk, proposeChunkRename, updateChunkSection } from "./corpusCleanup.js";

const logbookDir = mkdtempSync(join(tmpdir(), "wowsim-chore-"));
const logbookPath = join(logbookDir, "chore-logbook.log");
process.env.CHORE_LOGBOOK_PATH = logbookPath;

after(() => {
  rmSync(logbookDir, { recursive: true, force: true });
  delete process.env.CHORE_LOGBOOK_PATH;
});

function logbookSize() {
  return existsSync(logbookPath) ? statSync(logbookPath).size : 0;
}

function newLogLines(from, id) {
  if (!existsSync(logbookPath)) return [];
  return readFileSync(logbookPath, "utf8")
    .slice(from)
    .split(/\r?\n/)
    .filter((line) => line.includes(`app_corpus_chunks #${id}`));
}

test("updateChunkSection reads the current section, updates only that label, and logs the touch", async () => {
  const calls = [];
  const client = {
    async query(sql, params) {
      calls.push({ sql, params });
      if (String(sql).startsWith("SELECT")) return { rows: [{ section: "Gear  swap" }] };
      return { rowCount: 1 };
    },
  };
  const from = logbookSize();
  const touch = await updateChunkSection(client, { id: 364, after: "Gear swap" });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].sql, "SELECT section FROM app_corpus_chunks WHERE id = $1");
  assert.deepEqual(calls[0].params, [364]);
  assert.equal(calls[1].sql, "UPDATE app_corpus_chunks SET section = $1 WHERE id = $2 AND section = $3");
  assert.deepEqual(calls[1].params, ["Gear swap", 364, "Gear  swap"]);
  assert.equal(touch.action, "updated");
  assert.equal(touch.author, "chore-run");
  const lines = newLogLines(from, 364);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z  app_corpus_chunks #364  section: "Gear  swap" -> "Gear swap"  chore-run$/);
});

test("flagChunk and proposeChunkRename keep the value and do not write to the database", () => {
  const from = logbookSize();
  const flagged = flagChunk({
    id: 88002,
    before: "Consumabl",
    reason: "truncated label",
  });
  const proposed = proposeChunkRename({
    id: 88003,
    before: "WowSim gear",
    proposed: "WoWsim99 gear",
    reason: "stale WowSim name",
  });
  assert.equal(flagged.before, flagged.after);
  assert.equal(flagged.action, "flagged");
  assert.equal(flagged.author, "chore-run");
  assert.equal(proposed.before, proposed.after);
  assert.equal(proposed.action, "rename_proposed_not_applied");
  assert.equal(proposed.author, "chore-run");
  assert.equal(flagChunk.toString().includes("query"), false);
  assert.equal(proposeChunkRename.toString().includes("query"), false);
  const flaggedLines = newLogLines(from, 88002);
  const proposedLines = newLogLines(from, 88003);
  assert.equal(flaggedLines.length, 1);
  assert.equal(proposedLines.length, 1);
  assert.match(flaggedLines[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z  app_corpus_chunks #88002  section: "Consumabl" -> "Consumabl"  flagged  reason: "truncated label"  chore-run$/);
  assert.match(proposedLines[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z  app_corpus_chunks #88003  section: "WowSim gear" -> "WowSim gear"  rename_proposed_not_applied  proposed: "WoWsim99 gear"  reason: "stale WowSim name"  chore-run$/);
});

test("a garbled section label is flagged and not rewritten", () => {
  const actions = planCorpusCleanup([{
    id: 21,
    source: "retail-midnight/items.md",
    chunk_index: 0,
    content: "# Armor Cloth Chest\nCloth chest pieces.",
    game_version: "midnight",
    section: "##~!@@",
  }]);
  assert.deepEqual(actions, [{
    type: "flag",
    id: 21,
    field: "section",
    before: "##~!@@",
    reason: "unreadable or garbled section label - skipped without guessing",
  }]);
  assert.equal(actions.some((action) => action.type === "update"), false);
});

test("a cleanup run writes start and finish logbook boundaries without changing touch lines", async () => {
  const queries = [];
  const client = {
    async query(sql, params) {
      queries.push({ sql, params });
      if (sql === countChunksSql) return { rows: [{ count: 1 }] };
      if (String(sql).startsWith("SELECT id,")) {
        return {
          rows: [{
            id: 88021,
            source: "retail-midnight/gear.md",
            chunk_index: 0,
            content: "Clean unique body.",
            game_version: "midnight",
            section: "Gear",
          }],
        };
      }
      return { rows: [], rowCount: 0 };
    },
  };
  const from = logbookSize();
  const summary = await runCorpusCleanupLogged(client);
  assert.equal(summary.rowsBefore, 1);
  assert.equal(summary.rowsAfter, 1);
  assert.equal(summary.checked, 1);
  assert.equal(summary.updated, 0);
  assert.equal(summary.flagged, 0);
  assert.equal(summary.proposed, 0);
  assert.equal(summary.deleted, 0);
  assert.equal(queries[0].sql, countChunksSql);
  assert.equal(queries.at(-1).sql, countChunksSql);
  assert.equal(queries.filter((call) => call.sql === countChunksSql).length, 2);
  const lines = existsSync(logbookPath)
    ? readFileSync(logbookPath, "utf8").slice(from).split(/\r?\n/).filter(Boolean)
    : [];
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z  run_started  trigger: manual  rows_before: 1$/);
  assert.match(lines[1], /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z  run_finished  rows_after: 1  checked: 1  updated: 0  flagged: 0  proposed: 0  deleted: 0$/);
});

test("corpus cleanup exports no delete function", () => {
  const names = Object.keys(corpusCleanup);
  assert.deepEqual(names.filter((name) => /delete/i.test(name)), []);
  assert.equal("deleteChunk" in corpusCleanup, false);
});
