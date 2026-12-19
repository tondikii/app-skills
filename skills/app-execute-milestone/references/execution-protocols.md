# Execution Protocols (Token-Saver Default)

## 1. Modes, Model Routing & Delta Brief

| Case | Strategy |
| :--- | :--- |
| Wave 0 (scaffold, lockfile, installs) | Inline sequential (blocking) |
| Cohesive wave tasks | Inline (batched parallel edits) or 1 reused subagent/role |
| Noisy logs (`e2e-qa`, stubborn debug) | Dedicated subagent (context quarantine) |
| Exit Gate (`code` / `security` / `visual`) | Read-only subagent(s); combine `code+security` on mock `M1` |
| Explicit `"fast parallel"` (≥2 heavy disjoint tasks) | Parallel role subagents (higher token cost) |

**Model Tiers** *(if supported)*: `fast` (scaffold/config/format/E2E script/checkboxes) | `balanced` (UI/CRUD, `build-error-resolver`, routine visual) | `deep` (domain math, `systematic-debugger`, Exit Gate audits). Keep orchestrator model fixed mid-milestone to preserve prompt cache.

```markdown
# Delta Subagent Brief (Never restate AGENTS.md)
Role: .agents/subagents/<role>.md | Mode: <writer|read-only> | Task(s): <IDs> in docs/tasks/M<n>-<slug>.md
Owned: <paths> | Deltas: <changed exports|"none"> | Skills: <0-2 paths|"none"> | Ref: <export PNG if UI+figcraft>
Verify: <quiet cmd>; temp-log long output, tail on fail.
Return (≤10 lines): Status | Files | Reused | Verify (exit/counts) | Cross-Scope/Risks
```

## 2. Quiet Flags & Self-Healing
- Flags: `pnpm install --reporter=silent`, `eslint --quiet`, `vitest --reporter=dot`, `turbo --output-logs=errors-only`; temp-log verbose output, read tail only on exit ≠ `0`. Re-run **only the failed check** after fixes.
- **1-file type/lint/format** → inline (no hack suppressions) | **Multi-file/build** → `build-error-resolver` | **Test/runtime/E2E** → 1 inline probe → `systematic-debugger` (regression test) | **`CRITICAL`/`HIGH`** → owning writer | **`Cross-Scope`** → target path owner between waves. Stop after 3 distinct failed attempts.

## 3. DOM-First E2E & Lean Visual QA (`e2e-qa-engineer`)
- **Web / PWA (`playwright-cli`)**: Start dev server in background (temp-log, wait `200 OK`) → `playwright-cli open <URL>`. Prefer `find`/`eval` over full `snapshot`. Assert 0 console/net errors, 0 raw `<select>`/`<input type="date">`, `aria-expanded`, keyboard selection, viewport bounds (`getBoundingClientRect()`)—**each unique control once** on its canonical screen. Walk `FLW-*` (empty/filter/validation; `M2+` `reload` persistence). Take **1× screenshots** (Desktop, Mobile, unique open controls, Dark hero once if scoped); `@2x` only to inspect a defect. Reuse server for parity/re-checks; `playwright-cli close` & stop server once gate passes.
- **Mobile**: `maestro test` / Detox / `flutter test integration_test` (`FLW-*`, bottom sheets once/type, safe areas, keyboard, `M2+` relaunch, compact shots).
- **Desktop**: Typed IPC E2E (zero renderer Node/FS leak), unique controls once, restart persistence.
- **CLI / API (`!has_ui`)**: Live CLI/HTTP flows vs. isolated DB (`FLW-*`, errors, auth, persistence); skip `visual-qa-auditor`.

## 4. Completion Report Template

```markdown
## Milestone `M<n>` Verified — Ready for Testing
**Delivered:** <3–5 bullets>

| Gate | Status | Evidence |
| :--- | :--- | :--- |
| Typecheck / Lint / Format / Build | PASS | `<cmd>` (exit 0) |
| Unit & Integration | PASS | `<X passed, 0 failed>` |
| Live E2E & Controls | PASS | `<FLW-*>`; unique controls once; 0 console/net errors |
| Visual Parity *(if UI)* | PASS / N/A | vs. `DESIGN.md` *(+ FigCraft PNGs)* |
| Code & Security Audit | PASS | `0 CRITICAL, 0 HIGH` (`<BASE>..HEAD`) |

**Manual User Test Script:**
1. `<dev cmd>` → `<URL / simulator>`
2. `<checks>`

**Next:** **Approve & start `M<n+1>`** | **Request fixes (`M<n>-FIX-*`)** | **Pause**
```
