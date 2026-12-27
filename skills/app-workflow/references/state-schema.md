# Workflow State Schema (v2)

File: `.agents/workflow-state.json`. Validate via `appctl.mjs check state`; mutate via `appctl.mjs transition`.

```json
{
  "version": 2,
  "project_name": "string",
  "track": "full | feature | quick",
  "app_archetype": "fullstack-web | client-only-web | mobile-local-db | mobile-fullstack | desktop | cli-api | hybrid",
  "has_ui": true,
  "has_backend": true,
  "steps": {
    "app-define":    { "status": "pending", "artifacts": ["docs/PRD.md", "docs/SPEC.md"] },
    "app-architect": { "status": "pending", "artifacts": ["docs/ARCHITECTURE.md", "docs/FLOWS.md"] },
    "app-prepare":   { "status": "pending", "artifacts": [".agents/skills-manifest.json", ".agents/subagents/ROSTER.md"] },
    "app-design":    { "status": "pending", "artifacts": ["DESIGN.md", "docs/design/screens/"] },
    "app-plan":      { "status": "pending", "artifacts": ["docs/tasks/INDEX.md", "AGENTS.md", "README.md"] }
  },
  "gates": { "scope": false, "architecture_design": false, "plan": false },
  "active_change": null,
  "active_milestone": null,
  "migrated_from": null
}
```

## Direct Invocation

When invoking any workflow skill directly (without `app-workflow`):
1. Ensure `.agents/bin/appctl.mjs` exists (copy from `skills/app-workflow/scripts/appctl.mjs`).
2. Run `node .agents/bin/appctl.mjs inspect --json`.
3. Explicit `version: 1` -> `appctl.mjs migrate` (never treat malformed/unknown-version state as v1).
4. Missing/incomplete v2 -> `appctl.mjs bootstrap --track=<full|feature>` (drafts ≠ approval).
5. Mutate via `appctl.mjs transition ...` (runs `validateState()` atomically). No Node? Update JSON manually per schema above.

## Rules

- `status`: `pending | in_progress | done | skipped`. Full gated steps stay `in_progress` until approval; architecture draft becomes `done` before the combined gate; feature brief + design delta become `done` when drafted (approved together by `app-plan`).
- `app-prepare`: `done` when manifest + `ROSTER.md` are current/reused; `skipped` only for single-milestone low-risk feature reusing unchanged stack/harness with no prep files.
- `app-design`: `skipped` when `has_ui` is `false`.
- Gates: full sets `scope`, `architecture_design`, `plan` only on explicit approval (`architecture_design` & `plan` require `app-prepare` != `pending`). Headless uses architecture-only gate pre-plan. Feature uses `plan` for Brief + Plan.
- `active_change`: optional `docs/changes/<NNN>-<slug>.md` (set when opening a feature; legacy state resolves via milestone link or single candidate, else ask once).
- Scope change: `--reopen=<gates>` only for affected gates; keep still-matching work/checks.
- Verified milestone: `appctl mark-verified <full HEAD SHA>` (binds clean snapshot in `<git-dir>/app-skills-verification.json`); re-verify after any edit/commit.
- `quick` needs no state file unless one exists. `migrated_from: 1` after migrate (backup `.agents/workflow-state.json.v1.bak`).
- Local writes only; no OS/global edits or network.

## v1 to v2 mapping

| v1 steps | v2 step |
|---|---|
| `app-prd`, `app-spec` | `app-define` |
| `app-architecture`, `app-flows` | `app-architect` |
| `app-design` | `app-design` (`docs/DESIGN.md` -> root `DESIGN.md`) |
| `app-curate-skills`, `app-design-subagents` | `app-prepare` |
| `app-plan-milestones`, `app-agents-md` | `app-plan` |
| `app-figcraft-design`, `has_figcraft: true` | removed — built-in `app-design` HTML prototype |
| `app-execute-milestone` | `app-execute` (uses `active_milestone`) |

A v2 step is `done` only if every source step is `done` or `skipped`.
