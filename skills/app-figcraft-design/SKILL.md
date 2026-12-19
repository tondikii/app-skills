---
name: app-figcraft-design
description: >-
  Optional (skippable) step 6 of the application workflow. Use after
  docs/DESIGN.md and docs/FLOWS.md are ready when the user wants to generate
  high-craft visual UI/UX artboards, reusable design-system components
  (including open control states), rendered per-screen PNGs, and a structured
  design handoff manifest using FigCraft (figcraft-cli / MCP) under
  docs/design/. Can be cleanly skipped without breaking downstream skills.
---

# Optional Visual UI/UX Design & Handoff with FigCraft

Use **FigCraft** (`https://github.com/storytold/figcraft` / `https://getartcraft.com/apps/figcraft` — `figcraft-cli` & built-in MCP server) to transform `docs/DESIGN.md` and `docs/FLOWS.md` into high-craft visual UI/UX artboards (`docs/design/app.figcraft`), crisp per-screen reference PNGs (`docs/design/exports/`), and a machine-readable `docs/design/design-manifest.json` so downstream UI and Visual QA subagents achieve pixel-accurate design-to-code parity.

> **Optional / Skippable**: This step is strictly optional. If the user prefers to skip visual design (or `has_ui: false`), set `steps["app-figcraft-design"].status = "skipped"` and `has_figcraft: false` in `.agents/workflow-state.json` and hand off directly to **`app-curate-skills`**.

## Scope & SSOT Boundaries

- **Owns**:
  - Visual UI/UX design source file (`docs/design/app.figcraft`) organized cleanly into Design System, Screens, and States/Overlays pages
  - Rendered `@2x` visual reference PNGs (`docs/design/exports/<SCR-ID>[--state][--viewport].png`)
  - Machine-readable handoff manifest (`docs/design/design-manifest.json`) mapping canonical `SCR-*` & `CMP-*` IDs to FigCraft node IDs, tokens, layout metrics, viewports, and PNG paths
- **Does NOT own**:
  - Functional requirements (`docs/SPEC.md`), screen functional inventory (`docs/FLOWS.md`), or design-system policy (`docs/DESIGN.md`) — whenever visual exploration uncovers a better layout, token, or UX improvement, **back-sync** the delta to `docs/DESIGN.md` / `docs/FLOWS.md` before finalizing

## Prerequisites & Environment Discovery (Step 0)

1. Check `.agents/workflow-state.json`. If `has_ui: false`, automatically mark `app-figcraft-design: skipped`, `has_figcraft: false`, and hand off to `app-curate-skills`.
2. Read `docs/PRD.md` (target platforms), `docs/DESIGN.md` (semantic tokens, typography, icons, layout archetypes, `CMP-*` Component Reuse Matrix, Complex Controls Contract), and `docs/FLOWS.md` (all `SCR-*`, Per-Screen Functional Breakdown, Required States). If `DESIGN.md` or `FLOWS.md` is missing, stop and complete them first.
3. **HARD STOP — Confirm Mode Before Creating Any Canvas**: Ask the user to confirm and **END YOUR TURN IMMEDIATELY** (do not create `docs/design/app.figcraft` until they reply, unless they already explicitly specified the mode in their invocation):
   - **Run FigCraft Design** — choosing **Live Canvas Mode** (enable *Preferences › AI agents… › Let AI agents use this window* in FigCraft desktop, or launch `figcraft --control <port>` + `figcraft-cli mcp --attach <port>`), OR **Headless Mode** (`figcraft-cli mcp` / `--headless`), OR
   - **Skip FigCraft** and proceed directly to `app-curate-skills`.
4. **Discover Live FigCraft Capabilities & Security Roots Before Authoring**:
   - Verify `figcraft-cli` and/or the `figcraft` MCP server is available. If missing, give concise setup steps referencing `https://github.com/storytold/figcraft` (packaged binary or `cargo build --release -p figcraft-cli`) and pause—**never fabricate fake `.figcraft` files**.
   - **Automation Roots Check**: Ensure the project directory (`<repo-root>/docs/design/`) is within FigCraft's authorized automation root configuration so file reads/writes succeed cleanly without permission errors.
   - Inspect available MCP tools and/or run `figcraft-cli --help` & `figcraft-cli commands --filter <area>` (e.g., `create_node`, `layout.add`, variables, export) so you use exact supported commands and schemas without guessing.
   - Derive canvas frame dimensions strictly from `docs/PRD.md` target platforms & `docs/DESIGN.md` breakpoints (e.g., Web Responsive: `1440×900` + `390×844`; Mobile-only: `390×844`; Desktop-only: `1440×900`).

## Step-by-Step Procedure

Read [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md) for canonical naming, CLI commands, Visual Self-Inspection Rubric, and the exact `design-manifest.json` schema.

### Step 1 — Build Design System Page First (Canvas Gate 1)

Never jump straight into screens. Lock reusable foundations first:

1. Create `docs/design/app.figcraft` with page **`01-Design-System`**.
2. Define **Variables & Styles** matching `docs/DESIGN.md` Section 2 1:1 (semantic Light/Dark color variable modes, typography styles, spacing & radius tokens).
3. Build reusable **Components & Variants** for every `CMP-*` in `docs/DESIGN.md` using **Auto-Layout** (`layout`, `gap`, `padding`, `fixed`/`hug`/`fill` sizing)—never sloppy absolute positioning.
4. **Mandatory Open-State Showcase**: Explicitly design expanded/open visual states of every fragile complex control from `docs/DESIGN.md` (`CMP-02-Select--open`, `CMP-02-Combobox--searching`, `CMP-03-DatePicker--open-calendar`, `CMP-04-Dialog--open`, `CMP-05-Drawer--open`) showing elevated surfaces, crisp `1px` borders, active/selected highlights, and spacing.
5. **Visual Self-Inspection & Gate 1 (HARD STOP)**:
   - Export/render `01-Design-System` and open-control frames at `@2x` PNG, inspect the rendered PNGs visually using the **8-Point Visual Defect Check** in [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md), fix any clipping/contrast/alignment flaws, then present to the user and **END YOUR TURN** for **Gate 1 Sign-Off** before starting Step 2.

### Step 2 — Design Hero Reference Screens (Canvas Gate 2)

1. Create page **`02-Screens`** and design the 2–3 highest-value hero screens from `docs/FLOWS.md` (e.g., `SCR-01-Dashboard`, `SCR-02-CreateItem`) by **instantiating** approved components from `01-Design-System`.
2. Populate frames with **realistic domain data** matching `docs/SPEC.md` entities (including realistic long titles, formatted dates/currencies, and badges—never `"Lorem ipsum"`).
3. Render primary target viewports (and if Light + Dark themes are scoped in `docs/DESIGN.md`, render at least the primary hero screen in **both Light and Dark modes** to verify dark surface elevation & border contrast).
4. Visually inspect every rendered PNG against the **8-Point Visual Defect Check**, refine until clean, then present to the user and **END YOUR TURN** for **Gate 2 Sign-Off** before scaling to remaining screens.

### Step 3 — Incremental Full Screen & State Coverage + Back-Sync

1. Build all remaining `SCR-*` surfaces from `docs/FLOWS.md` in **safe incremental batches (3–4 screens per batch)**, saving `docs/design/app.figcraft` and rendering/inspecting after each batch (avoids MCP timeouts and keeps canvas clean).
2. Arrange frames cleanly left-to-right grouped by `FLW-*` journey with generous canvas spacing and clear frame titles (zero overlapping frames); wire key prototype transitions if supported.
3. Create page **`03-States-And-Overlays`** covering every critical non-default state from `docs/FLOWS.md` (`--empty`, `--loading`, `--error`, `--filtered-empty`, plus modals/drawers/open controls in real screen context).
4. **Back-Sync Rule**: If visual design uncovered any UX improvement (merged screen, adjusted filter, refined token), immediately update `docs/DESIGN.md` and/or `docs/FLOWS.md` so all upstream docs stay 100% in sync.

### Step 4 — Integrity Audit, Handoff Bundle & State Update

1. Run `figcraft-cli info docs/design/app.figcraft --json` and verify:
   - Zero missing fonts (resolve missing fonts or use deterministic bundled fonts/`--no-system-fonts`).
   - All expected pages, variables, components, and canonical `SCR-*` frames are present.
2. Export deterministic `@2x` PNGs for every screen, target viewport, key state, and open complex control into `docs/design/exports/` using canonical filenames.
3. Generate **`docs/design/design-manifest.json`** conforming to [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md), capturing exact tokens (light/dark), typography/spacing metrics, `CMP-*` open-state PNGs, and every `SCR-*` mapping (`figcraft_node_id`, `viewport`, `state`, `components_used`, `layout_notes`, `png_path`).
4. **Final Review Gate (HARD STOP)**: Keep `steps["app-figcraft-design"].status = "in_progress"`, present the exported screens/manifest summary to the user, and **END YOUR TURN** for final sign-off. Only after explicit user approval, update `.agents/workflow-state.json` setting:
   - `has_figcraft: true`
   - `steps["app-figcraft-design"].status = "done"`

## Exit Criteria (Verification Checklist)

Before finishing (when NOT skipped), verify:
- [ ] `docs/design/app.figcraft` exists with `01-Design-System`, `02-Screens`, and `03-States-And-Overlays` built using Variables, Auto-Layout, and reusable Components.
- [ ] `figcraft-cli info docs/design/app.figcraft --json` reports zero missing fonts and valid structure.
- [ ] Open/expanded states of all complex controls (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`) are explicitly designed and exported as PNGs.
- [ ] 100% of `SCR-*` surfaces from `docs/FLOWS.md` (matching every section/field/action in Per-Screen Functional Breakdown) are designed with realistic domain copy across target viewports (and dark mode if scoped).
- [ ] Every exported PNG in `docs/design/exports/` passed the **8-Point Visual Defect Check** (zero text overlap, clipping, low contrast, or alignment errors).
- [ ] `docs/design/design-manifest.json` accurately maps tokens, `CMP-*`, and `SCR-*` to FigCraft node IDs, layout metrics, and PNG paths.
- [ ] Any visual-design refinements were back-synced to `docs/DESIGN.md` / `docs/FLOWS.md`.
- [ ] `.agents/workflow-state.json` is updated (`has_figcraft: true`, `app-figcraft-design: done`).

## Next Step Handoff

Once verified (or skipped), inform the user and recommend proceeding to **`app-curate-skills`** to assemble the project's 3-Tier agentic skills suite (automatically including FigCraft inspection & visual-parity QA when `has_figcraft: true`).
