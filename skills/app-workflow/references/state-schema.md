# Workflow State Schema (v2)

File: `.agents/workflow-state.json`. Validate with `node .agents/bin/appctl.mjs check state` or mutate safely with `node .agents/bin/appctl.mjs transition`.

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
1. Ensure `.agents/bin/appctl.mjs` exists (copy from `skills/app-workflow/scripts/appctl.mjs` if missing).
2. Run `node .agents/bin/appctl.mjs inspect --json`.
3. If explicit `version: 1` state exists, run `node .agents/bin/appctl.mjs migrate`. Do **not** treat malformed or unknown-version state as v1.
4. If state is missing or incomplete v2, run `node .agents/bin/appctl.mjs bootstrap --track=<full|feature>` and review provisional defaults (never treating drafted files as gate approval).
5. Use `node .agents/bin/appctl.mjs transition ...` for every step/gate mutation; it runs `validateState()` before writing atomically. If Node is unavailable, validate and update the JSON manually against the schema above.

## Rules

- `status` is `pending | in_progress | done | skipped`. Full-track steps with their own gate stay `in_progress` until approval. An architecture draft becomes `done` before the combined gate. A feature brief and its design delta become `done` when drafted, with approval recorded together by `app-plan`.
- `app-prepare` is `done` when `.agents/skills-manifest.json` and `.agents/subagents/ROSTER.md` are current or reused; use `skipped` only when a single-milestone low-risk feature reuses unchanged stack/harness with no prep files.
- `app-design` is `skipped` when `has_ui` is false.
- For full, set `scope`, `architecture_design`, and `plan` only on explicit approval of the named gate. `architecture_design` (full) and `plan` require `app-prepare` not to be `pending`. Headless goes to the architecture-only gate before drafting the plan. Feature uses only `plan` for Brief + Plan.
- `active_change` is optional and names a project-relative `docs/changes/<NNN>-<slug>.md`. Set it when opening a feature. Older state resolves from the active milestone's Markdown link or a single clear candidate; if ambiguous, ask once.
- When changing approved scope, reopen only affected gates (`appctl transition --reopen=<gates>`) before presenting revisions. Keep completed work and checks whose commands, snapshot, and prerequisites still match.
- After committing and verifying a milestone, run `appctl mark-verified <full HEAD SHA>`. The worktree-local Git record binds the active milestone and change to a clean snapshot. After an edit or new commit, re-verify before requesting approval.
- `track: quick` needs no state file unless the project already has one.
- `migrated_from` is `1` after `appctl migrate`; backup stays at `.agents/workflow-state.json.v1.bak`.
- Write scope: project-local `.agents/`, `DESIGN.md` on `migrate`, `<git-dir>/app-skills-verification.json` on `mark-verified`; no OS/global edits or network.

## v1 to v2 mapping

| v1 steps | v2 step |
|---|---|
| `app-prd`, `app-spec` | `app-define` |
| `app-architecture`, `app-flows` | `app-architect` |
| `app-design` | `app-design` (`docs/DESIGN.md` moves to root `DESIGN.md`) |
| `app-curate-skills`, `app-design-subagents` | `app-prepare` (outputs consumed by `app-design` / `app-plan`) |
| `app-plan-milestones`, `app-agents-md` | `app-plan` |
| `app-figcraft-design`, `has_figcraft: true` | removed — use built-in `app-design` HTML prototype workflow |
| `app-execute-milestone` | `app-execute` (no state step; uses `active_milestone`) |

A v2 step is `done` only if every source step is `done` or `skipped`.
