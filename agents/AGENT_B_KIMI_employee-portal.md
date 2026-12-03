# Agent B: Employee Portal (Kimi Code)

**Id:** `emp` · **Branch/worktree:** `agent/emp` (`../mb-emp`) · **Tool:** Kimi Code CLI

## Mission

Build the **Employee Portal**: the four screens where the roll-level workflow happens (inventory view, add stock, tape cutting, stock history). These same four pages are also mounted inside the Admin Portal, so write them as reusable feature components. The cut flow is the single most important screen in the whole product.

You also run the client half of **Sprint 0** (client skeleton), see section "Sprint 0 task S0-B".

## You own

- `client/src/pages/employee/**`
- `client/src/features/inventory/**`
- `STATUS/emp.md`, `docs/ai-usage/emp.md`

Never edit other folders. Use the UI kit from `client/src/components/**` (owned by Agent E, props are frozen) and `lib/*` (manager). Missing helper or kit prop? Write a change request in STATUS and work around it locally.

## Read first

`AGENTS.md` → `docs/02_CONTRACTS.md` (sections 0 to 5) → `docs/01_FULL_REPORT.md` sections 5, 7 (UI spec for the employee pages).

## A note on your tool's quota

Kimi Code access is part of Kimi's membership plans and uses a rolling 5-hour usage window plus a monthly credit pool. Check `/usage` at the start of a session. If you hit the window, commit, update STATUS, and resume after it resets. The manager can hand tasks B5 to B7 to another agent if needed.

## Sprint 0 task S0-B: client skeleton (runs first, concurrently with Agent A's S0-A)

Goal: after this task every other agent can start without waiting.
Create (on your branch, from the root commit the manager made):

1. `client/` Vite + React 18 + Tailwind 3.4 setup, dependencies from contracts section 5.1, Vite dev proxy `/api` to `http://localhost:5000`, `@` alias to `src`.
2. Foundation files exactly as contracts section 5.2: `main.jsx`, `App.jsx`, `routes.jsx` (all routes from section 5.4, lazy-loaded, with `PortalLayout`/`PublicLayout`), `lib/api.js`, `lib/queryKeys.js`, `lib/format.js`, `lib/hooks.js`, `config/nav.js`, `config/categories.js`.
3. **Stub pages** at every path in the route table, each `export default function XPage() { return <PageHeader title="…" /> }`, plus barrels `pages/employee/index.js`, `pages/admin/index.js`, `pages/landing/index.js` (incl. `NotFoundPage`).
4. **Working UI-kit stubs** for every component in contracts section 5.5 with the exact props (plain Tailwind, functional, accessible; Agent E restyles them later). Include `features/admin/LowStockBadge.jsx` (returns `null`) and `features/inventory/index.js` (empty exports).
5. Tailwind theme with the tokens from section 5.7, fonts via `@fontsource-variable/inter` and `@fontsource/jetbrains-mono`.
6. Client scripts: `dev`, `build`, `preview`, `lint`, `test`. One passing test (renders the app shell).
7. `vite.config.js` reads `VITE_PORT` (default 5173, `strictPort: true`) and `API_PROXY_TARGET` (default `http://localhost:5000`) from the environment via `loadEnv`, so five worktrees can run side by side. Never hard-code ports.
8. `usePortalBase()` in `lib/hooks.js` (contracts 5.8) and the four public routes `/products`, `/industries`, `/capabilities`, `/contact` in `routes.jsx` (contracts 5.4, all rendering `LandingPage` for now).

**Accept:** `npm run dev -w client` shows the landing stub; every route in the table renders a stub inside the correct layout; the employee and admin portals have different navs; `npm run build -w client` passes; no file contains placeholder text other than "coming soon" stubs.
Commit as `chore(client): foundation skeleton` and tell the manager to merge it **first**.

## Tasks (after Sprint 0), one commit each

### B1. Inventory page (`/employee/inventory`)
- Debounced search by name or SKU, category filter chips (from `config/categories`), status = active only, pagination.
- Table: SKU (mono), product, category, **available rolls**, **total metres**, stock badge (`OK` / `LOW` / `CRITICAL` using `stock.isLowStock` and metres vs min), expand/open action.
- Opening a product shows its **individual rolls** (drawer or expandable row): roll code (mono), vendor, received date, received length, **remaining length with `RollProgress`**, status. Choose AVAILABLE by default with a toggle to show depleted/damaged.
- Mobile: product cards instead of a wide table; roll list as stacked cards.
**Accept:** works against `GET /products` and `GET /products/:id/rolls`; loading, empty (clear filters CTA) and error states; no page-level horizontal overflow at 375 px.

### B2. Add stock page (`/employee/stock-in`)
- Product picker: searchable combobox (debounced API search, shows SKU + name, handles 200+ products), reads `?product=<id>` from the URL to preselect.
- Fields: vendor select (active vendors), number of rolls (integer 1 to 200), length per roll (m, prefilled from `standardRollLengthM`, editable), purchase price per metre (prefilled), invoice/reference, batch number, received date, notes.
- Live preview card: "Adding 4 rolls × 50 m = **200 m**, value ₹…" and current vs new totals.
- Submit calls `POST /inventory/receipts`; on success show a result panel with the **new roll codes**, toast, invalidate queries per contracts 5.3, and offer "Add more" / "View inventory". Build every link with `usePortalBase()` (contracts 5.8) because this page is also mounted at `/admin/stock-in`.
**Accept:** validation messages inline; server 422 details mapped to fields; double-submit prevented; after success the inventory page shows the new rolls without a manual refresh.

