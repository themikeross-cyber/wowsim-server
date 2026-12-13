# Autonomy justification: unattended corpus cleanup

WoWsim99's governed cleanup chore (`scripts/run-corpus-cleanup.mjs`) runs as an unattended script because a 3,766-row pass is too large, too repetitive, and too easy to get wrong by hand. The script scans every row in `app_corpus_chunks` on Neon (3,766 rows on the live corpus behind production). It does not scan or rewrite `public_items`. It applies only deterministic formatting fixes and leaves every judgment call in the logbook for a human.

## Scope

- **Scan everything once.** One run reads `SELECT COUNT(*)::int FROM app_corpus_chunks` for `rows_before`, then every `id, source, chunk_index, content, game_version, section` row in id order. The same count after the pass becomes `rows_after`.
- **Auto-fix only what is mechanical.** The script may rewrite a section label for collapsed whitespace, a unique case-only heading match, a one-character typo against that chunk's only heading, or a blank section that contains exactly one markdown heading. It never edits `content`, embeddings, `source`, or `game_version`.
- **Flag duplicates; do not merge them.** Exact-content duplicate groups are logged with the section label and the sibling ids. Distinct Midnight armor-slot headings that share a body stay in the table.
- **Propose, do not guess.** Stale `WowSim` names, truncated labels, garbled noise such as `##~!@@`, empty content, and source/game_version mismatches are proposed or flagged for human review. A garbled label is never rewritten.
- **No deletes.** The module exports `updateChunkSection`, `flagChunk`, and `proposeChunkRename`. There is no delete function. Finished runs always record `deleted: 0`.

Hand-walking 3,766 rows would miss those rules, mix Forever and Midnight, or tempt a "just delete the dupes" shortcut that AGENTS.md forbids. The script is the only way to apply the same policy every time.

## Guardrails and kill switch

- **Manual on demand, no cron yet.** The chore is started by hand today. There is no scheduler. The only entry point is `npm run chore:cleanup` / `node scripts/run-corpus-cleanup.mjs`. Stopping a run is an immediate process kill (`Ctrl+C`) or removing `DATABASE_URL`.
- **`--dry-run` / `--apply` and `CORPUS_CLEANUP_ENABLED=false` are not in the script yet.** Those flags and the env kill switch are planned before any scheduled cron trigger is turned on.
- **Credentials fail closed.** Missing `DATABASE_URL` prints `DATABASE_URL is not set` and stops. A bad URL or refused connection prints `Database request failed` plus `error.code` only. The connection string is never logged.
- **Structured audit logbook.** Each run appends JSONL (filed from the production pass as `docs/evidence/corpus-cleanup-audit.jsonl`):
  - `run_started` with `trigger` and `rows_before`
  - one object per row action (flag, propose, or the rare formatting update)
  - `run_finished` with `rows_after`, `checked`, `updated`, `flagged`, `proposed`, and `deleted: 0`
- **Verified stop on a kill.** A mid-run process kill left complete log lines and matching database sections; no row was half-written.

The unattended job is the safe path: it is bounded, logged, reversible at the row level, and unable to delete the corpus even if the scheduler fires while nobody is watching.
