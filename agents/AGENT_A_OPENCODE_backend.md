# Agent A: Backend Core (OpenCode + Big Pickle)

**Id:** `core` · **Branch/worktree:** `agent/core` (`../mb-core`) · **Tool:** OpenCode with Big Pickle (free)

## Mission

Build `server/`: the Express + Mongoose API and the **inventory engine** (receipts, cuts, damage, adjustments, ledger, aggregates). This is the critical path and the part evaluators care about most: roll-level correctness. Everything else in the project depends on your endpoints, so deliver the read endpoints first.

## You own

- `server/**` **except** `server/seed/**` and `server/scripts/**` (Agent D owns those)
- `STATUS/core.md`, `docs/ai-usage/core.md`

## Read first

`AGENTS.md` → `docs/02_CONTRACTS.md` (all, especially sections 2, 3, 4, 6) → `docs/01_FULL_REPORT.md` sections 5, 6, 9.

## Structure you fill in (skeleton exists after Sprint 0)

```
server/src/
  models/        (created in Sprint 0 exactly per contracts section 2)
  validators/    zod schemas per resource
  services/      productService, inventoryService, vendorService, dashboardService, enquiryService
  controllers/   thin
  routes/        stubs from Sprint 0; you implement them
  middleware/    validate, errorHandler, notFound (from Sprint 0), plus security middleware
  utils/         units.js, errors.js, counters.js, asyncHandler.js (from Sprint 0)
server/tests/    Vitest + supertest + mongodb-memory-server
```

## Sprint 0 task S0-A: server skeleton (runs first, concurrently with Agent B's S0-B)

Goal: after this task the API boots, every route exists, and every other agent can import models and utilities.
Create (on your branch, from the root commit the manager made), exactly as contracts section 6:

