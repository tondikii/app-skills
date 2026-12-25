# Execution Protocols

## 1. Dispatch Strategy

| Case | Strategy |
| --- | --- |
| Wave 0 (scaffold, lockfile, CI, installs) | Inline sequential (blocking barrier) |
| Small or cohesive tasks | Inline by default. Reuse an agent already handling related work when useful. |
| Specialist verification or debugging | Use a matching role when its expertise helps the task. |
| Exit Gate review | Use a matching independent read-only role when available. |
| Parallel tasks | Dispatch only when the specialist outcomes justify it and `Files:` are disjoint. Keep installs sequential. |

Read the active roster table and manifest again at each selection. Use task hints if still applicable, including on older plans. If a role or skill was removed, resolve an active match or work inline with the task's existing evidence requirements. Load only selected skills whose phase and trigger apply. Pass the current canonical definition, even after a mid-project update, and reset or retire an existing agent when its role changes. Use your harness's [dispatch mechanism](_shared-harness-adapters.md). If the adapter conflicts with the definition or dispatch is unavailable or fails, run inline. Report actual dispatch count and reuse in the completion report.

```markdown
# Delta Subagent Brief (do not restate AGENTS.md)
Role: .agents/subagents/<role>.md | Task(s): <IDs> in docs/tasks/M<n>-<slug>.md
Owned: <paths> | Deltas: <changed exports|"none"> | Ref: <prototype deep link and matching PNG if UI>
Skills: <applicable manifest entries with paths, or none>
Standards: <applicable Code Standards or existing repo rule links> | Review: <criteria to inspect in the diff>
Verify: <quiet cmd>; temp-log long output, tail on fail.
Return (<= 10 lines): Status | Files | Verify (exit/counts) | Risks
```

## 2. Quiet Flags & Self-Healing
- Quiet flags: `pnpm install --reporter=silent`, `eslint --quiet`, `vitest --reporter=dot`, `turbo --output-logs=errors-only`. Re-run **only the failed check** after a fix.
- `1-file` type/lint/format -> inline | multi-file/build -> focused fix | test/runtime/E2E -> reproduce, hypothesize, RED test, minimal fix, GREEN | `CRITICAL`/`HIGH` -> owning writer.
- Stop after **3 distinct failed attempts** on the same issue.

## 3. Visual QA Rule
Use the UI task's `SCR/FLW/CMP` IDs, deep links and primitive references. Capture the real app and open it beside `docs/design/screens/<SCR>-<viewport>-<theme>.png` using matching CSS viewport, theme and state. Generate an unsampled comparison via `node docs/design/prototype/check-prototype.mjs --link="<project-root deep link>" --viewport=<desktop|mobile>`. Supplemental PNGs use the `--<state>` suffix.

Open the linked prototype, run the control and recovery paths in both surfaces, and compare keyboard behavior, overlay focus/dismissal, responsiveness, copy and states. Check layout, hierarchy, typography and density against the DESIGN.md handoff and the selected references. For older handoffs use the existing screen PNG, prototype if available, and any existing `direction.md`. Report only DOM and metric evidence if images cannot be opened. Apply the [UI and accessibility checks](nfr-gates.md) before the Exit Gate.

## 4. Completion Report Template

```markdown
## Milestone `M<n>` Verified — Ready for Testing
**Delivered:** <3-5 bullets>
**Branch:** `m<n>-<slug>` (base `<MILESTONE_BASE_SHA>`)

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
1. `<dev cmd>` -> `<URL / simulator>`
2. `<checks>`

**Next:** Approve & finish branch (merge locally / PR / keep) | Request fixes (`M<n>-FIX-*`) | Pause
```
