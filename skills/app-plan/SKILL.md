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
2. **Parallel-wave slicing:** follow [milestone-templates.md](references/milestone-templates.md). Place shared seams (`lockfiles`, `migrations`, `contracts`, `route registries`, `shared fixtures`, `CI`) in Wave 0 or early single-owner tasks so Wave 1+ tasks have disjoint `Files:` and execute concurrently. Every task and Exit Gate specifies **one chained verify command** (`typecheck && lint && format:check && test && build`).
3. **Prepare & Wave 0:** run [app-prepare](../app-prepare/SKILL.md) unless `skipped`, when `prepare.status` is `missing|present|stale`. Schedule baseline compatibility proofs and shared checks in Wave 0 with repeatable CI commands. Each UI task links IDs, prototype state/PNG, and locked primitives.
4. **Parallel handoff & checks:** batch-write `docs/tasks/INDEX.md`, `M<n>-*.md`, `AGENTS.md` ([agents-md-template.md](references/agents-md-template.md), `<=100` lines; upgrade `<!-- app-skills:bootstrap-agents -->` or preserve brownfield), `README.md` ([readme-template.md](references/readme-template.md)), and `.github/workflows/ci.yml` ([ci-templates.md](references/ci-templates.md), full track) in one turn, then run `node .agents/bin/appctl.mjs check all` and fix every issue.
5. **Plan gate (stop):** run `appctl transition --step=app-plan=in_progress --reopen=plan` if scope changed. Present user-testable outcomes, risks, checks, and handoff (plus brief + UI delta for `feature`). Ask approve/edit and wait. On approval: `appctl transition --step=app-plan=done --gate=plan=true --active-milestone=M1` (or the first unfinished milestone) and route to `app-execute`.

*Safety:* local writes only (`docs/tasks/`, `AGENTS.md`, `README.md`, CI, `.agents/` + harness adapters via `app-prepare`); never hooks/OS/global/network.
