---
name: app-design
description: >-
  Step 5 of the app workflow. Use after docs/FLOWS.md is ready (even from a
  minimal prompt like "create design system" or "continue") to define aesthetic
  direction, semantic light/dark tokens, layout archetypes, Component Reuse
  Matrix (CMP-*), Complex Interactive Controls Quality Contract (Select,
  Combobox, DatePicker, Dialog, Drawer, Table, Toast), and accessibility rules
  in docs/DESIGN.md.
---

# App Design System, Component Reuse & Interactive Controls

Translate `docs/ARCHITECTURE.md` (locked UI primitive library & platforms) and `docs/FLOWS.md` (`SCR-*` inventory, Per-Screen IA, required controls & states) into `docs/DESIGN.md`—locking visual craft, component reuse, and **accessible custom interactive controls** ready for optional `app-figcraft-design` or Milestone 1 UI build.

## Scope Boundaries

- **Owns**: Aesthetic direction, semantic tokens (light/dark + dark-mode elevation, typography, icons/media, spacing, radii, elevation, z-index, motion, interactive micro-states), responsive layout shell & `SCR-*` Layout Archetypes, `CMP-*` Component Reuse Matrix (`ui` primitives vs. `shared` composites), Complex Interactive Controls Quality Contract, content resilience/overflow, microcopy, WCAG AA accessibility.
- **Excludes**: Data fields & user journeys (`docs/FLOWS.md` — reference `SCR-*` only), tech stack/folders/DB (`docs/ARCHITECTURE.md`), requirement definitions (`docs/SPEC.md`).

## Interaction & Hard-Stop Rules

- **Gap-Sensitive & Minimal-Prompt Friendly**: Works from *"lanjut design"*. Never guess aesthetic mood, light/dark scope, brand color/typography direction, density, or FigCraft opt-in without asking (skip ONLY on explicit user fast-track).
- **Harness-Optimal UX**: Use the harness's native interactive question tool (e.g., `ask_question`, `AskUserQuestion`) with brief "why it matters" context and `(Recommended)` first (or numbered `a/b/c` markdown + quick-reply hint if no interactive tool exists).
- **Strict Hard Stop**: Whenever asking questions or presenting a draft for review, **stop immediately**—do NOT write `docs/DESIGN.md` or advance in the same turn.
- **State Discipline**: Keep `steps["app-design"].status = "in_progress"` until explicit user approval; mark `"done"` only after approval.

## Procedure

### Step 1 — Prerequisites & `FLOWS.md` Control/Reuse Extraction

1. Check `.agents/workflow-state.json`. If `has_ui: false`, ask via Harness-Optimal UX whether to **skip `app-design`** (`status: "skipped"`) or author a concise CLI formatting spec, then **HARD STOP**.
2. Read `docs/ARCHITECTURE.md` (locked UI primitives, styling system, platforms) and `docs/FLOWS.md` (every `SCR-*`, Required Complex Controls, Required States). If `docs/FLOWS.md` is missing, stop and recommend `app-flows` first.
3. Extract directly from `docs/FLOWS.md`:
   - Every **complex interactive control** needed across all `SCR-*` surfaces (feeds the Complex Controls Contract).
   - Every **repeated UI pattern** across 2+ screens (promoted upfront into `CMP-*` Reuse Matrix).
   - Viewport & ergonomic constraints (dense desktop vs. touch mobile/tablet).

### Step 2 — Adaptive Visual Direction Grilling (Gate 1 — HARD STOP)

1. Ask **3–5 unlocked visual & ergonomic choices per round** across **1–2 rounds** via Harness-Optimal UX:
   - **Visual Aesthetic & Mood**: Minimal utility, warm editorial, high-density SaaS, tactile consumer, or reference style?
   - **Theme Support**: Light only, Dark only, or Light + Dark (system default)?
   - **Brand Accent & Typography Direction**: Preferred primary accent mood & font character (or approve recommended accessible pairing)?
   - **Density & Navigation Chrome**: Compact vs. comfortable density; sidebar vs. top-nav vs. mobile bottom tabs?
   - **Optional Visual Prototyping (Step 8 Opt-In)**: Plan to run **`app-figcraft-design`** later (after skills & subagents are set up) or skip it? *(Locking this now ensures `app-curate-skills` and `app-design-subagents` install/configure FigCraft support only when needed.)*
2. Set `steps["app-design"].status = "in_progress"`, ask Round 1, and **HARD STOP**. Run a brief follow-up round only if replies open ergonomic edge cases (e.g., tablet split-view, high-contrast outdoor mode).

### Step 3 — Draft `docs/DESIGN.md`

1. Read [design-template.md](./references/design-template.md) and [complex-controls-checklist.md](./references/complex-controls-checklist.md).
2. Populate `docs/DESIGN.md` completely:
   - Define all semantic tokens (never hardcoded hex in feature code; include dark-mode stepped surface + `1px` border rule if dark mode scoped), iconography/media rules, z-index scale, and global interactive micro-states.
   - Map **every `SCR-*`** from `docs/FLOWS.md` to a responsive **Layout Archetype** + platform ergonomics (touch targets, safe areas, keyboard avoidance) without duplicating `FLOWS.md` field lists.
   - Build the **`CMP-*` Component Reuse Matrix** tagging every reusable component as `ui` or `shared` with variants, states, and `SCR-*` consumers.
   - Author the **Complex Interactive Controls Quality Contract** covering every complex control from `docs/FLOWS.md` using [complex-controls-checklist.md](./references/complex-controls-checklist.md) and the locked primitive library from `docs/ARCHITECTURE.md` (explicitly banning raw `<select>`, `<input type="date">`, `alert()`, and non-portaled clipped menus).
   - Define content resilience/overflow, microcopy consistency, feedback states, and WCAG AA accessibility checklist.
3. Keep `steps["app-design"].status = "in_progress"`.

### Step 4 — Review Gate (Gate 2 — HARD STOP) & Handoff

1. Summarize aesthetic direction, theme/tokens, `CMP-*` reuse count (`ui` vs. `shared`), and covered complex controls; ask for approval or edits via Harness-Optimal UX. **HARD STOP.**
2. **After explicit approval**:
   - Verify: all `SCR-*` mapped to Layout Archetypes, every complex control in `FLOWS.md` contracted, `CMP-*` matrix complete, zero `FLOWS.md`/`ARCHITECTURE.md` redundancy, `.agents/workflow-state.json` updated to `steps["app-design"].status = "done"`.
   - Record the FigCraft decision in `.agents/workflow-state.json` before routing to **`app-curate-skills`**:
     - If they opted **in** → set `has_figcraft: true`, leave `steps["app-figcraft-design"].status = "pending"`, and proceed to **`app-curate-skills`** (which will include FigCraft support, followed by `app-design-subagents`, then `app-figcraft-design`).
     - If they opted to **skip** → set `has_figcraft: false`, `steps["app-figcraft-design"].status = "skipped"`, and proceed to **`app-curate-skills`**.
     - If still undecided → ask **Use FigCraft visual design (Step 8)** vs. **Skip FigCraft** before advancing (**HARD STOP**).
