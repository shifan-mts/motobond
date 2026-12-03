# Architecture

## System shape

```
┌──────────────────────────────────────────────────────────────┐
│ Browser                                                      │
│  React 18 · Vite · Tailwind · TanStack Query · React Router  │
│  Public landing │ Employee Portal │ Admin Portal             │
└───────────────┬──────────────────────────────────────────────┘
                │ /api (JSON, same origin in production)
┌───────────────▼──────────────────────────────────────────────┐
│ Express 4                                                    │
│  middleware: helmet · cors · compression · rate limit        │
│  routes → controllers → services → Mongoose models           │
│  static client/dist + SPA fallback in production             │
└───────────────┬──────────────────────────────────────────────┘
                │
┌───────────────▼──────────────────────────────────────────────┐
│ MongoDB                                                      │
│  products · vendors · rolls · stocktransactions · enquiries  │
│  counters                                                    │
└──────────────────────────────────────────────────────────────┘
```

The client is a single Vite application. The public site and both portals share one React tree and one API; there is no second deploy target. Express serves the built client when `NODE_ENV=production`, so deep links like `/admin/dashboard` fall back to `index.html`.

## Data model

- **Product** — catalogue metadata and commercial values: SKU (unique), category, width/thickness, brand, standard roll length, purchase/selling price per metre, minimum stock in metres, active flag.
- **Vendor** — supplier identity and contact details, active flag.
- **Roll** — the serialised unit. Unique `rollCode`, product, vendor, received/remaining length in integer millimetres, cost per metre, reference, batch, status (`AVAILABLE`, `DEPLETED`, `DAMAGED`), received date and location.
- **StockTransaction** — append-only ledger. Type (`RECEIPT`, `CUT`, `ADJUSTMENT`, `DAMAGE`), product, roll, vendor, quantity and before/after balances in millimetres, optional cost, reference, notes, actor and explicit `createdAt`.
- **Enquiry** — public contact form submission.
- **Counter** — atomic sequence allocation for roll and transaction codes.

Derived values are never stored on products: available rolls/metres, low-stock status and severity, and inventory value are computed from rolls. This is why a product edit cannot desynchronise stock and why the dashboard and list views always agree.

## Cut algorithm

1. Validate the product is active, the roll id is well formed, and `cutLengthM` has at most three decimals; convert to integer millimetres once in `utils/units.js`.
2. Atomically update the roll with `findOneAndUpdate` matching `_id`, `productId`, `status: 'AVAILABLE'` and `remainingLengthMm >= cutMm`. The update subtracts the cut and sets `DEPLETED` when the result is zero.
3. If no roll matches, diagnose in order: missing roll (`404`), wrong product (`409 ROLL_PRODUCT_MISMATCH`), not available (`409 ROLL_NOT_AVAILABLE`), or insufficient length (`409 INSUFFICIENT_ROLL_LENGTH`). Nothing changes.
4. Write the `CUT` ledger row with `beforeMm` and `afterMm`.
5. If the ledger write fails, restore the roll and return `500`; the request is not reported as a success.

Two concurrent 60 m cuts on a 100 m roll therefore produce exactly one `200` and one `409`, with 40 m remaining.

Receipts allocate a block of roll and transaction sequences, insert rolls, then insert one `RECEIPT` row per roll. If the ledger insert fails, the rolls are removed. Damage and adjustment follow the same update-then-ledger pattern and restore on failure. Ledger rows are never updated or deleted.

## Key decisions

- **Integer millimetres in MongoDB.** Floating-point metres are display values only. A single conversion module prevents drift.
- **Atomic conditional update for cuts.** Correctness under concurrency comes from the database predicate, not an application-level read-then-write check.
- **Server owns business rules.** Controllers parse and send; services decide. The UI previews a balance but the server rejects invalid operations.
- **Append-only ledger with explicit timestamps.** `StockTransaction` has `timestamps: false` and a real `createdAt`, so backdated seed and historical receipts retain their true date.
- **Login-free portals.** A deliberate demo constraint. Security envelopes, validation, limits and rate limiting are present, but authentication is not.
- **One deployable.** Express serves the SPA in production, keeping CORS simple and Render deployment to one service.
- **Reference UI kit.** Components in `client/src/components` provide the frozen props used across both portals, keeping loading, empty, error and success states consistent.

## Tests

Server tests use MongoDB Memory Server and supertest. They cover the worked example, exact and fractional cuts, over-cut rejection, concurrency, damage/adjustment, ledger replay, product/vendor CRUD, dashboard aggregation, seed determinism and error envelopes. Client tests use Vitest and Testing Library for the cut preview, product validation, dashboard rendering and portal shells. `scripts/smoke.mjs` performs the end-to-end workflow against a running API.
