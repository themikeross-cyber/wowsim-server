# wowsim-server

Express backend for WowSim.

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and set `PORT`, `DATABASE_URL`, and `CLIENT_ORIGIN`.

## Run

Development (restarts when files change):

```bash
npm run dev
```

Production:

```bash
npm start
```

The server listens on `PORT`, defaulting to 3000. `GET /api/health` runs `SELECT 1` against Postgres.
