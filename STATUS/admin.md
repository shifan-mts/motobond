# STATUS admin
Updated: 2026-12-03 10:52
## Done
- C2: `/admin/products` list with debounced search, category/status/sort filters, paginated desktop table and mobile cards, stock badge from `stock.severity`, muted inactive rows, empty/error/loading states.
- C1: `/admin/dashboard` with four KPI cards from `/dashboard/summary`, prominent low-stock alert, top-8 low-stock panel with severity/shortfall/"Receive stock" links, recent 10 movements, and quick actions.
- C4: `/admin/low-stock` full list with severity filter and shortfall CTAs; `features/admin/LowStockBadge.jsx` count badge (hidden at zero) using `/dashboard/summary`.
- C3: create/edit product modal with all PRD fields (including active), react-hook-form + zod matching server limits, live SKU upper-casing, `DUPLICATE_SKU` and 422 field mapping, deep link `?new=1`, `ConfirmDialog` deactivate/activate, invalidation of `['products']`, `['product']`, `['dashboard']`.
- C5: Recharts stock-by-category and 14-day movement trend, lazy-loaded in a separate `DashboardCharts` chunk with accessible titles and screen-reader summaries.
- C6: Tests for product-form validation/SKU casing and dashboard low-stock rendering against mocked API fixtures.
## In progress
- none
## Next
- none: C1–C6 complete
## Blockers / change requests
### CR-admin-1: render the low-stock count badge in the admin navigation
- Blocked: C4 (badge is not visible in the nav)
- Need: in `client/src/components/layout/PortalLayout.jsx`, import `{ LowStockBadge }` from `../../features/admin/LowStockBadge.jsx` and render it after the "Low stock" nav label.
- Why: `PortalLayout` and `client/src/config/nav.js` are manager/design-owned; the badge component exists and hides itself when `lowStockCount` is zero.
## Dependencies added
- none
## Notes
- A concurrent worker produced parallel copies of several Agent C modules during this session. I consolidated them into one implementation and removed the duplicate files (`features/admin/{LowStockList,RecentMovements,StockByCategoryChart,MovementTrendChart}.jsx`, `features/products/schema.js`) before running verify.
- `npm run verify` and `npm run brand-check` pass on this worktree.
