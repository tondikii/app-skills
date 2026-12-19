# Milestone Execution Protocols, Subagent Brief & Completion Report

> Operational playbooks for `app-execute-milestone`.

---

## 1. Zero-Context Subagent Task Brief Template

Every subagent starts in a clean context window. Always dispatch it with this exact self-contained payload so it never guesses paths, signatures, or standards:

````markdown
## Role Blueprint
Read and strictly obey `.agents/subagents/<role-name>.md` (including `owned_paths`, `forbidden_paths`, and `Handoff Return Contract`).

## Required Skills to Load
- Read `.agents/skills/<skill-1>/SKILL.md`
- Read `.agents/skills/<skill-2>/SKILL.md`

## Assigned Task (`M<n>-T<nn>`)
<Paste exact task block verbatim from docs/tasks/M<n>-<slug>.md: Files, Interfaces (Consumes/Produces), States, Steps>

## Verified Upstream Exports (If Any Signature Evolved in Earlier Waves)
- `<exact verified symbol / path from Wave N-1>`

## Visual Design Reference (Include Only for UI Tasks when `has_figcraft: true`)
- Inspect `docs/design/design-manifest.json` entry for `<SCR-ID>` / `<CMP-ID>`
- Visually inspect `docs/design/exports/<file>.png` before implementing

## Hard Reminders
1. Inspect shared layers (`components/ui/`, `components/shared/`, `hooks/`, `schemas/`, `lib/`) BEFORE writing anything new—reuse strictly per `Interfaces.Consumes`.
2. Zero raw `<select>`, `<input type="date">`, or `alert()` (UI tasks).
3. Do NOT edit files outside `owned_paths` and do NOT run package installs concurrently—report any cross-scope or dependency need under `Cross-Scope Requests`.
4. Run the task's verification command(s) and return exact observed output.
````

---

## 2. Bounded Autonomous Self-Healing Protocol

| Failure Type | First Responder | Hard Constraints | Escalation Rule |
| :--- | :--- | :--- | :--- |
| `typecheck` / `lint` / import-boundary / `build` error | `build-error-resolver` | Never add `// @ts-ignore`, `@ts-expect-error`, unchecked `any`, or `eslint-disable`; fix root type/import cause cleanly | Escalate after 3 distinct failed attempts |
| Unit / integration / runtime / E2E failure | `systematic-debugger` | Gather exact logs/stack trace/network errors first; prove root cause; apply minimal fix + regression test | Escalate after 3 distinct failed attempts |
| `code-reviewer` / `security-reviewer` / `visual-qa-auditor` `CRITICAL` or `HIGH` finding | Owning `writer` subagent from `ROSTER.md` | Fix root defect (extract duplicated helper, replace raw control with `components/ui/*`, fix spacing/contrast vs FigCraft PNG) and re-run auditor | Escalate only if requirement contradiction requires user decision |
| Legitimate `Cross-Scope Request` from a writer | Owning `writer` subagent of the target path | Resolve cleanly between waves (e.g., adding a shared prop or package dependency), verify green, then continue | Escalate only if it alters V1 product scope |

### Valid Mid-Milestone Stop Triggers (The ONLY Reasons to Pause Before Exit Gate)
1. Missing external secret, API key, OAuth credential, or paid third-party account needed to proceed.
2. External service/hardware unavailable that the agent cannot start locally.
3. Irreversible production/external mutation requiring explicit human consent.
4. Genuine product ambiguity not answerable from `docs/PRD.md`–`docs/DESIGN.md`.
5. Exhausted bounded self-healing budget (3 distinct failed recovery attempts on the same blocker).

---

## 3. Archetype-Adapted E2E & Open-Control QA Protocol (`e2e-qa-engineer`)

Adapt the live E2E pass strictly to the application's archetype:

### 3A. Web / PWA / Fullstack Web (`playwright-cli`)
1. Start the dev server from the milestone's `Pre-Flight` header and confirm `Ready URL` responds `200 OK`.
2. Open the app via `playwright-cli open <URL>` and check console + network logs for **0 errors**.
3. Walk every target `FLW-*` journey in the milestone end-to-end (plus prior-milestone regressions on `M2+`):
   - Verify initial/empty/populated/filtered/validation-error states.
   - **Open Complex Controls Explicitly**: Click open `Select`, `Combobox`, `DatePicker`, `Dialog`, and `Drawer` triggers; verify custom portaled menu/calendar renders cleanly inside viewport with zero clipping, keyboard selection works, and NO raw browser `<select>`/`<input type="date">` elements exist.
   - On `M2+`, reload the page (`playwright-cli reload`) after creating/editing/deleting data and confirm real persistence survives reload!
4. Capture verification screenshots at target viewports (e.g., Desktop `1440×900`, Mobile `390×844`, plus open-control states and Dark Mode if scoped) for `visual-qa-auditor` to compare directly against `docs/DESIGN.md` and `docs/design/exports/*.png`.
5. Close the browser session (`playwright-cli close`) and stop any temporary QA dev server cleanly.

### 3B. Mobile App (React Native/Expo / Flutter)
1. Run platform E2E suite (`maestro test`, Detox, or `flutter test integration_test`) on emulator/simulator covering target `FLW-*` flows.
2. Verify bottom-sheet selects, date pickers, keyboard avoidance, safe areas, and (on `M2+`) real local-DB/API persistence across full app relaunch.
3. Capture device screenshots for `visual-qa-auditor` parity checks.

### 3C. Desktop App (Tauri / Electron)
1. Launch app / E2E harness, verify typed IPC commands end-to-end (zero unauthorized renderer FS/Node access), open complex controls, and confirm local persistence across restart.

### 3D. Headless CLI / Backend API (`has_ui: false`)
1. Execute live CLI commands or HTTP/RPC requests against the running local server + isolated DB covering all target `FLW-*` journeys, invalid input envelopes, auth guards, and persistence.
2. Skip `visual-qa-auditor` cleanly (`N/A — no UI`).

---

## 4. Milestone Completion & User Test Report Template

Present this concise report when `M<n>` passes 100% of its Automated Milestone Exit Gate:

````markdown
## Milestone `M<n>` Complete & Verified — Ready for Your Testing

### What Was Built
- <3–6 crisp bullets summarizing user-visible features delivered and key shared modules established/reused>

### Automated Verification Evidence
| Gate | Result | Command / Notes |
| :--- | :--- | :--- |
| Typecheck / Lint / Format | PASS | `<commands>` (0 errors) |
| Unit & Integration Tests | PASS | `<X passed, 0 failed>` |
| Production Build | PASS | `<build command>` |
| E2E & Open-Control QA | PASS | Verified `<FLW-*>` + open Select/DatePicker/Dialog; 0 console/network errors |
| Visual QA Parity *(if UI)* | PASS | Checked vs `docs/DESIGN.md` *(+ FigCraft exports if present)* |
| Code & Security Review | PASS | `0 CRITICAL`, `0 HIGH` unresolved on `<MILESTONE_BASE_SHA>..HEAD` |

### Manual User Test Script (Try It Now)
1. Run `<dev start command>` and open `<URL / simulator>`.
2. <Step-by-step user test actions from `docs/tasks/M<n>-<slug>.md`>
3. ...

### Next Step
Test `M<n>` using the steps above:
- Reply **"approve"** (or **"continue to M<n+1>"**) to lock `M<n>` as `user_approved` and execute **`M<n+1>`**.
- Or share any UI/UX/behavior adjustments you want, and I will log, back-sync docs if needed, and execute them as `M<n>-FIX-*` before moving on.
````
