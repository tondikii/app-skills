---
name: app-plan
description: Plan milestones, install the ready-made project kit with per-harness adapters, and write AGENTS.md, README.md, and CI workflow after a single Plan gate approval.
---

# App Plan (Milestones + Kit + `AGENTS.md` + `README.md` + CI)

Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

**Owns**: `docs/tasks/INDEX.md`, `docs/tasks/M<n>-<slug>.md`, `.agents/skills/*`, `.agents/subagents/*`, per-harness adapters (`.claude/`, `.codex/`, `.opencode/`), `AGENTS.md`, `README.md`, `.github/workflows/ci.yml` (Wave 0 spec).

## Procedure

1. **Read (1 batch):** run `node .agents/bin/appctl.mjs status`, then read `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, and `DESIGN.md` (if `has_ui`). In `track: feature`, use the active `docs/changes/<NNN>-<slug>.md` for scope and plan ONE milestone. Include the affected design handoff and existing architecture primitives for UI delta tasks.
   - Read Code Standards in `docs/ARCHITECTURE.md` where present. For existing repos, include applicable `AGENTS.md` instructions, referenced standards, architecture sections, and tooling/CI config. Use these sources even when Code Standards or the architecture document is absent.
   - For a full-track headless project with `gates.architecture_design = false`, use the existing architecture-only approval before drafting the plan. Summarize the stack, ADRs, standards, and endpoint or CLI flows. Ask approve/edit and stop. On approval record `gates.architecture_design = true` with visual design skipped.
2. **Draft milestones & tasks:** use [milestone-templates.md](references/milestone-templates.md).
   - Full track: `M1` (Wave 0 scaffold + CI, then the first user-testable UI, API, or CLI flow). Schedule real persistence and integrations where scoped. For device-only storage, use a local adapter and upgrade checks.
   - Schedule baseline stack proofs and shared enforcement in Wave 0, with prerequisites, expected results, and matching CI steps for repeatable commands. Put feature-dependent proofs and behavioral checks in the first task that can exercise them. When extending an existing repo, cite its checks and schedule scoped changes to enforcement in the feature tasks.
   - If the feature requires a stack or standards change, draft the affected architecture sections and any ADR for the existing Plan gate. Use the [Tech Stack Guide](../app-architect/references/tech-stack-guide.md) to compare impacted choices and the [Code Standard Guide](../app-architect/references/code-standard-guide.md) to specify rules for newly affected roles and flows. Include any compatibility proof and enforcement changes in the task plan.
   - Each task links the applicable Code Standards rows or sections and other repo rules. GREEN names the commands and the observable Review evidence for the task diff. Carry cross-task rules into milestone diff review.
   - Every UI task cites related FR/BR and SCR/FLW/CMP IDs, links directly to the relevant prototype default and behavior/state views, and names production primitives or components to reuse. Link the tokens and matching PNG (or give the same check script command to generate it).
   - Every task has `RED` (failing test first, skip only config/scaffold/prototype), implementation, `GREEN` (targeted check exit 0 + atomic commit), and `REVIEW` if `Risk: auth|money|migration|sync|security`.
   - Verify 100% ID coverage with `node .agents/bin/appctl.mjs check ids`. For proposed ADRs awaiting approval, verify their task references against the draft. Repeat the command after recording the approved ADRs.
   - Set `steps["app-plan"].status = "in_progress"`.
3. **Plan gate (stop):** 5-8 lines showing:
   - In `track: feature`, include the Feature Brief summary (`docs/changes/<NNN>-<slug>.md`) so Brief + Plan are approved in this single gate.
   - Proposed architecture or standards changes and deciding tradeoffs, if applicable
   - Milestone table (goal, task count)
   - Packages/tools to be pinned (versions/SHAs from `ARCHITECTURE.md` / catalog pins)
   - Setup files to be created (`install-project-kit.mjs --dry-run`, `AGENTS.md`, `README.md`, CI)
   Ask approve/edit. **No extra gates after approval.**
4. **Setup (after approval, no stops):**
   - Run `node <skill-dir>/scripts/install-project-kit.mjs --target=. --harness=<active-harness>` (use `antigravity`, `claude`, `codex`, `opencode`, comma-separated list, `all`, or `auto` when harness markers already exist in the repo).
   - Record approved architecture changes in `docs/ARCHITECTURE.md`. Verify affected task links and run `node .agents/bin/appctl.mjs check ids` when adding ADRs.
   - Write or update `AGENTS.md` from [agents-md-template.md](references/agents-md-template.md). Include Git Safety and link the project's approved stack, applicable standards and root `DESIGN.md` if UI. Preserve existing repo instructions and convention files. Resolve the actual links and run `node .agents/bin/appctl.mjs check agents`.
   - Write `README.md` from [readme-template.md](references/readme-template.md) (no placeholders). Verify: `node .agents/bin/appctl.mjs check readme`.
   - For a full-track scaffold, ensure Wave 0 task (`M1-T01`) creates `.github/workflows/ci.yml` using [ci-templates.md](references/ci-templates.md) and the architecture's automated checks.
5. **Finish:** set `steps["app-plan"].status = "done"`, `gates.plan = true`, `active_milestone = "M1"` (or the feature milestone), and route to `app-execute`.

## Rules

- Do NOT rewrite the 4 kit skills or 4 subagents with the LLM; copy them via `install-project-kit.mjs`.
- Any external skill installed into the project MUST follow [external-skills-audit.md](references/external-skills-audit.md): pin a 40-hex commit SHA, pass `audit-external-skill.mjs`, and log to `.agents/skills-lock.json` (`appctl.mjs check lock`).
- Keep `AGENTS.md` <= 100 lines; every backticked path must exist on disk.
