# Execution Protocols

## 1. Dispatch Strategy

| Case | Strategy |
| --- | --- |
| Wave 0 (scaffold, lockfile, CI, installs) | Inline sequential (blocking barrier) |
| Cohesive wave tasks | Inline (batched edits) or 1 reused `implementer` |
| Noisy logs (`e2e-qa`, stubborn debug) | Dedicated `e2e-qa` / `debugger` subagent (context quarantine) |
| Exit Gate review | Read-only `reviewer` subagent |
| Parallel tasks (explicitly disjoint `Files:`) | Parallel writers; no concurrent installs |

Use the subagent mechanism for your harness from [harness adapters](_shared-harness-adapters.md). If subagents are unavailable or fail, run inline; never stall.

```markdown
# Delta Subagent Brief (do not restate AGENTS.md)
Role: .agents/subagents/<role>.md | Task(s): <IDs> in docs/tasks/M<n>-<slug>.md
Owned: <paths> | Deltas: <changed exports|"none"> | Ref: <docs/design/screens/<SCR>-*.png if UI>
Verify: <quiet cmd>; temp-log long output, tail on fail.
Return (<= 10 lines): Status | Files | Verify (exit/counts) | Risks
```

## 2. Quiet Flags & Self-Healing
- Quiet flags: `pnpm install --reporter=silent`, `eslint --quiet`, `vitest --reporter=dot`, `turbo --output-logs=errors-only`. Re-run **only the failed check** after a fix.
- `1-file` type/lint/format -> inline | multi-file/build -> focused fix | test/runtime/E2E -> `app-debugging` protocol (reproduce, hypothesis, RED test, minimal fix, GREEN) | `CRITICAL`/`HIGH` -> owning writer.
- Stop after **3 distinct failed attempts** on the same issue.

## 3. Visual QA Rule
Before judging or reporting visual parity, open BOTH the reference PNG (`docs/design/screens/<SCR>-*.png`) and the real app screenshot with your harness's image-view method. If your harness cannot view images, state that explicitly and report DOM/metric checks only. When visual drift is detected, also consult root `DESIGN.md` `## Reference Realization Matrix` and `docs/design/references/direction.md` so fixes preserve the selected design intent.

## 4. Completion Report Template

```markdown
## Milestone `M<n>` Verified — Ready for Testing
**Delivered:** <3-5 bullets>
**Branch:** `m<n>-<slug>` (base `<MILESTONE_BASE_SHA>`)

| Gate | Status | Evidence |
| --- | --- | --- |
| Typecheck / Lint / Format / Build | PASS | `<cmd>` (exit 0) |
| Unit & Integration | PASS | `<X passed, 0 failed>` |
| E2E Test Files (CI) | PASS | `<spec paths>`; `<FLW-*>`; 0 console/net errors |
| Visual Parity *(if UI)* | PASS / N/A | vs. `docs/design/screens/`; `impeccable detect` 0 high |
| Accessibility & NFR | PASS / N/A | axe 0 serious/critical; Lighthouse / audit |
| Diff-Scoped Review | PASS | `0 CRITICAL, 0 HIGH` (`<BASE>..HEAD`) |
| README & Quickstart | PASS | `appctl check readme` exit 0; Quickstart run verbatim |

**Manual User Test Script:**
1. `<dev cmd>` -> `<URL / simulator>`
2. `<checks>`

**Next:** Approve & finish branch (merge locally / PR / keep) | Request fixes (`M<n>-FIX-*`) | Pause
```
