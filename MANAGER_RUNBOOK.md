# Manager Runbook (you, the human merger)

You own the repository, the shared files and the merge order. The five agents never talk to each other directly: they communicate through **STATUS files, git branches and you**. This runbook is the only place that describes your job.

## 0. Prerequisites

- Node 20 or 22 LTS, git, a code editor.
- A local MongoDB 6 or 7 on `127.0.0.1:27017` (for example `docker run -d --name mongo -p 27017:27017 mongo:7`). Each agent uses its own database name, so one instance is enough.
- Accounts and API keys for each agent tool (kept in your own shell, never in the repo).
- The PRD PDF stays **outside** the repository (it contains the restricted company name). `.gitignore` also excludes `*.pdf`.

## 1. Create the repository (15 minutes)

```bash
mkdir motobond-ims && cd motobond-ims
# copy the whole kit here (AGENTS.md, agents/, docs/, tools/, STATUS/, package.json, eslint.config.js, ...)
git init -b main
git add -A
node tools/brand-check.mjs          # must pass
git commit -m "chore: root commit (contracts, briefs, tooling)"
bash tools/setup-worktrees.sh       # creates ../mb-core ../mb-emp ../mb-admin ../mb-data ../mb-design
```

The script gives every worktree its own ports and database. It writes `server/.env` and `client/.env.local` (both git-ignored).

| Agent | Folder | API port | Web port | Database |
|---|---|---|---|---|
| core (A) | `../mb-core` | 5001 | 5171 | `motobond_core` |
| emp (B) | `../mb-emp` | 5002 | 5172 | `motobond_emp` |
| admin (C) | `../mb-admin` | 5003 | 5173 | `motobond_admin` |
| data (D) | `../mb-data` | 5004 | 5174 | `motobond_data` |
| design (E) | `../mb-design` | 5005 | 5175 | `motobond_design` |
| you (main) | the repo | 5000 | 5170 | `motobond_ims` |

In each worktree run `npm install` once. Open one terminal per agent, `cd` into its worktree, start the tool there, and paste the prompt from `docs/AGENT_PROMPTS.md`.

## 2. Waves

### Wave 0: skeletons (start all four at once)

| Agent | Prompt | Notes |
|---|---|---|
| B (emp) | Sprint 0 | client skeleton, UI-kit stubs, routes, vite env |
| A (core) | Sprint 0 | server skeleton, models, utils, 501 stubs |
| D (data) | first prompt | D1 seed catalogue modules, pure data, no dependencies |
| E (design) | pre-work prompt | E4a files that need no UI kit |
| C (admin) | **wait** | start only after the skeleton merge |

**Merge order:** B first, then A. After each merge: `npm install` on main (regenerates `package-lock.json`), `npm run verify`, `npm run brand-check`, commit the lockfile. Then tell every agent to rebase (rebase prompt in `AGENT_PROMPTS.md`).

### Wave 1: the real work (everyone, in parallel)

| Agent | Order | Needs from others |
|---|---|---|
| A | A1, A2, A3, A4, A5, A6, A8, A7, A9, A10 | nothing |
| B | B1 (after A1), B2 (A2), B3 (A3, A4), B4 (A5), B5, B8, B6, B7 | merged endpoints |
| C | C2 (A1), C1 (A5, A6), C4 (A6), C3 (A8), C5, C6 | merged endpoints |
| D | D1, D2 (after Sprint 0), D4 (after A3), D3 (after A7), D5, D6, D7 | models, endpoints |
| E | E1 step 1 immediately after the skeleton merge, E1 step 2, E2, E3, E4b, E5, E6 | `POST /enquiries` (A9) for the real form |

A agent whose endpoint is not merged yet builds against fixtures (rule in `AGENTS.md`), so nobody is idle.

### Wave 2: integration and release
1. Merge everything, run `npm run seed` on main, then `npm run dev` and walk the demo script (`docs/DEMO-SCRIPT.md`).
2. D runs the smoke script and writes `docs/TEST-LOG.md`.
3. Deploy (section 6), run the smoke script against the live URL, then D exports `dump/` from the final seed.
4. Final checklist (section 8).

## 3. Merge routine (repeat many times)

1. Collect status: `bash tools/collect-status.sh` (all STATUS files, last commits, all change requests).
2. For an agent with a finished task:
   ```bash
   git checkout main
   git merge --no-ff agent/<id> -m "merge(<id>): <task ids>"
   npm install                    # lockfile is regenerated here only
   npm run verify && npm run brand-check
   git add package-lock.json && git commit -m "chore: refresh lockfile" || true
   ```
