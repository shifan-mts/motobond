# AI usage

This project used multiple AI coding agents against a frozen contract and an ownership split. The logs below are compiled from `docs/ai-usage/*.md`. Prompts are shortened and contain no secrets. Human verification fields are intentionally left for the manager.

## Tools and models

| Agent | Tool / model | Scope |
|---|---|---|
| Manager | OpenCode (big-pickle) | Repository bootstrap, integration, contract checks, final verification, docs and deployment configuration |
| Core (A) | OpenCode backend agent | Express API, models, services, inventory rules and server tests |
| Employee (B) | Kimi (kilo-auto/free) | Client skeleton, employee portal and shared inventory features |
| Admin (C) | Freebuff CLI (DeepSeek V4.1 Flash) | Admin dashboard, products, low-stock screens and tests |
| Data (D) | Hermes data agent | Seed generator, vendors UI, smoke/QA, documentation and dump |
| Design (E) | Design agent | Design system, UI kit, layouts, landing page and SEO |

## Core (A)

### 2026-12-03 · A1–A10 · OpenCode backend agent
- Prompt (shortened): "Implement the Motobond Industries server exactly as `docs/02_CONTRACTS.md`: models, integer-millimetre units, atomic cuts, receipts, damage/adjustment, ledger, dashboard, vendors, enquiries, validation, security and tests."
- Result: Express app with health/meta, products, inventory, vendors, dashboard and enquiries routes; Mongoose models; services holding business rules; integer-millimetre conversion; atomic no-over-cut updates; append-only transactions; zod validation; error envelope; security middleware; supertest suites.
- Human check:

### 2026-12-03 · A10 follow-up · OpenCode (big-pickle)
- Prompt (shortened): "Add the missing invariant and precision coverage: fractional cuts, concurrent cuts, ledger replay and seeded-data verification."
- Result: Added fractional-precision and simultaneous-cut tests, a randomized ledger-invariant test, and a seed determinism/consistency test.
- Human check:

## Employee (B)

### 2026-12-03 · S0-B · Kimi (kilo-auto/free)
- Prompt (shortened): "Build the client skeleton per the contracts, including routes, barrels, foundation files and UI-kit stubs."
- Result: Verified the Vite/React/Tailwind foundation, route table, page barrels, UI kit and portal layouts.
- Human check:

### 2026-12-03 · B1–B8 · Kimi (kilo-auto/free)
- Prompt (shortened): "Implement the Employee Portal inventory, stock-in, cut and history pages with four states, responsive tables/cards and tests."
- Result: Inventory table/cards, searchable product picker, receipt form with preview, cut preview and over-cut guard, history filters, shared admin reuse.
- Human check:

### 2026-12-03 · B follow-up · OpenCode (big-pickle)
- Prompt (shortened): "Add a client test for the cut preview and over-cut disabled state."
- Result: Testing Library test for `CutTapePage` covering 100 m → 65 m and the blocked 101 m state.
- Human check:

## Admin (C)

### 2026-12-03 · C1–C6 · Freebuff CLI (DeepSeek V4.1 Flash)
- Prompt (shortened): "Build the admin dashboard, product management and low-stock screens using the frozen UI kit and contracts, with fixtures for unmerged endpoints."
- Result: Dashboard KPIs, low-stock panel, recent movements, quick actions, charts, products list/modal, low-stock page and tests.
- Human check:

### 2026-12-03 · C5 follow-up · Freebuff CLI (DeepSeek V4.1 Flash)
- Prompt (shortened): "Re-check the dashboard and finish the first unmet acceptance criterion."
- Result: Chart-local loading/error/empty states and a mobile-wrap fix in the low-stock panel.
- Human check:

### 2026-12-03 · C follow-up · OpenCode (big-pickle)
- Prompt (shortened): "Fix the remaining 375 px page-level overflow in the admin dashboard."
- Result: Added `min-w-0` to the dashboard grid column; all routes now pass 375/768/1440 px overflow checks.
- Human check:

## Data (D)

### 2026-12-03 · D1–D2 · Hermes data agent
- Prompt (shortened): "Generate 210 deterministic products, 12 vendors and roughly 700 rolls with a consistent append-only ledger and realistic low stock."
- Result: Seeded catalogue, vendors, rolls, receipts/cuts/damage/adjustments, counters and enquiries.
- Human check:

### 2026-12-03 · D4–D7 · OpenCode (big-pickle)
- Prompt (shortened): "Finish the data deliverables: smoke script, test log, README, architecture, demo script, AI usage, Render config and database export/import."
- Result: `scripts/smoke.mjs`, `scripts/export-db.mjs`, `scripts/import-db.mjs`, `scripts/predeploy-check.mjs`, `render.yaml`, README, architecture and demo docs.
- Human check:

## Design (E)

### 2026-12-03 · E1–E6 · Design agent
- Prompt (shortened): "Build a premium B2B design system, public landing page, portal layouts and SEO artefacts without inventing company facts."
- Result: Tokens, UI kit, public/portal layouts, landing sections, enquiry form, SEO metadata, sitemap generator and sample-value notice.
- Human check:

## Manager

### 2026-12-03 · Bootstrap and final integration · OpenCode (big-pickle)
- Prompt (shortened): "Act as manager: bootstrap the repository, complete the build, run contract, visual and responsive checks, and ship the docs and deployment artefacts."
- Result: Repository initialization; dependency installation; seed and API smoke checks; browser walkthroughs at 375, 768 and 1440 px; production build; final documentation and export scripts.
- Human check:
