---
name: app-plan
description: Use when breaking approved specs or a feature brief into dependency-ordered milestones, tasks, AGENTS.md, README.md, project kit, and CI workflows.
---

# App Plan

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*.
*Direct invocation without router? Follow [state setup](../app-workflow/references/state-schema.md#direct-invocation).*

**Owns**: `docs/tasks/`, `AGENTS.md`, `README.md`, Wave 0 CI plan.

## Procedure

1. **Batch inputs:** reuse `appctl inspect --json` and loaded excerpts; read only active spec/flows/design/architecture sections. On full headless (`gate === 'architecture_design'`), summarize `docs/ARCHITECTURE.md` + `docs/FLOWS.md`, ask approve/edit, wait, and run `appctl transition --step=app-design=skipped --gate=architecture_design=true` before drafting.
2. **Draft milestones & tasks:** follow [milestone-templates.md](references/milestone-templates.md). Plan testable vertical slices with explicit `Depends`, write ownership, and RED/GREEN (or direct) proofs. On `feature` track, link the active brief in one milestone. Reference `docs/CODE_STANDARD.md` (or existing repo conventions) and open [tech-stack-guide.md](../app-architect/references/tech-stack-guide.md) / [code-standard-guide.md](../app-architect/references/code-standard-guide.md) only for affected decisions.
3. **Prepare & Wave 0:** run [app-prepare](../app-prepare/SKILL.md) only if `steps.app-prepare.status !== 'skipped'` and `prepare.status` is `missing`, `present`, or `stale`. Schedule baseline compatibility proofs and shared checks in Wave 0 with repeatable CI commands. Each UI task links IDs, prototype state/PNG, and locked primitives.
4. **Handoff & checks:** preserve existing repo instructions in [agents-md-template.md](references/agents-md-template.md) (`<=100` lines), update [readme-template.md](references/readme-template.md), and specify Wave 0 CI from [ci-templates.md](references/ci-templates.md) (full track). Run `node .agents/bin/appctl.mjs check all` and fix every issue.
5. **Plan gate (stop):** run `appctl transition --step=app-plan=in_progress --reopen=plan` if scope changed. Present user-testable outcomes, risks, checks, and handoff (plus brief + UI delta for `feature`). Ask approve/edit and wait. On approval: `appctl transition --step=app-plan=done --gate=plan=true --active-milestone=M1` (or the first unfinished milestone) and route to `app-execute`.
