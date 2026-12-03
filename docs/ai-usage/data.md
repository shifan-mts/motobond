# AI usage log: data


### 2026-12-03 · D4/D5 · Codex GPT-6
- Prompt: Run the local seeded API smoke workflow and document QA results.
- Result: Seeded the Agent D database, passed all 20 local smoke checks, verified seed/dashboard totals, and recorded automated and pending manual/deployment checks in `docs/TEST-LOG.md`.
- Human check: Manager re-ran `npm run seed` on main (210 products, 12 vendors, 693 rolls, 1,837 transactions, 24 low-stock) and `scripts/smoke.mjs` against the merged app; all 20 checks passed (over-cut, four-decimal cut, exact remainder, damage and ledger included).

### 2026-12-03 · post-merge recompile · OpenCode (big-pickle)
- Prompt (shortened): Rebase on main, recompile AI-USAGE from all logs with manager Human check lines, append manager smoke/browser evidence to TEST-LOG if missing, verify/brand-check, commit, update STATUS/logs.
- Result: Rebased `agent/data` on `main` (`cbf8eb0`), ran `npm install` and `npm run verify` (18 client, 60 server, build green), recompiled `docs/AI-USAGE.md` from `docs/ai-usage/*.md`, appended manager-reported smoke/browser evidence to `docs/TEST-LOG.md`, and ran `npm run brand-check`.
- Human check:
