# AGENTS.md: Shared Rules for Every Coding Agent

You are one of five agents building the **Motobond Industries Inventory Management System** at the same time. Each agent works in its own git worktree and owns specific folders. The human manager merges everything. Follow this file exactly.

## 1. The project in six lines

A MERN web app for Motobond Industries, which buys about 200 types of automotive adhesive tape in rolls and cuts lengths from them. Three parts: a public **company website**, a login-free **Employee Portal** (inventory, add stock, tape cutting, history) and a login-free **Admin Portal** (dashboard, products, vendors, low-stock alerts, plus all inventory functions). The heart of the app is **roll-level inventory**: every roll has a unique ID and its own remaining length, cuts are rejected beyond the remaining length, and every movement is recorded. Premium, modern B2B design (clean like Adyen, PayPal, Adobe). Responsive on desktop, tablet and mobile. Must be finished within one day and deployed on free tiers.

## 2. Company name rule (non-negotiable)

- Use **"Motobond Industries"** as the company name everywhere: UI copy, code comments, docs, seed data.
- The PRD names **one other company** whose name must **never appear anywhere** in this repository. Do not write it, quote it, or copy it from any input document or plan you are given. If you see it in an input, leave it out of your output.
- `npm run brand-check` enforces this. Run it before every commit.

## 3. Read in this order, every session

1. This file.
2. `docs/02_CONTRACTS.md` (frozen data model, API, client conventions).
3. `docs/01_FULL_REPORT.md` (only the sections your brief points to).
4. Your brief: `agents/AGENT_<X>_*.md`.
5. `STATUS/<your-id>.md` (where you stopped last time).

## 4. Stack (fixed, do not substitute)

- **JavaScript (ESM)** everywhere. No TypeScript.
- Server: Node 20 or 22 LTS, Express 4, Mongoose 8, zod 3.
- Client: React 18, Vite 5, Tailwind CSS 3.4, react-router-dom 6, TanStack Query 5, react-hook-form + zod, Headless UI 2, lucide-react, sonner, Recharts 2.
- Tests: Vitest (server: supertest + mongodb-memory-server; client: Testing Library).
- One deployable app: Express serves the built client in production.
- Exact version pins and conventions are in `docs/02_CONTRACTS.md` section 5.1. Do not mix major versions and do not swap libraries.

## 5. Ownership: the most important rule

You may **only edit files inside your own paths** (listed in your brief). Everything else is read-only for you.

| Path | Owner |
|---|---|
| Root configs, `tools/**`, `package-lock.json`, `docs/**` (except your own AI log), `AGENTS.md`, `agents/**`, `client/src/{main.jsx,App.jsx,routes.jsx}`, `client/src/lib/**`, `client/src/config/{nav,categories}.js`, `client/vite.config.js`, page barrels (`pages/*/index.js`), `.env.example` files | **Manager only** |
| `server/**` (except seed and seed scripts) | Agent A (`core`) |
| `client/src/pages/employee/**`, `client/src/features/inventory/**` | Agent B (`emp`) |
| `client/src/pages/admin/{dashboard,products,low-stock}/**`, `client/src/features/admin/**`, `client/src/features/products/**` | Agent C (`admin`) |
| `server/seed/**`, `server/scripts/**`, `scripts/**`, `client/src/pages/admin/vendors/**`, `client/src/features/vendors/**`, `README.md`, `docs/AI-USAGE.md`, `docs/TEST-LOG.md`, `docs/ARCHITECTURE.md`, `docs/DEMO-SCRIPT.md`, `render.yaml`, `dump/**` | Agent D (`data`) |
| `client/src/pages/landing/**`, `client/src/components/**`, `client/src/styles/**`, `client/src/config/company.js`, `client/src/seo/**`, `client/index.html`, `client/public/**`, `client/tailwind.config.js`, `client/scripts/**` | Agent E (`design`) |
| `docs/ai-usage/<id>.md`, `STATUS/<id>.md` | The agent with that id |

Need a change outside your paths (a contract change, a bug in another folder, a root dependency)? **Do not edit it.** Write a change request in your own `STATUS/<id>.md` under `## Blockers / change requests`, then continue with something else. The manager collects and applies them.

```md
### CR-<id>-<n>: <short title>
- Blocked: <task id or "no">
- Need: <exact change>
- Why: <one or two lines>
```

## 6. Engineering rules

