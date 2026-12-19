---
name: app-execute-milestone
description: >-
  Use after root AGENTS.md and docs/tasks/INDEX.md are ready to autonomously
  execute one complete milestone continuously wave-by-wave until all tasks,
  tests, E2E open-control checks, FigCraft visual parity, and parallel DRY/
  security reviews pass. Dispatches specialist subagents on disjoint files,
  enforces git/ownership/context hygiene, self-heals ordinary build/test
  failures, updates live task progress, and stops only at the verified
  milestone boundary with a Manual User Test Script. Trigger when executing a
  milestone, building M1/M2/etc., resuming milestone execution, or applying
  post-milestone user feedback fixes.
---

# Autonomous Continuous Milestone Execution Engine

Execute one complete user-testable milestone (`M<n>`) **continuously without stopping between waves**—orchestrating specialist subagents in parallel and sequential waves, maintaining strict context and file-ownership hygiene, autonomously self-healing ordinary build/test failures, and halting ONLY when the milestone passes 100% of its **Automated Milestone Exit Gate** (or hits a genuine external blocker) so the user receives a fully working, ready-to-test deliverable.

## Scope & SSOT Boundaries

- **Owns**:
  - Orchestrating wave-by-wave implementation, verification, self-healing, cross-scope routing, and milestone QA for the active milestone (`M<n>`)
  - Updating live task checkboxes (`[ ]` → `[~]` → `[x]` / `[!]`) in `docs/tasks/M<n>-<slug>.md` and progress/status in `docs/tasks/INDEX.md` & `.agents/workflow-state.json`
  - Executing post-milestone user feedback fixes (`M<n>-FIX-*`) and back-syncing upstream docs if feedback alters spec/flows/design
- **Does NOT own**:
  - Silently changing product scope, adding unapproved features, weakening strict compiler/lint rules, or skipping quality gates to finish faster

## Prerequisites

1. Read root `AGENTS.md`, `.agents/workflow-state.json`, `docs/tasks/INDEX.md`, and `.agents/subagents/ROSTER.md`.
2. Identify the target milestone: use the milestone specified by the user (e.g., `M1`, `M2`) or `active_milestone` from `.agents/workflow-state.json`.
3. Read ONLY the active milestone file (`docs/tasks/M<n>-<slug>.md`)—keep other milestones out of orchestrator context.
4. Confirm prior milestone dependency (`Depends On`) is satisfied (`user_approved` or explicitly overridden by the user).

## Step-by-Step Procedure

Read [execution-protocols.md](./references/execution-protocols.md) for the Zero-Context Subagent Brief, Bounded Self-Healing Loop, Archetype-Adapted E2E Protocol, and Final Report template.

### Step 1 — Pre-Flight Validation, Git Safety & Resume Check (Run Once Before Wave 0)

1. **Git Safety Checkpoint**:
   - Inspect `git status` and current branch. If unrelated dirty changes exist, confirm with the user before mixing edits.
   - Work on a clean milestone/feature branch (e.g., `milestone/m<n>-<slug>` or current dev branch—never force-push or perform destructive git resets). Record the starting base commit SHA (`MILESTONE_BASE_SHA`) so final reviewers can diff `MILESTONE_BASE_SHA..HEAD` cleanly.
2. **Pre-Flight Prerequisites**:
   - Verify every item in the milestone's **`Pre-Flight`** header before writing code: required env vars/credentials (if missing, stop once right here—never stall mid-Wave 3!), startable local services (`docker compose up -d`, etc.), and required CLI/test runners (`playwright-cli`, etc.).
3. **Resume Detection**:
   - Scan `docs/tasks/M<n>-<slug>.md` for task status headers (`### [x]`, `### [~]`, `### [ ]`, `### [!]`).
   - Skip all `[x]` completed tasks and resume cleanly from the first `[~]` or `[ ]` task whose dependencies are satisfied.
4. Set milestone status to `in_progress` in `docs/tasks/M<n>-<slug>.md` and `docs/tasks/INDEX.md`.

### Step 2 — Continuous Wave-by-Wave Autonomous Loop

Do **NOT** stop between waves to ask the user "should I continue to the next wave?" Continue automatically until every implementation wave in `M<n>` is `[x]`:

