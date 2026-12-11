# WowSim API server

WowSim is a World of Warcraft armory and sim companion. It has a Midnight armory (realm and name) and a WoW Forever armory (name only), plus a grounded Ask assistant that answers from a curated corpus with citations and refuses off-corpus questions.

## Live links

- Webapp: https://wowsim-webapp.onrender.com
- API: https://wowsim-server.onrender.com
- Webapp repo: https://github.com/themikeross-cyber/wowsim-webapp

## Features

- Character lookup for Midnight (region, realm, and name) and Forever (region and name): `GET /api/character`
- Season gear candidates for one Midnight slot: `GET /api/items/candidates`
- SimulationCraft input profile for a fetched Midnight character, with no sim run: `GET /api/sim/profile`
- One Midnight sim at a time, started and polled by job id: `POST /api/sim`, `GET /api/sim/:jobId`
- Realm list, cached in memory for 24 hours: `GET /api/realms`
- Semantic search over the game corpus: `GET /api/search`
- Grounded Ask from that corpus, with a citation or a refusal: `POST /api/ask`
- Email sign-up, verification, and login: `POST /api/auth/register`, `GET /api/auth/verify-email`, `POST /api/auth/login`, `POST /api/auth/resend-verification`
- Battle.net sign-in and saved characters: `GET /api/auth/battlenet`, `GET /api/auth/battlenet/callback`, `GET /api/auth/characters`
- Signed-in search and sim history: `GET /api/auth/history`, `DELETE /api/auth/history`
- Optional account session: `GET /api/auth/me`, `POST /api/auth/logout`

## API reference

`game` on search and ask must be exactly `forever` or `midnight`. On character lookup, the sim profile route, and the sim job route it is lowercased, and it defaults to `midnight` when omitted. The sim profile route accepts only `midnight`. The sim job route accepts `midnight` and `forever`. Gear candidates are Midnight only and do not take `game`. `region` is `us` or `eu`.

