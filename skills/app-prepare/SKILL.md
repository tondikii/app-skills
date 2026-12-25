---
name: app-prepare
description: Use when curating project skills, auditing external skills, or updating the active subagent roster after scope, stack, risk, or harness changes.
---

# Prepare Project Skills and Subagents

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*.

- **Skip Fast-Path:** run `appctl inspect --json`. If `prepare.status` is `current` (matching `inputs_fingerprint` with existing manifest + roster) — or a single-milestone low-risk feature with unchanged stack/harness — reuse existing selections immediately without opening `references/`.
- **Workflow preparation:** when `prepare.status` is `missing` or `stale`, load [curate-skills.md](references/curate-skills.md) and [design-subagents.md](references/design-subagents.md). Curate from current architecture/flows (or active feature brief + affected architecture H2s), record `inputs_fingerprint` in `.agents/skills-manifest.json`, update `.agents/subagents/ROSTER.md`, reuse explicit empty selections, and return to the active route/gate.
- **Standalone update:** run only the requested procedure (curate first if both). Report affected role/task references for removals and any unresolved gaps.