> **Orchestrator Context Hygiene Rule**: Keep the orchestrator's context lean across 10–16+ task milestones. Delegate deep file reads and coding to specialist subagents; retain only compact **Handoff Return Contracts**, verified exported signatures, and live checkboxes in `docs/tasks/M<n>-<slug>.md`.

For each wave containing pending tasks:

1. **Disjoint-File & Package-Install Safety Check**:
   - Verify no two tasks being dispatched concurrently touch overlapping `Files` (`Create`/`Modify`). Automatically serialize any overlapping tasks.
   - **Shared Dependency Rule**: Parallel feature subagents MUST NOT concurrently run package installs or edit root `package.json`/lockfiles. If a new package is needed, route it via `Cross-Scope Requests` to `foundation-tooling-engineer` (or handle cleanly between waves).
2. **Mark Active & Dispatch Specialist Subagents**:
   - Mark dispatching tasks `[~]` in `docs/tasks/M<n>-<slug>.md`.
   - Load each task's blueprint (`.agents/subagents/<role>.md`) and dispatch a **Zero-Context Subagent Brief** ([execution-protocols.md](./references/execution-protocols.md) Section 1) containing exact `Files`, `Interfaces` (`Consumes`/`Produces` updated with any verified wave signatures), `States`, `Steps`, bound skill paths, and FigCraft PNG/manifest ref (if `has_figcraft: true`).
   - **Cross-Platform Execution**:
     - If the harness supports parallel subagents (e.g., Antigravity `define_subagent`/`invoke_subagent`/`run_workflow`, Claude Code subagents), launch disjoint tasks in the wave **in parallel**.
     - On single-agent harnesses, run tasks sequentially while strictly adopting each role's `.agents/subagents/<role>.md` persona, `owned_paths`, and bound skills.
3. **Post-Wave Integration, Ownership Audit, Cross-Scope Routing & Progress Sync**:
   - **Ownership Audit**: Check `git status --short` / `git diff --name-only` against each subagent's `owned_paths` to catch unauthorized cross-boundary edits early.
   - **Interface Sync**: Confirm actual exported symbols match `Interfaces.Produces`; if a signature evolved cleanly, note the exact verified export before dispatching downstream waves so Wave N+1 never imports stale names.
   - **Cross-Scope Request Routing**: If any subagent reported a legitimate `Cross-Scope Request` (e.g., adding a shared prop to `components/ui/*` or a missing schema field), immediately dispatch the owning subagent to resolve it cleanly before moving to the next wave.
   - **Wave Verification**: Run `typecheck`, `lint`, `format:check`, and affected unit/integration tests from `AGENTS.md`. If anything fails, enter **Step 3 (Bounded Self-Healing)** automatically!
   - **Persist Progress Immediately**: Mark completed tasks `[x]` (and `- [x]` sub-steps) in `docs/tasks/M<n>-<slug>.md`, update progress (`X/N`) in `docs/tasks/INDEX.md`, and ensure clean atomic task/wave commits.

### Step 3 — Bounded Autonomous Self-Healing Loop

When a wave verification, test, or build fails:
1. **Typecheck / Lint / Import-Boundary / Build Failure**: Dispatch **`build-error-resolver`** (`.agents/subagents/build-error-resolver.md`) with exact error output—strictly forbidding `// @ts-ignore`, `@ts-expect-error`, unchecked `any`, or disabling lint rules.
2. **Unit / Integration / Runtime / E2E Bug**: Dispatch **`systematic-debugger`** (`.agents/subagents/systematic-debugger.md`) to collect evidence, prove root cause, apply the minimal clean fix, and add a regression test.
3. **Retry Cap (Max 3 Distinct Attempts)**: Track root causes across attempts. If the exact same blocker persists after 3 distinct recovery attempts, mark the task `[!]`, preserve full diagnostic logs, and escalate cleanly to the user.

### Step 4 — Full Automated Milestone Exit Gate (Mandatory Before Stopping)

Once every implementation wave in `M<n>` is `[x]`, execute the **complete Milestone Exit Gate** without shortcuts:

1. **Full Mechanical Suite (Fresh Run)**:
   - Run `typecheck`, `lint`, `format:check`, full `unit tests`, `integration tests` (including prior-milestone regression suite on `M2+`), and `production build` from `AGENTS.md`. All MUST exit 0.
