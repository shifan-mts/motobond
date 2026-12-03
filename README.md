# Motobond Industries — Inventory Management System

A production-shaped MERN application for **Motobond Industries**, an automotive adhesive tape supplier. It combines a public company website with two login-free operational portals: an **Employee Portal** for receiving, cutting and tracing stock, and an **Admin Portal** for the catalogue, vendors, dashboards and low-stock control.

The defining rule is **roll-level inventory**. Every physical roll has a unique code and its own remaining length. A cut reduces that specific roll, can never exceed its remaining length, and writes an append-only ledger entry. Product availability and inventory value are always derived from the rolls, never maintained as a separate editable number.

## Live URLs and local access

| Surface | URL |
|---|---|
| Public website | `/` (local: `http://localhost:5173`) |
| Employee Portal | `/employee/inventory` |
| Admin Portal | `/admin/dashboard` |
| API health | `/api/health` |

Deployment is a single Render web service; see [Deploy](#deploy).

## Stack

- **Server:** Node 20/22 LTS, Express 4, Mongoose 8, zod 3, helmet, cors, compression, morgan, express-rate-limit, dotenv.
- **Client:** React 18, Vite 5, Tailwind CSS 3.4, react-router-dom 6, TanStack Query 5, react-hook-form + zod, Headless UI 2, lucide-react, sonner, Recharts 2, react-helmet-async.
- **Database:** MongoDB (MongoDB Atlas or a local MongoDB 7 instance).
- **Tests:** Vitest, supertest + mongodb-memory-server, Testing Library + jsdom.
- **Language:** JavaScript (ESM) everywhere; no TypeScript.

## Features by surface

### Public website
- Premium responsive landing page with hero, product families, industries, capabilities, operating model, contact and enquiry form.
- Eight tape categories with stable section anchors at `/products`, `/industries`, `/capabilities` and `/contact`.
- Enquiries persist through `POST /api/enquiries`; the UI only shows success after a real `201`.
- SEO metadata, Open Graph tags, `robots.txt`, `sitemap.xml` and a hand-built SVG social image.

### Employee Portal (`/employee`)
- **Inventory** — searchable, category-filtered product list with live remaining metres, roll counts, low-stock status and links to add stock or cut.
- **Add stock** — receive one to two hundred rolls at once from an active vendor. Each roll gets a unique code and a `RECEIPT` ledger row.
- **Cut tape** — choose a product and an available roll, preview the remaining balance, and record the cut. Over-cuts are rejected by the server; the UI disables submission when the remainder is too short.
- **History** — filter the append-only ledger by type, product, vendor, roll, date range and search text.

### Admin Portal (`/admin`)
- **Dashboard** — KPI cards, low-stock alert/panel, quick actions, stock-by-category and movement-trend charts, and recent movements.
- **Products** — create, edit, activate and deactivate catalogue items, with server-side duplicate-SKU handling and stock figures derived from rolls.
- **Low stock** — full shortfall list with `LOW` and `CRITICAL` severity filters.
- **Vendors** — create/edit vendors, filter by status, see lifetime purchases and per-vendor receipt history.
- **Inventory operations** — the same Employee pages are mounted under `/admin/inventory`, `/admin/stock-in`, `/admin/cut` and `/admin/history`.

## Business rules

1. Lengths are stored as **integer millimetres**. Metres are converted only in `server/src/utils/units.js`; the client never performs inventory arithmetic that decides what is allowed.
2. A cut must satisfy `0 < cutMm <= remainingMm` on an `AVAILABLE` roll of the same product. Otherwise the API returns `409` and changes nothing. It never clamps.
3. Cutting exactly the remainder moves the roll to `DEPLETED`; damaged rolls keep their remaining length but are excluded from availability and value.
4. Available stock per product is the sum of `remainingLengthMm` over `AVAILABLE` rolls. Inventory value sums `remainingLengthMm / 1000 × costPerMetre` over `AVAILABLE` rolls and rounds only at the end.
5. Low stock is based on active products: `CRITICAL` when available metres are below half of `minStockM`, otherwise `LOW`.
6. `StockTransaction` is append-only. Ledger rows record `beforeMm` and `afterMm`; every roll must replay exactly to its current remaining length.
7. Inactive products and vendors remain in history but cannot receive or cut stock.

## Architecture

```
Browser (React 18 + Vite + TanStack Query)
        │  JSON over /api
        ▼
Express 4 app
  routes → controllers (parse/send only)
        │
        ▼
  services (business rules, atomic cut, receipts, ledger)
        │
        ▼
  Mongoose models ── MongoDB
        │
        └─ Static client build served by Express in production
```

Key server paths:

- `server/src/services/inventoryService.js` — receipts, atomic cuts, damage, adjustment, ledger queries.
- `server/src/services/stock.js` — roll-derived stock aggregates.
- `server/src/services/dashboardService.js` — KPIs, low stock, trends, recent movements.
- `server/src/models/` — `Product`, `Vendor`, `Roll`, `StockTransaction`, `Enquiry`, `Counter`.
- `server/seed/` — deterministic 210-product catalogue and ledger-consistent roll history.

The cut is a single atomic `findOneAndUpdate` guarded by `_id`, product, `status: 'AVAILABLE'` and `remainingLengthMm >= cutMm`. The ledger row is written afterwards; if that write fails, the roll is restored and the request fails. Two simultaneous 60 m cuts on a 100 m roll therefore allow exactly one success.

## Getting started

### Prerequisites
- Node.js 20 or 22 LTS
- npm 9+
- A MongoDB connection string (local `mongodb://127.0.0.1:27017/motobond_ims` or Atlas)

### Install and run

```bash
npm ci
cp server/.env.example server/.env      # edit MONGODB_URI
cp client/.env.example client/.env.local
npm run seed
npm run dev
```

- API: `http://localhost:5000/api`
- Client dev server: the `VITE_PORT` in `client/.env.local` (default `5173`)
- The Vite dev proxy forwards `/api` to `API_PROXY_TARGET` (default `http://localhost:5000`).

### Production-style local run

```bash
npm run build
NODE_ENV=production npm start
```

Express serves `client/dist` and falls back to `index.html` for client routes, so deep links such as `/admin/dashboard` work.

## Environment variables

| File | Variable | Purpose | Example |
|---|---|---|---|
| `server/.env` | `NODE_ENV` | Runtime mode | `development` |
| `server/.env` | `PORT` | Express port | `5000` |
| `server/.env` | `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/motobond_ims` |
| `server/.env` | `CLIENT_ORIGIN` | Allowed CORS origin in development | `http://localhost:5173` |
| `client/.env.local` | `VITE_API_BASE_URL` | API prefix used by the client | `/api` |
| `client/.env.local` | `VITE_SITE_URL` | Canonical public URL for sitemap/SEO | `http://localhost:5173` |
| `client/.env.local` | `VITE_PORT` | Vite dev port | `5173` |
| `client/.env.local` | `API_PROXY_TARGET` | Dev proxy target | `http://localhost:5000` |

Never commit `.env` or real credentials. Production secrets are configured in the hosting dashboard.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Run API and Vite client together |
| `npm run build` | Build the client and generate `dist/sitemap.xml` |
| `npm start` | Run the Express server (serves `client/dist` when `NODE_ENV=production`) |
| `npm run seed` | Wipe and recreate the sample catalogue, rolls, ledger and enquiries |
| `npm run lint` | ESLint over the repository |
| `npm test` | Server and client tests |
| `npm run verify` | Lint, tests and production build |
| `npm run brand-check` | Enforce the Motobond Industries naming rule |
| `node scripts/smoke.mjs` | End-to-end workflow check against `BASE_URL` (default local API) |
| `node scripts/export-db.mjs` | Export collections as Extended JSON into `dump/` |
| `node scripts/import-db.mjs` | Restore the dump into the configured database |
| `node scripts/predeploy-check.mjs` | Check env, build output and `/api/health` |

## Seed data

The seed is deterministic and idempotent:

- 210 products across the eight contract categories, with SKU format `MB-<CODE>-<####>`.
- 12 fictional Indian vendors with `.example` contact details.
- Roughly 700 rolls received over the previous 45 days, with realistic partial cuts.
- A consistent append-only ledger: one receipt per roll, cuts that replay to each roll's balance, plus damage and adjustment rows.
- About 10–12% of active products below their minimum, including several `CRITICAL`.
- A few sample enquiries.

Run `npm run seed` any time to reset a demo database. The seed wipes only the application collections and counters.

## API summary

All responses use `{ success: true, data, meta? }` or `{ success: false, error: { code, message, details? } }`.

| Area | Endpoints |
|---|---|
| Meta | `GET /api/health`, `GET /api/meta/categories` |
| Products | `GET/POST /api/products`, `GET/PATCH /api/products/:id`, `PATCH /api/products/:id/{activate,deactivate}`, `GET /api/products/:id/rolls` |
| Inventory | `POST /api/inventory/receipts`, `POST /api/inventory/cuts`, `POST /api/inventory/rolls/:rollId/{damage,adjust}`, `GET /api/inventory/rolls`, `GET /api/inventory/transactions` |
| Vendors | `GET/POST /api/vendors`, `GET/PATCH /api/vendors/:id`, `GET /api/vendors/:id/purchases` |
| Dashboard | `GET /api/dashboard/{summary,low-stock,recent-movements,stock-by-category,movement-trend}` |
| Enquiries | `POST /api/enquiries`, `GET /api/enquiries` |

The full frozen contract is in `docs/02_CONTRACTS.md`.

## Tests

```bash
npm test              # all server and client tests
npm run verify        # lint + tests + production build
node scripts/smoke.mjs
```

Server tests cover the PRD worked example, over-cut rejection, exact depletion, fractional millimetre precision, concurrent cuts, damage/adjustment, ledger replay, product/vendor CRUD, dashboard aggregation and security envelopes. Client tests cover the cut preview and over-cut state, product form validation, dashboard rendering and portal shells.

## Demo walkthrough

1. Open the public site and scroll through products, industries, capabilities and contact. Submit an enquiry.
2. Switch to the Employee Portal. Search for a VHB product and open **Cut tape** from its row.
3. Record a valid cut and show the roll balance drop; try an over-cut and show the rejected state.
4. Receive a new roll from **Add stock** and show the new roll code and updated totals.
5. Switch to the Admin Portal. Show dashboard KPIs, the low-stock panel and recent movements.
6. Create or edit a product; deactivate one and show it disappearing from the employee default list while history remains.
7. Open **Vendors**, view a vendor's purchases and show the receipt just created.
8. Finish on **History**, filtering by type and product.

See `docs/DEMO-SCRIPT.md` for the timed version.

## Deploy

`render.yaml` defines one Node web service:

- Build: `npm ci && npm run build`
- Start: `npm start`
- Health check: `/api/health`
- `MONGODB_URI` and `CLIENT_ORIGIN` are secret/env values (`sync: false`).

Steps:
1. Create a MongoDB Atlas free cluster and database user; allow the Render egress or use `0.0.0.0/0` for the demo.
2. Create a Render Blueprint from this repository and set `MONGODB_URI` and `CLIENT_ORIGIN` (the public Render URL).
3. Run the seed once against the production database: `MONGODB_URI=... npm run seed` from a trusted machine, or import the shipped dump with `node scripts/import-db.mjs`.
4. Open `/api/health`, then run `BASE_URL=https://your-service.onrender.com node scripts/smoke.mjs`.

Free tiers sleep after inactivity; the first request may take a few seconds.

## Data export

`dump/` contains the seeded sample database as Extended JSON. To restore:

```bash
node scripts/import-db.mjs
node scripts/smoke.mjs
```

## Known limitations

- The portals are intentionally **login-free** for this demonstration. There is no authentication or authorization; do not expose real commercial data.
- There is no barcode scanner, email delivery, invoicing or purchase-order workflow, by design.
- Stock adjustments are audited but not role-restricted.
- Vendor receipts list the latest 100 records per vendor.
- Contact details and company statistics on the public site are sample values and must be confirmed before launch.
- Rate limiting is intentionally generous for the demo; production traffic should tune it.

## Security note

This build is an unauthenticated internal demo. It binds no user accounts and stores no passwords. It does use parameterised Mongoose queries, zod validation, a strict JSON body limit, Helmet headers, CORS restrictions and a clear error envelope that never leaks stack traces. Before handling real inventory, add authentication, per-role authorization, secrets rotation and database backups.

## Repository map

```
client/             React app (pages, features, UI kit, landing, SEO)
server/             Express API, models, services, tests, seed
docs/               PRD, contracts, architecture, demo script, AI usage
scripts/            Smoke test, dump/restore, pre-deploy checks
dump/               Committed sample database
tools/              Brand check and worktree helpers
```
