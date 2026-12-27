---
name: app-plan
description: Use when breaking approved specs or a feature brief into dependency-ordered milestones, tasks, AGENTS.md, README.md, project kit, and CI workflows.
---

# App Plan

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(once/session)*.
*Direct invocation without router? Follow [state setup](../app-workflow/references/state-schema.md#direct-invocation).*

**Owns**: `docs/tasks/`, `AGENTS.md`, `README.md`, Wave 0 CI plan.

## Procedure

1. **Batch inputs:** reuse `appctl inspect --json` and loaded excerpts; read only active spec/flows/design/architecture sections. On full headless (`gate === 'architecture_design'`), summarize `ARCHITECTURE.md` + `FLOWS.md`, ask approve/edit, wait, then `appctl transition --step=app-design=skipped --gate=architecture_design=true`.
2. **Parallel-wave slicing:** follow [milestone-templates.md](references/milestone-templates.md). Put shared seams (`lockfiles`, `migrations`, `contracts`, `route registries`, `fixtures`, `CI`) in Wave 0 or single-owner tasks so Wave 1+ runs concurrently on disjoint `Files:`. Each task/Exit Gate names **one chained verify command** (`typecheck && lint && format:check && test && build`).
3. **Prepare & Wave 0:** run [app-prepare](../app-prepare/SKILL.md) unless `skipped` when `prepare.status` is `missing|present|stale`. Schedule compatibility proofs and shared checks in Wave 0. UI tasks link IDs, prototype state/PNG, and locked primitives.
4. **Parallel handoff & checks:** batch-write `docs/tasks/INDEX.md`, `M<n>-*.md`, `AGENTS.md` ([agents-md-template.md](references/agents-md-template.md), `<=100` lines; upgrade bootstrap or preserve brownfield), `README.md` ([readme-template.md](references/readme-template.md)), and `.github/workflows/ci.yml` ([ci-templates.md](references/ci-templates.md), full track), then walk each slice from linked requirements to runnable acceptance. Check prerequisites, seam owner and scoped proof; run `node .agents/bin/appctl.mjs check all` and fix issues.
5. **Plan gate (stop):** run `appctl transition --step=app-plan=in_progress --reopen=plan` if scope changed. Present outcomes, risks, checks, and handoff (+ brief/UI delta for `feature`); ask approve/edit and wait. On approval: `appctl transition --step=app-plan=done --gate=plan=true --active-milestone=M1` (or first unfinished milestone) -> `app-execute`.

*Safety:* local writes only (`docs/tasks/`, `AGENTS.md`, `README.md`, CI, `.agents/` + harness adapters via `app-prepare`); never hooks/OS/global/network.