3. If verify is red: do not fix other agents' code. Tell the agent (rebase prompt plus the failing output) and revert the merge with `git reset --hard HEAD~1` if it was a fast merge, or `git revert -m 1 <merge>`.
4. Tell the affected agents to rebase (prompt in `AGENT_PROMPTS.md`). Agents only rebase when you say so.
5. Never merge an agent whose `verify` is red.

**Conflict hotspots and the rule:** `client/package.json` and `server/package.json` (dependency lines added by several agents: keep the union, never drop a line); `package-lock.json` (delete it and regenerate with `npm install`); `routes.jsx`, `nav.js` and the barrels (yours alone).

## 4. Handling change requests

Run `bash tools/collect-status.sh` and read the `CR-` blocks. For each:
- Additive and small (a prop default, a new optional field, a new query param): edit `docs/02_CONTRACTS.md`, add a line to its changelog, commit on main, tell affected agents to rebase.
- Rename or removal: refuse unless it fixes a real bug, then announce it to every agent.
- Bug in another agent's folder: forward the exact text to the owner in their next prompt.

## 5. When an agent hits its quota

1. Ask it (or check yourself) that the last work is committed and `STATUS/<id>.md` is current.
2. Wait for the window to reset, or reassign: paste the **handoff prompt** from `AGENT_PROMPTS.md` into another agent's tool. Suggested rescue pairs: C's leftovers go to D, B5 to B7 go to whoever is idle, E's polish tasks go to any strong model.
3. Never let two agents edit the same folder at the same time. Update the ownership table in `AGENTS.md` first when you reassign for good.

## 6. Deployment (free tier)

1. **MongoDB Atlas:** create a free cluster, a database user, and allow network access from anywhere for the demo. Copy the `mongodb+srv://…` URI. Keep it only in the Render dashboard and your private notes.
2. **Seed Atlas once:** `MONGODB_URI="<atlas uri>" npm run seed` (or `node scripts/import-db.mjs` with the committed `dump/`). Do this from your machine, not from an agent.
3. **Render:** create a web service from the repository using `render.yaml` (Agent D, D7): build `npm ci && npm run build`, start `npm start`. Set `MONGODB_URI`, `NODE_ENV=production`, `VITE_SITE_URL=https://<your-service>.onrender.com`, optional `VITE_GA_ID` and `VITE_GSC_TOKEN`. `VITE_*` variables are read at build time, so redeploy after changing them.
4. Free services sleep when idle: open the URL a few minutes before any demo.
5. Verify: `BASE_URL=https://<your-service>.onrender.com node scripts/smoke.mjs`, open `/admin/dashboard` directly (deep link), open `/sitemap.xml` and `/robots.txt`.
6. Export `og-image.png` from `client/public/og-image.svg` and commit it (Agent E leaves a note).

## 7. Keeping the AI-usage record honest

The PRD grades "effective AI utilisation" and expects you to understand the generated code.
- After each merge, read the diff of the core files (cut service, receipt service, seed runner, forms) and fill the **Human check** line in `docs/ai-usage/<id>.md` with what you actually verified (for example "read cut service, ran the concurrency test, changed X").
- Do not leave invented claims. Agent D compiles these files into `docs/AI-USAGE.md`; check that the tool and model names there are correct.

## 8. Final checklist before submission

- [ ] `npm run verify` and `npm run brand-check` are green on main.
- [ ] `git grep -il` for the restricted name returns nothing (brand-check covers it); the PRD PDF is not in the repository.
- [ ] Fresh clone: README steps work (`npm install`, `.env` files from the examples, `npm run seed`, `npm run dev`).
- [ ] Demo path works end to end on seeded data; dashboard numbers equal the seed report.
- [ ] Smoke script passes locally and on the deployed URL; `docs/TEST-LOG.md` filled with both runs.
- [ ] Lighthouse mobile 90+ on the landing page (numbers recorded in `STATUS/design.md`); sitemap, robots, OG tags present.
- [ ] Landing page contact details confirmed or clearly marked as sample (`client/src/config/company.js`).
- [ ] `dump/` committed after the final seed.
- [ ] `docs/AI-USAGE.md` complete, Human check lines filled in by you.
- [ ] Deployed URL and repository link ready, GA and Search Console ids set if you have them.
- [ ] Secrets: no `.env`, URI or key anywhere (`git log -p` spot check).

## 9. Known limitations to state honestly in the README

No authentication by design (PRD); free-tier cold starts; single warehouse; no barcode hardware or email sending (out of scope).
