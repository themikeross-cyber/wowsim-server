# Corpus cleanup

Audit and clean metadata in WoWsim99's `app_corpus_chunks` table. Do not run this chore until it is assigned.

1. Read AGENTS.md first and follow every rule.
2. Inspect every row in app_corpus_chunks once.
3. Apply only these fixes alone: fix obvious typos and inconsistent casing or spacing in section labels, and fill a blank section label only when the exact heading appears in that chunk's content.
4. Flag everything else without editing it: suspected wrong game_version (forever vs midnight), suspected duplicate chunks, stale "WowSim" names, blank section labels with no clear heading in content, and broken or empty rows.
5. Write reports/corpus-cleanup-YYYY-MM-DD.md listing every row checked, every change made (chunk id, before, after), and every flag or proposed rename with its reason.

## Chore-specific limits

- Only section labels may be edited; propose any source rename in the report and never apply it.
- Never modify embedding vectors or chunk content.
- Never delete any row.

## Done

Done means: every row in app_corpus_chunks checked once, reports/corpus-cleanup-YYYY-MM-DD.md written with every change and every judgment call, npm test passes, and nothing outside AGENTS.md's allowed tier touched.
