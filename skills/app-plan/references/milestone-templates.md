# Milestone & Task Templates

Adapt example milestones to the approved scope. For headless projects, use API or CLI outcomes and end-to-end checks. For device-only persistence, plan local storage and upgrades. Use existing check commands where available.

## Decompose and sequence

1. **Choose the first useful outcome.** Start with the highest-priority flow that can run through the shipped UI, API, or CLI with a reproducible setup. Walk backward from the result the user expects to see. Include the permissions, persisted state, integrations, and failure handling that make that result valid. Use the approved prototype as the UI handoff. Keep setup and enabling work inside the milestone, with shared bootstrap and baseline proofs in Wave 0. Keep each later milestone runnable with the capabilities already shipped and give it a distinct reason for user feedback. Group coupled changes when either part alone leaves no meaningful outcome. On the feature track, fit the approved change into one milestone with internal waves.
2. **Retire the risks that can change the plan.** Map file responsibilities, shared state, external prerequisites, and producer/consumer boundaries. Put the smallest proof of a high-impact uncertainty before the work that depends on it. For example, prove an upgrade against old data before building flows on the new schema. Use scoped real persistence and integrations in the shipped slice. An approved local adapter or sandbox can make the slice runnable when it exercises the required contract. Name that environment and the proof it supports. If the planned behavior requires an unavailable service, surface the prerequisite and block dependent work. Use fixtures and mocks for focused tests.
3. **Size tasks by a verifiable change.** Each task owns one cohesive behavior, prerequisite proof, or verification deliverable, with concrete write paths and checks that can pass independently at its integration point. Split when a part has its own stable contract, test, and useful review boundary, or when a risk needs a separate proof. Keep a behavior's necessary setup, wiring, tests, and small documentation edits together. Combine steps that share a contract and would otherwise produce transient breakage or repeat setup. Use one atomic commit per writing task. Avoid quotas based on minutes, files, or number of tasks.
4. **Schedule by dependencies.** Give each task explicit `Depends` IDs for its direct prerequisites. Anchor shared contracts, migrations, lockfiles, and app/CI entry points in named owners before starting consumers. Order ready tasks by what unblocks downstream work and reduces costly uncertainty, then by product priority. Group into waves with a reason for each barrier. Mark parallel candidates only when contracts are stable, write paths and test resources are disjoint, and each can verify from the same integrated starting point. Keep a writer and work that depends on its implementation in separate batches. If consumers share a route registry, fixture, or other mutable resource, give it one owner during the batch or serialize those tasks.
5. **Review from both seats.** Walk each User Test Script as a fresh user with reproducible setup, seeded prerequisites, exact actions, and observable results. Include the relevant failure/recovery path and a persistence or upgrade check when scoped. Then walk the task sequence as an implementer. Confirm every dependency exists and precedes its consumer, every shared interface agrees with the producer, and each task can prove its acceptance with the stated commands. Trace the spec to tests and assign the highest-impact missing failure cases to their owning tasks. Use exact signatures, assertions, and fixtures when they prevent ambiguity. Link existing contracts and shared commands instead of repeating them or writing the implementation into the plan.

Check that every applicable Exit Gate has an owner and runnable proof. If a feature repo lacks CI or a runner required by the Exit Gate, plan the smallest compatible setup as a prerequisite and surface it at the Plan gate. If scope or access prevents that setup, identify the blocked check there. For a changed browser flow, plan a committed browser test through the shipped controls. HTTP tests can cover the API, and the manual script gives the user a separate way to verify the full interaction.

For example, a shopping-list milestone can let a user add an item twice and see one row, then check it and reload to verify persistence. Plan the user-scoped storage and behavior before wiring the UI to consume it, and exercise the shipped flow with an E2E test. If purchase also has independent product value, a later full-track milestone can let the user enter quantity and expiry and verify the pantry update and list removal, including rollback on failure. For a single feature milestone, keep both outcomes in its manual script and use task dependencies to order them.

## 1. `docs/tasks/INDEX.md`