1. `server/package.json` (`"type": "module"`), dependencies from contracts section 5.1, scripts: `dev` (`node --watch src/server.js`), `start`, `test` (`vitest run`), `seed` (`node scripts/seed.js`; the file is Agent D's and may not exist yet). `server/vitest.config.js` with `include: ['tests/**/*.test.js', 'seed/__tests__/**/*.test.js']` so Agent D's seed tests run in `npm run verify`.
2. `config/env.js` (zod-validated: `MONGODB_URI`, `PORT` default 5000, `NODE_ENV`, `CLIENT_ORIGIN`) and `config/db.js`. Read `PORT` and `MONGODB_URI` from the environment only.
3. `models/` Product, Vendor, Roll, StockTransaction, Enquiry, Counter **exactly** per contracts section 2: fields, validators, indexes, timestamps, and a `toJSON` transform that exposes `id` and hides `_id` and `__v`. Export `ROLL_STATUS`, `TXN_TYPE`, `CATEGORIES`.
4. `utils/units.js` (`mToMm` rounds to integer mm, rejects NaN, non-numbers and more than 3 decimals; `mmToM`), `utils/errors.js` (`ApiError` plus helpers for every code in contracts section 0), `utils/asyncHandler.js`, `utils/counters.js` (`nextSequence(key, count)` using atomic `findOneAndUpdate` with `$inc` and `upsert`; `formatCode('RL', year, n)` gives `RL-2026-000842`).
5. `middleware/validate.js` (zod, maps failures to `422 VALIDATION_ERROR` with a `details` field map), `errorHandler.js` (maps `ApiError`, malformed ObjectId to `400 INVALID_ID`, duplicate-key to the right `409`, everything else to a clean `500` with no stack trace), `notFound.js` (JSON 404 for unknown `/api` routes).
6. `routes/*.routes.js` for every endpoint in contracts section 4, each answering `501 NOT_IMPLEMENTED` in the standard error envelope, except `GET /api/health` and `GET /api/meta/categories`, which already work.
7. `app.js` and `server.js` as in section 6 (helmet, cors, compression, json limit, morgan, rate limit; production serving of `client/dist` may be a guarded stub that Task A9 completes).
8. Tests: `units.test.js` (12.5 m gives 12500, 0.001 m works, 0.0001 m rejected, NaN rejected), `counters.test.js` (block reservation is contiguous), `health.test.js` (supertest with mongodb-memory-server), `models.test.js` (a roll with `remainingLengthMm > receivedLengthMm` is rejected, duplicate `rollCode` is rejected).

**Accept:** `npm run dev -w server` boots against a local MongoDB; `GET /api/health` returns `{ success: true, data: { status: 'ok', db: 'up' } }`; any other endpoint returns the 501 envelope; `npm test -w server` is green; no `console.log`.
Commit as `chore(server): foundation skeleton` and tell the manager to merge it **first**, right after Agent B's skeleton.

## Delivery order (other agents are waiting on you, follow it)

| Order | Task | Unblocks |
|---|---|---|
| 0 | **S0-A** server skeleton (runs first, with Agent B's S0-B) | every other agent |
| 1 | **A1** products read endpoints + rolls-by-product | Employee inventory page, Agent D seed verification |
| 2 | **A2** receipts | Employee stock-in |
| 3 | **A3** cuts (the core rule) | Employee cut page |
| 4 | **A4** damage and adjust | Employee cut page, ledger completeness |
| 5 | **A5** transactions and rolls lists | History pages, dashboard recent movements |
| 6 | **A6** dashboard endpoints | Admin dashboard, low-stock page and badge |
| 7 | **A8** product write endpoints | Admin product form |
| 8 | **A7** vendors + purchases | Admin vendors |
| 9 | **A9** enquiries + security + production serving | Landing, deploy |
| 10 | **A10** invariant suite + docs | QA |

(The order differs from the task numbers on purpose: it matches when the frontend agents need each endpoint.)

Commit after each task and update STATUS so the manager can merge early. After A1 to A3 are merged the frontend agents can work against the real API.

## Tasks and acceptance criteria

### A1. Product reads
`GET /meta/categories`, `GET /products` (search by name or SKU, category, status, lowStock, sort incl. `availableMetres`, pagination, each item with `stock`), `GET /products/:id`, `GET /products/:id/rolls` (status filter, FIFO order, includes `vendorName`).
Stock is **derived** by aggregating `rolls` (AVAILABLE and remaining > 0). Aggregate only for the page's product ids (no full-collection scans per request). Use `$lookup` or a grouped query then merge.
Every product item also carries `stock.severity` (`OK` / `LOW` / `CRITICAL`, contracts 3.2).
**Accept:** works on the 210-product seed in under 300 ms; search `"vhb"` and an exact SKU both work; `lowStock=true` filters correctly; tests cover search, filters, pagination meta, sort by metres.

### A2. Receipts
`POST /inventory/receipts` per contracts. Reserve `rollsCount` codes with one atomic counter increment, insert the rolls, then insert one `RECEIPT` ledger row per roll. If the ledger insert fails, delete the rolls you just created and return 500 (no half-done state). Reject inactive product/vendor. Price defaults to the product's purchase price. Convert metres to mm via `units.js`.
**Accept:** receiving 3 rolls of 100 m gives 3 unique `rollCode`s, product stock +300 m and +3 rolls, 3 ledger rows; invalid input gives `422` with a field map; inactive product gives `409 PRODUCT_INACTIVE`.

### A3. Cuts (the most important task)
`POST /inventory/cuts` implemented exactly as contracts section 3.1: one atomic conditional update (pipeline form) with the depletion rule, then the ledger row, with compensation if the ledger write fails. Work out the precise failure reason when the update matches nothing.
**Accept (all as automated tests):**
- 100 m roll, cut 35 m gives remaining 65 m, status `AVAILABLE`, ledger `before 100 / after 65`, other rolls of the product untouched.
- cut 101 m from 100 m gives `409 INSUFFICIENT_ROLL_LENGTH`, nothing changes, no ledger row.
- cut exactly the remainder gives `DEPLETED`, excluded from available counts.
- cut `0`, negative, `NaN`, string, or more than 3 decimals gives `422`.
- roll of a different product gives `409 ROLL_PRODUCT_MISMATCH`; damaged or depleted roll gives `409 ROLL_NOT_AVAILABLE`.
- **Concurrency:** two simultaneous cuts of 60 m on a 100 m roll (`Promise.all`) leave exactly one success and one `409`, and remaining is 40 m.
- decimal lengths such as 12.5 m work with no floating-point residue (stored as integer mm).

### A4. Damage and adjust
`POST /inventory/rolls/:rollId/damage` (note required, sets `DAMAGED`, writes a `DAMAGE` ledger row with the remaining length written off) and `POST /inventory/rolls/:rollId/adjust` (`newRemainingM` between 0 and received, reason required, writes `ADJUSTMENT`, depletes at 0).
**Accept:** damaged rolls disappear from `availableRolls`/`availableMetres`/inventory value; adjusting an already `DAMAGED` roll is `409 ROLL_NOT_AVAILABLE`; tests included.

### A5. Ledger and roll lists
`GET /inventory/transactions` (filters `type`, `productId`, `vendorId`, `rollId`, `from`, `to`, `search`; newest first; each row has `product {id, sku, name}` and `vendor {id, name}` or null; metres in the response) and `GET /inventory/rolls`.
**Accept:** filter combinations tested; `to` includes the whole end day; pagination meta correct.

### A6. Dashboard
`/dashboard/summary`, `/low-stock`, `/recent-movements`, `/stock-by-category`, `/movement-trend`. Rules in contracts section 3.2.
**Accept:** after seeding, `summary` numbers equal an independent aggregation in a test (products, rolls, metres, value); after a cut, `totalAvailableMetres` drops by exactly the cut length; low-stock severity rule tested.

### A7. Vendors
CRUD (`POST`, `GET` list/detail, `PATCH`) and `GET /vendors/:id/purchases` (summary, by product, latest 100 receipts).
**Accept:** duplicate name gives `409`; purchases reflect receipts made through `/inventory/receipts`; vendor with no purchases returns zeros, not an error.

### A8. Product writes
`POST /products`, `PATCH /products/:id`, `/deactivate`, `/activate`.
**Accept:** duplicate SKU gives `409 DUPLICATE_SKU`; SKU is upper-cased and validated; numeric fields validated; deactivated products drop out of the default list but their history and rolls remain readable.

### A9. Enquiries, security, production serving
`POST /enquiries` (validated, persisted) and `GET /enquiries`. Middleware: helmet, CORS limited to `CLIENT_ORIGIN` in dev, compression, JSON body limit, `express-rate-limit` (generous, for example 300 requests per 15 minutes per IP, and a stricter limit on `POST /enquiries`), consistent 404 JSON for unknown `/api` routes. In production serve `client/dist` and fall back to `index.html` for non-API routes so `/employee` and `/admin` deep links work.
**Accept:** enquiry persists and returns 201; invalid email gives 422; deep link `/admin/dashboard` serves the SPA in a production-mode test.

### A10. Invariant suite and docs
A test that runs a random mix of receipts, cuts, damages and adjustments, then asserts after every step: product available metres equals the sum of AVAILABLE rolls' remaining; no negative remaining; every roll's ledger replay equals its current remaining; DAMAGED and DEPLETED rolls are excluded from stock. Also `server/README.md` (<= 40 lines: run, test, env) and `server/requests.http` (REST Client file with one example per endpoint).
**Accept:** suite passes; `npm run verify` green.

## Tool tips (OpenCode)

- Run `opencode` inside your worktree. Pick Big Pickle with `/models`. Free usage has limits and the free model list rotates; if a limit message appears, commit, update STATUS and stop.
- Free-model prompts may be used for training. Never paste real keys or the Atlas connection string.
- Use `mongodb-memory-server` for tests, so no cloud database is needed to develop.

## Kickoff prompt (Sprint 0)

```text
You are Agent A (id: core) for the Motobond IMS project. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_A_OPENCODE_backend.md. Do task S0-A (server skeleton) first. You may only edit server/** (except server/seed/** and server/scripts/**), STATUS/core.md and docs/ai-usage/core.md. Follow contracts sections 2 and 6 exactly. Run npm test -w server and npm run brand-check, commit, update STATUS/core.md, then stop and wait for the manager.
```

## Kickoff prompt (after Sprint 0)

```text
You are Agent A (id: core) for the Motobond IMS project. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_A_OPENCODE_backend.md, then STATUS/core.md. You may only edit server/** (except server/seed/** and server/scripts/**), STATUS/core.md and docs/ai-usage/core.md. Implement the contracts exactly. Work through the tasks in the delivery order table, with tests, committing after each task, running npm run verify and npm run brand-check, updating STATUS/core.md and docs/ai-usage/core.md. Stop when all tasks are done, when you hit a usage limit, or when blocked twice on the same problem (write the blocker into STATUS).
```

## Done when

A1 to A10 are accepted, the cut and concurrency tests pass, `npm run verify` is green, and the API runs against both a local MongoDB and Atlas.
