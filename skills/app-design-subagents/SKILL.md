---
name: app-design-subagents
description: >-
  Step 7 of the app workflow. Use after .agents/skills-manifest.json is ready
  (even from a minimal prompt like "design subagents" or "continue") to design
  a right-sized, conflict-free specialist subagent roster under
  .agents/subagents/ (ROSTER.md + individual <role>.md blueprints) with
  disjoint file ownership and explicit skill bindings (including FigCraft
  authoring & early visual QA roles when has_figcraft is true).
---

# App Specialist Subagent Roster & Blueprints

Design a **lean, conflict-free specialist subagent team** under `.agents/subagents/` so `app-plan-milestones` and `app-execute-milestone` can run parallel waves and read-only quality gates cleanly.

> **Right-Sized Specialization**: Every subagent MUST earn its cold-start token tax through either **disjoint `owned_paths` enabling real parallelism** or a **clean isolation boundary** (e.g., `read-only` blocking audit or noisy-log quarantine). Target **4–6 roles** for small/focused apps and **6–9 roles** for fullstack/monorepo apps—merge tightly coupled roles aggressively; never invent vanity roles or layers that do not exist.

## Scope Boundaries

- **Owns**: `.agents/subagents/ROSTER.md` (ownership matrix, parallel/sequential rules, cross-platform invocation guide), `.agents/subagents/<role-name>.md` blueprints, and optional harness mirrors (e.g., `.claude/agents/`) if requested.
- **Excludes**: Skill curation (`.agents/skills/` — `app-curate-skills`), concrete milestone/wave task schedules (`docs/tasks/` — `app-plan-milestones`), root `AGENTS.md` (`app-agents-md`).

## Interaction & Hard-Stop Rules

- **Gap-Sensitive & Minimal-Prompt Friendly**: Works from *"lanjut subagents"*. Never write `.agents/subagents/*` before user confirmation of the proposed roster (skip ONLY on explicit user fast-track).
- **Harness-Optimal UX**: Present the proposed roster table & ownership seams, then ask for confirmation, role split/merge adjustments, and optional harness mirror paths (`.claude/agents/`) using the harness's native interactive question tool (or numbered `a/b/c` markdown + quick-reply hint).
- **Strict Hard Stop**: Always **stop immediately** at Gate 1 (proposed roster) and Gate 2 (final authored blueprints).
- **State Discipline**: Keep `steps["app-design-subagents"].status = "in_progress"` until explicit user approval at Gate 2; mark `"done"` only after approval.

## Procedure

Read [subagent-catalog.md](./references/subagent-catalog.md) and [subagent-templates.md](./references/subagent-templates.md) before designing.

### Step 1 — Prerequisites & Seam-Based Roster Design

1. **Single parallel batch**: Read `.agents/workflow-state.json`, `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, `docs/DESIGN.md` (if `has_ui`), and `.agents/skills-manifest.json` in one turn. Stop if `.agents/skills-manifest.json` is missing. *(Do NOT wait for `docs/design/design-manifest.json`—when `has_figcraft: true`, this roster supports Step 8 `app-figcraft-design` directly.)*
2. Select ONLY the specialist roles from [subagent-catalog.md](./references/subagent-catalog.md) justified by real architectural seams in `docs/ARCHITECTURE.md`.
3. Verify the **4 Anti-Collision & Quality Rules**:
   - **Disjoint Write Ownership**: Zero overlapping `owned_paths` between any two parallel-safe `writer` roles; root configs (`package.json`, lockfiles, `tsconfig.json`) belong solely to `foundation-tooling-engineer` (or Orchestrator).
   - **Read-Only Parallel Auditors**: All reviewers/auditors (`code-reviewer`, `security-reviewer`, `visual-qa-auditor`, etc.) are `mode: read-only`, output `CRITICAL/HIGH/MEDIUM/LOW` findings with `file:line`, and never edit files directly.
   - **100% Skill Binding (Phase-Gated)**: Every skill in `.agents/skills-manifest.json` is mapped to at least one subagent—defaulting to **`on_demand_skills`** (loaded only in the matching wave/task). Keep `must_load_skills` to **0–1 tiny delta skill** per role; never eagerly bind E2E (`playwright-cli`) or thick framework manuals to every wave.
   - **Lean Delta Guardrails**: Do NOT copy universal `AGENTS.md` essays into every `<role>.md` (since `AGENTS.md` auto-loads in every session). Put only role-specific delta rules, `owned_paths`, and the ≤10-line Handoff Return Contract inside each blueprint (~25–40 lines max).

### Step 2 — Roster Confirmation Gate (Gate 1 — HARD STOP)

1. Set `steps["app-design-subagents"].status = "in_progress"`.
2. Present the proposed Roster Table (`Role | Pillar | Mode | Tier | Owned Paths | Bound Skills | Parallel`) and ask via Harness-Optimal UX:
   - Approve roster (or split/merge any role)?
   - Generate optional harness mirror files (e.g., `.claude/agents/`)?
3. **HARD STOP.** Do NOT write `.agents/subagents/*` in this turn.

### Step 3 — Author `ROSTER.md` & `<role>.md` Blueprints

After Gate 1 confirmation:
1. Write `.agents/subagents/ROSTER.md`, **all** approved `.agents/subagents/<role-name>.md` blueprints, and any approved harness mirrors **in parallel in a single turn** per [subagent-templates.md](./references/subagent-templates.md)—concrete paths & skills, zero generic fluff. Keep `steps["app-design-subagents"].status = "in_progress"`.

### Step 4 — Review Gate (Gate 2 — HARD STOP) & Handoff

1. Summarize created roles, disjoint write-ownership guarantees, and skill bindings; ask for approval via Harness-Optimal UX. **HARD STOP.**
2. **After explicit approval**:
   - Verify: zero overlapping parallel `owned_paths`, read-only auditors configured, 100% phase-gated skill coverage, lean delta blueprints (no `AGENTS.md` copy), `.agents/workflow-state.json` updated to `steps["app-design-subagents"].status = "done"`.
   - Recommend proceeding to **`app-figcraft-design`** (Step 8) if `has_figcraft: true`, otherwise straight to **`app-plan-milestones`** (`docs/tasks/`).