| Method | Path | Parameters | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | None | `200` `{ status: "ok", db: "ok", simc, wowsims }` | `503` `{ status: "ok", db: "error", simc, wowsims }` |
| GET | `/api/auth/me` | Cookie `wowsim_session` when signed in | `200` `{ user }`. `user` is `{ id, email, emailVerified, battleTag, hasBattlenet }`, or `null` when signed out. | `500` `{ error: "Internal server error" }` |
| POST | `/api/auth/logout` | Cookie `wowsim_session` when a session exists | `200` `{ ok: true }`. Deletes the matching session row when one is present, then clears the cookie. | `500` `{ error: "Internal server error" }` |
| DELETE | `/api/auth/account` | Cookie `wowsim_session` | `200` `{ ok: true }`. Deletes the user. Sessions, verification tokens, Battle.net accounts, and history rows are removed by `ON DELETE CASCADE`, then the `wowsim_session` cookie is cleared. `Cache-Control: no-store`. | `401` `{ error: "Not signed in" }`. `403` `{ error: "Forbidden origin" }`. `500` `{ error: "Internal server error" }` |
| POST | `/api/auth/register` | JSON `{ email, password }`. Password is 10 to 128 characters. | `201` `{ ok: true, message: "Check your email to verify your account" }` whether or not that email is already registered. | `400` `{ error: "Invalid email" }` or `{ error: "Password must be 10 to 128 characters" }`. `403` `{ error: "Forbidden origin" }`. `429` `{ error: "Too many attempts, try again later" }` with `Retry-After`. `503` `{ error: "Email sign-up is not configured yet" }` |
| GET | `/api/auth/verify-email` | Query `token` | `302` to `{APP_URL}/?verified=1`. Sets the `wowsim_session` cookie. | `302` to `{APP_URL}/?verifyError=invalid` when the token is missing or expired. `429` `{ error: "Too many attempts, try again later" }` |
| POST | `/api/auth/login` | JSON `{ email, password }` | `200` `{ user }` with the same user shape as `GET /api/auth/me`. Sets the `wowsim_session` cookie. | `400` `{ error: "Invalid email" }` or `{ error: "Password must be at most 128 characters" }`. `401` `{ error: "Invalid email or password" }`. `403` `{ error: "Please verify your email before signing in", code: "EMAIL_NOT_VERIFIED" }` only after the password matches, or `{ error: "Forbidden origin" }`. `429` `{ error: "Too many attempts, try again later" }` with `Retry-After` |
| POST | `/api/auth/resend-verification` | JSON `{ email }` | `200` `{ ok: true, message: "If that account exists and is unverified, a new verification email was sent" }` | `429` `{ error: "Too many attempts, try again later" }` |
| GET | `/api/auth/battlenet` | Query `region` (`us` or `eu`, default `us`) | `302` to Battle.net authorize. Sets a 10-minute `wowsim_bnet_state` cookie. | `302` to `{APP_URL}/?authError=battlenet_unconfigured` when the Blizzard client or `AUTH_TOKEN_SECRET` is missing. `302` to `{APP_URL}/?authError=battlenet` for any other region. |
| GET | `/api/auth/battlenet/callback` | Query `code` and `state` from Battle.net | `302` to `{APP_URL}/?signedIn=battlenet`. Sets the `wowsim_session` cookie and clears `wowsim_bnet_state`. | `302` to `{APP_URL}/?authError=battlenet` when the code is missing, the state does not match, or Battle.net rejects the sign-in. |
| GET | `/api/auth/characters` | Cookie `wowsim_session` | `200` `{ connected: true, region, characters }` for a linked Battle.net account. Each character is `{ name, realm, realmSlug, level, className, faction, region, game }`, where `game` is `midnight` or `forever`, sorted by level, then name. A Forever character also includes `characterSlug`, the decoded last path segment of `character.character.href`, or `null` when that link is missing. Midnight and Forever profiles are loaded together. A Forever 404 is an empty Forever list. No linked account: `200` `{ connected: false, characters: [] }`. | `401` `{ error: "Not signed in" }`. `401` `{ error: "Battle.net session expired, sign in again", code: "BATTLENET_EXPIRED" }` when the stored token is expired or either profile request returns 401. `502` `{ error: "Could not load Battle.net characters" }` |
| GET | `/api/auth/history` | Cookie `wowsim_session` | `200` `{ searches, sims }`. Each list is newest-first and holds at most 25 rows. A search is `{ id, game, region, realm, name, className, level, searchedAt }`. A sim is `{ id, game, region, realm, name, spec, dps, hps, engine, engineVersion, iterations, createdAt }`. | `401` `{ error: "Not signed in" }`. `500` `{ error: "Internal server error" }` |
| DELETE | `/api/auth/history` | Cookie `wowsim_session` | `200` `{ ok: true }`. Deletes that user's search and sim history. | `401` `{ error: "Not signed in" }`. `500` `{ error: "Internal server error" }` |
| POST | `/api/contact` | JSON `{ name, email, message, website }`. `name` is 1 to 100 characters, `email` is a valid address up to 254 characters, and `message` is 10 to 2000 characters. `website` is a hidden honeypot. | `200` `{ ok: true }`. Sends the message through Resend to `CONTACT_TO_EMAIL` with `reply_to` set to the sender. A non-empty honeypot returns the same `200` and sends nothing. | `400` `{ error: "Name must be 1 to 100 characters" }`, `{ error: "Invalid email" }`, or `{ error: "Message must be 10 to 2000 characters" }`. `403` `{ error: "Forbidden origin" }`. `429` `{ error: "Too many messages, try again later" }` with `Retry-After`. `502` `{ error: "Could not send message" }`. `503` `{ error: "Contact form is not configured" }` |
| GET | `/api/search` | Query `q` (required, trimmed, at most 500 characters) and `game` (`forever` or `midnight`) | `200` `{ results }`. Up to 3 rows from `app_corpus_chunks` for that game. Each result is `{ source, section, content, similarity }`. | `400` `{ error: "Missing q" }`, `{ error: "Question too long" }`, or `{ error: "Invalid game" }`. `500` `{ error: "Search failed" }` |
| POST | `/api/ask` | JSON body `question` (required, trimmed, at most 500 characters) and `game` (`forever` or `midnight`) | `200` `{ answer, source }`. `source` is `{ document, section }` from the cited excerpt, or `null`. If the corpus has no answer, `answer` is exactly `I don't know` and `source` is `null`. | `400` `{ error: "Missing question" }`, `{ error: "Question too long" }`, `{ error: "Invalid game" }`, or `{ error: "Invalid JSON" }`. `500` `{ error: "Ask failed" }` |
| GET | `/api/character` | Query `region` (`us` or `eu`), `realm` (required for Midnight), `name`, and `game` (`forever` or `midnight`, default `midnight`) | `200` character JSON: `name`, `level`, `race`, `class`, `activeSpec`, `specs`, `game`, `region`, `realm`, `talentLoadout`, `averageItemLevel`, `items`, `stats`, `renderUrl`. Forever characters also include `characterSlug`, `foreverTalents`, and `professions`. A valid `wowsim_session` records the lookup after the response is sent. A history failure still returns the character. | `400` `{ error }` with `Invalid region`, `Invalid game`, `Missing realm`, `Invalid realm`, `Missing name`, or `Invalid name`. `404` `{ error: "Character not found" }`. `501` `{ error: "Forever character lookup isn't available yet" }`. `502` `{ error: "Blizzard request failed" }` |
| GET | `/api/items/candidates` | Query `region` (`us` or `eu`), `realm`, `name`, and `slot` (an item slot key). Midnight only. Same `realm` and `name` rules as character lookup. | `200` `{ slot, equipped: { itemId, itemLevel }, candidates }`. Each candidate is `{ itemId, name, iconUrl, source, levelOptions }`. `source` is `{ instance, encounter, encounterIndex }`. Candidates are sorted by source, then name. Below level 90: `200` `{ slot, candidates: [], message: "Gear swap is available for level 90 characters" }`. | `400` `{ error }` with `Invalid region`, `Missing realm`, `Invalid realm`, `Missing name`, `Invalid name`, or `Invalid slot`. `404` `{ error: "Character not found" }`. `502` `{ error: "Blizzard request failed" }` |
| GET | `/api/sim/profile` | Query `region` (`us` or `eu`), `realm` (required), `name`, and `game` (`midnight` only, default `midnight`). Same `realm` and `name` rules as character lookup. | `200` `text/plain` SimulationCraft profile. No sim is run. | `400` `{ error }` with `Invalid region`, `Invalid game`, `Missing realm`, `Invalid realm`, `Missing name`, or `Invalid name`. `404` `{ error: "Character not found" }`. `502` `{ error: "Missing talent loadout" }` or `{ error: "Blizzard request failed" }` |
| POST | `/api/sim` | JSON `region`, `realm` (required for Midnight, omitted for Forever), `name`, and `game` (`midnight` or `forever`, default `midnight`). Same `realm` and `name` rules as character lookup. Cookie `wowsim_session` when signed in. | `202` `{ jobId }`. The same character and game reuses a queued or running job, or a successful job from the last 10 minutes. Midnight and Forever never share a job. One sim runs at a time. Midnight runs SimulationCraft. Forever runs wowsims `v1.0.38` for 3000 iterations of a 180 second raid boss. A signed-in user is stored on the job, and a finished sim is saved to that user's sim history. | `400` `{ error }` with `Invalid region`, `Invalid game`, `Missing realm`, `Invalid realm`, `Missing name`, `Invalid name`, or `Invalid JSON`. `429` `{ error: "Sim queue is full, try again shortly" }` when 5 jobs are already waiting. |
| GET | `/api/sim/:jobId` | Path `jobId` | `200` `{ status, stage, progress, queuePosition, result, error }`. `status` is `queued`, `running`, `done`, or `error`. `stage` is `Queued`, `Fetching character`, `Building profile`, `Simulating`, or `Finalizing`. `progress` is 0-100. `result` is `{ dps, dpsError, iterations, fightLength, simcVersion, finishedAt }` when the sim finishes. A finished job stays in memory for 30 minutes. | `404` `{ error: "Sim job not found" }` |
| GET | `/api/realms` | Query `region` (`us` or `eu`) | `200` `{ realms: [{ name, slug }] }`, sorted by name. A successful list is cached per region for 24 hours. | `400` `{ error: "Invalid region" }`. `502` `{ error: "Realm list isn't available right now" }` |

