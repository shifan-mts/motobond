# AI usage log: core

### 2026-12-03 · S0-A · OpenCode (Big Pickle)
- Prompt (shortened): Read AGENTS.md, contracts §2/§6 and Agent A brief; do S0-A server skeleton; run `npm test -w server` and `npm run brand-check`; commit and update STATUS.
- Result: Inspected the worktree and found the foundation already present and merged in `a0933b5`. Verified acceptance instead of duplicating: server tests green, brand-check passed. Updated `STATUS/core.md` and this log only; no server source edits.
- Human check:

### 2026-12-03 · A1–A10 audit · OpenCode (Big Pickle)
- Prompt (shortened): Work through A1..A10 in delivery order, with tests; run verify + brand-check after each; commit and update STATUS/AI log.
- Result: Audited the already-merged implementation against every acceptance criterion (products/stock, receipts, cuts atomic + compensation + concurrency, damage/adjust, ledger lists, dashboard, vendors, product writes, enquiries/security). Closed remaining gaps: added a stricter `POST /api/enquiries` rate limiter, made production static serving injectable and added `production-spa.test.js` (deep link + API 404), and added `server/README.md` plus `server/requests.http`. Server suite now 60 tests green; `npm run verify` and brand-check pass.
- Human check:
