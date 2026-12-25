# Execution Protocols

## 1. Skill and role selection

Read the skill manifest when selecting project skills and the active roster when considering delegation. Reuse them across tasks while unchanged. Match triggers to the current phase, including debugging and verification. Resolve the entry point before loading instructions. Use curated coverage first, then relevant compatible skills allowed by the repo. Respect explicit deactivations and record gaps. Refresh through `app-prepare` when its inputs change.

Resolve candidates from metadata first. Load matching skill bodies once per context, then read only the references needed. Reuse unchanged instructions. When skills overlap, use the more specific one for that behavior and keep complementary guidance. Interpret all skill instructions under the approved scope, current gates, and higher-priority rules. A specialist skill can supply a testing or review method without introducing a second workflow or approval gate.

Use the current canonical role definition. Match its trigger and read/write mode, and pass its applicable skills and paths in the brief. Recheck role and skill definitions after updates or resume. If a role hint is stale, resolve an eligible active role. Use the [harness adapter](_shared-harness-adapters.md) where authorized and compatible with the definition. If no compatible route is available, execute inline with the same acceptance and evidence requirements.

| Case | Strategy |
| --- | --- |
| Wave 0 (scaffold, lockfile, CI, installs) | Inline and sequential. Release dependents after baseline proof. |
| Small, coupled, or context-heavy work | Keep inline. Batch adjacent tasks that share context with the same owner while preserving per-task checks and commits. |
| Substantive independent tasks | Prefer a small parallel batch from the active roster when it shortens the critical path or improves coverage enough to justify separate contexts and integration. The lead can own one path while a specialist owns another. |
| Focused debugging or complex E2E/UI checks | Delegate when targeted expertise or separate tools materially help. Send the current reproduction or flow and avoid duplicating the lead's work. |
| Risky task or milestone diff review | Use one independent read-only reviewer when available and beneficial. Cover spec compliance and quality in the same review. Otherwise inspect both inline. |

Use fresh, scoped contexts for independent work and review. Send the task's exact requirements and relevant links, and leave the reviewer free to report findings from the diff. Reuse a writer for cohesive work or fixes when its role and scope still match. The lead controls dispatch and budgets. Agents execute their brief without spawning additional agents. Fill only the slots with useful work and batch independent tool reads and checks.

```markdown
# Subagent brief
Role: <canonical definition and mode> | Task: <ID and relevant block>
Checkout: <path, branch, base SHA or exact review range>
Ownership: <writable paths and test resources, or read-only> | Prerequisites: <contracts or commits>
Acceptance: <observable outcomes and failure cases> | Refs: <spec, UI state/PNG, standards and review criteria>
Skills: <matched skill paths and applicable triggers>
Verify: <targeted commands and expected RED/GREEN or review evidence>
Return: <status, commits, changed paths, command/exit/counts, findings or blockers>
```

## 2. Scheduling and integration

- A task is ready when its required code and contracts are integrated and verified, its preconditions hold, and any prerequisite risk review is clear. Prefer tasks that unblock downstream work. Treat explicit wave barriers as dependencies. Within a wave, integrate verified work and release dependents as ownership and prerequisites allow.
- Before dispatching parallel writers, confirm disjoint write paths (including tests/config), isolated mutable test resources, and stable interfaces. Create separate worktrees and branches at the **current integrated milestone HEAD** after prerequisites, including Wave 0. Confirm the worktrees can read the assigned instructions, plan excerpts, and installed skill paths, and can run their setup and checks. Serialize shared installs and lockfile changes. If safe isolation or essential inputs are missing, work sequentially.
- Each writer commits only the assigned changes and reports its commit and proof. The lead inspects the actual commit, ownership, and acceptance, integrates task commits sequentially, and runs combined checks of affected interfaces before releasing dependents. Treat unexpected shared edits or conflicts as a scheduling or contract issue. Preserve user changes, give the shared seam a single owner, and retry against verified inputs. Keep review and QA on a stable SHA/range. Read-only checks can run concurrently when their environments and artifacts are independent.
- **Semantic merge-conflict checks:** Even when Git reports zero textual conflicts, inspect parallel branches before/after integration for duplicate migration timestamps or schema versions, conflicting route/API payload shapes, mismatched env variable names, duplicate utility/component names, and modified shared test fixtures. Re-run combined interface and typecheck suites on the integrated commit.
- **Context-window & compaction discipline:** Anchor cross-turn and post-compaction state in committed Git history, `MILESTONE_BASE_SHA`, the compact milestone execution log, and exact verification commands—never prose memory alone. After compaction or handoff, re-read any modified contract/file before editing. Keep subagent return payloads compact (status, commit SHA, changed paths, command/exit counts, findings); avoid pasting full raw logs into the coordinator context.
- Keep a compact execution record in the milestone file. Store the branch and original base, then one entry per completed or blocked task with task ID, integrated commit or reviewed range, verification outcomes or evidence pointer, and unresolved findings. Record plan adjustments and recovery attempts alongside the affected task. The lead writes shared progress files. On resume, reconcile checkboxes with ancestry and applicable evidence. Reuse the original base or reconstruct it from verified branch history for older plans. If the range is uncertain, resolve it before claiming a complete diff review. Resume the first ready incomplete task, preserving verified work. Unknown or superseded evidence needs a fresh check.

