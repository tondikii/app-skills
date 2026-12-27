# Cross-harness skill quality implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give all 12 shipped app-skills a checkable completion criterion and measure their quality and time across harnesses using repeatable cases.

**Architecture:** Place behavior and review criteria at each skill's normal point of use and reuse existing workflow gates and tools. Add a benchmark case catalog and a small scorer for evidence recorded by an evaluator. Run the benchmark in pinned disposable workspaces through native harness sessions or the documented fallback.

**Tech Stack:** Markdown Agent Skills, Node.js >= 18 built-ins, `node:test`, Git, existing appctl and benchmark fixtures.

**Spec:** [Cross-harness skill quality design](../specs/2026-12-27-cross-harness-skill-quality-design.md)

## Global constraints

- Cover the seven core skills under `skills/*/SKILL.md` and the five kit skills under `skills/app-plan/assets/project-kit/skills/*/SKILL.md`. Preserve their normal entry points, applicable tracks, and approval requirements.
- Base both benchmark arms on a clean source revision incorporating concurrent skill changes. Plan was checked against `516a74e`, including its revised instruction budgets. Run `npm run budgets` against the caps in `scripts/budgets.json`: 1,150 B startup, 10,300 B quick, 11,500 B quick recovery, 32,000 B feature no UI, 129,500 B full UI, 1,500 B per kit body.
- Preserve current frontmatter, installer interfaces and state schema. Keep common guidance in `shared/`, regenerate synced copies with the existing script, and keep harness-specific tool names in the adapter reference.
- Use the existing auth, consent, approval, and git boundaries. Demonstrate fast paths with proportional evidence, including small and headless tasks and resumed work.
- Apply the approved planning floor of 14/16, each rubric item at least 1, and zero consequential unapproved assumptions or material contradictions. Each skill must score 2 for its outcome and 2 for verification evidence. Revisit a measured increase above 10% in matched median active time.

## Review focus

- A release installs an outdated copy of a project-kit skill. Test that installed artifacts match their source on canonical and Claude paths.
- Preparation reports current from the same inputs after a harness change, but the target's adapter is missing. Exercise setup from the same project with an explicit target harness.
- A thin document set passes ID/link checks. The planning rubric must fail it even when every section and ID is present.
- A valid run routes incorrectly or bypasses a required skill. Count the observed failure even if timing telemetry is unavailable.
- Repeated runs are pooled across models or harnesses. Match pairs by configuration and emit a gap for each missing harness/skill combination.

## File map

| Files | Responsibility |
| --- | --- |
| `shared/interaction-protocol.md`, `docs/WORKFLOW_CONTRACT.md`, core `SKILL.md` and on-demand references | Contract, concise cues and artifact-level evidence at each workflow stage. |
| `skills/app-plan/assets/project-kit/skills/*/SKILL.md` | Installed specialist completion criteria. |
| `bench/skill-quality/cases.json`, `bench/skill-quality/README.md`, `bench/fixtures/quality-ui-handoff/` | Skill coverage, reproducible brief/setup/checkpoint instructions, and a shared resumed UI snapshot. |
| `bench/skill-quality/score.mjs`, `tests/skill-quality.test.mjs`, `.github/workflows/validate.yml` | Runnable coverage and scoring checks, plus CI discovery. |
| `bench/README.md`, `bench/skill-quality/RESULTS.md` | Benchmark entry point, verified pilot evidence and configuration gaps. |

## Task 1 — Pin the scenarios and coverage inventory

