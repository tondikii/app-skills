---
name: app-execute
description: Use when executing an approved milestone plan wave by wave, or applying a standalone verified bugfix or small change on a fix branch.
---

# App Execute

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)* and [git-safety.md](references/git-safety.md). Keep existing checks and type safety intact.

## Task mode (`quick`)

No workflow state setup or milestone docs needed. Work inline on a `fix/<slug>` branch.
1. **Risk stop:** for auth, money, data migration, security, or destructive changes, explain impact + recovery, ask approval, and wait.
2. **Batch read:** applicable repo instructions, entry points, and test commands in parallel.
3. **RED -> GREEN:** reproduce with a targeted failing test (direct check for pure docs/config), apply minimal fix, run **1 chained verify command** (targeted test + applicable checks + diff), update affected docs, commit atomically.
4. **Report:** exact commands, results, and gaps. Open [recovery-and-review.md](references/recovery-and-review.md) only if a check fails.

## Milestone mode (`full` / `feature`)

1. **Resume / verify:** reuse `appctl inspect --json` (or SessionStart). If `gate === 'exit'`, show existing report and wait. Otherwise confirm Plan + predecessor approvals, resume the milestone branch and `MILESTONE_BASE_SHA`, and read active task, Pre-Flight, User Test Script, and Exit checklist.
2. **Wave 0 (inline, sequential):** prove baseline assumptions, shared enforcement, and CI before releasing dependents.
3. **Execute waves:** read standards for ready tasks; keep shared seams single-owner. Dispatch parallel batches when `>=2` ready tasks have disjoint `Files:` and stable contracts (`ROSTER.md` + worktrees; [delegation-and-parallel.md](references/delegation-and-parallel.md)). Per task: RED -> code -> **1 chained quiet verify** -> commit -> log. Failures: [recovery-and-review.md](references/recovery-and-review.md) (≤3 tries).
4. **Exit Gate Fan-Out:** commit Exit snapshot (docs/back-sync/`Status: shipped (M<n>)`/checklist) on clean tree, then run **in 1 parallel turn**: (a) chained local gate (`typecheck && lint && format:check && test && build && audit && appctl check all`), (b) `e2e-qa` ([e2e-web.md](references/e2e-web.md)/[e2e-mobile.md](references/e2e-mobile.md)/[nfr-gates.md](references/nfr-gates.md)), (c) `reviewer` (`MILESTONE_BASE_SHA..HEAD`, 0 CRIT/HIGH), (d) `security-auditor` *(if active)*. Open PNGs in 1 batch; run Quickstart + User Test Script.
5. **Exit Gate (stop):** run `appctl mark-verified <full HEAD SHA>`, share report using [exit-gate-report.md](references/exit-gate-report.md), ask approval + branch disposition, and wait. On approval mark milestone `user_approved` and run `appctl transition --active-milestone=<next|null>` (add `--active-change=null` for shipped features).

*Safety:* local project state/git only; no destructive/OS/global edits.
