# Motobond IMS: Full Report (product, UX, quality and delivery)

> Companion to `docs/02_CONTRACTS.md`. The contracts win on any conflict about field names, endpoints and props. This report holds the reasoning, the UI specification, the sample-data plan, the test cases and the demo path. Section numbers are referenced by the agent briefs, so do not renumber.

## 1. Executive summary

Motobond Industries buys about 200 types of automotive adhesive tape in rolls from several vendors and cuts specific lengths for customers (Tier 1 and Tier 2 automotive suppliers). Today nobody can see how much usable tape is left on each roll. The deliverable is a MERN web application with three parts: a public company website, a login-free Employee Portal and a login-free Admin Portal. Its core is **roll-level inventory**: every roll has a unique code and its own remaining length, a cut can never exceed what remains, and every movement is recorded in an append-only ledger.

## 2. PRD traceability

| PRD requirement | Delivered by | Where |
|---|---|---|
| Landing page: introduction, categories, industries, capabilities, contact and enquiry, navigation, footer | Agent E | `pages/landing`, `PublicLayout`, `POST /enquiries` |
| Employee: inventory view, search by name or SKU, roll count and metres, remaining length per roll | Agent B + A | `/employee/inventory`, `GET /products`, `GET /products/:id/rolls` |
| Employee: add stock (product, rolls, length per roll, vendor and purchase details) | B + A | `/employee/stock-in`, `POST /inventory/receipts` |
| Employee: tape cutting with automatic remaining length and a transaction record | B + A | `/employee/cut`, `POST /inventory/cuts` |
| Employee: stock history (received and consumed, product and roll, date and time) | B + A | `/employee/history`, `GET /inventory/transactions` |
| Admin: all inventory functions | B | same four components under `/admin/*` |
| Admin: dashboard (products, rolls, metres, value, low stock, recent movements) | Agent C + A | `/admin/dashboard`, `/dashboard/*` |
| Admin: product management | C + A | `/admin/products`, `/products` writes |
| Admin: vendor management and purchase history | Agent D + A | `/admin/vendors`, `/vendors/*` |
| Admin: low-stock alerts | C + A | `/admin/low-stock`, dashboard panel, nav badge |
| Roll rules: unique ID, per-roll tracking, multiple vendors, immediate updates, no over-cut, full recording, damaged excluded | A | contracts section 3 (R-01 to R-10) |
| 200+ products, search and filtering, validation and error handling, responsive | D (data), all (UI) | 210 seeded products |
| Premium B2B design | E | tokens, UI kit, layouts |
| SEO: friendly URLs, meta, sitemap, robots, Open Graph, GA and Search Console | E | section 10 |
| Deliverables: source, deployed link, database with sample data, README, AI-tools documentation | D + manager | `README.md`, `dump/`, `docs/AI-USAGE.md`, `render.yaml` |
| Company name rule (use Motobond Industries, avoid the other name) | everyone | `npm run brand-check` |
| No authentication; separate entry points for the two portals | manager (routes) | `/employee`, `/admin` |

## 3. Scope and priorities

- **P0 (must work in the demo):** roll-level receipts, cuts, damage, adjustment, ledger; inventory, stock-in, cut and history pages; dashboard with low stock; products CRUD; vendors with purchase history; landing page with working enquiry; 210 products of sample data; deployed URL; README and AI-usage documentation.
- **P1:** charts on the dashboard, CSV export of history, low-stock nav badge, full SEO artefacts, Lighthouse targets.
- **P2:** enquiries list in the admin portal (API exists, UI optional), advanced reports.
- **Out of scope (never add):** authentication, roles, barcode hardware, email sending, payments, multi-warehouse.

## 4. Users

| Persona | Needs | Design consequence |
|---|---|---|
| Floor operator (Employee Portal) | find the right roll fast, cut a length, never make a counting mistake, often on a tablet or phone near the shelf | large touch targets, roll cards, live "current − cut = remaining" maths, hard stop on over-cut |
| Store or purchase staff | record incoming rolls with vendor and invoice | one form, live preview, generated roll codes shown after saving |
| Admin or owner | see value, low stock, vendors, product master data | dashboard first, alerts prominent, clear tables |
| Evaluator | judge functionality, business logic, UI and code quality quickly | both portals one click from the website, seeded data, rehearsed demo path |

