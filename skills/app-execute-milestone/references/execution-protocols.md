# Milestone Execution Protocols, Subagent Brief & Completion Report

> Operational playbooks for `app-execute-milestone`.

## 1. Zero-Context Subagent Brief Template
Every subagent starts fresh. Dispatch with this self-contained payload:

````markdown
## Role & Skills
- Obey `.agents/subagents/<role-name>.md` (`owned_paths`, `forbidden_paths`, `Handoff Return Contract`).
- Load required skills: `.agents/skills/<skill-1>/SKILL.md`, ...

## Assigned Task (`M<n>-T<nn>`)
<Verbatim task block from docs/tasks/M<n>-<slug>.md: Files, Interfaces, States, Steps>

## Verified Upstream Exports *(if signatures evolved in earlier waves)*
- `<symbol / path>`

## Visual Reference *(UI tasks when `has_figcraft: true`)*
- Inspect `docs/design/design-manifest.json` (`<SCR-ID>` / `<CMP-ID>`) & `docs/design/exports/<file>.png` before coding.

## Hard Reminders
1. Inspect shared layers (`components/ui/`, `shared/`, `hooks/`, `schemas/`, `lib/`) before writing; reuse strictly per `Interfaces.Consumes`.
2. Zero raw `<select>`, `<input type="date">`, or `alert()` (UI tasks).
3. Never edit outside `owned_paths` or run package installs concurrently—use `Cross-Scope Requests`.
4. Run verification command(s) and return exact observed output.
````

---

## 2. Bounded Self-Healing & Valid Mid-Milestone Stop Triggers

| Failure / Event | Owner | Constraint | Escalate When |
| :--- | :--- | :--- | :--- |
| Typecheck / lint / import / build error | `build-error-resolver` | Zero `@ts-ignore`, `@ts-expect-error`, unchecked `any`, or lint disables | 3 distinct failed attempts |
| Unit / integration / runtime / E2E bug | `systematic-debugger` | Gather evidence first; minimal fix + regression test | 3 distinct failed attempts |
| `CRITICAL` / `HIGH` audit finding | Owning `writer` (`ROSTER.md`) | Fix root defect & re-run auditor | Only on unresolvable spec conflict |
| Legitimate `Cross-Scope Request` | Owning `writer` of target path | Resolve cleanly between waves | Only if it alters V1 scope |

**Only valid reasons to pause before Milestone Exit Gate**:
1. Missing external secret, API key, OAuth credential, or paid account.
2. External service/hardware unavailable locally.
3. Irreversible production/external action requiring explicit human consent.
4. Genuine product ambiguity not answerable from `docs/PRD.md`–`docs/DESIGN.md`.
5. Same blocker unresolved after 3 distinct recovery attempts.

---

## 3. Archetype-Adapted Live E2E & Open-Control QA (`e2e-qa-engineer`)

- **Web / PWA / Fullstack (`playwright-cli`)**:
  1. Start dev server from `Pre-Flight` and verify `Ready URL` returns `200 OK`.
  2. Open via `playwright-cli open <URL>`; assert **0 console/network errors**.
  3. Run target `FLW-*` journeys (plus prior-milestone regressions on `M2+`): check empty/populated/filtered/validation states, **click open complex controls (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`)** verifying portaled rendering, zero clipping, keyboard selection, and zero raw `<select>`/`<input type="date">`; on `M2+`, reload (`playwright-cli reload`) and confirm real persistence.
  4. Capture viewport screenshots (Desktop `1440×900`, Mobile `390×844`, open controls, Dark Mode if scoped) for `visual-qa-auditor`, then close browser (`playwright-cli close`) and stop the QA server.
- **Mobile (RN/Expo / Flutter)**: Run `maestro test` / Detox / `flutter test integration_test` on simulator covering `FLW-*`, bottom-sheet pickers, keyboard avoidance, safe areas, `M2+` relaunch persistence, and device screenshots.
- **Desktop (Tauri / Electron)**: Verify typed IPC end-to-end (zero renderer FS/Node leak), open complex controls, and restart persistence.
- **Headless CLI / API (`has_ui: false`)**: Run live CLI/HTTP flows against isolated DB covering `FLW-*`, error envelopes, auth guards, and persistence; mark `visual-qa-auditor` `N/A`.

---

## 4. Milestone Completion & User Test Report Template

````markdown
## Milestone `M<n>` Complete & Verified — Ready for Testing

### Delivered
- <3–5 crisp bullets of user-visible functionality & reused foundations>

### Automated Exit Gate Evidence
| Gate | Result | Evidence |
| :--- | :--- | :--- |
| Typecheck / Lint / Format / Build | PASS | `<commands>` (0 errors) |
| Unit & Integration Tests | PASS | `<X passed, 0 failed>` |
| Live E2E & Open-Control QA | PASS | `<FLW-*>` + open Select/DatePicker/Dialog; 0 console/network errors |
| Visual Parity *(if UI)* | PASS | Checked vs `docs/DESIGN.md` *(+ FigCraft PNGs if present)* |
| Code & Security Review | PASS | `0 CRITICAL, 0 HIGH` on `<MILESTONE_BASE_SHA>..HEAD` |

### Manual User Test Script
1. Run `<dev command>` and open `<URL / simulator>`.
2. <Concrete steps from `docs/tasks/M<n>-<slug>.md`>

### Next Step
Test `M<n>` and choose how to proceed: **Approve & start `M<n+1>`**, **Request fixes (`M<n>-FIX-*`)**, or **Pause here**.
````
