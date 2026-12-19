---
name: app-design
description: >-
  Step 5: Define semantic light/dark tokens, layout archetypes, CMP-* reuse
  matrix, accessible control contracts, a11y, and has_figcraft opt-in in
  docs/DESIGN.md.
---

# App Design System (`docs/DESIGN.md`)

**Scope**: Owns aesthetic direction, light/dark tokens, typography/icons/z-index/motion, `SCR-*` layout archetypes, `CMP-*` reuse matrix, complex controls contract, overflow/microcopy/WCAG AA. Excludes fields/journeys (`FLOWS.md`), stack/folders (`ARCHITECTURE.md`), requirements (`SPEC.md`).

**Rules**: Never guess aesthetic, theme, accent/font, density, or `has_figcraft` (skip only on explicit fast-track defaults). Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). **HARD STOP** on every question or Gate 2 review. Keep `steps["app-design"].status = "in_progress"` until explicit approval.

## Procedure

1. **Extract (1 parallel batch)**: Read `.agents/workflow-state.json`, `docs/ARCHITECTURE.md`, and `docs/FLOWS.md` (stop if `FLOWS.md` missing). If `!has_ui`, ask skip (`status: "skipped"`) vs. tiny CLI format spec and **STOP**. Extract all complex controls, 2+ screen patterns (`CMP-*`), and device/ergonomic bounds from `FLOWS.md`.
2. **Gate 1 — Visual Direction (STOP)**: Ask all 5 choices in **1 round** (Round 2 only on new ergonomic edge cases):
   - Aesthetic & mood
   - Theme (Light / Dark / Light+Dark)
   - Brand accent & font character
   - Density & nav chrome (sidebar / top-nav / bottom tabs)
   - **`has_figcraft` opt-in**: run optional Step 8 `app-figcraft-design` (so skills & subagents include FigCraft support) vs. skip?
   Set `status = "in_progress"`, ask, **STOP**.
3. **Draft**: Load [design-template.md](./references/design-template.md) and [complex-controls-checklist.md](./references/complex-controls-checklist.md). Map every `SCR-*` to a layout archetype (no field duplication), build the `CMP-*` matrix (`ui` vs. `shared`), and contract every control present in `FLOWS.md` using the locked primitive library from `ARCHITECTURE.md`.
4. **Gate 2 — Review (STOP) & Handoff**: Show a 5–8 line summary (aesthetic, theme, `CMP-*` count, controls, `has_figcraft`); ask approve/edit (**STOP**). On approval, set `steps["app-design"].status = "done"`, lock `has_figcraft` in state (`false` → mark `app-figcraft-design: skipped`; `true` → leave `pending`), and recommend **`app-curate-skills`**.
