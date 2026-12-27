# Milestone & Task Templates

Adapt to approved scope (UI, API, CLI; local DB or backend).

## Decomposition Contract
- **First runnable outcome:** highest-priority E2E flow (`feature` = 1 milestone). Retire risks early (e.g., populated DB upgrade proof).
- **Sizing & seams:** 1 cohesive behavior = 1 atomic commit. Put shared seams (`lockfiles`, `migrations`, `contracts`, `route registries`, `fixtures`, `CI`) in Wave 0 / single-owner tasks so Wave 1+ runs in parallel on disjoint `Files:`.
- **Verification:** one quiet chained command per task/Exit Gate (`typecheck && lint && format:check && test && build`). Walk the User Test Script as a fresh user. Check each capability has a runnable slice and each task has linked requirements, files, prerequisites, a seam owner and observable acceptance. Every changed flow gets a CI-wired test. Headless and brownfield plans carry scoped checks and Wave 0 proofs for affected boundaries.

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
> **Scope**: <approved spec/brief, design handoff if UI, architecture links>
> **Pre-Flight**: <runtime, env vars, services, startup + readiness>

## User Test Script
1. Run `<setup/seed + start>` -> open `<URL / simulator / CLI/API>` with `<input/account>`.
2. <Action> -> <expected screen/response/exit code/data> (`FR-*`, `FLW-*`).
3. <Error/recovery or reload/upgrade> -> <expected result>.

## Milestone Exit Gate
- [ ] `<typecheck>`, `<lint>`, `<format:check>`, `<build>` exit `0`
- [ ] `<unit + integration tests>` pass (incl. `M2+` regressions)
- [ ] CI-wired E2E passes target `FLW-*` (open controls + 0 console/net errors if UI)
- [ ] Visual parity, keyboard, overlay, and state checks vs prototype PNGs *(if UI)*
- [ ] Accessibility (axe 0 serious/critical) & Lighthouse >= `NFR-*` *(if web)*
- [ ] Diff-scoped review (0 CRITICAL, 0 HIGH) & Code Standards verified
- [ ] `README.md` updated, Quickstart verified verbatim, `appctl check all` exit `0`

## Wave 0 — Tooling *(Sequential Barrier — `M1` only)*

### [ ] `M1-T01`: <Scaffold, Tooling & CI>
`Role: inline | Skills: <skills or none> | Refs: ARCHITECTURE, Code Standards | Depends: None | Risk: none`
**Files:** Create: `<configs>`, `.github/workflows/ci.yml` | Modify: `<package.json>`
**Interfaces:** Produces: `<check commands + CI workflow>`
**Steps:**
- [ ] Wire Automated checks (allowed + rejected fixtures), compatibility proofs, CI workflow, `tokens.css` (if UI); install quietly, exit `0`, commit (`chore: init scaffold`).

## Wave 1+ — <Outcome or Proof>

### [ ] `M1-T02`: <Title>
`Role: <role or inline> | Skills: <skills or none> | Refs: <FR/SCR/FLW/CMP + PNG> | Depends: <IDs> | Risk: <none|auth|money|migration|sync|security>`
**Standards:** <Code Standards / repo rules> | `States: populated, loading, empty, filtered-empty, error` *(UI)*
**Files:** Create: `<paths>` | Modify: `<paths>` | Test: `<paths>`
**Interfaces:** Consumes: `<contract>` | Produces: `<signature/schema>`
**Acceptance:** <input/state, action, outcome, failure path, IDs>
**Steps:**
- **UI handoff** *(if UI)*: `SCR/FLW/CMP`, [default](../design/prototype/index.html?screen=SCR-01&state=populated&theme=light), `screens/SCR-01.js`, `tokens.css`, primitive, PNG.
- [ ] RED: test + input + assertion -> `<cmd>` fails for expected reason *(or direct proof for config)*.
- [ ] Implement reusing shared layers & locked controls.
- [ ] GREEN: `<exact commands>` exit `0`; review diff; atomic commit.
- [ ] REVIEW *(if `Risk != none`)*: diff-scoped check before dependents start.
```
