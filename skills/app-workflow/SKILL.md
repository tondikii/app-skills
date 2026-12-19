---
name: app-workflow
description: >-
  Route, inspect, resume, skip, or revise the 11-step app-skills pipeline via
  .agents/workflow-state.json. Use to start a new app or continue the workflow.
---

# App Workflow Router

Reconcile `.agents/workflow-state.json` with disk, show compact status, and route to the next skill.

**Rules**: Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). Never re-ask stated answers. On any routing question, **STOP immediately**—do not write files or invoke the next skill in the same turn.

## Pipeline Order

- **Phase A**: `[1] app-prd` (`docs/PRD.md`) → `[2] app-spec` (`docs/SPEC.md`) → `[3] app-architecture` (`docs/ARCHITECTURE.md`) → `[4] app-flows` (`docs/FLOWS.md`) → `[5] app-design` (`docs/DESIGN.md`, skip if `!has_ui`)
- **Phase B**: `[6] app-curate-skills` (`.agents/skills-manifest.json`) → `[7] app-design-subagents` (`.agents/subagents/ROSTER.md`) → `[8] app-figcraft-design` (`docs/design/design-manifest.json`, optional: `has_figcraft: true`) → `[9] app-plan-milestones` (`docs/tasks/INDEX.md`) → `[10] app-agents-md` (`AGENTS.md`)
- **Phase C**: `[11] app-execute-milestone` (active `M<n>`)

## Procedure

1. **Inspect (1 parallel batch)**: Read `.agents/workflow-state.json` and list canonical `docs/` + `.agents/` artifacts together.
   - Fresh repo without state file: let `app-prd` create it.
   - Artifact exists + `in_progress`: keep `in_progress` (never auto-promote to `done`).
   - Disk/state mismatch (untracked artifact or deleted `done` file): ask trust disk vs. re-run (**STOP**).
   - `has_ui: false`: auto-skip `app-design` (unless CLI format spec requested) and `app-figcraft-design`.
2. **Compact Status**: Output a tight table (`Step | Status | Artifact`, plus `active_milestone` in Phase C).
3. **Route**:
   - **Start / Resume**: First `in_progress` or `pending` step. If `in_progress` + artifact exists and user hasn't approved → ask approve/revise (**STOP**).
   - **FigCraft Gate**: After `app-design` is `done` and before `app-curate-skills`, if `has_figcraft` is unset → ask Run Step 8 vs. Skip (**STOP**); on skip set `has_figcraft: false`, `app-figcraft-design: skipped`. Run Step 8 after `ROSTER.md` only when `has_figcraft: true`.
   - **Phase C**: Once `app-agents-md` is `done`, route to `app-execute-milestone` for `active_milestone` (or `M<n>-FIX-*` if `verified_ready_for_user`).
   - **Skip Request**: Allow `app-figcraft-design` (or `app-design` if `!has_ui`); warn & **STOP** before skipping mandatory steps.
   - **Upstream Revision**: Re-run requested skill in update mode, then list impacted downstream docs.
   - **Brownfield**: Scan repo manifests (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pubspec.yaml`, etc.) and carry constraints through `app-prd` → `app-architecture`.
   - Load and follow the target skill's `SKILL.md`.

## State Schema (`.agents/workflow-state.json`)

```json
{
  "version": 1,
  "project_name": "string",
  "app_archetype": "fullstack-web | client-only-web | mobile-local-db | mobile-fullstack | desktop | cli-api | hybrid",
  "has_ui": true,
  "has_backend": true,
  "has_figcraft": false,
  "steps": {
    "app-prd": { "status": "pending", "artifact": "docs/PRD.md" },
    "app-spec": { "status": "pending", "artifact": "docs/SPEC.md" },
    "app-architecture": { "status": "pending", "artifact": "docs/ARCHITECTURE.md" },
    "app-flows": { "status": "pending", "artifact": "docs/FLOWS.md" },
    "app-design": { "status": "pending", "artifact": "docs/DESIGN.md" },
    "app-curate-skills": { "status": "pending", "artifact": ".agents/skills-manifest.json" },
    "app-design-subagents": { "status": "pending", "artifact": ".agents/subagents/ROSTER.md" },
    "app-figcraft-design": { "status": "pending", "artifact": "docs/design/design-manifest.json", "optional": true },
    "app-plan-milestones": { "status": "pending", "artifact": "docs/tasks/INDEX.md" },
    "app-agents-md": { "status": "pending", "artifact": "AGENTS.md" }
  },
  "active_milestone": null
}
```
