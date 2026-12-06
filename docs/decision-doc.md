# WowSim Decision Document (Week 8, Day 2)

Six choices in reversibility order, each with one honest tradeoff.

1. Data shape: Relational. A user has saved characters, each character has sim jobs, and each job has one result. Every record links cleanly to the one above it.
   Tradeoff: the links keep the data consistent and easy to query, but the shape is locked in early. If I later add something like guild rosters or gear-swap comparisons, changing the tables is real work.

2. Database: Postgres. It follows from relational data, and it can also store my guide documents' embeddings (pgvector) for the AI, so one database handles both jobs instead of two.
   Tradeoff: I own the migrations as the schema grows, and I'm responsible for securing and backing up one database that holds user accounts, sim history, and AI data.

3. Backend language: JavaScript (Node). One language across the frontend and backend, and it's what I used in Course 2, so I can review every diff AI writes.
   Tradeoff: Node is bad at heavy number-crunching, and a DPS sim is all number-crunching. I'm accepting that by never doing the math in Node. SimulationCraft, a separate C++ program, runs the sims on a worker, and Node only queues jobs and serves results.

4. Backend framework: Express. Small and clear, and it holds the Blizzard API secret, handles login and roles, and accepts sim jobs.
   Tradeoff: Express gives me no structure, so I build validation, auth, and role checks myself. That's fine for a small app, but it's on me to get them right.

5. Frontend: React (with Vite). It pairs with the Node backend and is what I already know, which matters because the sim results page (DPS, stat percentages, stat-weight advice) is where users spend their time.
   Tradeoff: it's a separate app from the API, so I keep two deploys and their settings in sync, and it's heavier than a simple form-and-results site strictly needs.

6. Hosting: Render. A DPS sim takes seconds to minutes and uses a lot of CPU, which serverless hosts like Vercel can't run. Render runs my API, my React site, and a Docker worker with SimulationCraft installed.
   Tradeoff: the free tier has cold starts, so the first visit after idle is slow, and the worker that runs sims costs money once real users show up.

## Changes since Day 2

- Postgres is hosted on Neon (free tier, Ohio region, pgvector built in), so the same database works locally and from Render.
- Drizzle is the ORM, because it supports pgvector columns directly. Tradeoff: a smaller community than Prisma.
- Search uses pgvector in Neon instead of the course-default Chroma, because Chroma's JS client needs a separate server that Render's free tier can't host.