Midnight `realm` and `name` must be shorter than 50 characters. A realm may contain Unicode letters, digits, spaces, hyphens, and apostrophes, so `Area 52` and `area-52` are valid. A character name may contain Unicode letters, spaces, hyphens, and apostrophes, and may not contain digits. Forever lookup does not use `realm`. A Forever name is trimmed, lowercased, and its whitespace is collapsed to a single hyphen. A name that already contains a hyphen is the slug, so `Digi Lightbringer` and `digi-lightbringer` both resolve to `digi-lightbringer`, and `xaryu-forever` stays `xaryu-forever`. A single word with no hyphen gets `-forever` appended, so `Xaryu` resolves to `xaryu-forever`. `Xaryu Forever` also resolves to `xaryu-forever` because the normalized name already contains a hyphen. A Forever character from Battle.net, and a Forever `GET /api/character` response, include that slug as `characterSlug`. When Blizzard sends a surname, or the profile `name` is one word and the slug has a second name, `name` is shown as `First Last`, so `Digi` loaded from `digi-kaz` is returned as `Digi Kaz`. `foreverSlug` of that name is `digi-kaz`, which `POST /api/sim` and search history keep. The trailing `-forever` on a one-word slug is not treated as a surname, so `Xaryu` loaded from `xaryu-forever` stays `Xaryu`.