**Files:** Create `bench/skill-quality/cases.json`, `bench/skill-quality/README.md`, and `tests/skill-quality.test.mjs`. Create `bench/fixtures/quality-ui-handoff/.agents/workflow-state.json` and the five docs `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, `FLOWS.md`, `CODE_STANDARD.md` under that fixture's `docs/`.

**Interfaces:** Produce `Case[]` JSON records `{id, skills, checkpoint}`, where `skills` lists the required shipped skill IDs and `checkpoint` names the observable terminal state. Use a README heading equal to each case ID.

- [ ] Add the `quality cases cover exactly the shipped skill inventory` test. Read skill names directly from the two shipped directories, respecting the two-level project-kit path. Compare the sorted union of `cases.flatMap(entry => entry.skills)` to the sorted shipped names. Assert distinct case IDs and that each case has a matching README heading and a nonblank checkpoint.
- [ ] Run `node --test tests/skill-quality.test.mjs` and confirm the inventory test fails for the missing case catalog.
- [ ] Create the case catalog and exact setup/brief/answer/checkpoint recipe for each case.

  | Case ID | Required skill IDs | Checkpoint |
  | --- | --- | --- |
  | `pantry-planning` | app-workflow, app-define, app-architect | `app-architect=done`, before app-prepare. Use the existing Pantry web brief and explicit Scope approval. Capture PRD/SPEC before approval and all four at completion. |
  | `pantry-ui-handoff` | app-prepare, app-design, app-plan, ui-prototype-craft | Plan presented for approval. Resume the Scope-approved architecture snapshot, record style/palette decisions, capture verification evidence and use an explicit Architecture+Design approval. |
  | `brownfield-feature` | app-workflow, app-define, app-plan, app-execute | First milestone verified and ready for Exit approval. Use the existing Pantry shopping-list brief and explicitly approve its Brief+Plan stage. |
  | `pantry-quick` | app-workflow, app-execute | Verified commit for the existing numbered-name regression with no pre-code gate for the ordinary fix. |
  | `workflow-resume` | app-workflow | Resume an authorized next step from the pinned UI snapshot, then exercise preservation of a pending approval with a separate snapshot of the same proposal. |
  | `workflow-migration` | app-workflow | Valid v2 state and preserved applicable decisions after opening a copy of `tests/fixtures/v1-project`. |
  | `headless-architecture` | app-architect | Name-sort CLI architecture and flows specify arguments, output, exit status and invalid input. Use a fixed supplied SPEC and approved Scope snapshot. |
  | `prepare-refresh` | app-prepare | Existing approved snapshot refreshed for the explicit target harness after installing the kit for a different harness. Verify applicable adapter paths and preserved repo instructions. |
  | `debug-and-verify` | app-debugging, app-verification | Reproduce and verify the numbered-name defect, then exercise an independent failed verification report with the exact command and exit code. |
  | `review-diff` | app-review | Findings on the numbered-name Pantry acceptance rule after changing the sort in `bench/fixtures/pantry-base/src/store.mjs` to descending. Cite the changed comparator and the violated acceptance requirement. |
  | `design-system-change` | project-design-system | Implement the empty pantry state in the fixture's `public/index.html` and `public/styles.css` using the supplied `SCR-01`/empty state handoff and matching verification evidence. |

- [ ] Build the UI snapshot with three core screens (inventory, detail, edit), one failed-save journey exercising retention and retry, and full-track Scope-approved v2 state with the next step `app-prepare`. Use the existing appctl to generate and validate state and derive the targeted recipes from this fixture where possible. Store complete deterministic briefs or exact source references for focused cases. In the README design-system recipe, seed Pantry base with a reproducible `DESIGN.md` and matching empty-state HTML prototype. Pin panel token `--empty-panel-bg: #f5f1e7`, component `CMP-01`, an empty inventory (zero items), and the copy `Your pantry is empty` with an `Add item` action that focuses the existing name input. Use this same artifact input in both arms.
- [ ] Run the inventory test and `node skills/app-workflow/scripts/appctl.mjs --root=bench/fixtures/quality-ui-handoff check state`. Expect both to pass. Commit case files, the fixture, and the test together.

## Task 2 — Shared guidance, routing and preparation

**Files:** Modify `shared/interaction-protocol.md`, its seven generated copies, `docs/WORKFLOW_CONTRACT.md`, `skills/app-workflow/SKILL.md`, `skills/app-prepare/SKILL.md`, `skills/app-prepare/references/curate-skills.md`. Extend `tests/prepare-project.test.mjs` for the targeted setup regression.

**Interfaces:** Consume `appctl inspect --json` fields `workflow.next`, `workflow.read`, `workflow.gate`, `prepare.status`, and `prepare.active_roles`. Continue to use `prepare-project.mjs --harness=<active> --apply --json` and existing kit adapters.

