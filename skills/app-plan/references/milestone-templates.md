# Milestone & Task Templates

Adapt example milestones to the approved scope. For headless projects, use API or CLI outcomes and end-to-end checks. For device-only persistence, plan local storage and upgrades. Use existing check commands where available.

## 1. `docs/tasks/INDEX.md`

```markdown
# Milestone Roadmap — <Project Name>

> **Active Milestone**: `M1` | **Executor**: `app-execute`

| Milestone | File | User-Testable Outcome | Pre-Flight | Status | Progress |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `M1` | [M1-core-ui-mock.md](./M1-core-ui-mock.md) | Core screens & custom controls with seeded mock data | Local SDK | `pending` | `0/N` |
| `M2` | [M2-real-persistence.md](./M2-real-persistence.md) | Mock->Real DB/API swap; reload persistence | Local DB | `pending` | `0/N` |
| `M3` | [M3-auth-integrations.md](./M3-auth-integrations.md) | Auth/roles, secondary flows & integrations | Env keys | `pending` | `0/N` |
| `M4` | [M4-hardening-release.md](./M4-hardening-release.md) | Edge states, full audits, release build | Prod env | `pending` | `0/N` |

## Traceability (0 Uncovered Allowed)
Verify with `node .agents/bin/appctl.mjs check ids`.
`FR-*`/`BR-*`/`NFR-*`: `100%` | `SCR-*`/`FLW-*`: `100%` | `CMP-*`: `100%`

## Feedback Loop
Append post-milestone tweaks as `M<n>-FIX-01` inside `M<n>-<slug>.md`, verify, back-sync `docs/` if spec/UX changed, mark `user_approved`, advance `Active Milestone`.
```

## 2. `docs/tasks/M<n>-<slug>.md`

```markdown
# M<n>: <Title>

> **Status**: `pending` | **Depends On**: None / `M<n-1>` | **Branch**: `m<n>-<slug>`
> **Goal**: <1-2 sentences: runnable, user-testable outcome.>
> **Pre-Flight**: Env: `<None/vars>` | Services: `<None/docker>` | Dev: `<cmd>` | Ready URL: `<url>`

## User Test Script
1. Run `<dev cmd>` -> open `<URL / simulator>`.
2. <Steps verifying core screens, open Select/DatePicker/Dialog controls, empty/error states, persistence.>
3. <Check mobile viewport / Dark Mode if scoped.>

## Milestone Exit Gate
- [ ] Full `<typecheck>`, `<lint>`, `<format:check>`, `<build>` exit `0` (quiet logs; once)
- [ ] `<unit + integration tests>` pass (incl. `M2+` regressions)
- [ ] Committed E2E tests pass target `FLW-*` and run in CI. Cover open controls and console/network errors for UI, or exercise the API/CLI entry points for headless projects.
- [ ] Visual parity, keyboard, overlay and state behavior checked against linked PNGs and prototype views *(if UI)*
- [ ] Accessibility (axe 0 serious/critical) & Lighthouse >= `NFR-*` threshold *(if web)*
- [ ] Diff-scoped `app-review` (0 CRITICAL, 0 HIGH)
- [ ] `README.md` updated, Quickstart verified verbatim, `node .agents/bin/appctl.mjs check readme` exit `0`

## Wave 0 — Tooling *(HARD Blocking Sequential Gate — `M1` only)*

### [ ] `M1-T01`: <Scaffold, Tooling & CI>
`Role: inline | Skills: <matching skills or none> | Refs: architecture, Code Standards, and Wave 0 checks | Depends: None | Risk: none`
**Files:** Create: `<configs>`, `.github/workflows/ci.yml` | Modify: `<package.json>`
**Interfaces:** Produces: `<project check commands and CI workflow>`
**Steps:**
- [ ] Configure shared Automated standards checks and prove new structural guards with allowed and rejected cases. Run baseline stack proofs with their target environment and expected result. Wire repeatable project checks into `.github/workflows/ci.yml` with the required runtime, services and fixtures.
- [ ] Copy tokens from `docs/design/prototype/tokens.css` (or Tailwind snippet) if UI.
- [ ] Install silently (temp-log; read tail on fail), run the Wave 0 commands locally and verify the CI steps use them. Commit (`chore: init scaffold`) after exit `0`. *(Block Wave 1 until exit `0`.)*

## Wave 1+ — Implementation *(Cohesive per Role; Disjoint Files if Parallel)*

### [ ] `M1-T02`: <Title>
`Role: <active role or inline> | Skills: <matching skills or none> | Refs: <FR/SCR/FLW/CMP + PNG> | Depends: <IDs> | Risk: <none|auth|money|migration|sync|security>`
**Standards:** <Links to applicable Code Standards sections or rows, and existing repo rules where applicable>
`States: populated, loading, empty, filtered-empty, error` *(UI only)*
**Files:** Create: `<paths>` | Modify: `<paths>` | Test: `<paths>`
**Interfaces:** Consumes: `<exact imports>` | Produces: `<exact exports>`
**Steps:**
- **UI handoff** *(if UI)*. `SCR-*` / `FLW-*` / `CMP-*`, [default view](../design/prototype/index.html?screen=SCR-01&state=populated&theme=light), [state view](../design/prototype/index.html?screen=SCR-01&state=filter-open&theme=light), token CSS, reuse primitive/component from ARCHITECTURE.md, and matching desktop/mobile PNG or capture command.
- [ ] RED: write failing test(s) for the behavior (FR/BR/state). Run -> paste failing output. (Skip only: config/scaffold/prototype.)
- [ ] Implement reusing shared layers & locked controls (cite IDs; no prose copy).
- [ ] GREEN: targeted tests and affected checks (<exact commands>) exit `0`. Run any linked compatibility proof and inspect the diff for the task's Review criteria (<evidence>). Record results before the atomic commit.
- [ ] REVIEW (only if `Risk: auth|money|migration|sync|security`): run `app-review` on this task's diff before next task.

## Final Wave — QA & Diff-Scoped Audits
*(1 `e2e-qa` task + 1 `reviewer` task on the milestone diff. Link the applicable Review rules in the reviewer task.)*
```