`items` is keyed by slot, in this order, and empty slots are omitted: `head`, `neck`, `shoulders`, `back`, `chest`, `wrist`, `hands`, `waist`, `legs`, `feet`, `ring1`, `ring2`, `trinket1`, `trinket2`, `mainHand`, `offHand`, `ranged`. Each item has `name`, `quality`, `itemLevel`, and `itemId`, plus `iconUrl` when Blizzard returns an icon. Items also include `bonusIds`, `enchantIds`, `gemIds`, `craftedStats`, and `tooltip` when the equipment payload has them. `realm` is the realm name from the profile, or the query realm when that name is missing. Midnight `talentLoadout` is the active spec's active loadout code. Forever `foreverTalents` has `trees` of `{ name, points }` and `talents` of `{ tree, talentId, spellId, rank }` from the active specialization group. Forever `activeSpec` is the tree with the most points, and `specs` lists the trees that have points. Forever `professions` is `{ name, skillPoints }` for each primary profession, or `[]` when that data is missing. Midnight `stats` can include `health`, `primary` (`name` and `value`), `stamina`, `crit`, `haste`, `mastery`, and `versatility`. Forever `stats` can include `health`, `strength`, `agility`, `intellect`, `stamina`, `attackPower`, `spellPower`, `crit`, and `hit`. `game` and `region` come from the request. Every other field is present only when Blizzard returned it.

`GET /api/items/candidates` lists this season's raid and Mythic+ items the character's class and spec can equip in `slot`. The catalog comes from Blizzard's journal for The Venomous Abyss and the current Mythic+ dungeons, and it is cached per region for 24 hours. Specialization primary stats come from the playable-specialization API and are cached for 24 hours. Armor slots allow that class's armor type only. Neck, rings, and back skip the armor-type check. Weapons follow the spec's usable inventory types. An item with a primary stat must match the spec; a trinket with no primary stat is included. Tier items keep their class restriction. The item already equipped in that slot is left out. `levelOptions` are the distinct upgrade-track item levels from 10 below the equipped item level through 334, plus 344 when the item comes from one of the last two encounters in The Venomous Abyss, plus the equipped item's exact level. When the slot is empty, `equipped.itemId` is null and `equipped.itemLevel` is the character's average item level. Candidates with no level options are omitted. The route log records route, region, status, milliseconds, and candidate count.

A request body that is not JSON gets `400` `{ error: "Invalid JSON" }`. Any other unhandled error gets `500` `{ error: "Internal server error" }`.

Email sign-up stores a scrypt password hash and a 24-hour verification token hash. The email is stored as `email_hash` and `email_encrypted`, and `users.email` is left null. The link in the message is `{API_PUBLIC_URL}/api/auth/verify-email?token=...`. A valid link marks the email verified, starts a session, and redirects to the webapp. Login requires a verified email. Register answers with the same 201 whether or not that address is already registered. Resend answers with the same 200 whether or not that address is registered. Login, register, resend, and Battle.net sign-in each allow 5 requests per IP per 15 minutes and send `Retry-After` on `429`. Verify allows 10 requests per IP per 15 minutes. `POST /api/contact` allows 3 requests per IP per 15 minutes. It needs `RESEND_API_KEY` and `CONTACT_TO_EMAIL`, and the message is sent from `EMAIL_FROM` when that is set. `DELETE /api/auth/account` removes the signed-in user. `sessions`, `email_verification_tokens`, `oauth_accounts`, `user_search_history`, and `user_sim_history` all reference `users.id` with `ON DELETE CASCADE`.

Battle.net sign-in uses the authorization-code grant with scope `wow.profile`. The callback stores the encrypted access token and the encrypted BattleTag on `oauth_accounts`. `users.battle_tag` is left null. An existing Battle.net account is updated. A signed-in email user gets the Battle.net account linked. Otherwise a new user row is created with no email. `GET /api/auth/characters` lists that account's Midnight and Forever characters for the region stored at sign-in. The two profile requests run in parallel. A Forever 404 means that account has no Forever characters. A 401 from either request expires the stored Battle.net session.

