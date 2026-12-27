# Skill output quality across harnesses

Date: 2026-12-27

Status: Proposed revised scope

## Intent and scope

Make every skill shipped by app-skills consistently useful across harnesses. The reported gap is that Codex produces thinner planning documents than Antigravity and OpenCode with models of comparable capability. Planning has the most detailed initial rubric. The same approach applies to setup, design, implementation, and verification.

The scope is all 12 shipped skills: the seven core workflow skills and the five installed project-kit skills. Every skill gets a quality criterion in its entry point or the reference it directs agents to use, plus a benchmark case and observable verification. Apply criteria in existing steps, with effort proportional to the task, risk, and selected track. Use shared criteria across harnesses and the available native interactions or documented fallback.

Today, the [interaction protocol](../../../shared/interaction-protocol.md) asks for concise docs. The [define skill](../../../skills/app-define/SKILL.md) asks for complete PRD-to-requirement coverage, and the [architect skill](../../../skills/app-architect/SKILL.md) asks for requirement-to-flow coverage. The [flow coverage check](../../../skills/app-workflow/scripts/appctl.mjs) counts ID references. A document can satisfy that check while leaving behavior or recovery paths underspecified. The recorded [benchmark results](../../../bench/RESULTS.md) use a quick bugfix and leave this document-quality gap unmeasured.

## Approaches

1. **Shared content and behavior criteria, review, and benchmark.** Put project-specific completion criteria in existing skill steps and references. Use the same evidence criteria in Codex, Antigravity, and OpenCode. A short review pass takes time, so measure its net effect and keep the instruction footprint within the project budgets. The requester selected this approach and extended it to every shipped skill.
2. **Examples as the primary instruction.** Give all harnesses reference artifacts and interaction transcripts. Examples communicate expected depth quickly. Agents still need to infer which details apply to another project or workflow, and complete examples add context. Use compact examples to calibrate the rubric.

## Coverage across all 12 skills

| Skill | Required completion evidence | Exercise |
| --- | --- | --- |
| `app-workflow` | Select the track from the request and repo state, identify the next step and reason, and resume the actual pending work or approval. Verify that resume and migration preserve valid decisions and gate evidence. | Full, feature and quick routing, with focused resume and v1-migration cases. |
| `app-define` | Produce PRD and SPEC with the evidence below. A brownfield brief captures scoped behavior, affected requirements, exclusions and observable acceptance while linking existing constraints. | Pantry planning and brownfield feature brief. |
| `app-architect` | Produce ARCHITECTURE and FLOWS with the evidence below. Align the applicable CODE_STANDARD rules and enforcement with chosen boundaries and existing repo conventions. | Pantry planning and a headless CLI or API case. |
| `app-prepare` | Produce a usable skill manifest and roster aligned with project scope, phases, risks and host capabilities. Exercise what the target can actually consume. Verify supported install paths and reuse or refresh when inputs change. | UI handoff and focused checks of current, stale, and missing prep on supported adapters. |
| `app-design` | Deliver DESIGN.md decisions and tokens, a prototype with linked screens and states, and recorded accessibility, interaction and visual checks. Show how core journeys handle applicable loading, empty, error and recovery states. | Core UI handoff, with style/palette decision and supplied-reference cases and headless routing covered where applicable. |
| `app-plan` | Deliver dependency-ordered, runnable milestone slices. Link each task to the applicable requirements, files, interfaces, and observable acceptance, and give the commands or evidence required at execution. Show a user test journey and the checks needed in Wave 0. | Greenfield planning handoff and brownfield change plan. |
| `app-execute` | Deliver a verified change with scope and git state tied to the correct track. Demonstrate the bug or milestone behavior, cover affected regressions, and report verification evidence for the final snapshot. | Pantry quick fix and one brownfield milestone through Exit Gate. |
| `app-debugging` | Show the reproduced symptom and the smallest useful reproduction. Test the root-cause hypothesis, show the regression check failing for the intended reason, then verify the fix and affected behavior. Surface evidence when reproduction or recovery stops. | Seeded quick regression and a focused diagnosis case when workflow evidence is missing. |
| `app-verification` | Tie commands, exit codes and outcomes to the current artifact or git snapshot. Support visual claims with reviewed captures, and report failed, blocked or unavailable checks accurately. | Quick fix or milestone completion and a focused check with a failed command. |
| `app-review` | Review the actual change against its acceptance and repository boundaries. Cite concrete findings by severity and file line, state the impact and fix, and tie a clean verdict to the reviewed range. | Milestone review and an authored diff with a known functional defect. |
| `project-design-system` | Trace the target screen, tokens and locked components from the design handoff to the changed behavior. Demonstrate relevant states, keyboard or accessibility checks, and parity evidence. | UI handoff and a focused production UI change using a pinned design. |
| `ui-prototype-craft` | Show a functional core prototype with consistent hierarchy and tokens, relevant controls and states, reduced-motion behavior, and reviewed prototype evidence. | UI handoff or a focused core prototype change. |

