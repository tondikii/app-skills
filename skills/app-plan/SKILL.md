---
name: app-plan
description: Plan milestones, install the ready-made project kit with per-harness adapters, and write AGENTS.md, README.md, and CI workflow after a single Plan gate approval.
---

# App Plan (Milestones + Kit + `AGENTS.md` + `README.md` + CI)

Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

**Owns**: `docs/tasks/INDEX.md`, `docs/tasks/M<n>-<slug>.md`, `.agents/skills/*`, `.agents/subagents/*`, per-harness adapters (`.claude/`, `.codex/`, `.opencode/`), `AGENTS.md`, `README.md`, `.github/workflows/ci.yml` (Wave 0 spec).

## Procedure

1. **Read (1 batch):** run `node .agents/bin/appctl.mjs status`, then read `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, and `DESIGN.md` (if `has_ui`). In `track: feature`, read the active `docs/changes/<NNN>-<slug>.md` instead and plan ONE milestone. Include the affected design handoff and existing architecture primitives for UI delta tasks.
2. **Draft milestones & tasks:** use [milestone-templates.md](references/milestone-templates.md).
   - Full track: `M1` (Wave 0 scaffold + CI + core UI on mock/seeded data), `M2` (real persistence/API swap), `M3+` (auth/integrations/hardening).
   - Every UI task cites related FR/BR and SCR/FLW/CMP IDs, links directly to the relevant prototype default and behavior/state views, and names production primitives or components to reuse. Link the tokens and matching PNG (or give the same check script command to generate it).
   - Every task has `RED` (failing test first, skip only config/scaffold/prototype), implementation, `GREEN` (targeted check exit 0 + atomic commit), and `REVIEW` if `Risk: auth|money|migration|sync|security`.
   - Verify 100% ID coverage: `node .agents/bin/appctl.mjs check ids`.
   - Set `steps["app-plan"].status = "in_progress"`.
3. **Plan gate (stop):** 5-8 lines showing:
   - In `track: feature`, include the Feature Brief summary (`docs/changes/<NNN>-<slug>.md`) so Brief + Plan are approved in this single gate.
   - Milestone table (goal, task count)
   - Packages/tools to be pinned (versions/SHAs from `ARCHITECTURE.md` / catalog pins)
   - Setup files to be created (`install-project-kit.mjs --dry-run`, `AGENTS.md`, `README.md`, CI)
   Ask approve/edit. **No extra gates after approval.**
4. **Setup (after approval, no stops):**
   - Run `node <skill-dir>/scripts/install-project-kit.mjs --target=. --harness=<active-harness>` (use `antigravity`, `claude`, `codex`, `opencode`, comma-separated list, `all`, or `auto` when harness markers already exist in the repo).
   - Write ONE short `.agents/skills/project-conventions/SKILL.md` (<= 50 lines, stack-specific conventions only).
   - Write `AGENTS.md` from [agents-md-template.md](references/agents-md-template.md) (include Git Safety, point to root `DESIGN.md`). Verify: `node .agents/bin/appctl.mjs check agents`.
   - Write `README.md` from [readme-template.md](references/readme-template.md) (no placeholders). Verify: `node .agents/bin/appctl.mjs check readme`.
   - Ensure Wave 0 task (`M1-T01`) creates `.github/workflows/ci.yml` from [ci-templates.md](references/ci-templates.md).
5. **Finish:** set `steps["app-plan"].status = "done"`, `gates.plan = true`, `active_milestone = "M1"` (or the feature milestone), and route to `app-execute`.

## Rules

- Do NOT rewrite the 4 kit skills or 4 subagents with the LLM; copy them via `install-project-kit.mjs`.
- Any external skill installed into the project MUST follow [external-skills-audit.md](references/external-skills-audit.md): pin a 40-hex commit SHA, pass `audit-external-skill.mjs`, and log to `.agents/skills-lock.json` (`appctl.mjs check lock`).
- Keep `AGENTS.md` <= 100 lines; every backticked path must exist on disk.
