# Planning document quality across harnesses

Date: 2026-12-27

Status: Proposed

## Intent and scope

Make the documents produced by app-skills detailed enough for a second developer to implement the approved scope with confidence. The reported gap is that Codex produces thinner planning documents than Antigravity and OpenCode with models of comparable capability. The gaps to measure are document quality, active time, and user wait.

Start with greenfield `PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, and `FLOWS.md`. These establish scope, behavior, technical boundaries, and observable journeys. Review the four as a handoff and use the result to decide where to extend coverage to `CODE_STANDARD.md`, `DESIGN.md`, and milestone documents. Capture a lightweight headless case during development so the contract also works for CLI and API surfaces. Keep document detail proportional to the scope, risk, and complexity of each app.

Today, the [interaction protocol](../../../shared/interaction-protocol.md) asks for concise docs. The [define skill](../../../skills/app-define/SKILL.md) asks for complete PRD-to-requirement coverage, and the [architect skill](../../../skills/app-architect/SKILL.md) asks for requirement-to-flow coverage. The [flow coverage check](../../../skills/app-workflow/scripts/appctl.mjs) counts ID references. A document can satisfy that check while leaving behavior or recovery paths underspecified. The live evidence in [benchmark results](../../../bench/RESULTS.md) comes from a quick bugfix and leaves this document-quality gap unmeasured.

## Approaches

1. **Shared content criteria, review, and benchmark.** Put project-specific completion criteria in the existing skill steps and templates. Use the same scoring rubric in Codex, Antigravity, and OpenCode. This gives the workflow and evaluation the same expectations. A short review pass costs active time, so measure its net effect and tune the prompt footprint. The requester selected this approach.
2. **Reference documents as the primary instruction.** Give all harnesses an exemplary four-document handoff. Examples communicate the expected depth quickly to readers. Agents still need to infer which parts transfer to another domain, and complete examples add context to each run. A compact example of a decision and its trace belongs in the rubric as scoring guidance.

## Document contract

The shared interaction guidance applies brevity to conversational summaries and approval messages. The required evidence below goes in the generated documents. Put a decision in its owning document and reference it from downstream documents. Tie statements to the brief, approved decisions, discovered constraints, or explicit assumptions. Use a short reason when a section is inapplicable. Leave a consequential decision open for the user where the current gate rules require it.

| Document | Required evidence at handoff |
| --- | --- |
| PRD | For each V1 capability, identify the relevant actor, problem, intended outcome, and scope boundary. Give the main journeys and a measurable way to judge success. Make assumptions and deferred scope visible. |
| SPEC | Map every V1 capability to one or more requirements. Specify the actor or precondition, observable behavior, and verifiable acceptance. For behaviors with relevant failure, permission, or state boundaries, specify at least one concrete negative or recovery case. Record applicable business invariants, data lifecycle and access, and measurable non-functional requirements with a verification method. |
| ARCHITECTURE | Connect the active layers and consequential decisions to project requirements. Specify where ownership, validation, persistence, and access checks live. Describe active interface and delivery constraints, with decisions on failure handling and lifecycle for critical seams. For an unverified assumption that could change the choice, name its verification step and owner in Wave 0 or a named task. |
| FLOWS | Map every requirement to an appropriate surface and journey. For each core journey, give the entry and conditions, user action, visible outcome and applicable recovery or alternate paths. For interactive surfaces, specify user-visible states and how they transition. For headless surfaces, give inputs, outputs, and observable failure behavior. Identify what to verify on critical journeys. |

A planning gap is material if it leaves a V1 behavior ambiguous, assigns unclear ownership to a boundary, or prevents a developer from specifying a meaningful acceptance test. Prioritize gaps that affect data integrity, access, irreversible actions, or the application's core outcome. Requirements can share a journey and states can share a component description when references identify the actual behavior.

For example, if the brief requires item details to survive a failed save, the SPEC states what data to retain and makes it testable. The ARCHITECTURE assigns who owns the draft and how a failure reaches the client. The FLOWS describes the visible error, retained form values, and what happens when the user retries. Each document adds the details needed for its own decisions.

## Workflow integration

- In `app-define`, draft the PRD and SPEC as a pair. Compare their capability and requirement coverage, verify acceptance and relevant failure cases, and fix material gaps in one review pass before asking for Scope approval.
- In `app-architect`, draft the architecture and flows using the approved scope and relevant references. Walk each core journey through the requirements, boundary contracts, outcomes, and verification. Fix material gaps in the existing verification step before advancing to `app-prepare`. Reuse `appctl check flow-coverage` and `check links` for their structural checks.
- Put the criteria at the point of use in the existing templates. Keep the main ask concise in each `SKILL.md`. Synchronize generated shared references from `shared/` and check the existing instruction budgets. Small projects may express the full behavior in less space. Paragraph count, ID count, and word count are insufficient as evidence of quality.
- Keep the review inline so every harness can perform it with ordinary file reads and edits. Scope changes discovered during review follow the existing approval workflow.

## Benchmark

Add a planning checkpoint variant of the [web MVP scenario](../../../bench/scenarios/web-mvp.md) using its Pantry brief, with a pinned starting fixture and scripted answers, including explicit Scope approval. Give each run the same instruction up front to stop after the successful `app-architect` state transition and before `app-prepare`. This observable checkpoint includes the ordinary code-standard generation and architecture checks. Scope approval follows the ordinary workflow. Archive the PRD and SPEC when presented for Scope approval and all four artifacts when the architecture state transition completes. Record phase timestamps so the evaluation includes the review work.

Compare baseline and candidate skill refs in fresh projects in Codex, Antigravity, and OpenCode. Use the same brief, fixture, answers, scope, invocation style, and observable checkpoint for each. Within each harness, match model ID, reasoning and runtime configuration, permission mode, and auxiliary skill setup. Verify that each run loaded its assigned skill ref. Pin a clean parent revision and include any finalized concurrent skill edits in both arms so the comparison isolates this change. Record the client or CLI and version for each run. Match exact model and comparable settings across harnesses where supported. When the models differ, report the observed quality of each tested configuration and limit before/after effects to matched runs within each harness. Record skill-loading evidence and any intervention. A run with unconfirmed loading or an unreached checkpoint is inconclusive for measuring the effect of a skill revision.

Score anonymized runs using the same evidence-based rubric. Rate each row below as 0 for absent or contradicted, 1 for present but leaving a material decision implicit, or 2 for explicit and actionable. Cite sections and use the same scoring guidance for each artifact set.

| Rubric item | Evidence |
| --- | --- |
| PRD outcomes | Personas and core capability outcomes grounded in the brief. |
| PRD boundaries | Clear V1 scope, assumptions, and observable success. |
| SPEC coverage | Each capability has verifiable acceptance. |
| SPEC domain and failures | Relevant invariants, access, lifecycle and negative cases are specified. |
| ARCHITECTURE alignment | Choices connect to requirements, ownership and boundary contracts. |
| ARCHITECTURE verification | Critical seams and failure handling have credible verification steps. |
| FLOWS coverage | Requirements map to actual journeys and surfaces. |
| FLOWS behavior | Core actions, states, alternate outcomes, and recovery are testable. |

A run meets the shared quality floor with at least 14 of 16 points, each row scoring at least 1, and zero material contradictions among documents or with approved scope, and zero consequential unapproved assumptions. Use a deliberately thin sample and an actionable sample to calibrate the rubric before scoring live runs. A credible comparison shows higher matched median Codex quality when its baseline falls below the floor. At least two-thirds of valid candidate runs per measured harness must meet the per-run floor, and each measured harness must retain its median baseline score. Record audit notes for conflicting behavior or consequential defaults. Keep the existing project grader and historical comparison rows intact, and store planning benchmark results alongside them.

Start with one baseline/candidate pair per available harness to validate the checkpoint and rubric. For a quality or timing comparison, collect at least three matched pairs per measured harness and alternate baseline/candidate order. Report medians for quality, active time, user wait, and total time. Also report retries, interventions, and token usage where observable. Count active time through the artifact checkpoint, including self-review and tool operations. Aim for lower Codex active time. Treat a greater than 10% increase in matched median active time as a reason to revisit the added instructions before calling the candidate ready. A speed improvement claim requires measured lower active time with maintained quality and approval compliance. The initial delivery can include locally verified changes and available pilot results. Document unavailable runs or telemetry as inconclusive, and require enough matched live runs to claim parity or a speedup. Claude Code and additional surfaces can use the same protocol when access is available.

## Implementation checks

- Verify the main skills point to the applicable completion criteria and place review within the existing state transitions.
- Verify the conventional web and small headless examples can represent required, conditional, and inapplicable detail.
- Verify a sparse handoff with valid headings and IDs receives a low rubric score and an actionable handoff receives a passing score, with section citations.
- Run the existing shared sync, skill validation, budget checks, and affected local tests. Report live benchmark evidence separately from local checks.

Thresholds, the Pantry checkpoint, and the initial headless calibration are design choices for the first iteration. The implementation plan can select exact fixture filenames, evidence storage, and the minimum tooling required to run the paired comparison.
