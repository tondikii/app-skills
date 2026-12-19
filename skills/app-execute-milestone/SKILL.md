---
name: app-execute-milestone
description: >-
  Step 11 (Phase C) of the app workflow. Use after AGENTS.md and
  docs/tasks/INDEX.md are ready—even from a minimal prompt like "execute M1",
  "build next milestone", or "continue"—to autonomously run one complete
  milestone wave-by-wave until all tasks, tests, live E2E/open-control checks,
  FigCraft visual parity, and parallel DRY/security reviews pass, stopping only
  at the verified milestone boundary with a Manual User Test Script.
---

# Autonomous Continuous Milestone Execution Engine

Execute one complete user-testable milestone (`M<n>`) **continuously wave-by-wave without mid-wave check-ins**—dispatching specialist subagents on disjoint files, self-healing ordinary failures, and stopping **only** when the full **Automated Milestone Exit Gate** passes (or a genuine external/ambiguity blocker requires user input).

## Scope Boundaries

- **Owns**: Wave-by-wave execution, ownership/interface verification, bounded self-healing, live progress tracking (`[ ]` → `[~]` → `[x]` / `[!]`) in `docs/tasks/M<n>-<slug>.md` & `INDEX.md`, post-milestone `M<n>-FIX-*` fixes, and back-syncing upstream docs if user feedback changes spec/UX.
- **Excludes**: Silently altering product scope, weakening strict typecheck/lint rules, using `@ts-ignore`/`any` hacks, or skipping any Exit Gate check.

## Interaction & Hard-Stop Rules (Blocker & Boundary Discipline)

- **Autonomous Between Waves**: Once Pre-Flight passes with zero blockers, **do NOT pause** between waves to ask *"should I continue?"*—execute through the full Exit Gate continuously.
- **Sensitive Blocker Stop**: If Pre-Flight fails (missing env secrets/API keys, unreachable services, unrelated dirty git state, unapproved prior milestone), OR mid-milestone hits genuine product ambiguity not answerable from `docs/`, OR exhausts 3 distinct self-healing attempts: ask the user cleanly via the harness's native interactive question tool (or numbered `a/b/c` markdown + quick-reply hint) and **HARD STOP** immediately—never guess or push past real blockers.
- **Milestone Boundary Stop**: Once `M<n>` passes 100% of its Exit Gate, deliver the Completion Report + Manual User Test Script, present clear next actions (`Approve & execute M<n+1>`, `Request fixes (M<n>-FIX-*)`, `Pause here`) via Harness-Optimal UX, and **HARD STOP** until the user replies.

## Procedure

Read [execution-protocols.md](./references/execution-protocols.md) for the Zero-Context Subagent Brief, Self-Healing matrix, Archetype-Adapted E2E protocol, and Completion Report template.

### Step 1 — Prerequisites, Git Checkpoint, Pre-Flight & Resume

1. Read `AGENTS.md`, `.agents/workflow-state.json`, `docs/tasks/INDEX.md`, `.agents/subagents/ROSTER.md`, and **ONLY** the active milestone file (`docs/tasks/M<n>-<slug>.md`—keep other milestones out of context).
2. Confirm `Depends On` prior milestone is `user_approved` (if not, ask whether to override or finish prior milestone first and **HARD STOP**).
3. **Git Safety Checkpoint**: Check `git status`. If unrelated dirty edits exist, ask how to proceed and **HARD STOP**. Work on a clean milestone/feature branch and record `MILESTONE_BASE_SHA` for final diff-scoped audits.
4. **Pre-Flight Check**: Verify every item in the milestone's `Pre-Flight` block (required env vars/secrets, startable local services like `docker compose up -d`, CLI/E2E runners). If anything external is missing, ask once right here and **HARD STOP**.
5. **Resume Cleanly**: Skip `[x]` tasks in `M<n>-<slug>.md` and resume from the first `[~]` or `[ ]` task whose dependencies are met. Mark milestone `in_progress` in `M<n>-<slug>.md` and `INDEX.md`.

### Step 2 — Continuous Wave-by-Wave Loop

Keep orchestrator context lean—delegate coding and deep file reads to subagents; retain only compact **Handoff Return Contracts**, verified exported symbols, and task checkboxes.

