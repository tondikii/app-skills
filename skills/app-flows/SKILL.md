---
name: app-flows
description: >-
  Step 4: Map navigation, canonical SCR-* screen inventory/IA, FLW-* journeys,
  required states, complex controls, and E2E matrix in docs/FLOWS.md.
---

# App Flows & Screen Inventory (`docs/FLOWS.md`)

**Scope**: Owns nav map, `SCR-*` inventory & functional IA (regions, fields, actions, states, complex controls), user-observable `FLW-*` journeys & recovery UX, cross-cutting UX, E2E matrix. *(If `has_ui: false`, map CLI commands/endpoints instead.)* Excludes technical internals (`ARCHITECTURE.md`), visual tokens/CSS (`DESIGN.md`), requirements (`SPEC.md`).

**Rules**: Never guess UX/nav/recovery choices (skip only on explicit fast-track defaults). Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). **HARD STOP** on every question or Gate 2 review. Keep `steps["app-flows"].status = "in_progress"` until explicit approval.

## Procedure

1. **Audit (1 parallel batch)**: Read `docs/SPEC.md`, `docs/ARCHITECTURE.md`, and `.agents/workflow-state.json` (stop if `ARCHITECTURE.md` is missing). Map 100% of `FR-*` to `SCR-*` surfaces, `FLW-*` journeys, required complex controls, and UI states. Spot unlocked UX forks:
   - Create/edit pattern (page vs. drawer vs. modal) & screen split/merge
   - Destructive UX (confirm dialog vs. undo toast)
   - First-run empty state (onboarding vs. sample data vs. empty CTA)
   - Dirty-form guards, bulk actions, shortcuts, offline/session UX
2. **Gate 1 — UX Forks (STOP)**: Batch unlocked choices (≤5–6 items) in **1 round** (Round 2 only on new forks; skip straight to Step 3 if none). Back-sync `docs/SPEC.md` if a missing rule surfaces. Set `status = "in_progress"`, ask, **STOP**.
3. **Draft**: Load [flows-template.md](./references/flows-template.md). Write `docs/FLOWS.md` covering 100% of `FR-*`, pure functional IA (zero colors/CSS), strictly user-observable `FLW-*` steps, quoted Mermaid labels, and the E2E matrix flagging interactive controls to test open in QA.
4. **Gate 2 — Review (STOP) & Handoff**: Show a 5–8 line summary (`SCR-*`/`FLW-*` counts, complex controls, critical E2E journeys); ask approve/edit (**STOP**). On approval, set `status = "done"` and recommend **`app-design`** (or **`app-curate-skills`** if `!has_ui`).
