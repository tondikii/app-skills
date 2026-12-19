---
name: app-prd
description: >-
  Step 1: Define product vision, personas, app archetype, V1 scope, non-goals,
  and success criteria in docs/PRD.md. Triggers on new app ideas or PRD requests.
---

# App PRD (`docs/PRD.md`)

**Scope**: Owns vision, personas, archetype (`has_ui`, `has_backend`, persistence/auth/offline), 3–7 V1 capabilities, non-goals, constraints, success bar. Excludes `FR-*`/`BR-*` (`SPEC.md`), tech stack (`ARCHITECTURE.md`), screens (`FLOWS.md`), visuals (`DESIGN.md`).

**Rules**: Never guess missing product choices (skip discovery only on explicit fast-track defaults). Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback; plain text for blank ideas). **HARD STOP** on every question or Gate 2 review—never write `docs/PRD.md` in the same turn as questions. Keep `steps["app-prd"].status = "in_progress"` until explicit approval.

## Procedure

1. **Intake & Gap Scan**: Inspect workspace README/briefs and check for existing `docs/PRD.md` (if present, ask refine vs. replace and **STOP**). Audit 6 dimensions:
   - Problem & core value
   - Users/roles, device & connectivity
   - Archetype (platform, `has_ui`, `has_backend`, persistence, auth, offline)
   - V1 capabilities (3–7 concrete outcomes)
   - Explicit non-goals
   - Hard constraints (offline/privacy/zero paid APIs) & measurable success bar
2. **Gate 1 — Discovery (STOP)**:
   - Blank idea → ask what app, who it's for, and main pain in plain text; **STOP**.
   - Batch all unlocked gaps (≤5–6 items) in **1 round** (stress-test detailed briefs for scope bloat/realism); Round 2 only on new forks. If all 6 dimensions are settled, go straight to Step 3.
   - Set `status = "in_progress"` (if state file exists), ask, **STOP**.
3. **Draft**: Load [prd-template.md](./references/prd-template.md). Write concise `docs/PRD.md` (zero tech-stack leaks unless user stated a hard business constraint). Create/update `.agents/workflow-state.json` with `project_name`, `app_archetype`, `has_ui`, `has_backend`, `steps["app-prd"].status = "in_progress"`.
4. **Gate 2 — Review (STOP) & Handoff**: Show a 5–8 line summary (archetype, personas, V1 scope, non-goals, assumptions); ask approve/edit (**STOP**). On approval, verify non-overlapping scope/non-goals, set `status = "done"`, and recommend **`app-spec`**.