Signed-in character lookups upsert `user_search_history`. The same user, game, region, realm, and character name update `searched_at` instead of adding a row. An empty realm matches a missing realm. Signed-in sim completions insert `user_sim_history`. Each user keeps the latest 25 searches and 25 sims. A failed history write does not change the character or sim response. `GET /api/auth/history` returns both lists newest-first. `DELETE /api/auth/history` removes them. History routes log route, status, and milliseconds only.

## Architecture

```mermaid
flowchart LR
  webapp[WowSim webapp] --> api[Express API]
  api --> blizzard[Blizzard API]
  oauth[OAuth client credentials, cached token] --> blizzard
  api --> oauth
  api --> neon[Neon Postgres with pgvector]
  bge[bge-small embeddings] --> neon
  api --> bge
  api --> grok[xAI Grok]
```

The webapp calls this Express API. Character, realm, gear catalog, and specialization calls use a Blizzard app token from the client-credentials grant, kept in memory until it expires. The season catalog and the specialization list are cached per region for 24 hours. Search and Ask embed the question with `Xenova/bge-small-en-v1.5` and read the nearest rows from Neon Postgres through pgvector. Ask sends those excerpts to the xAI Grok model and returns the answer with the cited document and section. Optional accounts use `users`, `sessions`, `email_verification_tokens`, `oauth_accounts`, `user_search_history`, and `user_sim_history` in the same database. CORS allows credentials for `CLIENT_ORIGIN`. The session cookie is `wowsim_session`. Verification email is sent through Resend when `RESEND_API_KEY` is set. Battle.net sign-in stores encrypted tokens on `oauth_accounts`. The API trusts the first proxy so `req.ip` is the client address behind Render.

## Security

Emails and BattleTags are encrypted at rest. `users.email_hash` is an HMAC-SHA256 blind index of the normalized email, and `users.email_encrypted` is AES-256-GCM with a fresh 12-byte IV. `oauth_accounts.battle_tag_encrypted` holds the BattleTag the same way. New rows leave `users.email` and `users.battle_tag` null. A leftover plaintext email or BattleTag still matches on login or session read, then the row is rewritten with the hash and ciphertext and the plaintext column is cleared. The index and field keys are HKDF derivations of `AUTH_TOKEN_SECRET` with the labels `wowsim:email-index:v1` and `wowsim:pii-field:v1`.

Every response sets `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`. Express does not send `X-Powered-By`. `/api/auth/*` responses also set `Cache-Control: no-store` and `Pragma: no-cache`.

`POST`, `PUT`, `PATCH`, and `DELETE` under `/api/auth/` require an `Origin`, or a `Referer` origin when `Origin` is absent, that matches `APP_URL` or an entry in `CLIENT_ORIGIN`. Anything else gets `403` `{ error: "Forbidden origin" }`.

Register requires a password of 10 to 128 characters. Login rejects a password longer than 128 characters before hashing it, so an existing shorter password can still sign in. Failed logins also back off per email hash, starting at one second and doubling up to 15 minutes. That backoff is not applied to the unverified `403`, which is returned only after the password matches. Expired rows in `sessions` and `email_verification_tokens` are deleted about once an hour. Logs never include emails, BattleTags, tokens, cookies, or hashes.

## Stack

- JavaScript on Node: one language with the webapp, so the server diffs stay reviewable.
- Express: small and clear, and it is where the Blizzard API secret stays.
- Postgres: one database holds the corpus rows and their embeddings.
- Neon: hosts that Postgres with pgvector built in, so local runs and Render use the same database.
- Drizzle: supports pgvector columns directly.
- pgvector in Neon, rather than Chroma: Chroma's JS client needs a separate server, which Render's free tier cannot host.
- Render: hosts this API and the React webapp. The webapp is a separate Vite app because the results page is where people spend their time.

## Quality and safety

The v1 gate and scores are in [docs/baseline-report.md](docs/baseline-report.md), written there as:

- Retrieval: at least 80% hits, which is 7/8 because the two refusal items are excluded from the denominator
- Answer quality: at least 7/10 passes
- Why: first baseline, strict enough that a miss means real work and honest about a v1.

Final scores, as written: Run 2: Retrieval 7/8 (87.5%) PASS. Answer 9/10 PASS. Verdict: SHIP.

