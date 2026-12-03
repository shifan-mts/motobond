# Motobond IMS: Multi-Agent Kit

Drop everything in this folder into the root of a new git repository, then follow `docs/MANAGER_RUNBOOK.md`.

| Path | What it is |
|---|---|
| `AGENTS.md` | shared rules (updated: package.json add-only rule, per-agent ports and databases, fixtures rule) |
| `agents/AGENT_A..E_*.md` | the five briefs (A, B, C, D patched; **E is new**; A has the new S0-A task and reordered delivery) |
| `docs/02_CONTRACTS.md` | contracts v1.1 (adds `stock.severity`, public routes, `usePortalBase`, deep links, dev env vars) |
| `docs/01_FULL_REPORT.md` | **new**: product report, UI spec, sample data plan, TC test cases, demo script |
| `docs/MANAGER_RUNBOOK.md` | **new**: setup, waves, merge routine, deploy, final checklist |
| `docs/AGENT_PROMPTS.md` | **new**: paste-ready prompts (first, main, resume, rebase, handoff, fix) |
| `tools/` | `brand-check.mjs`, `setup-worktrees.sh`, `collect-status.sh` |
| `package.json`, `eslint.config.js`, `.prettierrc`, `.gitignore`, `.editorconfig` | root configs (workspaces `client`, `server`) |
| `server/`, `client/` | placeholder `package.json` and `.env.example` only; Sprint 0 agents fill them |
| `STATUS/`, `docs/ai-usage/` | starter files for the five agents |

Keep the PRD PDF **outside** the repository.
