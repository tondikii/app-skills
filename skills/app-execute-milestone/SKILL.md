---
name: app-execute-milestone
description: >-
  Step 11 (Phase C) of the app workflow. Use after AGENTS.md and
  docs/tasks/INDEX.md are ready—even from "execute M1" or "continue"—to
  autonomously run one milestone wave-by-wave in token-saver mode until tests,
  DOM-first E2E/open-control checks, visual parity, and diff-scoped audits pass,
  stopping only at the verified boundary with a Manual User Test Script.
---

# Autonomous Milestone Execution (Token-Saver Default)

Run one milestone (`M<n>`) **continuously without mid-wave check-ins**—minimizing cold-starts, duplicate reads, and noisy logs while keeping every Exit Gate intact.

## Guardrails & Hard Stops

- **Owns**: Wave execution, ownership/interface checks, bounded self-healing, progress updates in `docs/tasks/M<n>-<slug>.md` & `INDEX.md`, `M<n>-FIX-*` fixes, and upstream doc back-syncs.
- **Excludes**: Unapproved scope changes, weakened checks, `@ts-ignore`/`any`/lint disables, or skipped Exit Gate items.
- **Autonomous Between Waves**: Once Pre-Flight passes, do **not** ask *"continue?"* between waves.
- **Mid-Milestone Stop Only On**: Pre-Flight failure (missing secret/service/dirty git/unapproved prior milestone), product ambiguity not in `docs/`, or 3 failed recovery attempts. Use native question tool (or numbered `a/b/c` markdown) and **HARD STOP**.
- **Boundary Stop**: After Exit Gate passes 100%, deliver the Completion Report + Manual User Test Script and **HARD STOP**.

## Procedure

Read [execution-protocols.md](./references/execution-protocols.md) **once** at start (execution modes, Delta Brief, silent logs, self-healing, DOM-first E2E, report template).

### Step 1 — Lean Startup & Pre-Flight

1. **Single parallel startup turn (skip re-reading `AGENTS.md` if auto-injected)**: Read `.agents/workflow-state.json`, `docs/tasks/INDEX.md`, **only the header, Pre-Flight, and active wave** of `docs/tasks/M<n>-<slug>.md`, plus **one** shell call checking `git status --short`, `MILESTONE_BASE_SHA`, and `Pre-Flight` binaries. Read `ROSTER.md` only for unknown owners/`Cross-Scope Requests`.
2. **No worker skills in orchestrator**: Do not load `playwright-cli`, framework skills, or `project-conventions` body here—only the worker executing that layer loads phase-relevant skills **on demand**.
3. Verify `Depends On` milestone is `user_approved`, git working tree is clean on milestone branch, and every `Pre-Flight` item is ready; otherwise ask and **HARD STOP**.
4. Skip `[x]` tasks, resume from first ready `[~]`/`[ ]` task, mark milestone `in_progress` in `M<n>-<slug>.md` & `INDEX.md`.

### Step 2 — Continuous Wave Loop

1. **Hard Wave-0 Barrier**: If `Wave 0` (scaffold, root configs, lockfile, installs) has pending tasks, run it **alone** until exit `0`. Never start Wave 1 concurrently with Wave 0.
2. **Fast Inline / Reused-Role Default**: Run cohesive tasks **inline** with **parallel file reads/edits batched in 1 turn** (warm prompt cache + zero cold-start tax!), or **reuse 1 persistent subagent per role** across its milestone tasks. Spawn a separate subagent **only** for noisy-log quarantine (`e2e-qa-engineer`, deep debug), read-only Exit Gate audits, or explicit `"fast parallel"` opt-in (≥2 heavy disjoint tasks post-Wave 0).
3. **Model Routing & Disjoint Safety**: Map `ROSTER.md` `model_tier` (`fast`/`balanced`/`deep`) when supported; avoid mid-milestone model switches (breaks prompt cache). For parallel tasks, confirm disjoint `Files` and zero concurrent package installs. Use the **Delta Subagent Brief** (§1)—never paste `AGENTS.md`.
4. **Integrate & Verify (No Triple Runs)**:
   - Check `git diff --name-only` vs. owned paths and sync exported signatures; resolve `Cross-Scope Requests` before next wave.
   - Inner task: targeted test(s) + affected package check in **one chained shell call** (respect host shell). Wave Gate: incremental cached `typecheck`/`lint`/`format:check` **once** (skip if final task passed it with zero edits since; never wipe build caches unless diagnosing corruption).
   - **Silent-on-Pass**: Use quiet flags (`--silent`, `--quiet`, `--reporter=dot`, `--output-logs=errors-only`); temp-log verbose output and read tail only on exit ≠ `0`.
   - Mark finished tasks `[x]`, update `X/N` in `INDEX.md`, commit atomically.

### Step 3 — Bounded Self-Healing (Max 3 Attempts)

- **1-file type/lint/format error** → fix inline (zero cold-start; zero hack suppressions).
- **Multi-file/build error** → `build-error-resolver`. **Test/runtime/E2E failure** → 1 inline probe first, then `systematic-debugger` (root cause + regression test).
- Unresolved after **3 distinct attempts** → mark `[!]`, keep logs, offer options, **HARD STOP**.

### Step 4 — Milestone Exit Gate (All Must Pass)

1. **Full Mechanical Suite (Once, Silent-on-Pass)**: `typecheck`, `lint`, `format:check`, `unit` + `integration` (incl. `M2+` regressions), and `build` — all exit `0`.
2. **DOM-First E2E (`e2e-qa-engineer`)**: Run §3 (`eval`/`find` assertions first, unique open controls once, 0 console/net errors, lean screenshots). **Keep the QA dev server alive** across E2E, visual parity, and any fix re-checks; stop it only after the gate passes.
3. **Parallel Diff-Scoped Read-Only Audits (`MILESTONE_BASE_SHA..HEAD`)**: Pass `git diff --stat` + changed paths only. Combine `code + security` into **1 pass** on mock/UI-only `M1`; launch `code-reviewer` + `security-reviewer` **in parallel** on `M2+` (real DB/auth/API/secrets), alongside `visual-qa-auditor` **only** if UI files changed.
4. **Fix Loop**: Fix all `CRITICAL`/`HIGH` findings via owning role (batch independent edits in 1 turn) and re-run **only the failed check/audit** until **0 CRITICAL, 0 HIGH**.

### Step 5 — Boundary Handoff (HARD STOP) & Feedback

1. Check off `## Milestone Exit Gate`, set `verified_ready_for_user` in `M<n>-<slug>.md` & `INDEX.md`, print compact Completion Report + Manual User Test Script (§4), and **HARD STOP**.
2. **Fixes**: Append `M<n>-FIX-*`, back-sync `docs/` if spec/UX changed, fix, re-verify affected gates, **HARD STOP**. **Approved**: Mark `user_approved`, advance `active_milestone` (`M<n+1>` or `null`) in `.agents/workflow-state.json` & `INDEX.md`.
