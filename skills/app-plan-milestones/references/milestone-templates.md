# Milestone Index & Compact Task Plan Templates

> Templates for `app-plan-milestones` combining user-testable milestone waves with compact role-aligned tasks (`Files`, `Interfaces`, checkable `Steps`, zero duplicated prose).

## 1. Template: `docs/tasks/INDEX.md`

```markdown
# Milestone Roadmap — <Project Name>

> **Active Milestone**: `M1` | **Executor**: `app-execute-milestone`

| Milestone | File | User-Testable Outcome | Pre-Flight | Status | Progress |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `M1` | [M1-core-ui-mock.md](./M1-core-ui-mock.md) | Launch app, use core screens & custom controls with seeded mock data | Local SDK | `pending` | `0/N` |
| `M2` | [M2-real-persistence.md](./M2-real-persistence.md) | Swap Mock→Real DB/API; CRUD persists across reload | Local DB | `pending` | `0/N` |
| `M3` | [M3-auth-integrations.md](./M3-auth-integrations.md) | Auth/roles, secondary flows & integrations end-to-end | Env keys | `pending` | `0/N` |
| `M4` | [M4-hardening-release.md](./M4-hardening-release.md) | Edge states, full QA/visual/security audits, release build | Prod env | `pending` | `0/N` |

## Traceability Audit (0 Uncovered Allowed)
- `SPEC.md` (`FR-*`, `BR-*`, `NFR-*`): `100%` (`M1`–`M<last>`)
- `FLOWS.md` (`SCR-*`, `FLW-*`): `100%` (`M1`–`M<last>`)
- `DESIGN.md` (`CMP-*`): `100%` (`M1`–`M<last>`)

## User Feedback Loop
Append post-milestone tweaks as `M<n>-FIX-01` inside `M<n>-<slug>.md`, verify, back-sync upstream docs if UX/spec changed, then mark `M<n>` `user_approved` and advance `Active Milestone` to `M<n+1>`.
```

---

## 2. Template: `docs/tasks/M<n>-<slug>.md`

```markdown
# M<n>: <Milestone Title>

> **Status**: `pending` | **Depends On**: None / `M<n-1>`
> **Goal**: <1–2 sentences on the runnable, user-testable deliverable.>
> **Pre-Flight**: Env: `<None / vars>` | Services: `<None / docker compose up -d>` | Dev: `<pnpm dev>` | Ready URL: `<http://localhost:3000>`

## User Test Script
1. Start `<dev command>` and open `<URL / simulator>`.
2. <Concrete steps testing core screens, open Select/DatePicker/Dialog controls, empty/error states, and persistence.>
3. <Verify mobile viewport / Dark Mode if scoped.>

## Milestone Exit Gate (All Must Pass Before Stopping)
- [ ] Full `<typecheck>` + `<lint>` + `<format:check>` + `<build>` pass once (exit 0, quiet logs)
- [ ] `<unit + integration tests>` pass (incl. prior-milestone regressions on `M2+`)
- [ ] DOM-first E2E QA (`playwright-cli` / mobile) passes target `FLW-*`, unique open controls checked once, 0 console/network errors
- [ ] Diff-scoped read-only audit (`code + security` combined on mock `M1`, split on `M2+`; `visual-qa-auditor` only if UI changed) reports **0 CRITICAL, 0 HIGH**

---

## Wave 0 — Foundation & Mechanical Tooling *(HARD Blocking Sequential Gate — `M1` only)*

### [ ] `M1-T01`: <Scaffold & Tooling Title>
`Subagent: foundation-tooling-engineer | Skills: none (or on-demand only) | Refs: ARCHITECTURE.md §§6-11 | Depends: None`

**Files:** Create: `<configs/scaffold>` | Modify: `<package.json>`
**Interfaces:** Produces: `<verified scripts: typecheck, lint, format:check, test, build; canonical folder tree>`
**Steps:**
- [ ] Create canonical folder tree; configure strict typecheck, linter (import boundaries), formatter, and test runner.
- [ ] Install deps silently (temp-log output; inspect tail only on fail), run tooling checks once (exit 0).
- [ ] Commit atomic scaffold (`chore: initialize scaffold and quality tooling`). *(Do NOT start Wave 1 until exit 0.)*

---

## Wave 1+ — Behavioral / UI / Data Tasks *(Batch by Role; Disjoint Files Only if Parallel)*

### [ ] `M1-T02`: <Task Title>
`Subagent: <role> | Skills: <on-demand phase skill or none> | Refs: <FR/SCR/FLW/CMP + FigCraft PNG> | Depends: <IDs>`
`States: populated, loading, empty, filtered-empty, error` *(UI tasks only)*

**Files:** Create: `<paths>` | Modify: `<paths>` | Test: `<test paths>`
**Interfaces:**
- Consumes: `<exact components/ui/*, shared/*, schemas/*, lib/*, or repositories/* signatures>`
- Produces: `<exact exported symbols/types downstream waves depend on>`
**Steps:**
- [ ] Write failing test(s) for core behavior, `BR-*`, and required states; confirm expected failure.
- [ ] Implement minimal clean code reusing shared layers & locked controls (no prose duplication).
- [ ] Run **targeted** test(s) + affected package check with quiet flags (exit 0). *(Full suite runs once at Wave/Exit Gate.)*
- [ ] Commit atomic task (`feat: ...`).

---

## Final Wave — E2E QA & Risk-Tiered Diff-Scoped Audits
*(1 `e2e-qa-engineer` task [DOM-first + unique open controls once] + combined `code+security` audit on mock `M1` [split on `M2+`] + `visual-qa-auditor` only if UI files changed.)*
```
