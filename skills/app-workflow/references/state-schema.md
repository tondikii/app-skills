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
  "active_change": null,
  "active_milestone": null,
  "migrated_from": null
}
```

## Rules

- `status` is `pending | in_progress | done | skipped`. A full-track step with its own gate stays `in_progress` until approval. An architecture draft becomes `done` before the combined gate. A feature brief and its design delta become `done` when drafted, with approval recorded together by `app-plan`.
- `app-design` is `skipped` when `has_ui` is false.
- For full, set `scope`, `architecture_design`, and `plan` only on approval of the named gate. Headless goes to the architecture-only gate before drafting the plan. Feature uses only `plan` for Brief + Plan.
- `active_change` is optional and names a project-relative `docs/changes/<NNN>-<slug>.md`. Set it when opening a feature. Older state resolves from the active milestone's Markdown link or a single clear candidate. If there are several candidates, ask once. Link the selected brief in the milestone and set `active_milestone` to its ID. Keep the delta in the brief and cite existing requirements.
- When changing approved scope, set only affected gates to false before presenting revisions. Keep completed work and checks whose commands, snapshot and prerequisites still match.
- After committing and verifying the milestone, use `appctl mark-verified <full HEAD SHA>`. The worktree-local Git record binds the active milestone and change to a clean snapshot. `status` reports the Exit Gate while it matches. After an edit or a new commit, verify the current snapshot before requesting approval.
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
