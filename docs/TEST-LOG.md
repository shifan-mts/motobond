# Test log

## 2026-12-03 · local Agent D worktree

**Build:** `agent/data` at `b97f54f`  
**Environment:** Node 22.22.1, local MongoDB configured by `server/.env`, API on port 5004. The configured worktree database was reseeded for this run.

### Seed reconciliation

Seed completed with 210 products, 12 vendors, 693 rolls (30 depleted, 10 damaged), and 1,837 ledger transactions. The seed report and `GET /api/dashboard/summary` both reported 653 available rolls, 11,883.484 available metres, ₹68,691.86 inventory value, and 24 low-stock products. The seed integrity Vitest also passed, including ledger replay and repeat-run determinism.

### D4 smoke run

Command: `BASE_URL=http://127.0.0.1:5004 node scripts/smoke.mjs`

| ID | Result | Case |
|---|---|---|
| TC-DEP-01 | PASS | Health endpoint reports database up. |
| TC-SRC-03 | PASS | Eight categories exposed. |
| TC-PRD-01 | PASS | Dedicated QA product created and active. |
| TC-VEN-01 | PASS | Active vendor found. |
| TC-INV-01 | PASS | Two 100 m rolls received with unique codes and updated totals. |
| TC-DSH-01 | PASS | Dashboard increased by 2 rolls, 200 m and ₹4,000. |
| TC-SRC-01 | PASS | Exact SKU search. |
| TC-SRC-02 | PASS | Product name fragment search. |
| TC-CUT-01 | PASS | 35 m cut left 65 m on the same roll; second roll unchanged. |
| TC-DSH-02 | PASS | Dashboard decreased by exactly 35 m and ₹700. |
| TC-CUT-02 | PASS | 101 m over-cut rejected without stock or ledger change. |
| TC-CUT-04 | PASS | Four-decimal cut rejected with validation error. |
| TC-CUT-03 | PASS | Exact remainder depleted the roll. |
| TC-DMG-01 | PASS | Damaged roll excluded from inventory totals. |
| TC-DMG-02 | PASS | Damage without a note rejected. |
| TC-LED-01 | PASS | History contains receipt, cut and damage rows. |
| TC-VEN-03 | PASS | Vendor purchase history includes both new receipt rolls. |
| TC-PRD-04 | PASS | Deactivated product hidden from active list. |
| TC-PRD-05 | PASS | Reactivated product visible again. |
| TC-WEB-02 | PASS | Sample enquiry persisted. |

**Result: 20 passed, 0 failed.** The smoke script left its dedicated QA product inactive and with no available rolls as documented in the script.

### Other automated checks

`npm run verify` passed: ESLint, 13 client tests, 58 server tests, and production build. `npm run brand-check` passed (213 files scanned).

### Pending manual and deployment checks

No browser automation is available in this session, so the UI-specific items in the section 12 checklist (visual states, responsive widths, keyboard/dialog behavior, navigation and landing page) were not manually checked. No deployed URL was configured, so the deployed smoke run and deployment checks TC-DEP-02/03 remain pending. Run these when a deployed URL and browser are available; do not report them as passes based on the API smoke run.

## 2026-12-03 · manager merge verification (recorded from manager handoff)

**Build:** main at `cbf8eb0` after all branch merges.  
**Environment:** Local merged app; database reseeded on manager environment.

### Manager-reported smoke/browser evidence

- `npm run verify` and `npm run brand-check` reported green on main.
- Database reseeded.
- `scripts/smoke.mjs` passed 20/20.
- Browser pass reported no horizontal overflow or console errors across 9 routes at 375/768/1440 px.

These items are recorded from manager handoff; this Agent D session did not independently rerun browser or deployed checks. Deployed smoke and deployment checks remain pending until a deployed URL and browser/deployment access are available.