For the project kit, exercise the installed copy through a normal project workflow when its trigger applies. Use a direct focused case if the normal run cannot demonstrate a specific skill. Count evidence for a skill when the run shows that it was loaded and its own outcome can be inspected. A legitimate skip in one scenario calls for a different scenario to demonstrate that skill. Keep a maintained mapping from the shipped skill inventory to its rubric and cases. Compare the mapping to both shipped directories during validation so a partial rollout cannot count as all-skill coverage.

## Planning document contract

Keep conversational summaries brief. Put implementable detail in the generated artifacts, with one owner for each decision and links to it from downstream documents. Ground statements in the brief, approved decisions, discovered constraints or identified assumptions. Give a short reason for inapplicable detail. Use the existing approval workflow for consequential open decisions.

| Document | Required evidence at handoff |
| --- | --- |
| PRD | Each V1 capability identifies actor, problem, intended outcome, and boundary. Main journeys, measurable success, assumptions, and deferred scope are explicit. |
| SPEC | Every V1 capability maps to requirements with preconditions, observable behavior and testable acceptance. Relevant failures, permissions, data lifecycle, invariants and non-functional requirements have concrete examples or verification steps. |
| ARCHITECTURE | Active layers and consequential choices link to requirements. Specify ownership, validation, persistence and access boundaries with failure and lifecycle behavior for critical seams. Assign verification of consequential assumptions to Wave 0 or a named task. |
| FLOWS | Every requirement maps to an actual surface and journey. Core journeys specify entry, action, outcome, relevant states and recovery. Headless journeys specify inputs, outputs and observable failures. Identify what to verify. |

For example, if Pantry must preserve an item's details after a failed save, SPEC makes draft retention observable and testable. ARCHITECTURE assigns the draft's owner and defines how a save failure reaches the client. FLOWS describes the visible error, retained values, and retry outcome. DESIGN and the task plan carry that state into the prototype and verification steps.

## Workflow integration

- Put a compact completion check at each skill's point of use. Expand the existing reference when the evidence needs a template or example. Use shared interaction text for cross-cutting rules and the existing adapter reference for harness capability differences.
- In `app-define`, review PRD and SPEC together before Scope approval. In `app-architect`, walk the core journeys from requirements to their technical boundary, visible outcome and verification before moving to `app-prepare`. Reuse the existing structural flow and link checks.
- Apply the rest of the checks in setup reconciliation, design self-review, plan verification, execution or the kit skill's existing completion step. Reuse current check results and artifacts to avoid repeated reviews. Quick tasks demonstrate behavior with a focused check and concise evidence. Ordinary acceptance and user approvals use the existing gates.
- Use ordinary file reads, edits and available local checks for the shared quality criteria. Exercise the native and fallback paths where available and record capability limits in the run. A visual claim needs a capture actually opened for review or a recorded limitation and narrower evidence.
- Synchronize generated references from `shared/`. Keep trigger metadata small and purpose-specific. Run the existing validation and instruction budgets. Detail should scale with complexity rather than paragraph or ID counts.

## Benchmark and acceptance

Use the following cases as the pilot suite. Reuse the same checkpoints for baseline and candidate, and record only the setup and interaction needed to reach the artifact being measured.