## 5. Inventory domain: the roll workflow

**Roll lifecycle.** A receipt creates N rolls (`AVAILABLE`, remaining = received). Each cut reduces one roll's remaining length. When remaining reaches exactly 0 the roll becomes `DEPLETED`. A roll can be marked `DAMAGED` (the remaining length is written off) at any time while it is available. `DAMAGED` and `DEPLETED` rolls stay in the database and the ledger but never count as stock.

**Worked example (PRD).** Receive one 100 m roll `RL-2026-000842`. Cut 35 m → the same roll shows 65 m and stays available. Cut 101 m from a 100 m roll → rejected, nothing changes, no ledger row. Cut exactly the remainder → the roll becomes `DEPLETED`.

**Product totals** are derived on read: `availableRolls` counts `AVAILABLE` rolls with remaining > 0; `availableMetres` sums their remaining length; inventory value sums `remaining × costPerMetre`. Nothing is stored on the product, so totals cannot drift from the rolls.

**Ledger.** One row per receipt (per roll), cut, damage and adjustment. Replaying a roll's rows must reproduce its current remaining length. Rows are never edited or deleted.

**Why the UI never decides.** The browser previews arithmetic (current − cut = remaining) and disables impossible submissions, but the server is the only authority. A stale screen can still send an over-cut: the server answers `409 INSUFFICIENT_ROLL_LENGTH` and the UI shows it and refreshes. The number is never clamped.

## 6. Architecture and data design notes

- **One deployable app:** Express serves the JSON API under `/api` and, in production, the built React app with a fallback to `index.html` so `/employee` and `/admin` deep links work.
- **Integer millimetres** in the database; metres at the API boundary; the single conversion point is `server/src/utils/units.js`. This removes floating-point residue (12.5 m is 12500 mm).
- **Atomic cut:** one `findOneAndUpdate` with a conditional filter (`status AVAILABLE` and `remainingLengthMm >= cut`) and a pipeline update that also flips the status to `DEPLETED` at zero. Two simultaneous 60 m cuts on a 100 m roll yield one success and one `409`.
- **No multi-document transactions** (works on a free standalone MongoDB and Atlas free tier): the ledger row is written right after the stock write; if it fails the stock write is compensated and a `500` is returned. Receipts reserve the roll-code block with one atomic counter increment.
- **Codes:** `RL-<year>-<6 digits>` and `TXN-<year>-<6 digits>` from the `counters` collection.
- **Layering:** routes → controllers (parse and respond only) → services (all business logic) → models. Validation with zod at the edge; one error envelope.
- **Client:** TanStack Query for server state with canonical keys and prefix invalidation (contracts 5.3); react-hook-form + zod for forms; the admin portal reuses the employee components, so links use `usePortalBase()`.

## 7. UI specification

### 7.1 Shared rules
- Every data view has loading (skeleton), empty (clear next action), error (retry) and success states. Forms disable submit while pending and show inline field errors; destructive actions use `ConfirmDialog`.
- Tables sit in horizontal-scroll wrappers; data-heavy lists become cards below 768 px. No page-level horizontal overflow at 375 px.
- Numbers use `lib/format.js` (`en-IN`): metres with at most 2 decimals, rupees with the ₹ symbol, dates in local time.
- SKUs, roll codes and numbers use the mono font with tabular figures. Status uses text or icon plus colour, never colour alone.

### 7.2 Employee Portal
| Page | Key elements |
|---|---|
| Inventory | search box (name or SKU), category chips, table (SKU, product, category, available rolls, total metres, stock badge), row or drawer opens the roll list (roll code, vendor, received date, received length, remaining with progress bar, status), toggle to include depleted and damaged rolls, cards on mobile |
| Add stock | product combobox (debounced search, 200+ products), vendor select, rolls count, length per roll, price per metre, invoice, batch, received date, notes, live preview ("4 rolls × 50 m = 200 m, value ₹…" and current versus new totals), success panel listing the new roll codes with "Add more" and "View inventory" |
| Cut tape | step 1 product, step 2 roll cards, step 3 cut length with live "Current − Cut = Remaining" and an after-state progress bar; submit disabled for empty, zero, negative or too large values; success state with before, after and transaction code; "Roll depleted" message at zero; "Mark damaged" and "Adjust length" actions with required notes |
| History | table (date and time, type badge, product, roll code, signed quantity, before → after, vendor or reference), filters (type, product, date range, search), pagination, CSV export of the current result |

