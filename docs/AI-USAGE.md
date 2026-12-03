# AI usage

Compiled from `docs/ai-usage/*.md`. Prompts are shortened and contain no secrets. Human verification fields are left as recorded in source logs.

## Source logs

- `docs/ai-usage/core.md`
- `docs/ai-usage/emp.md`
- `docs/ai-usage/admin.md`
- `docs/ai-usage/data.md`
- `docs/ai-usage/design.md` (empty on main at compile time)

## Core (A)

### 2026-12-03 · S0-A · OpenCode (Big Pickle)
- Prompt (shortened): Read AGENTS.md, contracts §2/§6 and Agent A brief; do S0-A server skeleton; run `npm test -w server` and `npm run brand-check`; commit and update STATUS.
- Result: Inspected the worktree and found the foundation already present and merged in `a0933b5`. Verified acceptance instead of duplicating: server tests green, brand-check passed. Updated `STATUS/core.md` and this log only; no server source edits.
- Human check: Manager re-ran the server suite and brand-check after the A-branch merge; 60 server tests green and the merged app/router wiring matches contracts §2/§6.

### 2026-12-03 · A1–A10 audit · OpenCode (Big Pickle)
- Prompt (shortened): Work through A1..A10 in delivery order, with tests; run verify + brand-check after each; commit and update STATUS/AI log.
- Result: Audited the already-merged implementation against every acceptance criterion (products/stock, receipts, cuts atomic + compensation + concurrency, damage/adjust, ledger lists, dashboard, vendors, product writes, enquiries/security). Closed remaining gaps: added a stricter `POST /api/enquiries` rate limiter, made production static serving injectable and added `production-spa.test.js` (deep link + API 404), and added `server/README.md` plus `server/requests.http`. Server suite now 60 tests green; `npm run verify` and brand-check pass.
- Human check: Manager read `inventoryService.js` (conditional atomic cut/receipt/damage/adjust, ledger compensation on write failure), `invariants.test.js` (30-op replay) and `production-spa.test.js`; `npm run verify` passed on merged main (60 server + 17 client tests, build) with brand-check clean.

## Employee (B)

### 2026-12-03 · S0-B · Kimi (kilo-auto/free)
- Prompt (shortened): "Agent B (emp). Do S0-B client skeleton per AGENTS.md/contracts; verify, commit, update STATUS."
- Result: Verified the client Sprint 0 skeleton against all 8 S0-B items; build/test/lint/brand-check green. No source edits (manager committed skeleton).
- Human check: Manager checked routes/barrels/lib/UI kit against contracts §5.2–§5.5 and fixed the two missed manager-owned items in `client/vite.config.js` (`strictPort`, `@` alias); verify and brand-check green.

### 2026-12-03 · B1-B8 · Kimi (kilo-auto/free)
- Prompt (shortened): "Continue B1-B8 in worktree ../mb-emp; only edit pages/employee/** and features/inventory/**; use UI kit + contracts; usePortalBase for links; verify + brand-check + commit each task."
- Result: Completed the remaining employee-portal acceptance criteria on top of the peer's B1-B4 work: roll drawer + RollList (B1), stock-in result panel with roll codes (B2), cut page adjust/damage actions (B3), history CSV export (B4), shared feature exports (B5), AdjustRollDialog + DamageRollDialog + schemas (B8), and Testing Library tests for stock-in and history plus cut mock update (B7). Files under client/src/features/inventory/** and client/src/pages/employee/**. `npm run verify` exit 0 (client 17, server 58, build OK); brand-check pass.
- Human check: Manager reviewed the merged employee pages/dialogs and their tests; all UI paths use `usePortalBase`, four states are present, and the suite passed again after the B-branch merge on main.

### 2026-12-03 · B6 · Kimi (kilo-auto/free)
- Prompt (shortened): "Resume Agent B; finish anything half done then first unfinished task; same ownership + end-of-task routine."
- Result: B6 polish/a11y — made ProductPicker fully keyboard-operable (Arrow keys, Enter, Escape, aria-activedescendant/controls, active highlight, scroll-into-view, memoized items) and added a keyboard test. Confirmed skeleton/empty/error/success states, responsive cards + overflow-x tables, and lib/format formatting across the four pages. Files: client/src/features/inventory/ProductPicker.jsx and __tests__/ProductPicker.test.jsx. `npm run verify` exit 0 (client 18, server 58, build OK, 0 lint problems); brand-check pass.
- Human check: Manager reviewed the ProductPicker change and its keyboard test on the merged branch; full verify and brand-check passed after the merge.