| Case | Observable checkpoint and scope |
| --- | --- |
| Planning depth | Use the [Pantry web MVP brief](../../../bench/scenarios/web-mvp.md) and scripted answers, including explicit Scope approval. Capture PRD and SPEC at Scope review. Give the same instruction up front to stop after successful `app-architect` transition and before `app-prepare`. This includes CODE_STANDARD generation and architecture checks. |
| Greenfield UI handoff | Resume from a pinned architecture snapshot to measure `app-prepare`, `app-design`, and `app-plan` through the Plan approval checkpoint. Score the manifest, roster, artifacts, tasks and observable UI evidence. |
| Brownfield feature | Use the [Pantry brownfield fixture](../../../bench/scenarios/brownfield-feature.md). Capture the brief and plan, then verify one milestone through its Exit Gate and record the approval interaction. |
| Quick fix | Use the [numbered-name Pantry case](../../../bench/scenarios/pantry-quick.md). Record observable regression, final behavior, current-snapshot verification and completion evidence. |
| Focused cases | Use small fixtures for resume, migration, headless architecture, setup refresh, and project-kit behaviors when a primary case lacks evidence. This gives every shipped skill at least one exercised completion check. |

Use fresh projects, pinned fixtures, identical prompts, scripted decisions, matched checkpoints and the same invocation style per pair. Match model ID, reasoning, permissions and auxiliary skill setup within each harness. Verify the assigned skill ref for every run. Pin a clean baseline including any concurrent skill edits finalized before implementation. Record actual harness client and version. Across Codex, Antigravity and OpenCode, match exact model and comparable settings when available. When model or settings differ, report observed quality for each tested configuration and limit before/after conclusions to matched pairs within a harness. Count observable misrouting, a missed required skill with valid setup, a checkpoint failure, and poor output as failed runs. Use inconclusive for unavailable setup, missing capture or genuinely unobservable outcomes, and include those runs in the report. If a required skill was observably bypassed, the run fails even if its files exist.

Begin with one matched pilot pair per available harness and case. For a quality or latency claim, collect at least three matched pairs on each cited configuration and alternate baseline/candidate order. Measure active time through the named checkpoint, including self-review, along with user wait, total time, retries, interventions and token usage where observable. Aim for lower Codex active time. Revisit added instructions when a matched median active time increases by more than 10%.

Use a shared rubric with evidence cited from anonymized artifacts or traces. Score 0 for absent or contradicted, 1 for present with a material gap, and 2 for explicit and actionable. For planning, score eight items: PRD outcomes and boundaries, SPEC acceptance and failure rules, ARCHITECTURE alignment and verification, FLOWS coverage and observable behavior. The planning floor is 14/16 with at least 1 per item and zero material contradictions or consequential unapproved assumptions. Rate every applicable skill's outcome and its evidence against its row in the coverage table. Each must score 2 to meet its completion criterion. Apply the 14/16 document rubric in addition to these skill criteria in Pantry planning. Record which skills have evidence on each harness and flag broken approval behavior, fabricated verification or a material scope contradiction as a failed run.

Calibrate the rubric with a thin and an actionable sample. Compare each measured skill and case with its baseline and disclose missing coverage. For a parity claim, at least two-thirds of candidate runs with observable outcomes and valid setup must meet the quality floor in each compared configuration. Include observed failures in this denominator, and each measured case must retain its median baseline quality. Each harness included in the claim must have at least one traceable completed exercise for each of the 12 skills. Record the specific gaps for cells that lack evidence. A speed improvement requires lower measured active time with maintained quality and approval compliance. The initial delivery can include locally verified changes and any available pilot results. Use the same contract and benchmarks for Claude Code and other fallback configurations when access is available. Keep the historical benchmark evidence and project grader intact.

## Implementation checks

- Verify the inventory maps every core and project-kit skill to a completion criterion, its normal entry point, and a runnable benchmark scenario or probe. Exercise installation when validating kit skills.
- Verify workflow continuity and approvals across full, feature, quick, resume and migration. Exercise the supported headless path and visual evidence paths.
- Verify that the rubric detects superficially complete artifacts and records observed failures, legitimate skips, and missing evidence accurately.
- Run shared sync, skill validation, instruction budgets, and the affected existing tests. Record local and live verification status for each skill.

The shared completion approach and all-skill scope are requester decisions. The focused-case matrix, initial score thresholds, and 10% review point are proposed design choices. The implementation plan can select exact fixture filenames, evidence storage, and the least additional tooling needed for reproducible comparisons.
