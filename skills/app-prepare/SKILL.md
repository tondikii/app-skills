---
name: app-prepare
description: Use when curating project skills, auditing external skills, or updating the active subagent roster after scope, stack, risk, or harness changes.
---

# Prepare Project Skills and Subagents

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*.

- **Skip Fast-Path:** run `appctl inspect --json`. If `prepare.status` is `current`, run `appctl transition --step=app-prepare=done` and follow `next`. For a single-milestone low-risk feature (unchanged stack/harness, no prep files), run `--step=app-prepare=skipped`.
- **Reuse-First + Lean Default:** when `missing`/`present`/`stale`, run `node <app-prepare-dir>/scripts/prepare-project.mjs --harness=<active> --apply` (offline/local only; writes `.agents/skills-manifest.json`, installs Tier 1 kit + lean roster, emits/prunes active harness adapters in `.claude/`, `.codex/`, `.opencode/`, `CLAUDE.md`; never hooks/OS/global/network). Run `appctl transition --step=app-prepare=done` and follow `next`.
- **On-demand depth:** open [curate-skills.md](references/curate-skills.md) / [design-subagents.md](references/design-subagents.md) only for local static audit of user-staged dirs, custom specialists, or standalone updates.
