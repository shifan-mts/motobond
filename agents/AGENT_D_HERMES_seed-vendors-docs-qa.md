# Agent D: Seed Data, Vendors Page, QA, Docs, Deploy Config (Hermes)

**Id:** `data` · **Branch/worktree:** `agent/data` (`../mb-data`) · **Tool:** Hermes Agent (open source, bring your own free model)

## Mission

You are the bulk worker. Four independent jobs, in this order: (1) the **seed data generator** with 210 realistic products, (2) the **Admin Vendors page**, (3) the **API smoke/QA script** and test log, (4) **README, AI-usage doc, architecture notes, deploy config and DB export**. None of them blocks the critical path except the seed (the whole team wants real data early).

## You own

- `server/seed/**`, `server/scripts/**`, `scripts/**`
- `client/src/pages/admin/vendors/**`, `client/src/features/vendors/**`
- `README.md`, `docs/AI-USAGE.md`, `docs/TEST-LOG.md`, `docs/ARCHITECTURE.md`, `docs/DEMO-SCRIPT.md`, `render.yaml`, `dump/**`
- `STATUS/data.md`, `docs/ai-usage/data.md`

Never edit `server/src/**` (Agent A) or other client folders. Use the models and `utils/units.js` from `server/src` by importing them (read-only). Missing something? Write a change request in STATUS.

## Read first

`AGENTS.md` → `docs/02_CONTRACTS.md` (sections 2, 3, 4.4, 8 especially) → `docs/01_FULL_REPORT.md` sections 8, 11, 12.

## Model and quota setup (Hermes)

Hermes keeps provider credentials separate from model routing. Free options, in order of preference for this job:
1. **Nous Portal free plan** (free models only, standard rate limits): `hermes setup`, pick the Free plan.
2. **OpenRouter `:free` models** (`OPENROUTER_API_KEY`, pick a `:free` coding model with tool calling and 64k+ context).
3. **NVIDIA NIM free key** (`NVIDIA_API_KEY` from build.nvidia.com).
4. **Local Ollama** (`http://localhost:11434/v1`): unlimited and offline, best fallback when hosted limits run out. Use the largest coder model your machine runs comfortably.

Tips: restrict tools with `hermes chat --toolsets "file,terminal"` on small models to save context; use `hermes --continue` to resume; run `/usage` to see limits. Free-model prompts may be logged by providers, so never paste real credentials.

## Tasks (do in order, one commit each)

D1 can start immediately (pure data). D2 needs Agent A's models from Sprint 0 (the manager tells you when they are merged). Your seed runs against **your own** database from `server/.env`; it wipes that database.

### D1. Seed catalogue modules (pure data, no database yet; can start immediately)
`server/seed/data/`: `categories.js` (the 8 categories with SKU codes, width/thickness ranges, typical roll lengths, price ranges), `brands.js` (fictional brands such as "Motobond ProSeries", no real trademarks), `vendors.js` (12 fictional Indian suppliers with contact person, phone, email on an `.example` domain, address, GST-style number), `rng.js` (seeded `mulberry32`), `products.js` (generator producing exactly **210** unique products: SKU `MB-<CODE>-<####>`, names like `Motobond ProSeries VHB Acrylic Foam Tape 12mm`, realistic widths 6 to 100 mm, thickness, roll lengths 25 to 200 m, per-metre prices, `minStockM`).
**Accept:** unit tests (Vitest, in `server/seed/__tests__`; the server Vitest config includes that folder, set up in Sprint 0): count is 210, SKUs unique and match the regex, every category used about 26 times, deterministic (two runs identical), all prices and lengths positive, the restricted company name appears nowhere (`npm run brand-check`).

### D2. Seed runner (`npm run seed`)
`server/scripts/seed.js` (also exported function for tests): wipes and recreates `products`, `vendors`, `rolls`, `stocktransactions`, `enquiries`, `counters`; inserts D1 data; creates 2 to 6 rolls per product (about 700) received over the last 30 to 45 days with `costPerMetre` near the product's purchase price; simulates cuts so remaining lengths are varied; marks about 10 rolls `DAMAGED` and about 40 `DEPLETED`; writes the **ledger consistently**: one `RECEIPT` per roll, `CUT` rows whose sums match each roll's consumption, a few `DAMAGE` and `ADJUSTMENT` rows; sets counters past the highest used sequence; makes 10 to 12 percent of active products low-stock (a few CRITICAL); adds a handful of sample enquiries. Lengths in integer millimetres via `units.js`; codes via the same format as the API (`RL-2026-000001`).
Prints a **reconciliation report**: counts per collection, rolls by status, total available rolls and metres, inventory value, low-stock count. Supports `--reset` and `MONGODB_URI` from the environment.
**Accept:** idempotent; after a run, an independent check in a test verifies per roll `remaining = received − Σ cuts − damage/adjust effects`, no negative or over-received lengths, every ledger row references an existing roll, available metres equal the report; once Agent A's endpoints are merged, `GET /dashboard/summary` equals the report to the metre and rupee.

