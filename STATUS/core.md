# STATUS core
Updated: 2026-12-03 11:30

## Done
- S0-A: server foundation present and green (config, six models per §2, units, errors, asyncHandler, counters, middleware, routers, app/server).
- A1 products read: `GET /api/products` (search/category/status/lowStock/sort/pagination + `stock.severity`), `GET /api/products/:id`, `GET /api/products/:id/rolls` (status filter, FIFO, vendorName).
- A2 receipts: `POST /api/inventory/receipts` (atomic code block, roll+ledger insert with compensation).
- A3 cuts: `POST /api/inventory/cuts` (single pipeline conditional update, exact failure reasons, compensation); concurrency + fractional precision tests.
- A4 damage/adjust: `POST /api/inventory/rolls/:rollId/damage`, `POST /api/inventory/rolls/:rollId/adjust`.
- A5 reads: `GET /api/inventory/rolls`, `GET /api/inventory/transactions` (filters, end-of-day `to`, meta).
- A6 dashboard: `/api/dashboard/{summary,low-stock,recent-movements,stock-by-category,movement-trend}`.
- A7 vendors: `GET/POST /api/vendors`, `GET/PATCH /api/vendors/:id`, `GET /api/vendors/:id/purchases`.
- A8 product writes: `POST /api/products`, `PATCH /api/products/:id`, `/deactivate`, `/activate`.
- A9 enquiries/security/serving: `POST/GET /api/enquiries`; helmet, cors(CLIENT_ORIGIN), compression, 100kb json, rate limit, JSON 404, prod SPA fallback. Added stricter `POST /api/enquiries` limiter (10 / 15 min) and a production deep-link test.
- A10 invariants + docs: `src/__tests__/invariants.test.js`; added `server/README.md` and `server/requests.http`.
- Verify: `npm test -w server` = 9 files / 60 tests green; `npm run brand-check` passed; `npm run verify` (lint + all tests + client build) green.

## In progress
- none

## Next
- Await manager review/merge. Frontend agents can code against the real API (all endpoints implemented).

## Blockers / change requests
- none

## Dependencies added
- none
