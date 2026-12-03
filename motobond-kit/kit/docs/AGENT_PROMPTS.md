# Agent Prompts (copy and paste)

How to use: open a terminal in the agent's **own worktree** (`cd ../mb-<id>`), start its tool there, then paste the prompt. Start commands differ by tool and version (for example `opencode`, `kimi`, `freebuff`, `hermes`); check each tool's own help. Replace nothing in the prompts unless a line says `<...>`.

Pick the right prompt:

| Situation | Prompt |
|---|---|
| Wave 0, skeleton phase | **1. Sprint 0 / first prompt** |
| After the skeleton merge, normal work | **2. Main prompt** |
| Quota reset, new session, or tool restarted | **3. Resume prompt** |
| You merged something the agent needs | **4. Rebase prompt** (same for every agent) |
| Handing an agent's leftovers to another agent | **5. Handoff prompt** |
| A merged task failed review | **6. Fix prompt** |

All prompts rely on the files already in the repository: `AGENTS.md`, `docs/02_CONTRACTS.md`, `docs/01_FULL_REPORT.md`, the agent's brief in `agents/` and its `STATUS/<id>.md`.

---

## Agent A: `core` (backend)

### 1. Sprint 0 prompt
```text
You are Agent A (id: core) for the Motobond IMS project. Your worktree is ../mb-core on branch agent/core; stay inside it. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_A_OPENCODE_backend.md. Do task S0-A (server skeleton) first. You may only edit server/** (except server/seed/** and server/scripts/**), STATUS/core.md and docs/ai-usage/core.md. Follow contracts sections 2 and 6 exactly. Use PORT and MONGODB_URI from server/.env, never hard-code them. Run npm test -w server and npm run brand-check, commit as "chore(server): foundation skeleton", update STATUS/core.md, then stop and wait for the manager.
```

### 2. Main prompt
```text
You are Agent A (id: core) for the Motobond IMS project. Worktree ../mb-core, branch agent/core. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_A_OPENCODE_backend.md, then STATUS/core.md. You may only edit server/** (except server/seed/** and server/scripts/**), STATUS/core.md and docs/ai-usage/core.md. Implement the contracts exactly. Work through the tasks in the delivery order table (A1, A2, A3, A4, A5, A6, A8, A7, A9, A10), with tests. After each task run npm run verify and npm run brand-check, commit, update STATUS/core.md (say which endpoints are now ready) and docs/ai-usage/core.md. Stop when all tasks are done, at a usage limit, or when blocked twice on the same problem (write the blocker into STATUS).
```

### 3. Resume prompt
```text
You are Agent A (id: core). Worktree ../mb-core. Re-read AGENTS.md, then STATUS/core.md and run git status and git log --oneline -n 10 to see where you stopped. Finish anything half done, then continue with the first unfinished task in the delivery order of agents/AGENT_A_OPENCODE_backend.md. Same ownership rules and same end-of-task routine (npm run verify, npm run brand-check, commit, update STATUS and the AI usage log).
```

---

## Agent B: `emp` (employee portal)

### 1. Sprint 0 prompt
```text
You are Agent B (id: emp) for the Motobond IMS project. Your worktree is ../mb-emp on branch agent/emp; stay inside it. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_B_KIMI_employee-portal.md. Do task S0-B (client skeleton) first, all eight items. You may only edit client/**, STATUS/emp.md and docs/ai-usage/emp.md during Sprint 0. Follow the contracts exactly: routes (including the four public routes), stub pages, barrels, lib files including usePortalBase, and the UI-kit stubs with the specified props. vite.config.js must read VITE_PORT and API_PROXY_TARGET from the environment. Run npm run build -w client and npm run brand-check, commit as "chore(client): foundation skeleton", update STATUS/emp.md, then stop and wait for the manager.
```

### 2. Main prompt
```text
You are Agent B (id: emp) for the Motobond IMS project. Worktree ../mb-emp, branch agent/emp. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_B_KIMI_employee-portal.md, then STATUS/emp.md. You may only edit client/src/pages/employee/**, client/src/features/inventory/**, STATUS/emp.md and docs/ai-usage/emp.md. Use the UI kit in client/src/components (frozen props) and the API exactly as in the contracts. Build every link with usePortalBase() because your pages are also mounted in the admin portal. If an endpoint is not merged yet, use fixtures from contracts section 4.7 and mocked tests. Continue with the first unfinished task (B1 to B8). After each task run npm run verify and npm run brand-check, commit, update STATUS/emp.md and docs/ai-usage/emp.md. Stop when done, at a usage limit, or when blocked twice on the same problem.
```