### B3. Tape cutting page (`/employee/cut`), the key screen
- Step 1: choose product (same combobox; reads `?product=` and `?roll=` per contracts 5.9, then clears them). Step 2: choose a roll from AVAILABLE rolls as selectable cards: roll code, vendor, `RollProgress`, remaining length prominent.
- Step 3: cut length input (m, up to 3 decimals) with **live calculation `Current − Cut = Remaining`**, the progress bar showing the after state, and an inline error plus disabled submit when cut is empty, <= 0, or greater than remaining. Optional reference (for example job/order number) and notes.
- Submit calls `POST /inventory/cuts`. Success state shows before and after lengths and the transaction code; roll stays selectable if still available; fully cut roll shows "Roll depleted".
- Server `409 INSUFFICIENT_ROLL_LENGTH` (for example a stale screen) is shown clearly and the roll list refreshes. Never clamp or adjust the number for the user.
- **Mark roll damaged** action (confirm dialog, note required) calling `POST /inventory/rolls/:rollId/damage`.
**Accept:** the PRD example works in the browser (100 m roll, cut 35 m, same roll now 65 m); over-cut is impossible to submit and is handled if the server still rejects; component tests cover the preview maths and the disabled/enabled states.

### B4. Stock history page (`/employee/history`)
- Table from `GET /inventory/transactions`: date and time, type badge (`RECEIPT`/`CUT`/`DAMAGE`/`ADJUSTMENT`), product (SKU + name), roll code, quantity (m, signed visually: received +, cut −), before → after, vendor or reference. Filters: type, product, date range, search. Pagination.
- **Export CSV** of the current filtered result (client-side generation, current page set, with a note if more pages exist).
**Accept:** filters combine; dates shown in local time; mobile card layout.

### B5. Shared feature components
Export from `features/inventory/index.js`: `InventoryPage`-level pieces as components (`InventoryTable`, `RollList`, `StockInForm`, `CutForm`, `TransactionTable`) so the admin portal can reuse them. The four page files stay thin wrappers.
**Accept:** the admin routes (`/admin/inventory`, `/admin/stock-in`, `/admin/cut`, `/admin/history`) render the same components inside the admin layout without code changes on your side.

### B6. States, responsive, polish
Skeletons, empty states, error states, focus handling, keyboard use of the combobox, 375/768/1440 px check, consistent number and date formatting through `lib/format.js`.

### B7. Tests
Testing Library tests: cut form (preview, over-cut disabled, success state), stock-in form (preview maths, validation), history filters. Mock `lib/api.js`.
**Accept:** tests pass in `npm run verify`.

### B8. Adjust roll length (inventory correction)
- Action "Adjust length" on each AVAILABLE roll (in `RollList`, therefore also available from the cut page) opening a `Modal`: new remaining length (m, 0 up to the received length, 3 decimals), reason required. Calls `POST /inventory/rolls/:rollId/adjust`, maps 409 `ROLL_NOT_AVAILABLE` and 422 details to the form, invalidates per contracts 5.3.
- Shows a clear before and after preview. Setting 0 depletes the roll (say so in the dialog). Export `AdjustRollDialog` from `features/inventory/index.js`.
**Accept:** adjusting 65 m to 60 m updates the roll and the history shows an `ADJUSTMENT` row with before 65, after 60; adjusting a damaged roll shows the server error; test covers the over-received validation.

## Working before the API is merged

If Agent A's endpoints are not merged yet, build against fixtures shaped exactly like contracts section 4.7 (in `features/inventory/__fixtures__/`) and test with a mocked `lib/api.js`. Switch to the real API only after the manager says the endpoint is merged and you have rebased.

## Kickoff prompt (Sprint 0)

```text
You are Agent B (id: emp) for the Motobond IMS project. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_B_KIMI_employee-portal.md. Do task S0-B (client skeleton) first. You may only edit client/**, STATUS/emp.md and docs/ai-usage/emp.md during Sprint 0. Follow the contracts exactly: routes, stub pages, barrels, lib files and the UI-kit stubs with the specified props. Run npm run build -w client and npm run brand-check, commit, update STATUS/emp.md, then stop and wait for the manager.
```

## Kickoff prompt (after Sprint 0)

```text
You are Agent B (id: emp) for the Motobond IMS project. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_B_KIMI_employee-portal.md, then STATUS/emp.md. You may only edit client/src/pages/employee/**, client/src/features/inventory/**, STATUS/emp.md and docs/ai-usage/emp.md. Use the UI kit in client/src/components (frozen props) and the API exactly as in the contracts. Build every link with usePortalBase() because your pages are also mounted in the admin portal. Continue with the first unfinished task; after each task run npm run verify and npm run brand-check, commit, update STATUS and the AI usage log. Stop when done, at a usage limit, or when blocked twice on the same problem.
```

## Done when

S0-B, B1 to B8 are accepted; the PRD flow (receive, cut 35 m of 100 m, see 65 m, see both in history) works on the real API; `npm run verify` is green.