### 7.3 Admin Portal
| Page | Key elements |
|---|---|
| Dashboard | four KPI cards (products, available rolls, available metres, inventory value), low-stock panel with severity badges and "Receive stock" links, recent movements (10), quick actions, optional charts (stock by category, 14-day trend) |
| Products | search, category, status and sort, table or cards, create and edit modal with the PRD fields, deactivate and reactivate with confirmation, muted inactive rows |
| Vendors | list with search and status, create and edit modal, detail drawer with summary cards, by-product table and latest receipts |
| Low stock | full list, severity filter, shortfall, "Receive stock" action, empty state "All products are above their minimum stock", nav badge |
| Inventory pages | the same four employee components inside the admin layout |

### 7.4 Navigation
- Website nav: Products, Industries, Capabilities, Contact, plus two portal buttons.
- Employee nav: Inventory, Add stock, Cut tape, History.
- Admin nav: Dashboard, Products, Vendors, Inventory, Add stock, Cut tape, History, Low stock (with badge).
- A portal switcher and a link back to the website appear in both portal headers.

## 8. Sample data plan

210 products across 8 categories (about 26 each), SKUs `MB-<CODE>-<####>`, fictional brands such as "Motobond ProSeries", realistic widths 6 to 100 mm and thickness, standard roll lengths 25 to 200 m. 12 fictional Indian vendors with `.example` email domains. About 700 rolls received over the last 30 to 45 days, varied remaining lengths, about 10 damaged and about 40 depleted. 10 to 12 percent of active products below minimum stock, a few `CRITICAL`. The ledger is consistent: replaying it gives each roll's remaining length. Seeded RNG so every run produces identical data; the report printed by `npm run seed` must equal `GET /dashboard/summary` to the metre and rupee. Everything is clearly sample data.

## 9. Non-functional requirements

- **Validation:** zod on every write endpoint, `422` with a field map; the same limits on the client.
- **Errors:** one envelope and a stable code list (contracts section 0); no stack traces or secrets in responses.
- **Concurrency:** the cut is atomic; a test proves one of two simultaneous cuts is rejected.
- **Performance:** list endpoints paginate and aggregate only the visible page's product ids; product list on the seed under 300 ms; search debounced at 300 ms; route-level code splitting; Recharts lazy-loaded.
- **Security (demo scope):** helmet, CORS limited to the configured origin in development, compression, body size limit, rate limits (stricter on `POST /enquiries`), no secrets in the repository. Authentication is intentionally absent (PRD note) and the README says so.
- **Accessibility:** labelled inputs, visible focus, keyboard-operable combobox and dialogs, colour never the only signal.
- **Observability:** `GET /api/health` reports database status; server logs through the logger, never `console.log`.

## 10. Website and SEO specification

- Public paths: `/`, `/products`, `/industries`, `/capabilities`, `/contact` (one landing page that scrolls to the section named by the path; each path has its own title, description and canonical).
- Per page: unique `<title>` (60 characters or fewer) and meta description (about 155), canonical URL, Open Graph and Twitter tags, JSON-LD `Organization` and `WebSite`, a single `h1`.
- `index.html` carries default meta and OG tags so crawlers that do not execute JavaScript still see them.
- `robots.txt` allows the site, disallows `/admin` and `/employee`, links the sitemap. `sitemap.xml` is generated after the build from `VITE_SITE_URL`.
- Google Analytics (GA4) loads only when `VITE_GA_ID` is set; the Search Console verification tag only when `VITE_GSC_TOKEN` is set. The README explains how to set both.
- Performance targets on the built site (mobile): Lighthouse 90 or more for Performance, Accessibility, Best Practices and SEO; no layout shift; local images and fonts only.
- All contact details are sample values until the company confirms them.

