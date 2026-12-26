---
name: app-prepare
description: Use when curating project skills, auditing external skills, or updating the active subagent roster after scope, stack, risk, or harness changes.
---

# Prepare Project Skills and Subagents

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*.

- **Skip Fast-Path:** run `appctl inspect --json`. If `prepare.status` is `current`, run `appctl transition --step=app-prepare=done` and follow `next`. For a single-milestone low-risk feature (unchanged stack/harness, no prep files), run `--step=app-prepare=skipped`.
- **Reuse-First + Lean Default:** when `missing`, `present`, or `stale`, run `node <app-prepare-dir>/scripts/prepare-project.mjs --harness=<active> --apply` (offline/local only: no network/3rd-party installs; reuses local/harness skills, installs Tier 1 kit + lean roster, writes `.agents/skills-manifest.json` with `inputs_fingerprint` + explicit `gaps[]` fallbacks). Run `appctl transition --step=app-prepare=done` and follow `next`.
- **On-demand depth:** open [curate-skills.md](references/curate-skills.md) / [design-subagents.md](references/design-subagents.md) only to audit essential/user-requested externals (in parallel, max 1 turn), author custom specialists listed by `prepare-project.mjs`, or handle a standalone update request.
