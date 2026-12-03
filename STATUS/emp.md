# STATUS emp
Updated: 2026-12-03 11:35 local (worktree ../mb-emp, branch agent/emp)
## Done
- S0-B: verified complete (build/test/lint/brand-check green) — foundation skeleton committed by manager.
- B1 Inventory: added roll drawer (open product -> individual rolls) with RollList (roll code, vendor, received date, received length, remaining + RollProgress, status), AVAILABLE/All toggle, loading/empty/error states, links to stock-in/cut via usePortalBase. Files: pages/employee/inventory/InventoryPage.jsx, features/inventory/RollList.jsx.
- B2 Add stock: added success result panel listing new roll codes with "Add more" and "View inventory" (usePortalBase). File: pages/employee/stock-in/StockInPage.jsx.
- B3 Cut: added "Adjust length" and "Mark damaged" actions on the selected roll (dialogs). File: pages/employee/cut/CutTapePage.jsx.
- B4 History: added Export CSV of the current filtered page (signed quantity, before->after) with a note when more pages exist. File: pages/employee/history/HistoryPage.jsx.
- B5 Shared components: features/inventory/index.js now exports RollList, AdjustRollDialog, DamageRollDialog and schemas; pages reuse them (admin mounts same page components).
- B8 Adjust: AdjustRollDialog (new remaining 0..received, reason required, before/after preview, 409/422 mapped, 0 depletes) + DamageRollDialog (note required). Files: features/inventory/{AdjustRollDialog,DamageRollDialog}.jsx, schemas.js (damageSchema, makeAdjustSchema).
- B7 Tests: added StockInPage (preview maths + vendor validation) and HistoryPage (render + CSV button + type filter) tests mocking lib/api.js; updated cut test mock for new dialog exports. 17 client tests pass.
- Verify: `npm run verify` exit 0 (client 17, server 58, build OK); `npm run brand-check` pass (218 files).
## In progress
- none
## Next
- Await manager merge of agent/emp; then B6 cross-view polish if requested.
## Blockers / change requests
- none
## Dependencies added
- none