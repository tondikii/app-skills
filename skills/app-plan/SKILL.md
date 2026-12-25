---
name: app-plan
description: Draft milestones, dependency-ordered tasks, verification and CI from approved scope or an active feature brief.
---

# App Plan

Use the [interaction protocol](references/_shared-interaction-protocol.md). Own `docs/tasks/`, the `AGENTS.md` and README handoff, and the CI plan.

1. Reuse the current router result and loaded excerpts. Read relevant specifications, flows, design and architecture sections for the active scope. On full headless, obtain Architecture+Design approval for stack, ADRs, standards and endpoint/CLI flows before drafting. Record approval with visual design skipped.
2. Use [milestone and task templates](references/milestone-templates.md). Plan testable vertical slices with explicit dependencies, write ownership and RED/GREEN or direct proofs. For feature, link the active brief and plan one milestone. Cite existing brownfield instruction files, checks and conventions. Open the [stack](../app-architect/references/tech-stack-guide.md) and [standards](../app-architect/references/code-standard-guide.md) references only for affected architecture decisions. Include proposed ADRs, proofs and enforcement changes when needed.
3. Use [app-prepare](../app-prepare/SKILL.md) when preparation inputs are stale. Use current skill and role selections as task hints where relevant. Schedule baseline proofs and shared checks in Wave 0 with repeatable CI commands. Each UI task links its functional IDs, prototype state/PNG and production primitives.
4. Walk the User Test Script and dependencies. Verify scoped coverage with `appctl check ids`. Set plan in progress and reopen its approval for changed scope. Present the user-testable outcomes, risks, pins/checks and handoff. For feature include the brief and UI delta evidence. Ask for one approval and wait.
5. Record approved ADRs and recheck their references. Preserve repo instructions in the [AGENTS handoff](references/agents-md-template.md) and keep it within 100 lines with working links. Update the [README](references/readme-template.md) and run `appctl check agents` and `appctl check readme`. Specify full-track Wave 0 CI with the [CI templates](references/ci-templates.md). Mark Plan approved and done, set the first unfinished milestone, and route to execute.
