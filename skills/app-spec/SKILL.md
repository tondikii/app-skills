---
name: app-spec
description: >-
  Step 2: Translate docs/PRD.md into testable FR-*, BR-*, NFR-*, logical
  entities, and domain edge cases in docs/SPEC.md.
---

# App Functional Spec (`docs/SPEC.md`)

**Scope**: Owns logical entities, `BR-*`, Given/When/Then `FR-*`, access matrix, domain edge cases, `NFR-*`, integrations/portability. Excludes tech stack/DDL (`ARCHITECTURE.md`), screens/UX (`FLOWS.md`), visuals (`DESIGN.md`).

**Rules**: Never guess business rules (skip only on explicit fast-track defaults). Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). **HARD STOP** on every question or Gate 2 review. Keep `steps["app-spec"].status = "in_progress"` until explicit approval.

## Procedure

1. **Audit**: Read `docs/PRD.md` (stop if missing; if `docs/SPEC.md` exists, ask refine vs. replace and **STOP**). Scan each V1 capability across 6 lenses:
   - Inputs/outputs, required vs. optional fields, validation, search/filter/sort
   - Entities, uniqueness, lifecycle states, formulas/rounding, cancel/void/undo (`BR-*`)
   - Roles & ownership (skip if single-user local)
   - Domain edge cases (duplicates, cascades, limits, concurrency/offline conflicts, scale)
   - `NFR-*` targets (perf, reliability, security, a11y if UI, locale/tz/currency)
   - External APIs, webhooks, import/export, hardware
2. **Gate 1 — Behavioral Gaps (STOP)**: Batch all unlocked high-leverage forks (≤5–6 items) in **1 round** (Round 2 only on new forks; skip straight to Step 3 if none). If a reply alters PRD non-goals/archetype, confirm & back-sync `docs/PRD.md` + state. Set `status = "in_progress"`, ask, **STOP**.
3. **Draft**: Load [spec-template.md](./references/spec-template.md). Write `docs/SPEC.md` with sequential `FR-001`, `BR-001`, `NFR-001`. Map 100% of PRD capabilities to `FR-*` with testable Given/When/Then ACs (no vague "fast"/"works well"). Mark inapplicable sections `N/A`.
4. **Gate 2 — Review (STOP) & Handoff**: Show a 5–8 line summary (`FR`/`BR`/`NFR` counts, key rules/edge cases, PRD back-syncs); ask approve/edit (**STOP**). On approval, set `status = "done"` and recommend **`app-architecture`**.
