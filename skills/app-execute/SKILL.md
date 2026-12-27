---
name: app-execute
description: Use when executing an approved milestone plan wave by wave, or applying a standalone verified bugfix or small change on a fix branch.
---

# App Execute

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(once/session)* and [git-safety.md](references/git-safety.md). Keep checks and type safety intact.

## Task mode (`quick`)

No workflow state or milestone docs. Work inline on `fix/<slug>`.
1. **Risk stop:** auth, money, migration, security, or destructive changes -> explain impact + recovery, ask approval, wait.
2. **Batch read:** repo instructions, entry points, and test commands in parallel.
3. **RED -> GREEN:** failing targeted test (direct check for docs/config), minimal fix, **1 chained verify command** (test + checks + diff), update affected docs, commit atomically.
4. **Report:** verified commit, scoped acceptance, commands/exit codes and blocked or unavailable checks. Read [recovery-and-review.md](references/recovery-and-review.md) only on failure.

## Milestone mode (`full` / `feature`)

1. **Resume:** reuse `appctl inspect --json`. If `gate === 'exit'`, show existing report and wait. Confirm Plan + predecessor approvals, resume milestone branch + `MILESTONE_BASE_SHA`, read active task, Pre-Flight, User Test Script, Exit checklist.
2. **Wave 0 (inline):** prove baseline assumptions, shared enforcement, and CI before releasing dependents.
3. **Execute waves:** keep shared seams single-owner; fan out `>=2` disjoint ready tasks (`ROSTER.md` + worktrees; [delegation-and-parallel.md](references/delegation-and-parallel.md)). Per task: RED -> code -> **1 chained quiet verify** -> commit -> log. Failures: [recovery-and-review.md](references/recovery-and-review.md) (≤3 tries).
4. **Exit Gate Fan-Out:** commit clean Exit snapshot (docs/back-sync/`Status: shipped (M<n>)`/checklist), then run **in 1 parallel turn**: (a) local chain (`typecheck && lint && format:check && test && build && audit && appctl check all`), (b) `e2e-qa` ([e2e-web.md](references/e2e-web.md)/[e2e-mobile.md](references/e2e-mobile.md)/[nfr-gates.md](references/nfr-gates.md)), (c) `reviewer` (`MILESTONE_BASE_SHA..HEAD`, 0 CRIT/HIGH), (d) `security-auditor` *(if active)*. Open PNGs in 1 batch; run Quickstart + User Test Script.
5. **Exit Gate (stop):** Reuse clean HEAD checks. If a required check fails or is blocked, report and follow recovery. Once verified, `appctl mark-verified <full HEAD SHA>`, share [report](references/exit-gate-report.md), ask approval + branch disposition, wait. On approval: mark `user_approved`, run `appctl transition --active-milestone=<next|null>` (+ `--active-change=null` for shipped features).

*Safety:* local project state/git only; no destructive/OS/global edits.
