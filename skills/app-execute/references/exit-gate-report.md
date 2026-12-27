# Exit Gate Visual QA & Completion Report

## Visual QA Rule

Match UI task `SCR/FLW/CMP` IDs, deep links, and locked primitives. Capture the real app to `tests/e2e/screenshots/` and open beside `docs/design/screens/<SCR>-<viewport>-<theme>.png` (matching viewport, theme, state). Re-render supplemental prototype states via:

`node docs/design/prototype/check-prototype.mjs --link="docs/design/prototype/<entry>.html?screen=SCR-01&state=<state>&theme=<light|dark>" --viewport=<desktop|mobile>`

Supplemental PNGs use `--<state>` (`--link` accepts HTML under `docs/design/prototype/` only). Verify controls, keyboard, overlays, responsiveness, copy, hierarchy, typography, and density vs `DESIGN.md` and user refs. If images cannot be viewed, report DOM/metric checks only. Apply [nfr-gates.md](nfr-gates.md).

## Completion Report Template

Tie each result to the verified HEAD. Reuse the Exit checks and cite commands, exit codes and observed acceptance by ID. Report failed, blocked or unavailable checks with reasons; only mark a fully verified snapshot ready for approval.

```markdown
## Milestone `M<n>` Verified — Ready for Testing
**Delivered:** <3-5 bullets>
**Branch:** `m<n>-<slug>` (verified `<HEAD>` from `<MILESTONE_BASE_SHA>`)
**Execution:** <skills applied, roles used, dispatch count and reuse>

| Gate | Status | Evidence |
| --- | --- | --- |
| Typecheck / Lint / Format / Build | PASS | `<cmd>` (exit 0) |
| Unit & Integration | PASS | `<X passed, 0 failed>` |
| E2E Test Files (CI) | PASS | `<specs>`, `<FLW-*>`, 0 console/net errors |
| Visual Parity *(if UI)* | PASS / N/A | matching PNGs, interactions, open findings |
| Accessibility & NFR | PASS / N/A | axe 0 serious/critical; Lighthouse/audit |
| Diff-Scoped Review | PASS | `0 CRITICAL, 0 HIGH` (`<BASE>..HEAD`) |
| Code Standards | PASS / N/A | enforced rules & diff evidence |
| README & Quickstart | PASS | `appctl check all` exit 0; Quickstart run verbatim |

**Manual User Test Script:**
1. `<setup/seed & start>` -> `<URL / simulator / CLI>`
2. `<action & input>` -> `<expected result>`
3. `<failure/recovery or reload check>` -> `<expected result>`

**Next:** Approve & finish branch (merge locally / PR / keep) | Request fixes (`M<n>-FIX-*`) | Pause
```