2. **Archetype-Adapted Live E2E & Open-Control QA (`e2e-qa-engineer`)**:
   - Follow [execution-protocols.md](./references/execution-protocols.md) Section 3 matching the project's archetype (Web `playwright-cli`, Mobile Maestro/Detox/Flutter integration, Desktop IPC+UI, or Headless CLI/API live suite).
   - For UI apps: verify target `FLW-*` flows (plus prior-milestone regressions and **reload/restart persistence on `M2+`**), **explicitly click open complex controls (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`)**, confirm zero raw native controls & zero clipping, verify 0 console/page/unexpected network errors, and capture viewport + open-control screenshots.
3. **Parallel Read-Only Audits (Diff-Scoped Against `MILESTONE_BASE_SHA..HEAD`)**:
   - Dispatch **`code-reviewer`** (DRY / Rule-of-Two / duplicated helpers or components / banned raw controls / import boundaries / error handling / spec parity), **`security-reviewer`** (validation, parameterized SQL, authz, XSS/CSRF/IPC, secrets), and *(when `has_ui: true`)* **`visual-qa-auditor`** (comparing live screenshots + open-control renders against `docs/DESIGN.md` and `docs/design/exports/*.png` if `has_figcraft: true`) **simultaneously in parallel**.
   - Pass `MILESTONE_BASE_SHA..HEAD` and file paths rather than pasting huge raw diffs into prompts.
4. **Blocking Fix & Re-Verify Loop**:
   - Collect all `CRITICAL` and `HIGH` findings.
   - Route each finding to its owning `writer` subagent (`ROSTER.md`), fix cleanly, and **re-run the affected mechanical checks, E2E checks, and auditor pass** until **0 CRITICAL and 0 HIGH** findings remain.
   - Stop any temporary QA background dev server cleanly after verification.

### Step 5 — Stop at Milestone Boundary, User Test Report & Feedback Loop

1. Check off every item in `## Milestone Exit Gate` inside `docs/tasks/M<n>-<slug>.md` and update milestone status to **`verified_ready_for_user`** in both `docs/tasks/M<n>-<slug>.md` and `docs/tasks/INDEX.md`.
2. Present the **Milestone Completion & User Test Report** ([execution-protocols.md](./references/execution-protocols.md) Section 4) containing completed scope, fresh verification evidence table, and the actionable **Manual User Test Script**.
3. **Post-Milestone User Feedback & Approval Flow**:
   - **If User Requests Fixes/Tweaks**: Append `M<n>-FIX-01`, `M<n>-FIX-02` to `docs/tasks/M<n>-<slug>.md` using the compact Superpowers task format → back-sync `docs/SPEC.md`/`docs/FLOWS.md`/`docs/DESIGN.md` if UX or requirements changed → execute via the owning subagent(s) → re-run affected tests, E2E, and review checks → present updated evidence!
   - **Once User Approves `M<n>`**: Mark `M<n>` as **`user_approved`** in `docs/tasks/M<n>-<slug>.md` and `docs/tasks/INDEX.md`, advance `active_milestone` to `M<n+1>` (or `null` if final milestone) in `.agents/workflow-state.json` and `docs/tasks/INDEX.md`, and offer to execute `M<n+1>`!

## Exit Criteria (Verification Checklist)

Before stopping to hand `M<n>` to the user, verify:
- [ ] Every task in `docs/tasks/M<n>-<slug>.md` is marked `[x]` with clean atomic commits and zero unauthorized out-of-scope edits.
- [ ] Fresh runs of `typecheck`, `lint`, `format:check`, `unit`, `integration`, and `build` all exited 0 with real observed output.
- [ ] Archetype-appropriate E2E QA passed target `FLW-*` flows (plus prior-milestone regressions & reload persistence on `M2+`) AND interactive open states of complex controls (`Select`, `DatePicker`, `Dialog`, etc.) with 0 console/page errors.
- [ ] Parallel read-only audits (`code-reviewer`, `security-reviewer`, and `visual-qa-auditor` if UI) passed on `MILESTONE_BASE_SHA..HEAD` with **0 CRITICAL, 0 HIGH** unresolved findings.
- [ ] Temporary QA servers/browsers were cleanly stopped, and `docs/tasks/M<n>-<slug>.md` + `docs/tasks/INDEX.md` reflect updated progress and `verified_ready_for_user` status.
- [ ] Response includes fresh verification evidence and the actionable **Manual User Test Script**.
