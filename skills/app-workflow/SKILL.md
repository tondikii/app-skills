---
name: app-workflow
description: Entry point for building or changing an app with app-skills. Detects the track (full, feature, quick), migrates v1 state, shows status, and routes to the next skill.
---

# App Workflow Router

Detect the track, reconcile state with disk, show compact status, route to the next skill.
Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

## Pipeline

`app-define` -> `app-architect` -> preparation -> `app-design` -> `app-plan` -> `app-execute` (one milestone at a time).
Gates: Scope (end of define), Architecture+Design (end of design), Plan (end of plan), Milestone Exit (end of each execute).

## Tracks

| Track | When | Route |
|---|---|---|
| `full` | Empty repo, or "build a new app" | define -> architect -> preparation -> design (if UI) -> plan -> execute |
| `feature` | Existing app (has state or code) + "add/extend feature" | define (feature brief) -> preparation -> design delta (only if new UI) -> plan (1 milestone) -> execute |
| `quick` | "bug", "fix", small tweak | `app-execute` in task mode, no state needed |

Unclear which track: ask ONE question (Recommended option first), then stop.

## Procedure

1. **Quick track short-circuit:** if `track` is `quick`, skip `appctl` and state setup and go straight to `app-execute` in task mode.
2. **Install helper (first run on `full`/`feature`, no questions).** Copy [appctl.mjs](scripts/appctl.mjs) to `<project>/.agents/bin/appctl.mjs`. All later skills call `node .agents/bin/appctl.mjs ...`. No Node: do the same checks by hand and say so.
3. **Inspect:** if state is missing, first run `node .agents/bin/appctl.mjs bootstrap` and review its provisional values; otherwise migrate explicit v1 or recover incomplete v2 as needed. Then run `node .agents/bin/appctl.mjs status`. It prints state vs disk, the next step, and the files to read. Do not explore the repo beyond that.
   - State is v1 (`version: 1`): run `node .agents/bin/appctl.mjs migrate`, report what moved, then continue.
   - No state file + code present, no app-skills docs (brownfield): do a **light bootstrap**. Read existing instructions, manifests, lockfiles and check configuration. Record the observed stack and relevant boundaries in a short `docs/ARCHITECTURE.md`. Preserve existing `AGENTS.md` and convention files, adding or creating only the pointers needed for this workflow using the [AGENTS template](../app-plan/references/agents-md-template.md). Cite the existing checks and rules. Create state with `track` set by the request.
   - No state file + empty repo: run `node .agents/bin/appctl.mjs bootstrap` and review provisional defaults against the [state schema](references/state-schema.md). For incomplete v2 run `bootstrap`; preserve gate values and validate before transitions.
   - MISMATCH lines: ask once: trust disk vs re-run the step. Then stop.
4. **Show status table** (5 lines max): step, status, artifact. Add `active_milestone` once planning is done.
5. **Route** to the `next:` skill and follow its `SKILL.md`:
   - Start/resume: first non-done step. If a step is `in_progress` with its artifact present and not yet approved: ask approve/revise at its gate, then stop.
   - `has_ui: false`: `app-design` is skipped automatically.
   - Before entering design or, if design is skipped, before entering plan, follow [app-prepare](../app-prepare/SKILL.md#prepare-project-skills-and-subagents). Use the active feature brief's new UI decision for the delta design route. Preparation checks the manifest and roster and refreshes either when its inputs change. The existing gates and state steps cover this route.
   - `design_addon` is `figcraft` or `opendesign`: `app-design` uses the selected add-on for canvas or artboard authoring and keeps the interactive prototype handoff.
   - Upstream revision requested: re-run that skill in update mode. For stack or standards changes, identify affected task references, check commands and CI steps for the replanning handoff.
   - Skip request for a mandatory step: warn once, then stop for the answer.
   - All planning done: route to `app-execute` for `active_milestone`.
6. Never write files for the next skill in the same turn that you stop for a routing question.

## Rules

- Every autonomous decision goes to `.agents/decisions.md` via `appctl decide`.
- Never edit `gates` without explicit user approval.
- Use `appctl` for state and artifact status, and apply the preparation and feature routing rules above.
