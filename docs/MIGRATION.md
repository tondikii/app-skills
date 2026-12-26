# Migrating from v1 to v2

v2.0.0 is a breaking change in skill names and workflow state schema. Project docs (`docs/PRD.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, `docs/tasks/*`) keep their names and do not need to be rewritten.

## Skill Mapping

| v1 skill (removed) | v2 skill |
| --- | --- |
| `app-workflow` | `app-workflow` (updated: tracks, `appctl.mjs`, auto-migrate) |
| `app-prd`, `app-spec` | `app-define` |
| `app-architecture`, `app-flows` | `app-architect` |
| `app-design` | `app-design` (Google `DESIGN.md` + HTML prototype + screenshots) |
| `app-figcraft-design` | retired into `app-design` (HTML prototype workflow) |
| `app-curate-skills`, `app-design-subagents` | `app-prepare` (outputs consumed by `app-design` / `app-plan`) |
| `app-plan-milestones`, `app-agents-md` | `app-plan` |
| `app-execute-milestone` | `app-execute` (milestone mode + quick task mode) |

## Migrating an Existing v1 Project

1. Run `app-workflow` (it copies `appctl.mjs` to `.agents/bin/appctl.mjs`).
2. Or run directly:
   ```bash
   node .agents/bin/appctl.mjs migrate
   node .agents/bin/appctl.mjs check state
   ```
3. What `migrate` does:
   - Saves a backup at `.agents/workflow-state.json.v1.bak`.
   - Maps v1's 10 steps to v2's 5 planning steps (`done` only if every source step is `done` or `skipped`).
   - Omits legacy `design_addon` (if `has_figcraft: true` or `app-figcraft-design: done`, prints a one-line notice that FigCraft add-on support was removed and `app-design` uses the built-in HTML prototype workflow).
   - Moves `docs/DESIGN.md` to root `DESIGN.md` if root `DESIGN.md` does not already exist.
4. After migrating:
   - Update any pointers to `docs/DESIGN.md` in `AGENTS.md` or docs to root `DESIGN.md`.
   - If using the stack and standards handoff, link the existing architecture, conventions, and check commands from `AGENTS.md`. Use the project's Code Standards section where it exists. [AGENTS.md template](../skills/app-plan/references/agents-md-template.md)
   - Optionally re-run `app-design` to upgrade `DESIGN.md` to Google format and add HTML prototypes + screenshots.
   - Optionally run `install-project-kit.mjs --target=. --harness=auto` from `app-plan` to install the ready-made kit skills and per-harness subagent adapters.
