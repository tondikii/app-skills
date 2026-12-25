---
name: app-execute
description: Execute approved milestones or quick fixes test-first, applying relevant curated skills, selecting inline or parallel roster work, and verifying integrated results.
---

# App Execute (Milestone Mode + Task Mode)

Follow [interaction protocol](references/_shared-interaction-protocol.md), [harness adapters](references/_shared-harness-adapters.md), and [git safety](references/git-safety.md). Reply in the user's language.

**Rules**: Never weaken checks, add `@ts-ignore`/`any`/lint disables, or skip Exit Gate items. Follow the shared autonomy and approval rules. Never commit directly to `main` or force-push.

## Skills and standards for both modes

Use the [selection rules](references/execution-protocols.md#1-skill-and-role-selection) for each implementation, debugging, review, and verification task. Apply every available, compatible skill with a matching phase and trigger that adds distinct guidance. Task hints can be stale or incomplete. Use the active roster when delegation improves delivery or review, and keep small, tightly coupled work inline.

Before editing each task, read the applicable Code Standards in `docs/ARCHITECTURE.md` and follow task links. Read root and scoped repo instructions, their referenced standards (including existing separate convention files), relevant architecture sections, and check configuration. If Code Standards or the architecture document is absent, work from the available repo sources and established checks.

Map the standards to the changed files and affected flows, including checks scoped to consumers or persisted data. Pass the relevant links, commands, and review evidence to kit roles when used. Before committing, run the affected commands and inspect the task diff against its Review criteria. Record the command outcomes and evidence. Keep failed or unavailable checks open for the applicable recovery and exit criteria. Resolve standards conflicts against the approved repo sources before relying on the rule.

## Milestone Mode (`track: full` or `feature`)

Use the relevant sections of [execution-protocols.md](references/execution-protocols.md) for scheduling, recovery, and the Exit Gate.

1. **Start or resume:** run `node .agents/bin/appctl.mjs status` and `git status --short`. Read the index and active milestone header, User Test Script, Exit Gate, and current task blocks. Confirm Plan approval and prerequisite milestone approvals. Choose or resume the milestone branch and record `MILESTONE_BASE_SHA` at its actual starting commit. Run Pre-Flight in the execution checkout and reconcile progress with Git and evidence. If the milestone is already `verified_ready_for_user` and its verification still matches, resume at the Exit approval.
   - Fix stale paths, commands, or sequencing in the plan when the approved behavior and constraints still hold. Record the decision and affected task IDs. Route changes to approved scope, architecture, or user-testable outcomes through the existing Plan gate, including any revision of a legacy mock-data milestone. Preserve completed work and approvals that still apply.
2. **Wave loop (continuous, no check-ins between waves):**
   - **Wave 0 barrier:** run Wave 0 (scaffold, configs, CI, tokens if UI, installs) alone. Verify the planned baseline proofs and shared enforcement, including allowed and rejected cases for new structural guards. Confirm CI invokes the required project commands with the declared prerequisites. Resolve proofs that invalidate the selected stack before dependent work.
   - **Ready tasks:** use dependencies and actual file ownership to pick ready work. Prefer parallel delegation for substantive independent work when the expected benefit covers context, review, and integration cost. Follow the [scheduling and integration rules](references/execution-protocols.md#2-scheduling-and-integration). For older plans, infer missing prerequisites and keep uncertain work sequential.
   - **Task proof:** observe RED for the expected reason, implement, run targeted GREEN and affected standards checks, then commit each writing task atomically. Use the planned direct checks for setup and read-only verification. For `Risk: auth|money|migration|sync|security` or a newly discovered risk at those boundaries, review acceptance and quality on the task diff before releasing dependents.
   - **Recovery and progress:** use at most 3 distinct attempts per failure across all owners. At the limit, mark `[!]` and keep evidence. Mark tasks complete only after acceptance and integration checks pass. The lead maintains task checkboxes, the compact execution record, and `docs/tasks/INDEX.md`.
3. **Prepare the Exit snapshot:** finish test and artifact changes, update `README.md` with shipped features and real screenshots if UI, and commit them. In `track: feature`, back-sync `docs/changes/<NNN>-<slug>.md` into `docs/SPEC.md` (and `FLOWS.md`/`DESIGN.md` if UI changed) before taking the snapshot.
4. **Verify the Exit snapshot (all applicable checks must pass):**
   - Full applicable `typecheck`, `lint`, `format:check`, `unit` + `integration`, `build`, and other automated project standards checks must be green on the final commit. Reuse matching evidence under the [verification rules](references/execution-protocols.md#3-verification-and-recovery).
   - **Committed E2E tests** passing target `FLW-*` must run in CI. For UI, cover open controls using [e2e-web.md](references/e2e-web.md) or [e2e-mobile.md](references/e2e-mobile.md). For headless projects, exercise the planned endpoints or CLI commands.
   - **Visual parity** *(if UI)*. Follow the task prototype links and compare matching PNGs and control/state behavior using the [visual QA protocol](references/execution-protocols.md#4-visual-qa-rule).
   - **NFR gates** (see [nfr-gates.md](references/nfr-gates.md)): axe 0 serious/critical, Lighthouse >= `NFR-*` threshold (web), bundle size, dependency audit.
   - **Diff-scoped review** (`MILESTONE_BASE_SHA..HEAD`): inspect applicable Review rules against the diff using the repo sources above (0 CRITICAL, 0 HIGH).
   - **README & Quickstart**: run the Quickstart verbatim and verify `node .agents/bin/appctl.mjs check readme`. Rehearse the User Test Script with the actual setup and expected results.
5. **Milestone Exit gate (stop):** include the Exit Gate checklist in the verified snapshot, then run `node .agents/bin/appctl.mjs mark-verified <full HEAD SHA>`. Share the [Completion Report and Manual User Test Script](references/execution-protocols.md#5-completion-report-template), offer branch completion options (local merge / PR / keep branch), and wait. On approval, set `user_approved` and advance `active_milestone`.

## Task Mode (`track: quick` — bug or small change)

No milestone or state is required. Changes involving auth, money, data migration, security or destructive operations require one explicit risk approval before editing. Summarize impact and recovery, ask approve/edit and wait.

1. Apply the shared skill, role, and standards rules. Work inline unless a focused specialist would materially help. Create or resume branch `fix/<slug>` per Git Safety.
2. **Reproduce** the bug or locate the minimal change site.
3. **RED:** write a failing test for the exact behavior (skip only pure config/docs).
4. **GREEN:** apply the minimal fix; run targeted tests + affected checks.
5. Update `README.md` / `docs/` only if user-facing behavior changed. Check the task diff against acceptance and applicable review rules. Commit atomically on `fix/<slug>` and report commands, exit codes, and any gaps.
