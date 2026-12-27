---
name: app-prepare
description: Use when curating project skills, auditing external skills, or updating the active subagent roster after scope, stack, risk, or harness changes.
---

# Prepare Project Skills and Subagents

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(once/session)*.

- **Reuse:** run `appctl inspect --json`. If `current` and [target paths](references/curate-skills.md#target-check) match manifest and active roles, transition `--step=app-prepare=done` -> `next`. Low-risk single-milestone feature (unchanged stack/harness, no prep files): `--step=app-prepare=skipped`.
- **Refresh:** otherwise run `prepare-project.mjs --harness=<active> --apply --json` (offline; writes manifest, installs Tier 1 kit + `ui-prototype-craft`/`ui-designer` if `has_ui`, bootstrap `AGENTS.md` if absent, harness adapters; never hooks/OS/global/network), verify target paths, then `--step=app-prepare=done` -> `next`.
- **On-demand:** read [curate-skills.md](references/curate-skills.md) / [design-subagents.md](references/design-subagents.md) only for local static audits, custom specialists, or manual updates.
