# Workflow State Schema (v2)

File: `.agents/workflow-state.json`. Validate with `node .agents/bin/appctl.mjs check state`.

```json
{
  "version": 2,
  "project_name": "string",
  "track": "full | feature | quick",
  "app_archetype": "fullstack-web | client-only-web | mobile-local-db | mobile-fullstack | desktop | cli-api | hybrid",
  "has_ui": true,
  "has_backend": true,
  "design_addon": "none | figcraft | opendesign",
  "steps": {
    "app-define":    { "status": "pending", "artifacts": ["docs/PRD.md", "docs/SPEC.md"] },
    "app-architect": { "status": "pending", "artifacts": ["docs/ARCHITECTURE.md", "docs/FLOWS.md"] },
    "app-design":    { "status": "pending", "artifacts": ["DESIGN.md", "docs/design/screens/"] },
    "app-plan":      { "status": "pending", "artifacts": ["docs/tasks/INDEX.md", "AGENTS.md", "README.md"] }
  },
  "gates": { "scope": false, "architecture_design": false, "plan": false },
  "active_milestone": null,
  "migrated_from": null
}
```

## Rules

- `status`: `pending | in_progress | done | skipped`. A step with its own gate (`app-define`, `app-plan`) stays `in_progress` until approval. `app-architect` and `app-design` share one gate: `app-architect` is `done` when drafted; `app-design` and `gates.architecture_design` flip on approval.
- `app-design` is `skipped` when `has_ui` is false.
- `gates.scope` becomes true when the user approves the Scope gate (end of app-define). `architecture_design` at the end of app-design. `plan` at the end of app-plan.
- `track: feature` keeps the same file; `app-define` writes `docs/changes/<NNN>-<slug>.md` instead of PRD/SPEC and `active_milestone` points to the feature milestone.
- `track: quick` needs no state file unless the project already has one.
- `migrated_from` is `1` after `appctl migrate`; a backup stays at `.agents/workflow-state.json.v1.bak`.

## v1 to v2 mapping

| v1 steps | v2 step |
|---|---|
| `app-prd`, `app-spec` | `app-define` |
| `app-architecture`, `app-flows` | `app-architect` |
| `app-design` | `app-design` (`docs/DESIGN.md` moves to root `DESIGN.md`) |
| `app-curate-skills`, `app-design-subagents`, `app-plan-milestones`, `app-agents-md` | `app-plan` |
| `app-figcraft-design`, `has_figcraft: true` | `design_addon: figcraft` |
| `app-execute-milestone` | `app-execute` (no state step; uses `active_milestone`) |

A v2 step is `done` only if every source step is `done` or `skipped`.
