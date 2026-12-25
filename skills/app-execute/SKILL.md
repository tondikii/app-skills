---
name: app-execute
description: Execute either a full milestone wave-by-wave (with Wave 0 barrier, test-first, risky-task review, and full Exit Gate) or a single quick task (bugfix or small change).
---

# App Execute (Milestone Mode + Task Mode)

Follow [interaction protocol](references/_shared-interaction-protocol.md), [harness adapters](references/_shared-harness-adapters.md), and [git safety](references/git-safety.md). Reply in the user's language.

**Rules**: Never weaken checks, add `@ts-ignore`/`any`/lint disables, or skip Exit Gate items. Never commit directly to `main` or force-push. Pause mid-milestone only for destructive ops, secrets/credentials, effects outside the repo, or 3 failed recovery attempts.

## Standards for both modes

Before editing each task, read the applicable Code Standards in `docs/ARCHITECTURE.md` and follow task links. Read root and scoped repo instructions, their referenced standards (including existing separate convention files), relevant architecture sections, and check configuration. If Code Standards or the architecture document is absent, work from the available repo sources and established checks.

Map the standards to the changed files and affected flows, including checks scoped to consumers or persisted data. Pass the relevant links, commands, and review evidence to kit roles when used. Before committing, run the affected commands and inspect the task diff against its Review criteria. Record the command outcomes and evidence. Keep failed or unavailable checks open for the applicable recovery and exit criteria. Resolve standards conflicts against the approved repo sources before relying on the rule.

## Milestone Mode (`track: full` or `feature`)

Load [execution-protocols.md](references/execution-protocols.md) once before dispatching subagents or running the Exit Gate.

1. **Startup (1 batch):** run `node .agents/bin/appctl.mjs status` (skip re-reading `AGENTS.md` if auto-injected). Read `docs/tasks/INDEX.md`, only the header + Pre-Flight + active wave of `M<n>-<slug>.md`, and run one shell call for `git status --short`, `git rev-parse HEAD` (`MILESTONE_BASE_SHA`), and Pre-Flight checks. Create or switch to branch `m<n>-<slug>` from `main` (see [git-safety.md](references/git-safety.md)).
2. **Wave loop (continuous, no check-ins between waves):**
   - **Wave 0 barrier:** run Wave 0 (scaffold, configs, CI, tokens if UI, installs) alone. Verify the planned baseline proofs and shared enforcement, including allowed and rejected cases for new structural guards. Confirm CI invokes the required project commands with the declared prerequisites. Resolve proofs that invalidate the selected stack before dependent work.
   - **Tasks:** use the task's `Role` and `Skills` as hints. Resolve them against the current roster and manifest before each selection. Default to inline for small tasks. Follow **RED -> GREEN -> commit** on the milestone branch. If `Risk: auth|money|migration|sync|security`, review that task's diff before starting the next task.
   - **Bounded self-healing:** max 3 distinct attempts per failure (use `app-debugging` when selected); unresolved -> mark `[!]`, keep logs, stop.
   - Update task checkboxes and `docs/tasks/INDEX.md` as waves pass.
3. **Exit Gate (all must pass before handing off):**
   - Full applicable `typecheck`, `lint`, `format:check`, `unit` + `integration`, `build`, and other automated project standards checks (skip any already green on the exact final commit).
   - **Committed E2E tests** passing target `FLW-*` must run in CI. For UI, cover open controls using [e2e-web.md](references/e2e-web.md) or [e2e-mobile.md](references/e2e-mobile.md). For headless projects, exercise the planned endpoints or CLI commands.
   - **Visual parity** *(if UI)*. Follow the task prototype links and compare matching PNGs and control/state behavior using the [visual QA protocol](references/execution-protocols.md#3-visual-qa-rule).
   - **NFR gates** (see [nfr-gates.md](references/nfr-gates.md)): axe 0 serious/critical, Lighthouse >= `NFR-*` threshold (web), bundle size, dependency audit.
   - **Diff-scoped review** (`MILESTONE_BASE_SHA..HEAD`): inspect applicable Review rules against the diff using the repo sources above (0 CRITICAL, 0 HIGH).
   - **README & Quickstart**: update `README.md` with shipped features and real screenshots if UI, run the Quickstart verbatim, verify `node .agents/bin/appctl.mjs check readme`.
   - In `track: feature`, back-sync `docs/changes/<NNN>-<slug>.md` into `docs/SPEC.md` (and `FLOWS.md`/`DESIGN.md` if UI changed).
4. **Milestone Exit gate (stop):** check off Exit Gate items, set `verified_ready_for_user`, print the Completion Report + Manual User Test Script (from execution-protocols section 4), and stop. Offer branch completion options (local merge / PR / keep branch). On approval: set `user_approved`, advance `active_milestone`.

## Task Mode (`track: quick` — bug or small change)

No milestone or state file needed. No gate unless the change is risky (`auth`, `money`, `migration`, `security`, destructive op).

1. Load the applicable repo instructions and standards above. If the current manifest exists, load only the skills whose phase and trigger match the task. Work inline for small changes. Create branch `fix/<slug>` from `main`.
2. **Reproduce** the bug or locate the minimal change site.
3. **RED:** write a failing test for the exact behavior (skip only pure config/docs).
4. **GREEN:** apply the minimal fix; run targeted tests + affected checks.
5. Update `README.md` / `docs/` only if user-facing behavior changed. Check the task diff for applicable review rules, using `app-review` when selected. Commit atomically on `fix/<slug>` and report exact command output + exit codes.
