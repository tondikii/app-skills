---
name: app-design-subagents
description: >-
  Step 7: Design a right-sized, disjoint-ownership subagent roster under
  .agents/subagents/ (ROSTER.md + <role>.md) with phase-gated skill bindings.
---

# App Specialist Subagents (`.agents/subagents/`)

Design **4–6 roles** (small/focused) or **6–9 roles** (fullstack/monorepo). Every role must earn its cold-start tax via disjoint `owned_paths` or read-only/log-quarantine isolation.

**Scope**: Owns `.agents/subagents/ROSTER.md`, `<role>.md`, optional harness mirrors (`.claude/agents/`). Excludes skills (`app-curate-skills`), task schedules (`app-plan-milestones`), `AGENTS.md` (`app-agents-md`).

**Rules**: Never write `.agents/subagents/*` before Gate 1 confirmation (skip only on explicit fast-track defaults). Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). **HARD STOP** at Gate 1 and Gate 2. Keep `steps["app-design-subagents"].status = "in_progress"` until Gate 2 approval.

## Procedure

Load [subagent-catalog.md](./references/subagent-catalog.md) and [subagent-templates.md](./references/subagent-templates.md).

1. **Audit (1 parallel batch)**: Read `.agents/workflow-state.json`, `ARCHITECTURE.md`, `FLOWS.md`, `DESIGN.md` (if `has_ui`), and `.agents/skills-manifest.json` (stop if manifest missing; do NOT wait for `design-manifest.json`). Pick roles justified by real seams and verify:
   - **Disjoint writes**: zero overlapping `owned_paths` across parallel writers; root configs belong solely to `foundation-tooling-engineer` (or orchestrator).
   - **Read-only auditors**: `mode: read-only`, ranked `CRITICAL/HIGH/MEDIUM/LOW` findings with `file:line`.
   - **100% phase-gated skills**: every manifest skill bound to ≥1 role, defaulting to `on_demand_skills` (`must_load_skills`: 0–1 tiny delta max).
   - **Lean delta blueprints**: ~25–40 lines each; never copy `AGENTS.md`.
2. **Gate 1 — Proposal (STOP)**: Set `status = "in_progress"`. Show `Role | Pillar | Mode | Tier | Owned Paths | Skills | Parallel` and ask: approve/split/merge, and generate optional mirrors (`.claude/agents/`)? **STOP.**
3. **Author**: Write `ROSTER.md`, all `<role>.md` files, and any mirrors **in parallel in 1 turn** per `subagent-templates.md`.
4. **Gate 2 — Review (STOP) & Handoff**: Summarize roles, disjoint ownership, and skill bindings; ask approve/edit (**STOP**). On approval, set `status = "done"` and recommend **`app-figcraft-design`** (if `has_figcraft: true`) else **`app-plan-milestones`**.