## 3. Verification and recovery

- Use quiet flags and inspect the failing excerpt and summary of long logs. Record each exact command, result, commit and prerequisites, including affected environment, fixtures and tools. Reuse a passing result only if all still match. After a fix, rerun the failed check first and refresh affected integration evidence. Verify the full applicable suite against the final commit.
- Review the actual diff and relevant entry points in two passes. First check the planned behavior, including error paths and evidence that tests exercise it. Then inspect quality and standards, including shared contracts and regression risks. Send confirmed findings to the owner and recheck the changed range. Resolve acceptance gaps and all `CRITICAL`/`HIGH` findings before completion. Report remaining findings and unavailable checks with their impact.
- For a failure, distinguish a regression from an existing failure or missing prerequisite. Reproduce, form a concrete hypothesis, and run a focused check or failing regression test before the smallest fix. Track at most **3 distinct failed recovery attempts** on the same issue across the lead and all agents. At the limit, keep the failing command, relevant evidence and remaining blocker, and stop under the existing recovery rule.

## 4. Visual QA Rule
Use the UI task's `SCR/FLW/CMP` IDs, deep links and primitive references. Capture the real app and open it beside `docs/design/screens/<SCR>-<viewport>-<theme>.png` using matching CSS viewport, theme and state. Generate an unsampled comparison via `node docs/design/prototype/check-prototype.mjs --link="<project-root deep link>" --viewport=<desktop|mobile>`. Supplemental PNGs use the `--<state>` suffix.

Open the linked prototype, run the control and recovery paths in both surfaces, and compare keyboard behavior, overlay focus/dismissal, responsiveness, copy and states. Check layout, hierarchy, typography and density against the DESIGN.md handoff and the selected references. For older handoffs use the existing screen PNG, prototype if available, and any existing `direction.md`. Report only DOM and metric evidence if images cannot be opened. Apply the [UI and accessibility checks](nfr-gates.md) before the Exit Gate.

## 5. Completion Report Template

```markdown
## Milestone `M<n>` Verified — Ready for Testing
**Delivered:** <3-5 bullets>
**Branch:** `m<n>-<slug>` (verified `<HEAD>` from `<MILESTONE_BASE_SHA>`)
**Execution:** <skills applied, roles used, actual dispatch count and reuse if any>

| Gate | Status | Evidence |
| --- | --- | --- |
| Typecheck / Lint / Format / Build | PASS | `<cmd>` (exit 0) |
| Unit & Integration | PASS | `<X passed, 0 failed>` |
| E2E Test Files (CI) | PASS | `<spec paths>`, `<FLW-*>`, entry points exercised, 0 console/net errors if UI |
| Visual Parity *(if UI)* | PASS / N/A | matching PNGs, prototype interactions, accessibility and unresolved findings |
| Accessibility & NFR | PASS / N/A | axe 0 serious/critical; Lighthouse / audit |
| Diff-Scoped Review | PASS | `0 CRITICAL, 0 HIGH` (`<BASE>..HEAD`) |
| Code Standards | PASS / N/A | Affected rules, command outcomes and diff evidence, or link to the corresponding gate rows |
| README & Quickstart | PASS | `appctl check readme` exit 0; Quickstart run verbatim |

**Manual User Test Script:**
1. `<setup/seed and startup commands>` -> `<URL / simulator / API or CLI entry point>`
2. `<action and test input>` -> `<expected result>`
3. `<relevant failure, recovery, or reload check>` -> `<expected result>`

**Next:** Approve & finish branch (merge locally / PR / keep) | Request fixes (`M<n>-FIX-*`) | Pause
```
