---
name: app-design
description: >-
  Use after docs/FLOWS.md is ready to define the visual design system, semantic
  design tokens, responsive layout shell, Component Reuse Matrix (CMP-*),
  Complex Interactive Controls Quality Contract (Select, Combobox, DatePicker,
  Dialog, Drawer, Table, Toast), and accessibility rules in docs/DESIGN.md.
  Trigger when the user asks to create the UI/UX design system, define
  components and visual tokens, or proceed to step 5 of the application workflow.
---

# App Design System, Component Architecture & Interactive Controls

Translate `docs/ARCHITECTURE.md` (locked UI primitive library & platform targets) and `docs/FLOWS.md` (complete `SCR-*` inventory, per-screen functional breakdown, and required controls/states) into an authoritative `docs/DESIGN.md` that guarantees cohesive visual craft, high component reusability, and **production-grade interactive controls**—ready to feed directly into `app-figcraft-design` (optional) or Milestone 1 UI implementation.

## Scope & SSOT Boundaries

- **Owns**:
  - Aesthetic direction & visual hierarchy principles
  - Semantic design tokens (light/dark colors with dark-mode surface elevation rules, typography, iconography & media standards, spacing, radii, elevation, z-index layering scale, motion, and global interactive state rules)
  - Responsive layout shell, breakpoints, navigation chrome, **Layout Archetypes mapped to `SCR-*`** (column ratios, max-widths, drawer sizes, mobile stacking), and platform ergonomics (touch targets, safe areas, keyboard avoidance)
  - **Component Reuse Matrix (`CMP-01`, `CMP-02`, ...)** separating domain-agnostic UI primitives (`components/ui/`) and shared composite components (`components/shared/`), mapped to every `SCR-*` screen that uses them
  - **Complex Interactive Controls Quality Contract** (explicit anatomy, portal/layering, keyboard nav, open-state UX, responsive adaptation, and banned native anti-patterns for every complex control listed in `docs/FLOWS.md`)
  - Content resilience/overflow rules, microcopy consistency guidelines, and visual accessibility standards (WCAG AA contrast, focus rings, reduced motion, ARIA semantics)
- **Does NOT own**:
  - Screen data fields, user journeys, or business flow logic (`docs/FLOWS.md` — reference `SCR-*` IDs only)
  - Tech stack choices, folder structure, or backend/DB architecture (`docs/ARCHITECTURE.md`)
  - Functional requirements (`docs/SPEC.md`)

## Prerequisites

1. Check `.agents/workflow-state.json`. If `has_ui: false` (headless API/CLI-only app), **STOP and ask** whether the user wants to **skip `app-design`** (`status: "skipped"`) or author a brief CLI output/formatting spec, then wait for their reply.
2. Read `docs/ARCHITECTURE.md` (UI primitive library, styling system, target platforms) and `docs/FLOWS.md` (every `SCR-*`, Per-Screen Functional Breakdown, Required Complex Controls, Required States).
3. If `docs/FLOWS.md` is missing, stop and recommend running `app-flows` first so `DESIGN.md` never guesses screens or controls.

> **Interactive Two-Gate Rule (Non-Negotiable — All Harnesses)**
> - **Gate 1 (Design Direction Lock)**: NEVER draft `docs/DESIGN.md` in the same turn that you ask aesthetic/UX questions. Set `steps["app-design"].status = "in_progress"` and **END YOUR TURN IMMEDIATELY** to wait for the user's answers.
> - **Gate 2 (Review Lock)**: NEVER mark `steps["app-design"].status = "done"` until the user explicitly approves the drafted `docs/DESIGN.md`.
> - **Explicit-Only Fast-Track**: Skip design grilling ONLY if the user explicitly instructs you to generate `docs/DESIGN.md` with your defaults without asking.

## Step-by-Step Procedure

### Step 1 — Audit Controls & Reuse Opportunities from `docs/FLOWS.md`

Before grilling the user, extract directly from `docs/FLOWS.md`:
1. Every **complex interactive control** required across all `SCR-*` surfaces (e.g., Select, Multi-Select, Combobox, Date/Range Picker, Dialog, Drawer/Sheet, Popover, Dropdown Menu, Data Table, Tabs, Toast).
2. Every **repeated UI pattern** appearing on 2+ screens (e.g., PageHeader, FilterBar, EmptyState, ErrorBanner, ConfirmDialog, EntityCard, StatusBadge) so they are promoted upfront into the **Component Reuse Matrix (`CMP-*`)**.
3. Platform & viewport constraints (desktop dense workspace vs. mobile-first touch vs. cross-platform web + mobile).

### Step 2 — Balanced Multi-Round Grilling (Lock Aesthetic & Ergonomic Direction Before Writing)

Conduct a focused design-system interview across **1–2 rounds** (3–5 questions per round) before drafting `docs/DESIGN.md`:

1. **Probe Core Visual & Ergonomic Trade-Offs** (for each question, briefly state **why it matters** and present **2–3 concrete options with trade-offs**, marking one `(Recommended)`):
   - **Visual Aesthetic & Mood**: Clean/minimal utility, editorial/warm, high-density SaaS dashboard, bold consumer brand, or reference inspiration?
   - **Theme Support**: Light only, Dark only, or Light + Dark with system default?
   - **Brand Palette & Typography Preference**: Preferred primary accent color/mood and font pairing (or approve recommended accessible pairing)?
   - **Information Density & Navigation Chrome**: Compact vs. comfortable spacing (e.g., high-speed touch POS vs. analytical dashboard); sidebar vs. top-nav vs. mobile bottom tabs?
   - **Visual Prototyping Choice (Previewing Step 6)**: Does the user plan to run optional **`app-figcraft-design`** next? (If yes, ensure token naming and component variant tables map 1:1 to FigCraft Variables & Component Sets.)
