---
name: app-execute
description: Implement an approved milestone, or fix a bug or small change in a single verified task.
---

# App Execute

Use the [interaction protocol](references/_shared-interaction-protocol.md) and [Git Safety](references/git-safety.md). Keep existing checks and type safety intact.

## Task mode

Read applicable repo instructions, scoped standards, entry points and check commands. Reuse current instructions. Work inline on a `fix/<slug>` branch. For auth, money, data migration, security or destructive changes, describe impact and recovery, ask for explicit approval and wait before editing.

Reproduce, watch a targeted test fail for the expected reason, then fix it and run the focused check. Pure docs or config use a direct check. Review the diff and update affected user docs. Commit atomically and run all applicable checks on that snapshot. Report commands, results, and gaps. Consult [recovery](references/execution-protocols.md#3-verification-and-recovery) if a check fails.

## Milestone mode

1. Reuse current `appctl status --json` or SessionStart inputs. If the gate is Exit, show the existing report and wait. Otherwise confirm Plan and predecessor approvals. Resume the milestone branch and original `MILESTONE_BASE_SHA`. Read the active task, Pre-Flight, User Test Script and Exit checklist. Reconcile progress with Git and checks. Send scope changes through their affected gate.
2. Run Wave 0 alone and prove baseline assumptions, shared enforcement and CI before dependents. For ready tasks read applicable repo standards. Consult [skill and role selection](references/execution-protocols.md#1-skill-and-role-selection) for relevant skills or delegation. Assign one owner to the lockfile, state and shared write paths. Work inline on coupled tasks. Use [parallel integration](references/execution-protocols.md#2-scheduling-and-integration) for independent work when worthwhile.
3. Watch targeted RED, implement, run GREEN and affected checks, then commit each writing task. For setup or read-only checks use the direct proof. Review risky changes before releasing dependents. Update the task log and checkboxes after integration, with at most three distinct recovery attempts per failure.
4. Finish docs and screenshots, back-sync the active feature brief to the affected specification and design, and commit the Exit snapshot. Check off the Exit checklist in that snapshot. Verify applicable typecheck, lint, format, unit, integration, build and CI-wired E2E. Reuse results only for matching commit, command and prerequisites. Exercise planned flows and verify [web](references/e2e-web.md), [mobile](references/e2e-mobile.md) or headless endpoints/commands as scoped. UI also needs [visual parity](references/execution-protocols.md#4-visual-qa-rule), controls and accessibility. Apply [NFR gates](references/nfr-gates.md), review `MILESTONE_BASE_SHA..HEAD` (zero critical/high), and run README Quickstart, `appctl check readme` and the User Test Script.
5. Run `appctl mark-verified <full HEAD SHA>` through the project helper. Share the [completion report and test script](references/execution-protocols.md#5-completion-report-template). Ask for Exit approval and branch disposition, then wait. On approval record `user_approved` and advance the milestone.