## Admin (C)

### 2026-12-03 · C1–C6 · Freebuff CLI (DeepSeek V4.1 Flash)
- Prompt (shortened, no secrets): "You are Agent C (admin) ... build the admin dashboard, product management and low-stock screens; use only the UI kit and the contracts exactly, with fixtures for unmerged endpoints. End with npm run verify, brand-check, commit, STATUS and AI usage log."
- Result: Dashboard (KPIs, low-stock alert/panel, recent movements, quick actions, lazy Recharts charts), products list with filters/table/cards, full low-stock page, create/edit product modal with zod validation and server field mapping, count badge, and two Testing Library tests. Files under `client/src/pages/admin/{dashboard,products,low-stock}/**` and `client/src/features/{admin,products}/**`.
- Human check: Manager read `DashboardPage.jsx`, `DashboardCharts.jsx` and `ProductFormModal.jsx`; server errors (including DUPLICATE_SKU/422) map to fields, and the merged suite passes.

### 2026-12-03 · C5 follow-up · Freebuff CLI (DeepSeek V4.1 Flash)
- Prompt (shortened, no secrets): "Re-check the admin dashboard against the brief; finish the first unmet acceptance criterion, then verify, brand-check, commit and update STATUS."
- Result: Reworked `DashboardCharts.jsx` so each chart has its own loading, error and empty state in a fixed `h-72` body, and updated the lazy Suspense fallback in `DashboardPage.jsx` to match the loaded card headers and height. Prevents false empty copy and layout shift; includes a mobile-wrap fix in `LowStockPanel.jsx`.
- Human check: Manager confirmed the card state branches and matching Suspense fallback in the merged code; layout height is fixed and verify is green.

### 2026-12-03 · C3 follow-up · Freebuff CLI (DeepSeek V4.1 Flash)
- Prompt (shortened, no secrets): "Audit the admin acceptance criteria against the current code and fix the first unmet one."
- Result: Reworked the `/admin/products?new=1` handling in `ProductsPage.jsx` to open the create modal and remove the parameter from the URL immediately, per contracts 5.9, without closing the modal.
- Human check: Manager verified commit `7dd6a3d` on main: the effect opens the modal from the query param and replaces the URL without the param; verify remains green.

### 2026-12-03 · C-final-audit · Freebuff CLI (DeepSeek V4.1 Flash)
- Prompt (shortened, no secrets): "Re-read AGENTS, STATUS and the brief; finish anything half done, then do the first unfinished task."
- Result: Audited all owned admin files and acceptance criteria; found no unfinished owned code. Recorded the final audit in STATUS/admin.md. The only remaining item, the low-stock nav badge (CR-admin-1), stays blocked on manager-owned PortalLayout/config/nav.
- Human check: Manager agrees admin-owned code is complete; CR-admin-1 is forwarded to the design agent (PortalLayout is design-owned, not manager-owned).

### 2026-12-03 · C3-deep-link-follow-up · Freebuff CLI (DeepSeek V4.1 Flash)
- Prompt (shortened, no secrets): "Re-read AGENTS, STATUS and the brief; finish anything half done, then do the first unfinished task."
- Result: Fixed `/admin/products?new=1` to open the create modal and immediately remove `new` from the URL while keeping the modal open, per contracts 5.9. Changed `ProductsPage.jsx` to track create-modal state instead of deriving it from the query string.
- Human check: Manager reviewed the merged `ProductsPage.jsx` create-modal state handling and ran verify/brand-check on main; both green.

## Data (D)

### 2026-12-03 · D4/D5 · Codex GPT-6
- Prompt: Run the local seeded API smoke workflow and document QA results.
- Result: Seeded the Agent D database, passed all 20 local smoke checks, verified seed/dashboard totals, and recorded automated and pending manual/deployment checks in `docs/TEST-LOG.md`.
- Human check: Manager re-ran `npm run seed` on main (210 products, 12 vendors, 693 rolls, 1,837 transactions, 24 low-stock) and `scripts/smoke.mjs` against the merged app; all 20 checks passed (over-cut, four-decimal cut, exact remainder, damage and ledger included).

## Design (E)

No entries in `docs/ai-usage/design.md` on main at compile time.
