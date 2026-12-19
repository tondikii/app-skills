---
name: app-execute-milestone
description: >-
  Step 11 (Phase C): Autonomously execute an active milestone wave-by-wave in
  token-saver mode until tests, E2E, visual parity, and diff-scoped audits pass.
---

# Execute Milestone (Token-Saver Default)

Run one milestone (`M<n>`) **continuously between waves**—zero mid-wave check-ins, minimal cold-starts/log noise, all Exit Gates intact.

**Rules**: Never weaken checks, add `@ts-ignore`/`any`/lint disables, or skip Exit Gate items. Pause mid-milestone **only** on Pre-Flight failures, unresolvable doc ambiguity, or 3 failed recovery attempts (use native interactive prompts; numbered fallback; **HARD STOP**). After Exit Gate passes 100%, print report + User Test Script and **STOP**.

## Procedure

Load [execution-protocols.md](./references/execution-protocols.md) **once** before dispatching subagents, running QA, or writing the final report.

1. **Lean Startup (1 parallel turn)**: Skip re-reading `AGENTS.md` if auto-injected. Read `.agents/workflow-state.json`, `docs/tasks/INDEX.md`, **only header + Pre-Flight + active wave** of `M<n>-<slug>.md`, plus **1 shell call** for `git status --short`, `MILESTONE_BASE_SHA` (`git rev-parse HEAD`), and Pre-Flight binaries. Read `ROSTER.md` only for unknown owners/`Cross-Scope`. Do **not** load worker skills (`playwright-cli`, framework manuals, `project-conventions`) in the orchestrator. Verify prior milestone is `user_approved`, tree is clean, Pre-Flight ready (else **STOP**). Mark `in_progress`, resume at first `[~]`/`[ ]`.
2. **Continuous Wave Loop**:
   - **Hard Wave-0 Barrier**: Run Wave 0 (scaffold, configs, lockfile, installs) **alone** until exit `0`.
   - **Execute**: Default inline with parallel reads/edits in 1 turn (warm cache), or reuse 1 subagent per role. Spawn separate subagents only for noisy logs (`e2e-qa`, deep debug), read-only Exit Gate audits, or explicit `"fast parallel"` opt-in (disjoint `Files`, zero concurrent installs; use **Delta Brief** §1). Route `model_tier` if supported; don't switch orchestrator model mid-milestone.
   - **Verify (No Triple Runs)**: Check `git diff --name-only` vs. owned paths; resolve `Cross-Scope`. Inner tasks run targeted tests + affected package check in **1 chained call** (quiet flags; temp-log verbose output, read tail on fail). Wave Gate runs incremental `typecheck`/`lint`/`format:check` **once** (skip if final task passed with zero edits since). Mark `[x]`, update `INDEX.md`, commit atomically.
3. **Bounded Self-Healing (Max 3 Attempts)**: Follow §2 (`1-file` inline → multi-file `build-error-resolver` → test/runtime 1 probe then `systematic-debugger`). Unresolved after 3 distinct attempts → mark `[!]`, keep logs, **STOP**.
4. **Exit Gate (All Must Pass)**:
   - Full `typecheck`, `lint`, `format:check`, `unit`+`integration` (`M2+` regressions), `build` — skip any check already green on the exact final commit.
   - DOM-first E2E (`e2e-qa-engineer`, §3); keep QA dev server alive across visual parity + fix re-checks, stop after pass.
   - Diff-scoped read-only audits (`MILESTONE_BASE_SHA..HEAD`): `git diff --stat` + changed paths only. Combine `code+security` on mock `M1`; split parallel on `M2+`. Run `visual-qa-auditor` only if UI changed. Fix all `CRITICAL`/`HIGH` and re-run only failed checks until **0 CRITICAL, 0 HIGH**.
5. **Handoff (STOP)**: Check off Exit Gate, set `verified_ready_for_user` in `M<n>-<slug>.md` & `INDEX.md`, output §4 Completion Report + Manual User Test Script, **STOP**. On fixes: append `M<n>-FIX-*`, back-sync `docs/` if changed, re-verify affected checks, **STOP**. On approval: set `user_approved`, advance `active_milestone` (`M<n+1>` or `null`).
