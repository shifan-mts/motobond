# STATUS admin
Updated: 2026-12-03 12:25
## Done
- C2: `/admin/products` list with debounced search, category/status/sort filters, paginated desktop table and mobile cards, stock badge from `stock.severity`, muted inactive rows, empty/error/loading states.
- C1: `/admin/dashboard` with four KPI cards from `/dashboard/summary`, prominent low-stock alert, top-8 low-stock panel with severity/shortfall/"Receive stock" links, recent 10 movements, and quick actions.
- C4: `/admin/low-stock` full list with severity filter and shortfall CTAs; `features/admin/LowStockBadge.jsx` count badge (hidden at zero) using `/dashboard/summary`.
- C3: create/edit product modal with all PRD fields (including active), react-hook-form + zod matching server limits, live SKU upper-casing, `DUPLICATE_SKU` and 422 field mapping, deep link `?new=1`, `ConfirmDialog` deactivate/activate, invalidation of `['products']`, `['product']`, `['dashboard']`.
- C3 follow-up: opening `/admin/products?new=1` now removes `new` from the URL immediately after the create modal opens, per contracts 5.9, while keeping the modal open until it is dismissed.
- Final audit: re-checked C1–C6 acceptance against `docs/02_CONTRACTS.md`; all owned criteria (KPIs, low-stock panel/movements, products CRUD and filters, low-stock page, charts, tests) are implemented and green. No further owned code changes remain.
- C5: Recharts stock-by-category and 14-day movement trend, lazy-loaded in a separate `DashboardCharts` chunk with accessible titles and screen-reader summaries.
- C5 follow-up: each chart now owns its loading, error and empty state inside a fixed-height card, and the Suspense fallback mirrors the loaded card headers and body height, so no false "no stock" copy appears while one query is pending and nothing shifts when the chart chunk arrives.
- C6: Tests for product-form validation/SKU casing and dashboard low-stock rendering against mocked API fixtures.
## In progress
- none
## Next
- none: all owned acceptance criteria are complete; only CR-admin-1 (nav badge mount) remains externally blocked
## Blockers / change requests
### CR-admin-1: render the low-stock count badge in the admin navigation
- Blocked: C4 (badge is not visible in the nav)
- Need: in `client/src/components/layout/PortalLayout.jsx`, import `{ LowStockBadge }` from `../../features/admin/LowStockBadge.jsx` and render it after the "Low stock" nav label.
- Why: `PortalLayout` and `client/src/config/nav.js` are manager/design-owned; the badge component exists and hides itself when `lowStockCount` is zero.
## Dependencies added
- none
## Notes
- The brief's worktree `../mb-admin` does not exist in this environment; the only worktree is the project root on `main`, so I continued there without creating or switching branches.
- A concurrent worker produced parallel copies of several Agent C modules during an earlier session. I consolidated them into one implementation and removed the duplicate files (`features/admin/{LowStockList,RecentMovements,StockByCategoryChart,MovementTrendChart}.jsx`, `features/products/schema.js`) before running verify.
- A concurrent writer also added a mobile-wrap fix to `LowStockPanel.jsx`; it is included in this session's commit.
- `npm run verify` (56 server tests, 13 client tests, production build) and `npm run brand-check` (226 files) pass on this worktree.