2. **Cross-Harness HARD STOP (Mandatory)**:
   - Set `steps["app-design"].status = "in_progress"` in `.agents/workflow-state.json`.
   - **DO NOT write `docs/DESIGN.md` and DO NOT proceed to Step 3 in this turn.**
   - Use a native blocking question tool only if your harness pauses execution; otherwise output numbered markdown questions and **END YOUR TURN IMMEDIATELY**.
3. **Follow-Up Round (If Needed)**:
   - If the user's answers introduce specific brand/platform ergonomics questions (e.g., tablet landscape split-view rules, outdoor high-contrast readability, complex control mobile behavior), ask 2–4 focused follow-up questions and **HARD STOP** again before Step 3.
4. **Fast-Track Mode (Explicit Opt-In Only)**:
   - Activate **only** if the user explicitly asks to skip design questions and generate `docs/DESIGN.md` using your recommendations.

### Step 3 — Draft `docs/DESIGN.md` (Only After Design Direction Is Locked)

1. Read [design-template.md](./references/design-template.md) and [complex-controls-checklist.md](./references/complex-controls-checklist.md).
2. Write `docs/DESIGN.md` completely:
   - Define **semantic tokens** (light/dark colors with dark-mode surface border elevation, typography, **iconography & media rules**, spacing, radii, z-index scale, motion, and **global interactive micro-states** for hover/active/focus-visible/selected/disabled/read-only).
   - Map every `SCR-*` from `docs/FLOWS.md` to a concrete **Layout Archetype** (e.g., List/Table View, 8/4 Split Detail View, Slide-Over Form Drawer, Centered Auth Card) with exact desktop/mobile spatial composition—without repeating data fields or journeys from `docs/FLOWS.md`.
   - Build the **Component Reuse Matrix (`CMP-01`, ...)** clearly tagging each component as `ui` (domain-agnostic primitive) or `shared` (cross-feature composite), listing its variants, states, and exact `SCR-*` screens where it is reused.
   - Author the **Complex Interactive Controls Quality Contract** tailored to every complex control discovered in `docs/FLOWS.md`, incorporating all applicable rules from [complex-controls-checklist.md](./references/complex-controls-checklist.md) and explicitly enforcing the locked UI primitive library from `docs/ARCHITECTURE.md` (banning raw browser `<select>`, `<input type="date">`, `alert()`, and non-portaled clipped dropdowns).
   - Specify **Content Resilience & Overflow Rules** (truncation, long text/numbers, empty/null fallbacks), **Microcopy Consistency**, **Platform Ergonomics** (mobile safe-areas/keyboard avoidance or desktop shortcuts), and explicit visual treatments for **Empty, Loading (Skeleton), Validation Error, and System Error** states.
3. Keep `steps["app-design"].status = "in_progress"` in `.agents/workflow-state.json` (**do NOT mark `"done"` yet**).

### Step 4 — Draft Review Gate (HARD STOP) & Approval State Update

1. Summarize the visual direction, semantic token system, Component Reuse Matrix count (`ui` vs. `shared`), and covered Complex Controls.
2. **HARD STOP — END YOUR TURN**: Ask the user to approve `docs/DESIGN.md` or request edits. **Do NOT mark `app-design` as `"done"` in this turn.**
3. **On the next turn, only after explicit user approval** (or after applying requested edits and receiving approval):
   - Update `.agents/workflow-state.json` setting `steps["app-design"].status = "done"`.
   - Deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-design: done`, verify:
- [ ] Visual direction, theme, density, and prototyping choices were explicitly confirmed by the user **before** drafting (unless user explicitly opted into Fast-Track).
- [ ] `docs/DESIGN.md` exists and follows [design-template.md](./references/design-template.md).
- [ ] Semantic color (including dark-mode surface elevation rules if dark mode is scoped), typography, iconography/media, spacing, radius, elevation, z-index, motion, and global interactive state rules are concretely defined.
- [ ] Every `SCR-*` from `docs/FLOWS.md` is mapped to a responsive **Layout Archetype** with platform ergonomics (safe-areas/touch targets/keyboard rules).
- [ ] Every complex control mentioned in `docs/FLOWS.md` has an explicit specification in the **Complex Interactive Controls Quality Contract** (open-state behavior, portal/layering, keyboard nav, mobile adaptation, and banned raw-native anti-patterns).
- [ ] **Component Reuse Matrix (`CMP-*`)** separates `ui` primitives from `shared` composites and maps every reusable component to the `SCR-*` screens that use it.
- [ ] Content resilience/overflow rules, microcopy consistency, and accessibility baseline (contrast, focus-visible, touch targets, reduced motion, ARIA) are explicitly specified.
- [ ] Zero redundancy with `docs/FLOWS.md` (no restated user journeys) or `docs/ARCHITECTURE.md` (no restated folder trees/DB schemas).
- [ ] The user explicitly reviewed and approved `docs/DESIGN.md`, and `.agents/workflow-state.json` is updated with `app-design: done` (only after user approval).

## Next Step Handoff

Once verified, inform the user that `docs/DESIGN.md` is ready and present the clear next-step choice:
- **Option A (Optional Visual Design)**: Proceed to **`app-figcraft-design`** to create visual UI/UX artboards, Design System components (including open control states), and PNG/manifest handoff in FigCraft (`docs/design/`).
- **Option B (Skip FigCraft)**: Skip Step 6 and proceed directly to **`app-curate-skills`** to assemble the project's agentic skills suite.
