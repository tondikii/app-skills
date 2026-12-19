# Milestone & Task Templates

## 1. `docs/tasks/INDEX.md`

```markdown
# Milestone Roadmap — <Project Name>

> **Active Milestone**: `M1` | **Executor**: `app-execute-milestone`

| Milestone | File | User-Testable Outcome | Pre-Flight | Status | Progress |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `M1` | [M1-core-ui-mock.md](./M1-core-ui-mock.md) | Core screens & custom controls with seeded mock data | Local SDK | `pending` | `0/N` |
| `M2` | [M2-real-persistence.md](./M2-real-persistence.md) | Mock→Real DB/API swap; reload persistence | Local DB | `pending` | `0/N` |
| `M3` | [M3-auth-integrations.md](./M3-auth-integrations.md) | Auth/roles, secondary flows & integrations | Env keys | `pending` | `0/N` |
| `M4` | [M4-hardening-release.md](./M4-hardening-release.md) | Edge states, full audits, release build | Prod env | `pending` | `0/N` |

## Traceability (0 Uncovered Allowed)
`FR-*`/`BR-*`/`NFR-*`: `100%` | `SCR-*`/`FLW-*`: `100%` | `CMP-*`: `100%`

## Feedback Loop
Append post-milestone tweaks as `M<n>-FIX-01` inside `M<n>-<slug>.md`, verify, back-sync `docs/` if spec/UX changed, mark `user_approved`, advance `Active Milestone`.
```

## 2. `docs/tasks/M<n>-<slug>.md`

```markdown
# M<n>: <Title>

> **Status**: `pending` | **Depends On**: None / `M<n-1>`
> **Goal**: <1–2 sentences: runnable, user-testable outcome.>
> **Pre-Flight**: Env: `<None/vars>` | Services: `<None/docker>` | Dev: `<cmd>` | Ready URL: `<url>`

## User Test Script
1. Run `<dev cmd>` → open `<URL / simulator>`.
2. <Steps verifying core screens, open Select/DatePicker/Dialog controls, empty/error states, persistence.>
3. <Check mobile viewport / Dark Mode if scoped.>

## Milestone Exit Gate
- [ ] Full `<typecheck>`, `<lint>`, `<format:check>`, `<build>` exit `0` (quiet logs; once)
- [ ] `<unit + integration tests>` pass (incl. `M2+` regressions)
- [ ] DOM-first E2E passes target `FLW-*`, unique open controls once, 0 console/net errors
- [ ] Diff-scoped audit (`code+security` combined on mock `M1`, split on `M2+`; `visual-qa-auditor` if UI changed): **0 CRITICAL, 0 HIGH**

## Wave 0 — Tooling *(HARD Blocking Sequential Gate — `M1` only)*

### [ ] `M1-T01`: <Scaffold & Tooling>
`Subagent: foundation-tooling-engineer | Skills: none | Refs: ARCHITECTURE.md §§6-11 | Depends: None`
**Files:** Create: `<configs>` | Modify: `<package.json>`
**Interfaces:** Produces: `<verified scripts: typecheck, lint, format:check, test, build; folder tree>`
**Steps:**
- [ ] Create canonical tree, strict typecheck, linter (import boundaries), formatter, test runner.
- [ ] Install silently (temp-log; read tail on fail), verify scripts exit `0`, commit (`chore: init scaffold`). *(Block Wave 1 until exit `0`.)*

## Wave 1+ — Implementation *(Cohesive per Role; Disjoint Files if Parallel)*

### [ ] `M1-T02`: <Title>
`Subagent: <role> | Skills: <on-demand or none> | Refs: <FR/SCR/FLW/CMP + PNG> | Depends: <IDs>`
`States: populated, loading, empty, filtered-empty, error` *(UI only)*
**Files:** Create: `<paths>` | Modify: `<paths>` | Test: `<paths>`
**Interfaces:** Consumes: `<exact imports>` | Produces: `<exact exports>`
**Steps:**
- [ ] Write test(s) covering core behavior, `BR-*`, and states (test-first for domain logic/bugfixes).
- [ ] Implement reusing shared layers & locked controls (cite IDs; no prose copy).
- [ ] Run targeted test(s) + affected package check with quiet flags (exit `0`); commit atomically.

## Final Wave — QA & Diff-Scoped Audits
*(1 `e2e-qa-engineer` task + combined `code+security` on mock `M1` [split on `M2+`] + `visual-qa-auditor` if UI changed.)*
```
