# Motobond Industries API server

Express 4 + Mongoose 8 API for the Motobond IMS. Business logic lives in
`src/services/`; controllers only parse requests and send responses. Lengths are
stored as integer millimetres (converted once in `src/utils/units.js`).

## Requirements
- Node 20 or 22 LTS
- A MongoDB instance (local or Atlas)

## Setup
```bash
cp .env.example .env      # then edit MONGODB_URI / PORT / CLIENT_ORIGIN
npm install               # from the repo root (workspaces)
```

## Run
```bash
npm run dev    -w server   # node --watch, reads PORT from .env
npm run start  -w server   # production start
npm run seed   -w server   # wipes and reseeds the database (needs seed data)
```

## Test
```bash
npm test -w server         # Vitest + supertest + mongodb-memory-server
```
Tests use an in-memory MongoDB, so no database is required to run them.

## Environment
`MONGODB_URI` (required), `PORT` (default 5000), `NODE_ENV`, `CLIENT_ORIGIN`.
See `docs/02_CONTRACTS.md` section 7 for the full list. `.env` is git-ignored.

## Health
`GET /api/health` → `{ "status": "ok", "db": "up", "time": "..." }`.
