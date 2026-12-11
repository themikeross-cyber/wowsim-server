# AGENTS.md

Standing rules for any AI working on WoWsim99's data or code.

## MAY DO ALONE (reversible)

- Fix obvious typos and inconsistent casing or spacing in section labels in app_corpus_chunks.
- Fill a blank section label only when the exact heading appears in that chunk's content.
- Write reports of what was checked, changed, and flagged.

## ASK FIRST (propose in the report, never apply)

- Renaming any source identifier, file, function, or route.
- Changing a chunk's game_version between forever and midnight.
- Merging suspected duplicate chunks.
- Any change to src/, drizzle/, dependencies, or the Dockerfile.

## NEVER

- Never delete any row from app_corpus_chunks or document_chunks, however broken; flag it instead.
- Never modify embedding vectors or chunk content.
- Never read, print, log, or copy .env files, atlas-credentials.env, DATABASE_URL, API keys, or client secrets.
- Never run anything against production (api.wowsim99.app or Render).
- Never mix Forever and Midnight data, or commit scratch scripts (_*.mjs).

## ALWAYS

- Run npm test before reporting a task complete and include the result.
- End every task with a report listing every change (before and after) and every judgment call or flag.
- Show the full diff, not a summary.