### 3. Resume prompt
```text
You are Agent B (id: emp). Worktree ../mb-emp. Check your Kimi usage first (/usage). Re-read AGENTS.md, then STATUS/emp.md and run git status and git log --oneline -n 10 to see where you stopped. Finish anything half done, then continue with the first unfinished task in agents/AGENT_B_KIMI_employee-portal.md. Same ownership rules and the same end-of-task routine. If you hit the usage window again: commit, update STATUS, stop.
```

---

## Agent C: `admin` (dashboard, products, low stock)

Start Agent C only after the skeleton merge.

### 1/2. First and main prompt
```text
You are Agent C (id: admin) for the Motobond IMS project. Worktree ../mb-admin, branch agent/admin. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_C_FREEBUFF_admin-dashboard-products.md, then STATUS/admin.md. You may only edit client/src/pages/admin/dashboard/**, client/src/pages/admin/products/**, client/src/pages/admin/low-stock/**, client/src/features/admin/**, client/src/features/products/**, STATUS/admin.md and docs/ai-usage/admin.md. Use only the UI kit in client/src/components with its frozen props, and the API exactly as in the contracts. Follow the session order given in the brief (C2, C1, C4, C3, C5, C6) and use fixtures for endpoints that are not merged yet. Do ONE task this session: the first unfinished one. When it meets its acceptance criteria, run npm run verify and npm run brand-check, commit, update STATUS/admin.md and docs/ai-usage/admin.md, then stop.
```

### 3. Resume prompt
```text
You are Agent C (id: admin). Worktree ../mb-admin. Re-read AGENTS.md, then STATUS/admin.md and run git status and git log --oneline -n 10. Finish anything half done and committed-worthy, then do ONE task: the first unfinished one in agents/AGENT_C_FREEBUFF_admin-dashboard-products.md. Same ownership rules. End the session with npm run verify, npm run brand-check, a commit and updated STATUS and AI usage log.
```

---

## Agent D: `data` (seed, vendors page, QA, docs, deploy config)

### 1. First prompt (start immediately, pure data)
```text
You are Agent D (id: data) for the Motobond IMS project. Your worktree is ../mb-data on branch agent/data; stay inside it. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_D_HERMES_seed-vendors-docs-qa.md, then STATUS/data.md. Do task D1 now (seed catalogue modules, pure data, no database). You may only edit server/seed/**, STATUS/data.md and docs/ai-usage/data.md until the manager says the skeletons are merged. Run npm run brand-check, commit, update STATUS and the AI usage log, then stop and wait.
```

### 2. Main prompt (after the skeleton merge)
```text
You are Agent D (id: data) for the Motobond IMS project. Worktree ../mb-data, branch agent/data. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_D_HERMES_seed-vendors-docs-qa.md, then STATUS/data.md. You may only edit server/seed/**, server/scripts/**, scripts/**, client/src/pages/admin/vendors/**, client/src/features/vendors/**, README.md, docs/AI-USAGE.md, docs/TEST-LOG.md, docs/ARCHITECTURE.md, docs/DEMO-SCRIPT.md, render.yaml, dump/**, STATUS/data.md and docs/ai-usage/data.md. Import models and utils from server/src read-only. Your seed wipes the database in your own server/.env only. Continue with the first unfinished task, but do D3 only after the manager says the vendor endpoints are merged and D4 only after the cut endpoint is merged. When a task meets its acceptance criteria, run npm run verify and npm run brand-check, commit, update STATUS and the AI usage log, then continue. Stop when done, at a usage limit, or when blocked twice on the same problem.
```

### 3. Resume prompt
```text
You are Agent D (id: data). Worktree ../mb-data. Re-read AGENTS.md, then STATUS/data.md and run git status and git log --oneline -n 10. Finish anything half done, then continue with the first unfinished task in agents/AGENT_D_HERMES_seed-vendors-docs-qa.md. Same ownership rules and the same end-of-task routine. If a hosted model limit appears, switch to the local Ollama fallback described in your brief or commit, update STATUS and stop.
```