1. **Contracts first.** Implement `docs/02_CONTRACTS.md` exactly: field names, endpoint paths, response shapes, props, query keys. Do not invent fields or rename anything.
2. **Quality over quantity.** The smallest clear implementation that meets the acceptance criteria. No speculative features, no dead code, no giant files (aim for 250 lines or fewer per file; split components).
3. **Business logic lives on the server**, in `server/src/services/`. Controllers only parse the request and send the response. The UI only previews calculations; it never decides what is allowed.
4. **Units:** the server converts metres to integer millimetres in exactly one place, `server/src/utils/units.js`. Never do floating-point arithmetic on lengths anywhere else.
5. **Validation:** every write endpoint validates with zod and returns the `422 VALIDATION_ERROR` shape. Client forms validate with react-hook-form + zod and also show server errors next to the field.
6. **Errors:** use the envelope and error codes from the contracts. Never leak stack traces or secrets.
7. **Every data view has four states:** loading (skeleton), empty (clear next action), error (retry), success. Forms disable submit while pending and show inline field errors. Destructive actions (deactivate, mark damaged) use `ConfirmDialog`.
8. **Responsive:** build mobile-first; verify at 375, 768 and 1440 px. Tables sit inside horizontal-scroll wrappers; data-heavy lists may switch to cards on mobile. No page-level horizontal overflow.
9. **Accessibility basics:** labels tied to inputs, visible focus rings, buttons are real buttons, color is never the only signal.
10. **Performance:** paginate lists, debounce search (300 ms), lazy-load route pages (already set in `routes.jsx`), no heavy dependencies, no layout shift (set image dimensions).
11. **Dependencies:** `client/package.json` and `server/package.json` are shared. You may **add** dependency lines only (one per line, alphabetical, only if truly needed). Never change `scripts`, existing versions or other agents' lines, and never commit `package-lock.json` (the manager regenerates it after each merge). Prefer what is in the pins list. Note each addition and why in your STATUS file. Never add a package that duplicates an existing one.
12. **Secrets:** never commit `.env`. Never put a real MongoDB URI, key or token in code, docs or a prompt log.
13. **Comments** explain *why*, not *what*. No `console.log` in committed code (use the server logger / remove it). No `TODO`, `lorem ipsum` or placeholder text in anything user-visible.
14. **Style:** Prettier and ESLint from the root. Named exports for helpers, default export for page components. Conventional commits (`feat(core): ...`, `fix(emp): ...`, `test(core): ...`).

## 7. Git rules

- Work only on your own branch in your own worktree (`agent/core`, `agent/emp`, `agent/admin`, `agent/data`, `agent/design`). Never switch branches, never push to or merge into `main`.
- Commit small and often (after every finished task and before any risky step). Free quotas can end mid-session, and uncommitted work is lost.
- Rebase on `main` only when the manager tells you to.
- Never delete other agents' files and never reformat files you do not own.

## 8. Definition of done (per task)

A task is done only when **all** of these are true:
- Its acceptance criteria in your brief are met.
- You added or updated tests where your brief asks for them.
- `npm run verify` (lint + tests + build, as available) passes in your worktree, and `npm run brand-check` passes.
- You committed, appended a short entry to `docs/ai-usage/<id>.md`, and updated `STATUS/<id>.md`.

## 9. STATUS protocol (so any agent can resume your work)

```md
# STATUS <id>
Updated: <date time>
## Done
- <task id>: <one line>
## In progress
- <task id>: <what is half done, which files>
## Next
- <task ids in order>
## Blockers / change requests
- <none or details>
## Dependencies added
- <package>: <why>
```

## 10. AI usage log (PRD deliverable)

The PRD requires documentation of the AI tools and prompts used. After each finished task append an entry to `docs/ai-usage/<id>.md`:

```md
### <date> · <task id> · <tool and model name if known>
- Prompt (shortened, 1 to 3 lines, no secrets): ...
- Result: <what was generated or changed, files>
- Human check: (left blank, the manager fills this in)
```

Agent D compiles these into `docs/AI-USAGE.md`.

## 11. Session behaviour

- Same failure twice? Stop retrying. Write the blocker into STATUS and move to the next task.
- A limit or rate-limit message appears? Commit, update STATUS, stop. Do not try to work around limits.
- Prefer many small finished tasks over one large change. Never end a session with a red `npm run verify` on your branch.
- Do not ask the manager things you can answer from this file, the contracts or your brief. If a requirement is truly ambiguous, take the simplest reading, note it in STATUS, and continue.
- Use cheap, targeted prompts and edits. Do not regenerate whole files for small fixes (the PRD asks for sensible token use).
- **Ports and databases are per agent.** Your `server/.env` and `client/.env.local` were prepared by the manager (`PORT`, `VITE_PORT`, `API_PROXY_TARGET`, `MONGODB_URI` with your own database name). Never hard-code `5000`, `5173` or a database name, and never point at another agent's database. `npm run seed` wipes the database in your `.env`.
- **Waiting for another agent's API?** Build against fixtures shaped exactly like `docs/02_CONTRACTS.md` section 4.7 (kept in your own `__fixtures__` folder) and tests with a mocked `lib/api.js`. Wire to the real API after the manager tells you the endpoint is merged and you have rebased.

## 12. Never do

- Edit files you do not own.
- Rename or reshape anything defined in the contracts.
- Store lengths as floating-point metres in the database.
- Clamp or silently adjust an over-cut. Reject it.
- Add authentication, barcode hardware, email sending, or any feature the PRD does not ask for.
- Fake a success message when a request did not persist.
- Claim something works without running the test or command that proves it.