For each pending wave:
1. **Disjoint-File & Package Safety**: Confirm zero overlapping `Files` among concurrent tasks (serialize any overlap). Never allow parallel feature subagents to install packages or edit root `package.json`/lockfiles—route dependency additions via `Cross-Scope Requests` to `foundation-tooling-engineer` between waves.
2. **Dispatch Specialists**: Mark active tasks `[~]` and dispatch each with the **Zero-Context Subagent Brief** ([execution-protocols.md](./references/execution-protocols.md) §1). Launch disjoint tasks in parallel when the harness supports parallel subagents (e.g., Antigravity `invoke_subagent`/`run_workflow`, Claude Code subagents); on single-agent harnesses, run sequentially while strictly adopting each role's `.agents/subagents/<role>.md`, `owned_paths`, and bound skills.
3. **Post-Wave Integration & Verification**:
   - **Ownership Audit**: Check `git diff --name-only` against each role's `owned_paths`.
   - **Interface Sync**: Verify actual exports match `Interfaces.Produces` and pass any updated signatures to downstream waves.
   - **Cross-Scope Routing**: Dispatch the owning role immediately for any legitimate `Cross-Scope Request` before starting the next wave.
   - **Wave Gate**: Run `typecheck`, `lint`, `format:check`, and affected tests from `AGENTS.md`. On any failure, run **Step 3 (Bounded Self-Healing)** automatically.
   - **Persist Progress**: Mark finished tasks `[x]` (and `- [x]` steps) in `M<n>-<slug>.md`, update `X/N` in `INDEX.md`, and ensure clean atomic commits.

### Step 3 — Bounded Autonomous Self-Healing (Max 3 Attempts)

- **Typecheck / Lint / Import-Boundary / Build failure** → dispatch `build-error-resolver` (zero `@ts-ignore`, `any`, or lint disables).
- **Unit / Integration / Runtime / E2E failure** → dispatch `systematic-debugger` (prove root cause with evidence, minimal fix + regression test).
- If the exact same blocker persists after **3 distinct recovery attempts**, mark the task `[!]`, preserve diagnostic logs, explain options via Harness-Optimal UX, and **HARD STOP**.

### Step 4 — Automated Milestone Exit Gate (All Must Pass)

Once all implementation waves are `[x]`:
1. **Fresh Mechanical Suite**: Run `typecheck`, `lint`, `format:check`, full `unit` + `integration` tests (incl. prior-milestone regressions on `M2+`), and `production build` from `AGENTS.md`—all MUST exit `0`.
2. **Archetype-Adapted Live E2E & Open-Control QA (`e2e-qa-engineer`)**: Follow [execution-protocols.md](./references/execution-protocols.md) §3 (`playwright-cli` / Maestro / Desktop / CLI-API). For UI apps: verify target `FLW-*` (plus `M2+` reload/restart persistence), **explicitly click open complex controls (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`)** confirming zero raw native controls & zero clipping, verify 0 console/network errors, and capture viewport + open-control screenshots.
3. **Parallel Read-Only Audits (`MILESTONE_BASE_SHA..HEAD`)**: Simultaneously dispatch `code-reviewer` (DRY/Rule-of-Two, banned raw controls, import boundaries, error handling, spec parity), `security-reviewer`, and *(if `has_ui: true`)* `visual-qa-auditor` (live screenshots vs. `DESIGN.md` & `docs/design/exports/*.png` if `has_figcraft: true`). Pass commit range & file paths rather than huge raw diffs.
4. **Blocking Fix Loop**: Route all `CRITICAL` and `HIGH` findings to the owning `writer` subagent, fix cleanly, and re-run affected mechanical, E2E, and auditor checks until **0 CRITICAL and 0 HIGH** remain. Stop temporary QA dev servers/browsers cleanly.

### Step 5 — Boundary Handoff (HARD STOP) & Feedback Loop

1. Check off all items in `## Milestone Exit Gate` and set status to **`verified_ready_for_user`** in `M<n>-<slug>.md` and `INDEX.md`.
2. Output the **Milestone Completion & User Test Report** ([execution-protocols.md](./references/execution-protocols.md) §4) with fresh observed outputs and the Manual User Test Script, offer interactive next actions, and **HARD STOP**.
3. **On User Reply**:
   - **Fixes Requested**: Append `M<n>-FIX-01`, ... to `M<n>-<slug>.md`, back-sync `docs/SPEC.md`/`FLOWS.md`/`DESIGN.md` if requirements/UX changed, execute via owning subagent(s), re-verify affected gates, and present updated report (**HARD STOP**).
   - **Approved**: Mark `M<n>` **`user_approved`** in `M<n>-<slug>.md` and `INDEX.md`, advance `active_milestone` to `M<n+1>` (or `null` if final) in `.agents/workflow-state.json` & `INDEX.md`, and launch `M<n+1>` if requested.