## 11. Deliverables, documentation and deployment

| Deliverable | File or place |
|---|---|
| Source code | the repository |
| Working application | deployed URL (Render free web service, MongoDB Atlas free cluster) |
| Database with sample data | `dump/` (JSON export) plus `npm run seed` |
| Setup and run instructions | `README.md` |
| AI tools and prompts used | `docs/AI-USAGE.md` compiled from `docs/ai-usage/*.md` |
| Test evidence | `docs/TEST-LOG.md` |
| Architecture and demo | `docs/ARCHITECTURE.md`, `docs/DEMO-SCRIPT.md` |

**README outline:** overview, live URLs, stack, features by portal, architecture, setup, environment table, scripts, seed notes, business rules, API summary, demo walkthrough, SEO and performance notes, known limitations, the unauthenticated-demo security note.

**AI-usage document:** name each tool and model if known, what it was used for, representative shortened prompts, and a "Human verification" field the manager fills in. Be factual; do not invent claims. The PRD asks that the author understands the generated code, so the manager reviews every merged agent's work.

**Deployment:** one web service; build `npm ci && npm run build`; start `npm start`; environment variables from contracts section 7. The free tier sleeps when idle, so open the URL a few minutes before a demo. Seed the Atlas database once (`MONGODB_URI=… npm run seed`) or import `dump/`.

## 12. Test cases

IDs are used by `scripts/smoke.mjs` and `docs/TEST-LOG.md`.

| ID | Case | Expected |
|---|---|---|
| TC-BRD-01 | `npm run brand-check` | passes, the other company's name appears nowhere |
| TC-SEED-01 | seed counts | 210 products, 12 vendors, about 700 rolls |
| TC-SEED-02 | seed vs dashboard | report equals `GET /dashboard/summary` |
| TC-SEED-03 | ledger replay | every roll's remaining equals its ledger replay |
| TC-SRC-01 | search by exact SKU | one product |
| TC-SRC-02 | search by name fragment ("vhb") | matching products only |
| TC-SRC-03 | category filter and pagination | correct subset and `meta` |
| TC-INV-01 | receive 3 rolls × 100 m | 3 unique roll codes, stock +300 m and +3 rolls, 3 ledger rows |
| TC-INV-02 | receipt validation | missing vendor, 0 rolls, 201 rolls, negative length give `422` with field details |
| TC-INV-03 | receipt for inactive product | `409 PRODUCT_INACTIVE` |
| TC-CUT-01 | cut 35 m from a 100 m roll | same roll 65 m, `AVAILABLE`, ledger before 100 after 65, other rolls untouched |
| TC-CUT-02 | cut 101 m from 100 m | `409 INSUFFICIENT_ROLL_LENGTH`, nothing changes, no ledger row |
| TC-CUT-03 | cut exactly the remainder | roll `DEPLETED`, excluded from available counts |
| TC-CUT-04 | cut 0, negative, text, more than 3 decimals | `422` |
| TC-CUT-05 | roll belongs to another product | `409 ROLL_PRODUCT_MISMATCH` |
| TC-CUT-06 | damaged or depleted roll | `409 ROLL_NOT_AVAILABLE` |
| TC-CUT-07 | two simultaneous 60 m cuts on a 100 m roll | one success, one `409`, remaining 40 m |
| TC-CUT-08 | cut 12.5 m | stored exactly, no floating-point residue |
| TC-DMG-01 | mark roll damaged (note given) | excluded from totals and value, `DAMAGE` ledger row |
| TC-DMG-02 | damage without a note | `422` |
| TC-ADJ-01 | adjust 65 m to 60 m with a reason | roll 60 m, `ADJUSTMENT` row before 65 after 60 |
| TC-ADJ-02 | adjust a damaged roll | `409 ROLL_NOT_AVAILABLE` |
| TC-LED-01 | history filters | type, product, date range and search combine; `to` includes the whole end day |
| TC-PRD-01 | create product | persists and appears in the list |
| TC-PRD-02 | duplicate SKU | `409 DUPLICATE_SKU` shown on the SKU field |
| TC-PRD-03 | edit product | change persists |
| TC-PRD-04 | deactivate product | hidden from the default list and from employee selection, history stays |
| TC-PRD-05 | reactivate product | visible again |
| TC-VEN-01 | create vendor | persists |
| TC-VEN-02 | duplicate vendor name | `409 DUPLICATE_NAME` on the name field |
| TC-VEN-03 | purchase history | a receipt made in the employee portal appears in the vendor's history |
| TC-VEN-04 | vendor without purchases | zeros and a friendly empty state |
| TC-DSH-01 | dashboard KPIs | equal an independent aggregation |
| TC-DSH-02 | after a cut | `totalAvailableMetres` drops by exactly the cut length |
| TC-DSH-03 | recent movements | newest first, limited to 10 |
| TC-LOW-01 | stock below minimum | product appears in the low-stock list and dashboard panel |
| TC-LOW-02 | receive stock above minimum | product leaves the list |
| TC-LOW-03 | severity | `CRITICAL` below 50 % of the minimum, otherwise `LOW` |
| TC-UI-01 | open `/employee` | no login, redirects to inventory |
| TC-UI-02 | open `/admin` | no login, redirects to the dashboard |
| TC-UI-03 | navigation | the two portals show different navs and a switcher |
| TC-UI-04 | responsive | no horizontal page overflow at 375, 768 and 1440 px |
| TC-UI-05 | four states | each data view shows loading, empty, error and success |
| TC-UI-06 | admin reuse | `/admin/inventory`, `/admin/stock-in`, `/admin/cut`, `/admin/history` work and links stay inside `/admin` |
| TC-WEB-01 | landing sections | introduction, products, industries, capabilities, contact, navigation and footer present |
| TC-WEB-02 | enquiry | valid enquiry returns 201 and persists |
| TC-WEB-03 | enquiry validation | invalid email gives a field error |
| TC-WEB-04 | SEO artefacts | `sitemap.xml`, `robots.txt`, meta and OG tags present |
| TC-WEB-05 | Lighthouse (mobile) | 90 or more in each category |
| TC-DEP-01 | `GET /api/health` on the deployed URL | `ok` |
| TC-DEP-02 | deep link `/admin/dashboard` on the deployed URL | serves the app |
| TC-DEP-03 | smoke script against the deployed URL | all PASS |