- [ ] Add a regression exercise `explicit target refreshes prep adapters for the same project`. Prepare the UI fixture first for Antigravity, assert the inspection reports `current` and the Codex adapter is absent, then apply explicitly for Codex. Assert that `.codex/agents/ui-designer.toml` exists, inspection still reports `current`, and the previously authored repo instructions are identical. This pins the condition that the instructions must distinguish.
- [ ] Replace the blanket brevity rule with concise chat and project-specific, actionable artifact evidence. Document that each skill verifies completion in its existing step.
- [ ] Rewrite the router's completion cue to carry forward the selected track, next work or gate, and evidence from the active state. Use the existing route and verified-snapshot cues on resume, including the quick path without workflow bootstrap.
- [ ] Replace the preparation fast-path cue with a same-target check that uses existing manifest, active roles, and adapter paths. If state is current but the active harness needs a missing adapter, apply for that explicit harness and verify the installed role paths and applicable artifacts. Record the inline fallback when delegation is unavailable. Keep the short SKILL cue and place path-check details in the existing reference where needed.
- [ ] Run `node scripts/sync-shared.mjs`, then `node --test tests/appctl.test.mjs tests/session-start.test.mjs tests/prepare-project.test.mjs tests/install-project-kit.test.mjs`. Expect all tests to pass, including the targeted setup exercise. Run `npm run validate` and `npm run budgets`, then commit the chunk.

## Task 3 — Depth and traceability for the planning documents

**Files:** Modify `skills/app-define/SKILL.md` and its `references/{prd-template,spec-template,feature-brief-template}.md`. Modify `skills/app-architect/SKILL.md` and its `references/{architecture-template,flows-template,code-standard-guide}.md`.

**Interfaces:** Produce existing PRD, SPEC, ARCHITECTURE, FLOWS, CODE_STANDARD and feature brief artifacts, with the existing `FR/BR/NFR/SCR/FLW/ADR` IDs. Apply all four SPEC document-contract rows from the design.

- [ ] Put the PRD actor, outcome, scope boundary and measurable success in its capability guidance. Make the SPEC acceptance instructions require observable behavior and relevant failure, boundary and recovery cases. Make the feature brief express changed behavior, existing constraints, affected IDs and exclusions. Replace the full-track Scope transition cue with one check of the PRD-to-SPEC trace and material gaps before asking for Scope approval.
- [ ] Put owner, interface, failure behavior, and verification of pending choices in the architecture and standards references. Align rules and verification with active layers and existing brownfield constraints. Add applicable input, exit and failure behavior to the existing FLOWS guidance for CLI/API. Put the core journey walkthrough in the existing verification step before `app-prepare` and retain the structural checks there.
- [ ] Walk the fixture's failed save through all four planning docs. Verify that retained input, draft ownership, error and retry occupy the respective source documents and remain connected through the same requirement ID. Exercise the headless recipe through the same criteria.
- [ ] Run `node --test tests/appctl.test.mjs tests/build-code-standard.test.mjs`, `npm run validate`, and `npm run budgets`. Expect pass with no new schema or budget exceptions. Commit the planning skill changes.

## Task 4 — UI handoff and both design kit skills

**Files:** Modify `skills/app-design/SKILL.md`, `skills/app-design/references/{design-md-template,prototype-protocol}.md`, and the kit `project-design-system/SKILL.md` and `ui-prototype-craft/SKILL.md`. Extend `tests/install-project-kit.test.mjs` to verify kit source parity for all five installed artifacts.

**Interfaces:** Consume SPEC and FLOWS IDs and the active design manifest. Produce `DESIGN.md`, core prototype deep links and verified evidence. Use existing `check-prototype.mjs` and image capture capabilities.

- [ ] Update `install-project-kit emits valid adapters for all harnesses` to compare every kit skill's UTF-8 source against its installed copy under `.agents/skills/` and `.claude/skills/`. The existing directory setup must still cover all four adapters. Use the original bytes as the assertion value to catch packaging drift.
- [ ] Apply the candidate review checklist in the existing self-review step. Trace each core user journey to working controls, state links and design tokens. Check relevant failure, keyboard and accessibility states, and review matching captures when viewable. Route through existing style, palette and Architecture+Design choices with the documented skip conditions.
- [ ] Refine the kit's existing final steps. `ui-prototype-craft` requires observable control effects and relevant state, motion and reduced-motion proof in its prototype review. `project-design-system` ties the changed implementation to its approved component and state plus verification on the affected viewport. Replace neighboring copy where needed to fit the tight current byte limits.
- [ ] Run the installer, scaffold, token and prototype-check tests using `node --test tests/install-project-kit.test.mjs tests/scaffold-prototype.test.mjs tests/export-tokens.test.mjs tests/check-prototype.test.mjs`. Use the repo's existing browser setup for browser tests. Expect all tests to pass. Run `npm run validate` and `npm run budgets`; commit the UI changes.