### D3. Admin Vendors page (`/admin/vendors`) (needs A7 merged; start with fixtures)
- List with search and status filter, pagination, active toggle; columns: name, contact person, phone, email, products purchased, last purchase.
- `/admin/vendors?new=1` opens the create modal and then removes the parameter (contracts 5.9).
- Create/edit modal (name required, email and phone format, GST optional, address, notes) with react-hook-form + zod; server `409 DUPLICATE_NAME` on the name field.
- **Vendor detail drawer** from `GET /vendors/:id/purchases`: summary cards (rolls, metres, spend, products), by-product table, latest receipts table (date, roll code, product, length, cost/m, reference).
- Four states everywhere; mobile cards.
**Accept:** CRUD persists; vendor with no purchases shows a friendly empty state; a receipt made in the employee portal appears in that vendor's history after refetch.

### D4. API smoke and QA script
`scripts/smoke.mjs` (Node 20, `fetch`, no dependencies): takes `BASE_URL` (local or deployed) and runs the PRD workflow end to end against real data: search by SKU and by name fragment; receive 2 rolls × 100 m; cut 35 m (expect 65 m on the same roll, other roll unchanged); over-cut 101 m (expect 409, no change); cut exact remainder (expect `DEPLETED`); mark a roll damaged (excluded from totals); history rows exist; dashboard totals move by exactly the amounts; vendor purchases updated; product deactivate hides it from the default list; enquiry persists. Prints a PASS/FAIL table mapped to TC-IDs from the report; exits non-zero on any failure. Cleans up after itself where possible (or uses a dedicated test product).
**Accept:** passes against the local seeded app; prints readable output.

### D5. Test log
Run D4 plus the manual checklist (TC list in `docs/01_FULL_REPORT.md` section 12) and record results in `docs/TEST-LOG.md` (date, build, environment, each TC pass/fail/notes). Run it twice: local, then the deployed URL when available. File defects as change requests in STATUS for the owning agent.

### D6. Documentation
- `README.md` per the outline in the report (overview, live URLs, stack, features by portal, architecture, setup, env table, scripts, seed notes, business rules, API summary, demo walkthrough, SEO/performance notes, known limitations, unauthenticated-demo security note).
- `docs/AI-USAGE.md`: compile from `docs/ai-usage/*.md`: tools used (name each tool and the model if known), what each was used for, representative prompts (shortened), human verification (leave a clearly marked field for the manager to fill in). Be factual, no invented claims.
- `docs/ARCHITECTURE.md` (<= 1.5 pages: diagram, data model, the cut algorithm, key decisions), `docs/DEMO-SCRIPT.md` (the rehearsed demo path from the report).
**Accept:** a fresh clone can follow the README to a running app; docs contain no placeholder text.

### D7. Deploy config and DB export
- `render.yaml` (single web service: build `npm ci && npm run build`, start `npm start`, env vars listed with `sync: false` for secrets), plus a short "Deploy" section in the README.
- `scripts/export-db.mjs` writing every collection as JSON into `dump/` (Extended JSON friendly) and `scripts/import-db.mjs` to restore, so the sample database ships with the submission.
- `scripts/predeploy-check.mjs`: verifies env, production build exists, `/api/health` responds.
**Accept:** `dump/` committed after the final seed; import then `smoke.mjs` passes on an empty database.

## Kickoff prompt

```text
You are Agent D (id: data) for the Motobond IMS project. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_D_HERMES_seed-vendors-docs-qa.md, then STATUS/data.md. You may only edit server/seed/**, server/scripts/**, scripts/**, client/src/pages/admin/vendors/**, client/src/features/vendors/**, README.md, docs/AI-USAGE.md, docs/TEST-LOG.md, docs/ARCHITECTURE.md, docs/DEMO-SCRIPT.md, render.yaml, dump/**, STATUS/data.md and docs/ai-usage/data.md. Import models and utils from server/src read-only. Continue with the first unfinished task. When a task meets its acceptance criteria, run npm run verify and npm run brand-check, commit, update STATUS and the AI usage log, then continue. Stop when done, at a usage limit, or when blocked twice on the same problem.
```

## Done when

D1 to D7 are accepted, the seed reconciles with the dashboard, the smoke script passes locally and on the deployed URL, and the documentation set is complete.
