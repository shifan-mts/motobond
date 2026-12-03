# Agent C: Admin Dashboard, Products, Low-Stock (Freebuff + GLM)

**Id:** `admin` · **Branch/worktree:** `agent/admin` (`../mb-admin`) · **Tool:** Freebuff CLI (free, ad-supported)

## Mission

Build three screens of the **Admin Portal**: the executive **Dashboard**, **Product Management** (full CRUD) and the **Low-Stock Alerts** page. Vendors are built by Agent D; the inventory operations pages inside the admin portal reuse Agent B's components. You do not need to build those.

## You own

- `client/src/pages/admin/dashboard/**`, `client/src/pages/admin/products/**`, `client/src/pages/admin/low-stock/**`
- `client/src/features/admin/**` (includes `LowStockBadge.jsx`), `client/src/features/products/**`
- `STATUS/admin.md`, `docs/ai-usage/admin.md`

Never edit other folders. UI kit components come from `client/src/components/**` (Agent E, props frozen). Do **not** import from `features/inventory` (Agent B) or `features/vendors` (Agent D). Build what you need inside your own folders.

## Read first

`AGENTS.md` → `docs/02_CONTRACTS.md` (sections 0 to 5; endpoints 4.2 and 4.5) → `docs/01_FULL_REPORT.md` section 7 (admin pages).

## Your tool's limits: plan for ~5 sessions

Freebuff reportedly gives only a handful of free sessions per day, one tab at a time, and may fall back to a weaker model when limits are reached. So:
- **One task per session**, finish and commit it before the session ends.
- Update `STATUS/admin.md` at the end of every session.
- Never start a refactor late in a session.
- If sessions run out, the manager hands the remaining tasks to Agent D (Hermes) using your STATUS file.
- Never paste real keys, URIs or private data into the tool.

## Tasks (priority order, one commit each)

**Session order that matches API delivery:** C2 (needs A1) → C1 (needs A5, A6) → C4 (A6) → C3 (needs A8) → C5 → C6. The task numbers stay as below; the manager tells you which endpoints are merged. Until then build against fixtures from contracts 4.7 in `features/admin/__fixtures__/` and `features/products/__fixtures__/`.

### C1. Admin Dashboard (`/admin/dashboard`) (session 1, highest value)
- **4 KPI cards** from `GET /dashboard/summary`: total products, available rolls, available inventory (metres), inventory value (₹). Use `StatCard`, with loading skeletons.
- **Low-stock panel**: top 8 from `GET /dashboard/low-stock`: product, SKU, available metres vs minimum, shortfall, severity badge (`LOW` amber / `CRITICAL` red), a "Receive stock" link to `/admin/stock-in?product=<id>`, and a "View all" link to `/admin/low-stock`. Prominent alert styling when `lowStockCount > 0`.
- **Recent stock movements** list from `GET /dashboard/recent-movements?limit=10`: type badge, product, roll code, quantity in metres, time.
- Quick actions: Add product (`/admin/products?new=1`), Add vendor (`/admin/vendors?new=1`), Receive stock (`/admin/stock-in`), View history (`/admin/history`). Deep links are defined in contracts 5.9.
- Everything database-driven, never hard-coded numbers.
**Accept:** values equal the API; each section has loading, empty and error states; layout works at 375/768/1440 px.

### C2. Products list (`/admin/products`) (session 2)
- Debounced search (name or SKU), category filter, status filter (active / inactive / all), sort, pagination, from `GET /products` (`status` param).
- Stock badge comes from `stock.severity` (contracts 3.2); never re-derive it.
- Columns: SKU, name, category, width × thickness, brand, standard roll length, purchase and selling price per metre, minimum stock (m), available metres with stock badge, active status, actions (edit, deactivate/activate).
- Mobile: cards.
**Accept:** matches the API; inactive products visibly muted; empty and error states.

### C3. Product form + deactivate (session 3)
- Opening `/admin/products?new=1` opens the create modal and then removes the parameter (contracts 5.9).
- Modal form (create and edit) with every PRD field: name, SKU, category, width, thickness, brand, standard roll length, purchase price, selling price, minimum stock level, description, active. react-hook-form + zod with the same limits as the server (contracts section 2).
- SKU is upper-cased as the user types. Server `409 DUPLICATE_SKU` is shown on the SKU field. Other 422 `details` map to their fields.
- Deactivate and activate use `ConfirmDialog` and the dedicated endpoints; toast on success; invalidate `['products']`, `['product']`, `['dashboard']` (contracts 5.3).
**Accept:** create, edit, deactivate and reactivate all persist and show immediately; no stale data after navigating.

### C4. Low-stock page + nav badge (session 4)
- `/admin/low-stock`: full list from `GET /dashboard/low-stock` with severity filter, shortfall, CTA to receive stock; empty state "All products are above their minimum stock".
- `features/admin/LowStockBadge.jsx`: small count badge using `GET /dashboard/summary` (`lowStockCount`); the admin nav already renders it. Hide when zero.
**Accept:** badge matches the dashboard; the list and the dashboard panel agree.

### C5. Dashboard charts (session 5, optional, cut first if short on sessions)
Recharts: bar chart **stock by category** (`/dashboard/stock-by-category`) and a **14-day movement trend** (`/dashboard/movement-trend`, received vs cut). Lazy-load Recharts so the main bundle stays small. Accessible titles and a table-free fallback text.
**Accept:** charts render from the API, no layout shift, bundle split verified by `npm run build -w client`.

### C6. Polish and tests (if sessions remain)
One or two Testing Library tests (product form validation, dashboard low-stock rendering with a mocked API), consistent formatting via `lib/format.js`, empty/error copy review.

## Kickoff prompt

```text
You are Agent C (id: admin) for the Motobond IMS project. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_C_FREEBUFF_admin-dashboard-products.md, then STATUS/admin.md. You may only edit client/src/pages/admin/dashboard/**, client/src/pages/admin/products/**, client/src/pages/admin/low-stock/**, client/src/features/admin/**, client/src/features/products/**, STATUS/admin.md and docs/ai-usage/admin.md. Use only the UI kit in client/src/components with its frozen props, and the API exactly as in the contracts. Do ONE task this session: the first unfinished one. When it meets its acceptance criteria, run npm run verify and npm run brand-check, commit, update STATUS/admin.md and docs/ai-usage/admin.md, then stop.
```

## Done when

C1 to C4 are accepted (C5 and C6 if sessions allow), the dashboard numbers match the API and the seed report, product CRUD persists, and `npm run verify` is green.