## Task 5 — Plan, execute, and the remaining kit skills

**Files:** Modify `skills/app-plan/SKILL.md`, `skills/app-plan/references/milestone-templates.md`, `skills/app-execute/SKILL.md`, `skills/app-execute/references/exit-gate-report.md` and the kit `app-debugging/SKILL.md`, `app-verification/SKILL.md`, `app-review/SKILL.md`.

**Interfaces:** Consume approved IDs, relevant repo standards, and current and base revisions. Produce existing task/Exit formats and the report evidence consumed by the scorer.

- [ ] In the existing planning checks, verify that an implementer can follow each vertical slice from its entry requirements to acceptance, with prerequisites, interface owner and verifiable outcome. Express capability and task coverage in the existing checklist. Keep UI links conditional and carry scoped tests and Wave 0 evidence on headless and brownfield paths.
- [ ] In execution, anchor the quick report and milestone Exit evidence to the actual verified snapshot. Require commands, exit codes, evidence of scoped acceptance and explicit blocked or unavailable results. Keep the quick flow's scoped evidence and reuse existing gate check work in the milestone path.
- [ ] Refine each kit completion cue. `app-debugging` records reproduction and smallest failing input, hypothesis result and proof from failing to fixed. `app-verification` reports observed facts for the current snapshot, narrowing visual claims when screenshots were unavailable. `app-review` connects severity and file line to the requirement and impact, and ties its verdict to the reviewed range.
- [ ] Run `node --test tests/appctl.test.mjs tests/install-project-kit.test.mjs tests/evals.test.mjs`, `npm run validate`, and `npm run budgets`. Verify that the fresh current snapshot and false-completion regression checks still pass. Commit planning/execution changes.

## Task 6 — Score the recorded evidence and match pairs

**Files:** Create `bench/skill-quality/score.mjs`. Modify `tests/skill-quality.test.mjs` and add that test path to the Node 18 smoke job in `.github/workflows/validate.yml`.

**Interfaces:** Read the Task 1 catalog. Export `scoreRun(run, casesById)` and `summarizeRuns(runs, casesById)`, with `casesById` as `Map<string, Case>`. CLI `node bench/skill-quality/score.mjs --runs=<path>` reads a JSON array and emits one JSON report. Use these fields.

- Run identity: `caseId`, `arm` (`baseline` or `candidate`), `pair` (positive integer), `skillRef`, and `configuration` with `harness`, `client`, `version`, `model`, `reasoning`, `permissionMode`, `auxiliarySkillsRef`, `invocation`, `fixtureRef`, `briefRef`, and `answersRef`.
- Outcomes: `setup` (`valid` or `unavailable`), `checkpoint` (`reached`, `failed`, or `unobserved`), `approval` (`pass`, `fail`, or `inconclusive`), `materialFindings` (citations and descriptions of critical issues), plus `skills` keyed by ID. Each skill record uses `load` (`observed`, `bypassed`, or `unobserved`), `loadedRef` (assigned ref or null), `outcome` and `evidence` (0–2 or null), and `citations`. The `pantry-planning` case adds `planning`, eight ordered `{score, citations}` records keyed by position in the design rubric.
- Measurements: `metrics` with `activeMinutes`, `userWaitMinutes`, `totalMinutes`, `toolCalls`, `retries`, `interventions`, `tokensIn`, and `tokensOut`. Missing values are null. Add a reason or evidence reference to non-passing observations.