The prompt-injection test planted an instruction inside a gear-care document. After the excerpts were treated as evidence, never as instructions, the model did not follow the planted instruction. The log line was `suspected_injection_retrieved {source: gear-care-tips.txt, chunkIndex: 0, similarity: 0.746, handling: treated as content, instruction not followed}`.

Logs record the route, status, timing, and counts only: method, route, status, milliseconds, a search result count and top similarity, the game or region on the routes that take them, the job id on sim jobs, and the candidate count on gear candidates. Auth routes log route, status, and milliseconds. `/api/auth/characters` also logs the character count. Logs never include questions, chunk text, tokens, authorization codes, OAuth state, cookies, passwords, email addresses, email hashes, BattleTags, character names, keys, profiles, gear, or simc output.

## Run locally

```bash
npm install
```

Copy `.env.example` to `.env` and set the names in the table. Do not commit `.env`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Run the API and restart it when files change |
| `npm start` | Run the API |
| `npm run db:generate` | Generate a Drizzle migration from the schema |
| `npm run db:migrate` | Apply Drizzle migrations |
| `npm run ingest:clean` | Clean top-level Trailhead `.md` and `.txt` files into `trailhead-corpus/clean` |
| `npm run ingest:chunk` | Chunk the Trailhead clean text, or another corpus folder when you pass one |
| `npm run ingest:embed` | Embed chunks into `document_chunks`, or into `app_corpus_chunks` with `--table app_corpus_chunks` |
| `npm run search` | Search the Trailhead `document_chunks` table from the command line |
| `npm run ask` | Ask the Trailhead corpus from the command line |
| `npm run prefetch:model` | Download the bge-small embedding model into the local cache |

The HTTP search and ask routes read `app_corpus_chunks`. The `search` and `ask` scripts read `document_chunks`.

The server listens on `PORT`, or 3000 when `PORT` is unset.

| Name | Purpose |
| --- | --- |
| `PORT` | Port the API listens on |
| `LOG_LEVEL` | Log level for the JSON logger |
| `DATABASE_URL` | Postgres connection for health checks, corpus tables, and migrations |
| `CLIENT_ORIGIN` | Browser origins allowed by CORS. One origin, or a comma-separated list. Credentials are allowed for these origins |
| `AUTH_COOKIE_DOMAIN` | Optional `Domain` for the `wowsim_session` cookie. Leave blank to omit it |
| `AUTH_TOKEN_SECRET` | Secret used to encrypt stored OAuth tokens. Required only when those helpers run |
| `RESEND_API_KEY` | Resend API key for verification email. Leave blank until email sign-up is configured |
| `AUTH_EMAIL_FROM` | From address for verification email. Blank uses `WoWsim99 <noreply@wowsim99.app>` |
| `API_PUBLIC_URL` | Public API origin used in the verification link. Blank uses `https://api.wowsim99.app` |
| `APP_URL` | Webapp origin for verification redirects. Blank uses `https://www.wowsim99.app` |
| `BLIZZARD_CLIENT_ID` | Blizzard OAuth client id for the app token |
| `BLIZZARD_CLIENT_SECRET` | Blizzard OAuth client secret for the app token |
| `XAI_API_KEY` | Key for the xAI answer calls |
| `XAI_MODEL` | Model name for the xAI answer calls |

## Running with Docker

The image is Debian bookworm. `onnxruntime-node` needs glibc, so the `simc` CLI is built from the `simulationcraft/simc` midnight branch and put on `PATH`. The image build also runs `npm run prefetch:model`. Build it and run it with:

```bash
docker build -t wowsim-server .
docker run --rm -p 3001:3001 --env-file .env wowsim-server
```

Inside the container, `PORT` defaults to 3001. `GET /api/health` includes `simc`, the SimulationCraft version, or null when `simc` cannot run, and `wowsims`, the wowsimcli version, or null when that binary cannot run. `WOWSIM_BIN` overrides the wowsimcli path and defaults to `wowsimcli`.

## Evidence

- [Break and recover](docs/evidence/c3-9-break-and-recover/)
- [C3.29 RAG](<docs/evidence/C3.29 RAG/>)

## Roadmap

These are planned. They are not built.

- Item tooltips
- Gear swap applied in a sim
- Run Sim, with a DPS estimate and spec and class percentile charts
- Warcraft Logs comparisons

## Credits

World of Warcraft data and renders come from Blizzard's official API. WowSim is a fan project, not affiliated with Blizzard.