## 13. Demo script (about 8 minutes)

1. **Website** (1 min): scroll the landing page, show the two portal buttons, send an enquiry.
2. **Employee, inventory** (1 min): search "vhb", open a product, show individual rolls and remaining lengths.
3. **Employee, add stock** (1 min): receive 2 rolls × 100 m for a product, show the new roll codes and the live preview.
4. **Employee, cut** (2 min): choose the new roll, cut 35 m, show 65 m remaining on the same roll; try 101 m and show the block; cut the remainder and show `DEPLETED`; mark a different roll damaged.
5. **History** (30 s): show the receipt, cut and damage rows; export CSV.
6. **Admin dashboard** (1 min): KPIs moved by exactly the amounts just entered; low-stock panel; "Receive stock" shortcut.
7. **Admin, products and vendors** (1 min): add a product, deactivate it; open a vendor and show the purchase from step 3.
8. **Close** (30 s): mention atomic cuts and the invariant tests, the seed reconciliation, and the AI-usage documentation.

## 14. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Free AI quotas run out mid-task | small commits, STATUS after every task, manager reassigns tasks from STATUS |
| Merge conflicts between five agents | strict ownership, manager-only shared files, add-only dependency lines, lockfile regenerated by the manager |
| Frontend waits for backend | endpoint delivery order, fixtures from contracts 4.7, rebase only when told |
| Cut logic regression | automated cut, concurrency and invariant tests run in `verify` |
| Free hosting cold start | warm the URL before the demo; the README notes it |
| Invented company facts on the website | sample values flagged in `company.js` and STATUS, manager confirms |
| The other company's name leaks into the repo | `npm run brand-check` before every commit and in the final check; the PRD file stays outside the repository |
