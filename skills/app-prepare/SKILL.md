---
name: app-prepare
description: Use when curating project skills, auditing external skills, or updating the active subagent roster after scope, stack, risk, or harness changes.
---

# Prepare Project Skills and Subagents

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*.

- **Skip Fast-Path:** run `appctl inspect --json`. If `prepare.status` is `current` (manifest + roster match `inputs_fingerprint`), run `appctl transition --step=app-prepare=done`. For a single-milestone low-risk feature with unchanged stack/harness and no prep files, run `--step=app-prepare=skipped`. Reuse selections without opening `references/`.
- **Workflow preparation:** when `prepare.status` is `missing` or `stale`, load [curate-skills.md](references/curate-skills.md) and [design-subagents.md](references/design-subagents.md). Curate from architecture/flows (or active brief + affected H2s), record `inputs_fingerprint` in `.agents/skills-manifest.json`, update `.agents/subagents/ROSTER.md`, reuse empty selections, run `appctl transition --step=app-prepare=done`, and follow `next`.
- **Standalone update:** run only the requested procedure (curate first if both). Report affected role/task references for removals and any unresolved gaps.