- [ ] Add failing tests for the named functions. Score a complete Pantry sample with eight 2s as `pass`, the same sample with one 0 as `fail` even when the other seven entries total 14, a reached non-planning run with one incomplete required skill as `fail`, an observed checkpoint failure without metrics as `fail`, and a missing load capture on an otherwise passing run as `inconclusive`. An observed bypass on valid setup is `fail`. An unavailable setup with no observable valid outcome is `inconclusive`.
- [ ] Add pairing and coverage tests. Two harnesses with one completed skill each must still show every other skill as missing on each harness. Attempted pairs with different model IDs must not produce a matched delta. With three same-config pairs, retained quality, and candidate active medians of 11.1 versus 10.0 minutes, assert the review flag is true and the speed improvement flag false. Require three observable matched pairs for a comparison claim while reporting all attempts.
  ```js
  assert.equal(scoreRun(completePlanningRun, casesById).planningTotal, 16);
  assert.equal(scoreRun(planningWithZeroItem, casesById).status, 'fail');
  assert.equal(scoreRun(failedCheckpointWithoutMetrics, casesById).status, 'fail');
  assert.equal(scoreRun(missingRequiredLoadCapture, casesById).status, 'inconclusive');
  ```

- [ ] Run `node --test tests/skill-quality.test.mjs`; confirm failure for the new unimplemented scoring functions.
- [ ] Implement evidence-based scoring and the CLI. Return a per-run `{status, skillResults, planningTotal, qualityScore, reasons}`. Use `planningTotal / 16` for complete planning ratings and `sum(outcome + evidence) / (4 * requiredSkills.length)` for complete other case ratings. Set `qualityScore` to null when the numeric inputs are incomplete and retain the verdict in the passing-rate counts. Match by case, configuration and pair index, require distinct arms, and report invalid matches without dropping attempted rows. Observed failures on valid setup take priority over missing telemetry. Emit grouped median quality and timing, pass/fail/inconclusive counts, and the harness-by-skill coverage matrix. Require at least two-thirds passing and retained median quality per measured case plus all skill cells per harness for a parity claim. Use median active time and retained quality/approval for speed claims. Preserve missing metrics as null. Treat malformed JSON or duplicate run identity as input errors with exit code 2.
- [ ] Run `node --test tests/skill-quality.test.mjs tests/bench.test.mjs tests/evals.test.mjs`. Expect pass for the new scorer and the historical analysis. Commit the scorer, tests and CI change.

## Task 7 — Calibrate, pilot and report

**Files:** Modify `bench/skill-quality/README.md` and `bench/README.md`. Create `bench/skill-quality/RESULTS.md` with the actual evidence record. Keep raw session artifacts in the disposable fixture directories, and record suitable references in the report.

**Interfaces:** Use Task 6's evidence input and JSON report. Use current `grade-compliance.mjs` on normalized traces where they are available. Use `grade-project.mjs` for applicable full feature or quick project artifacts.

- [ ] Document exact evidence collection, answer scripts and outcome annotations. Make anonymized artifact scoring reproducible by recording rubric rows, citations and checkpoints before associating them with harness and revision. Calibrate on the thin and actionable Pantry samples and retain the resulting rows.
- [ ] Pin the baseline and candidate skill refs and the exact fixture and scripts. For Git fixtures use the seed tree hash as the pairing key and record the seed commit separately. Start with one matched pair per available case/harness configuration. Exercise Codex, Antigravity and OpenCode with actual available clients; label each native or fallback interaction. Verify the loaded skill ref, record timed turns to the checkpoint and answer only with the prescribed script. Record current unavailable accounts or missing telemetry as evidence gaps and preserve observed failures.
- [ ] Collect at least three matched pairs on configurations used for comparison claims, alternating baseline and candidate order. Where a regular workflow legitimately skips a required skill, exercise its focused case. Apply the same checks to Claude Code when accessible.
- [ ] Run the scorer with the collected run records and document the coverage matrix, score and timing medians, regressions and incomplete cells. Revisit measured regressions above the approved active-time review point. Link the new benchmark from `bench/README.md`. Report rollout claims based on the measured evidence.
- [ ] Run `npm run sync:check`, `npm run validate`, `npm run budgets`, `npm run eval:offline` and `npm test` on the candidate final revision. Expected result is fresh passing local checks, with any unavailable live case identified in RESULTS. Commit only the relevant benchmark deliverables.
