# Milestone Execution Protocols (Token-Saver Default)

> Operational playbooks for `app-execute-milestone`. Every rule keeps quality gates 100% intact while minimizing cold-starts, duplicate rules, and noisy logs.

## 1. Execution Mode, Model Routing & Delta Subagent Brief

| Situation | Strategy | Why |
| :--- | :--- | :--- |
| Wave 0 (scaffold, configs, lockfile, installs) | **Inline sequential (blocking)** | Hard prerequisite; prevents broken parallel retries |
| Small/medium cohesive tasks in same wave | **Inline** or **1 reused subagent per role** | Keeps warm prompt cache; avoids cold-start tax |
| Noisy logs (`e2e-qa`, stubborn debugging) | **Dedicated subagent** | Quarantines snapshots/logs outside main context |
| Final Exit Gate (`code` / `security` / `visual`) | **Read-only subagent(s)** | Bias isolation; combine `code+security` on mock `M1` |
| User asks for `"fast parallel"` & ≥2 heavy disjoint tasks | **Parallel role subagents** | Wall-clock speed opt-in (higher token cost) |

**Model-Tier Routing** *(when harness supports per-subagent model/effort)*:
- `fast`: scaffold/config copying, formatting, E2E script running, doc checkboxes.
- `balanced`: standard UI/CRUD slices, `build-error-resolver`, routine visual checks.
- `deep`: complex domain math, tricky `systematic-debugger`, Final Gate `code`/`security` audits.
- Avoid switching the orchestrator's model mid-milestone (breaks prompt cache); commit the current wave first if switching.

### Delta Subagent Brief *(Do NOT restate `AGENTS.md`)*
```markdown
Role: .agents/subagents/<role>.md | Mode: <writer|read-only> | Task(s): <M<n>-Txx> in docs/tasks/M<n>-<slug>.md
Owned: <exact paths> | Upstream deltas: <changed exports or "none">
Skills (this phase ONLY): <0–2 paths, or "none"> | Visual ref (if UI & has_figcraft): <export PNG path>
Verify: <targeted cmd with quiet flags>; temp-log long output, report errors only on fail.
Return (≤10 lines): Status | Files | Reused | Verify (cmd + exit/counts) | Cross-Scope/Risks
```

---

## 2. Silent-on-Pass Log Discipline & Self-Healing

- **Quiet flags**: Prefer `pnpm install --reporter=silent`, `eslint --quiet`, `vitest --reporter=dot`, `turbo --output-logs=errors-only`. Write verbose install/build output to a temp file and read only the tail/errors when exit code ≠ 0.
- **No triple runs & single-call chaining**: Task = targeted test(s) + affected package chained in **1 shell call** (matching host shell); Wave Gate = incremental cached `typecheck`/`lint`/`format:check` once; Exit Gate = full suite + build once. After fixing a failure, re-run **only the failed check**.
- **Parallel inside 1 thread**: Batch independent reads and multi-file edits into **one turn** (4× faster with zero subagent cold-start tax).

| Failure / Event | Owner | Constraint | Escalate When |
| :--- | :--- | :--- | :--- |
| Trivial 1-file type / lint / format error | **Current warm thread (inline)** | Zero `@ts-ignore`, `any`, lint disables | >1 file or unresolved after 1 fix |
| Multi-file / build failure | `build-error-resolver` | Zero hack suppressions | 3 distinct failed attempts |
| Unit / integration / runtime / E2E bug | Inline probe → `systematic-debugger` | Evidence first; minimal fix + regression test | 3 distinct failed attempts |
| `CRITICAL` / `HIGH` audit finding | Owning `writer` | Fix root defect & re-run affected audit | Unresolvable spec conflict |
| Legitimate `Cross-Scope Request` | Owning `writer` of target path | Resolve cleanly between waves | Alters V1 scope |

**Only valid reasons to pause before Milestone Exit Gate**: missing external secret/key/paid account, unavailable external service/hardware, irreversible production action, genuine product ambiguity not in `docs/`, or 3 distinct failed recovery attempts.

---

## 3. DOM-First Live E2E & Deduplicated Visual QA (`e2e-qa-engineer`)

- **Web / PWA / Fullstack (`playwright-cli`)**:
  1. Start dev server in background (redirect output to a temp log) and confirm `Ready URL` returns `200 OK`.
  2. Open via `playwright-cli open <URL>`. Prefer `find` / targeted `eval` over dumping full `snapshot` output.
  3. **DOM assertions first**: assert 0 console/network errors, 0 raw `<select>` / `<input type="date">`, `aria-expanded` toggles, keyboard selection, and zero clipping (`getBoundingClientRect()` within viewport) — test **each unique complex control once** on its canonical screen rather than repeating across every route.
  4. Walk target `FLW-*` journeys (incl. empty/filtered/validation states; on `M2+`, `playwright-cli reload` for real persistence).
  5. **Lean screenshots**: capture 1× viewport shots (Desktop, Mobile, **unique** open controls, Dark Mode once on the hero screen if scoped) for `visual-qa-auditor`—use `@2x` only to diagnose a flagged defect. **Reuse this running QA server** for any fix re-checks; close browser (`playwright-cli close`) and stop the server once the Exit Gate passes.
- **Mobile (RN/Expo / Flutter)**: Run `maestro test` / Detox / `flutter test integration_test` covering `FLW-*`, bottom-sheet pickers once per type, safe areas, keyboard avoidance, `M2+` relaunch persistence, and compact device screenshots.
- **Desktop (Tauri / Electron)**: Verify typed IPC end-to-end (zero renderer FS/Node leak), unique open controls once, and restart persistence.
- **Headless CLI / API (`has_ui: false`)**: Run live CLI/HTTP flows against isolated DB covering `FLW-*`, error envelopes, auth guards, and persistence; skip `visual-qa-auditor`.

---

## 4. Compact Milestone Completion & User Test Report

```markdown
## Milestone `M<n>` Verified — Ready for Testing
**Delivered:** <3–5 crisp bullets>

| Gate | Status | Evidence |
| :--- | :--- | :--- |
| Typecheck / Lint / Format / Build | PASS | `<cmd>` (exit 0) |
| Unit & Integration Tests | PASS | `<X passed, 0 failed>` |
| Live E2E & Open Controls | PASS | `<FLW-*>`; unique controls DOM-checked; 0 console/net errors |
| Visual Parity *(if UI changed)* | PASS / N/A | vs. `DESIGN.md` *(+ FigCraft PNGs if used)* |
| Code & Security Audit | PASS | `0 CRITICAL, 0 HIGH` (`<BASE>..HEAD`) |

**Manual User Test Script:**
1. `<dev cmd>` → `<URL / simulator>`
2. `<concrete user checks>`

**Next:** **Approve & start `M<n+1>`** | **Request fixes (`M<n>-FIX-*`)** | **Pause**
```
