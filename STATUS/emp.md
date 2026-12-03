# STATUS emp
Updated: 2026-12-03 12:10 local (worktree ../mb-emp, branch agent/emp)
## Done
- S0-B: verified complete (build/test/lint/brand-check green) — foundation skeleton committed by manager.
- B1 Inventory: roll drawer (open product -> individual rolls) with RollList (code, vendor, received date, received length, remaining + RollProgress, status), AVAILABLE/All toggle, loading/empty/error states, stock-in/cut links via usePortalBase. Files: pages/employee/inventory/InventoryPage.jsx, features/inventory/RollList.jsx.
- B2 Add stock: success result panel listing new roll codes with "Add more" and "View inventory" (usePortalBase). File: pages/employee/stock-in/StockInPage.jsx.
- B3 Cut: "Adjust length" and "Mark damaged" actions on the selected roll. File: pages/employee/cut/CutTapePage.jsx.
- B4 History: Export CSV of the current filtered page (signed quantity, before->after) + note when more pages exist. File: pages/employee/history/HistoryPage.jsx.
- B5 Shared components: features/inventory/index.js exports RollList, AdjustRollDialog, DamageRollDialog and schemas; pages reuse them (admin mounts same page components).
- B8 Adjust: AdjustRollDialog (new remaining 0..received, reason required, before/after preview, 409/422 mapped, 0 depletes) + DamageRollDialog (note required). Files: features/inventory/{AdjustRollDialog,DamageRollDialog}.jsx, schemas.js.
- B6 Polish/a11y: ProductPicker is fully keyboard-operable (ArrowUp/Down move active option, Enter selects, Escape closes, aria-activedescendant + aria-controls, active highlight, scroll-into-view, items memoized). States (skeleton/empty/error/success), responsive cards + overflow-x tables, and lib/format number/date formatting verified across the four pages.
- B7 Tests: StockInPage (preview maths + vendor validation), HistoryPage (render + CSV + type filter), ProductPicker (keyboard select) tests mocking lib/api.js; cut test mock updated. 18 client tests pass.
- Verify: `npm run verify` exit 0 (client 18, server 58, build OK, 0 lint problems); `npm run brand-check` pass (219 files).
## In progress
- none
## Next
- Await manager merge of agent/emp. B1-B8 all accepted; remaining "done when" item (full PRD flow on real API) is the manager/QA integration step.
## Blockers / change requests
- none
## Dependencies added
- none