---

## Agent E: `design` (UI kit, layouts, landing page, SEO)

### 1. Pre-work prompt (start immediately)
```text
You are Agent E (id: design) for the Motobond IMS project. Your worktree is ../mb-design on branch agent/design; stay inside it. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_E_design-landing-uikit.md, then STATUS/design.md. Until the manager says the client skeleton is merged, do only task E4a (config/company.js, public/robots.txt, public/favicon.svg, client/scripts/generate-sitemap.mjs, pages/landing/content.js). You may only edit the paths listed under "You own". Never invent real-looking facts, certifications or customers; mark sample values with sample: true and list them in STATUS. Run npm run brand-check, commit, update STATUS/design.md and docs/ai-usage/design.md, then stop.
```

### 2. Main prompt (after the skeleton merge and a rebase)
```text
You are Agent E (id: design) for the Motobond IMS project. Worktree ../mb-design, branch agent/design. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_E_design-landing-uikit.md, then STATUS/design.md. You may only edit the paths listed under "You own". UI-kit props are frozen (contracts 5.5): restyle, never rename or remove a prop. Other agents are waiting for the UI kit, so finish E1 step 1 first and commit it, then E1 step 2, E2, E3, E4b, E5, E6 in that order. After each task run npm run verify and npm run brand-check, commit, update STATUS/design.md and docs/ai-usage/design.md. Stop when done, at a usage limit, or when blocked twice on the same problem.
```

### 3. Resume prompt
```text
You are Agent E (id: design). Worktree ../mb-design. Re-read AGENTS.md, then STATUS/design.md and run git status and git log --oneline -n 10. Finish anything half done, then continue with the first unfinished task in agents/AGENT_E_design-landing-uikit.md. UI-kit props stay frozen. Same ownership rules and the same end-of-task routine.
```

---

## 4. Rebase prompt (paste to any agent after you merged to main)

```text
The manager merged new work into main: <list, for example "server skeleton and client skeleton" or "A1 products endpoints, A2 receipts">. Commit or stash your current work first. Then run: git rebase main. If there are conflicts only in files you do not own, keep main's version of those files; if there are conflicts in your own files, resolve them keeping your logic. Run npm install, then npm run verify and npm run brand-check. Then re-read STATUS/<your-id>.md, note the rebase in it, and continue with your next task. These endpoints are now available on the real API: <list>. Do not edit anything outside your owned paths.
```

## 5. Handoff prompt (reassigning leftovers)

```text
You are taking over unfinished tasks from another agent. Your worktree is ../mb-<new-id>. First read AGENTS.md, docs/02_CONTRACTS.md and agents/<original agent brief>.md. Then read STATUS/<original-id>.md (the manager pasted it below) to see what is done and what is next. Do ONLY these tasks: <task ids>. You may edit only these paths: <the original agent's paths for those tasks>. Work on branch agent/<new-id>, follow the same end-of-task routine (npm run verify, npm run brand-check, commit, update your own STATUS and AI usage log, noting that this work continues <original-id>'s tasks). Stop when done or when blocked twice.

--- STATUS of the original agent ---
<paste STATUS/<original-id>.md here>
```

## 6. Fix prompt (a merged task failed review)

```text
Review of your task <task id> found a problem: <exact failing command output or a precise description, for example "npm run verify fails: ...", or "TC-CUT-07 fails: both concurrent cuts succeeded">. Reproduce it first by running the failing command. Fix it inside your own paths only; if the cause is in a folder you do not own, write a change request in STATUS and stop. Add or adjust a test that would have caught it. Run npm run verify and npm run brand-check, commit as "fix(<id>): <short>", update STATUS, and stop.
```

---

## Optional: a prompt for a "review" session (you, in a separate chat)

Use this in a plain chat (not an agent worktree) when you want an independent check before merging:

```text
Review this diff from Agent <id> against docs/02_CONTRACTS.md and AGENTS.md. List: (1) contract violations (field names, endpoints, props, query keys), (2) ownership violations (files outside the agent's paths), (3) business-rule bugs (cut rule, units, ledger, damaged stock), (4) missing loading, empty, error states or validation, (5) anything that would break another agent's work. Be specific with file and line. Do not rewrite code. <paste git diff main...agent/<id>>
```
