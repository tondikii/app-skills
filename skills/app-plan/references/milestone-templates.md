# Milestone & Task Templates

Adapt to approved scope (UI, API, or CLI; local DB or backend).

## Decomposition Contract
- **First runnable outcome:** start with the highest-priority end-to-end flow including authz, persistence, and failure handling. Feature track fits one milestone with internal waves.
- **Retire risky unknowns early:** run minimal proofs (e.g., upgrade against populated prior DB fixture) before dependent tasks.
- **Task sizing:** one cohesive, independently verifiable behavior per task with an atomic commit (no artificial minute/file quotas).
- **Dependencies & ownership:** explicit `Depends` IDs; single owner for lockfiles, migrations, route registries, shared fixtures, and CI. Mark tasks parallel only when contracts are stable and write paths/resources are disjoint.
- **Wave 0 (M1 only):** hard sequential gate for scaffold, shared Automated checks (with allowed + rejected proof), baseline compatibility checks, tokens copy, and `.github/workflows/ci.yml`.
- **Two-seat walkthrough:** verify the User Test Script as a fresh user (setup, action, error/recovery, reload/upgrade), then verify every dependency precedes its consumer and commands prove acceptance.
- **Exit readiness:** every changed flow needs a CI-wired test and an owner for every Exit Gate row (missing runner/CI surfaces at the Plan gate).

## 1. `docs/tasks/INDEX.md`

```markdown
# Milestone Roadmap — <Project Name>

> **Active Milestone**: `M1` | **Executor**: `app-execute`

| Milestone | File | User-Testable Outcome | Pre-Flight | Status | Progress |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `M1` | [M1-first-flow.md](./M1-first-flow.md) | First complete flow | Required services | `pending` | `0/N` |

## Traceability (0 Uncovered Allowed)
Verify with `node .agents/bin/appctl.mjs check ids`.
`FR-*`/`BR-*`/`NFR-*`: `100%` | `SCR-*`/`FLW-*`: `100%` | `CMP-*`: `100%`

## Feedback Loop
Append post-milestone tweaks as `M<n>-FIX-01`, verify, back-sync `docs/`, mark `user_approved`, advance `Active Milestone`.
```

## 2. `docs/tasks/M<n>-<slug>.md`

```markdown
# M<n>: <Title>

> **Status**: `pending` | **Depends On**: <IDs or None> | **Branch**: `m<n>-<slug>`
> **Goal**: <1-2 sentences: runnable, user-testable outcome.>
> **Scope**: <approved spec or feature brief, design handoff if UI, architecture links>
> **Pre-Flight**: <runtime, env vars, services, startup + readiness checks>

## User Test Script
1. Run `<setup/seed + start>` -> open `<URL / simulator / CLI/API>` with `<input/account>`.
2. <Action> -> <expected screen/response/exit code/data> (`FR-*`, `FLW-*`).
3. <Error/recovery or reload/upgrade> -> <expected result>.

## Milestone Exit Gate
- [ ] `<typecheck>`, `<lint>`, `<format:check>`, `<build>` exit `0`
- [ ] `<unit + integration tests>` pass (incl. `M2+` regressions)
- [ ] Committed CI-wired E2E passes target `FLW-*` (open controls + 0 console/net errors if UI)
- [ ] Visual parity, keyboard, overlay, and state checks vs prototype PNGs *(if UI)*
- [ ] Accessibility (axe 0 serious/critical) & Lighthouse >= `NFR-*` *(if web)*
- [ ] Diff-scoped review (0 CRITICAL, 0 HIGH) & Code Standards verified (automated + review rules)
- [ ] `README.md` updated, Quickstart verified verbatim, `appctl check all` exit `0`

## Wave 0 — Tooling *(Sequential Barrier — `M1` only)*

### [ ] `M1-T01`: <Scaffold, Tooling & CI>
`Role: inline | Skills: <skills or none> | Refs: ARCHITECTURE, Code Standards | Depends: None | Risk: none`
**Files:** Create: `<configs>`, `.github/workflows/ci.yml` | Modify: `<package.json>`
**Interfaces:** Produces: `<check commands + CI workflow>`
**Steps:**
- [ ] Configure shared Automated checks (prove allowed + rejected cases), run baseline compatibility proofs, wire `.github/workflows/ci.yml`, copy `tokens.css` (if UI), install quietly, verify exit `0`, commit (`chore: init scaffold`).

## Wave 1+ — <Outcome or Proof>

### [ ] `M1-T02`: <Title>
`Role: <role or inline> | Skills: <skills or none> | Refs: <FR/SCR/FLW/CMP + PNG> | Depends: <IDs> | Risk: <none|auth|money|migration|sync|security>`
**Standards:** <links to Code Standards rows / repo rules> | `States: populated, loading, empty, filtered-empty, error` *(UI)*
**Files:** Create: `<paths>` | Modify: `<paths>` | Test: `<paths>`
**Interfaces:** Consumes: `<contract>` | Produces: `<signature/schema>`
**Acceptance:** <input/state, action, observable outcome, failure path, IDs>
**Steps:**
- **UI handoff** *(if UI)*: `SCR/FLW/CMP`, [default](../design/prototype/index.html?screen=SCR-01&state=populated&theme=light), [state](../design/prototype/index.html?screen=SCR-01&state=filter-open&theme=light), `screens/SCR-01.js`, `tokens.css`/`.json`, primitive, PNG.
- [ ] RED: test + input + assertion -> `<cmd>` fails for expected reason *(or direct proof for config/scaffold)*.
- [ ] Implement reusing shared layers & locked controls.
- [ ] GREEN: `<exact commands>` exit `0`; inspect diff against Review criteria; atomic commit.
- [ ] REVIEW *(if `Risk != none`)*: diff-scoped check before dependents start.
```