```markdown
# Milestone Roadmap — <Project Name>

> **Active Milestone**: `M1` | **Executor**: `app-execute`

| Milestone | File | User-Testable Outcome | Pre-Flight | Status | Progress |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `M1` | [M1-first-flow.md](./M1-first-flow.md) | First complete flow with scoped persistence and integrations | Required local services | `pending` | `0/N` |
| `M2` | [M2-next-flow.md](./M2-next-flow.md) | Next prioritized complete flow | As scoped | `pending` | `0/N` |

## Traceability (0 Uncovered Allowed)
Verify with `node .agents/bin/appctl.mjs check ids`.
`FR-*`/`BR-*`/`NFR-*`: `100%` | `SCR-*`/`FLW-*`: `100%` | `CMP-*`: `100%`

## Feedback Loop
Append post-milestone tweaks as `M<n>-FIX-01` inside `M<n>-<slug>.md`, verify, back-sync `docs/` if spec/UX changed, mark `user_approved`, advance `Active Milestone`.
```

## 2. `docs/tasks/M<n>-<slug>.md`

```markdown
# M<n>: <Title>

> **Status**: `pending` | **Depends On**: <required milestone IDs or None> | **Branch**: `m<n>-<slug>`
> **Goal**: <1-2 sentences: runnable, user-testable outcome.>
> **Scope**: <approved spec or feature brief, design handoff if UI, shared architecture and constraints>
> **Pre-Flight**: <required runtime, env var names, services, startup commands and readiness checks>

## User Test Script
1. Run `<setup/seed and dev commands>` -> open `<URL / simulator>` or invoke `<API/CLI entry point>` with `<test input/account>`.
2. <Action> -> <specific screen, response, exit code, or data change> (`FR-*`, `FLW-*`).
3. <Relevant error/recovery or reload/restart/upgrade action> -> <expected result>. <Reset instructions if needed.>

## Milestone Exit Gate
- [ ] Full `<typecheck>`, `<lint>`, `<format:check>`, `<build>` exit `0` (quiet logs; once)
- [ ] `<unit + integration tests>` pass (incl. `M2+` regressions)
- [ ] Committed E2E tests pass target `FLW-*` and run in CI. Cover open controls and console/network errors for UI, or exercise the API/CLI entry points for headless projects.
- [ ] Visual parity, keyboard, overlay and state behavior checked against linked PNGs and prototype views *(if UI)*
- [ ] Accessibility (axe 0 serious/critical) & Lighthouse >= `NFR-*` threshold *(if web)*
- [ ] Diff-scoped review (0 CRITICAL, 0 HIGH)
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

## Wave 1+ — <Outcome or prerequisite proof>

<Required inputs and integration order. Identify any parallel candidates and their common starting point.>

### [ ] `M1-T02`: <Title>
`Role: <active role or inline> | Skills: <matching skills or none> | Refs: <FR/SCR/FLW/CMP + PNG> | Depends: <IDs> | Risk: <none|auth|money|migration|sync|security>`
**Standards:** <Links to applicable Code Standards sections or rows, and existing repo rules where applicable>
`States: populated, loading, empty, filtered-empty, error` *(UI only)*
**Files:** Create: `<paths>` | Modify: `<paths>` | Test: `<paths>`
**Interfaces:** Consumes: `<linked contract or producer task>` | Produces: `<signature, API shape, schema or other boundary and consumer IDs, where applicable>`
**Acceptance:** <input or starting state, action, observable result, relevant failure handling and requirement IDs>
**Steps:**
- **UI handoff** *(if UI)*. `SCR-*` / `FLW-*` / `CMP-*`, [default view](../design/prototype/index.html?screen=SCR-01&state=populated&theme=light), [state view](../design/prototype/index.html?screen=SCR-01&state=filter-open&theme=light), token CSS, reuse primitive/component from ARCHITECTURE.md, and matching desktop/mobile PNG or capture command.
- [ ] RED: name the test, setup/input and assertion. Run `<exact command>` and observe `<expected failure for the missing behavior>`. For config/scaffold/prototype work without a behavioral RED, state the direct proof instead.
- [ ] Implement reusing shared layers & locked controls (cite IDs; no prose copy).
- [ ] GREEN: targeted tests and affected checks (<exact commands>) exit `0`. Run any linked compatibility proof and inspect the diff for the task's Review criteria (<evidence>). Record results before the atomic commit.
- [ ] REVIEW (if `Risk: auth|money|migration|sync|security`): check acceptance and quality on this task's diff before downstream work. Use the applicable review skill.

## Final Wave — QA & Diff-Scoped Audits
*(Assign committed E2E coverage to the flow task or a dependent QA task. Plan exit checks and diff review against the integrated branch, with applicable review rules.)*
```
