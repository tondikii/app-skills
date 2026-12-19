---
name: app-figcraft-design
description: >-
  Optional (skippable) step 8 of the app workflow. Use after docs/DESIGN.md,
  .agents/skills-manifest.json, and .agents/subagents/ROSTER.md are ready (when
  has_figcraft is true) to run real-world UI reference discovery and high-craft
  FigCraft artboards (Design System + open control states, screens, @2x PNG
  exports, and design-manifest.json under docs/design/). Can be cleanly skipped
  without affecting downstream skills.
---

# Optional Visual UI/UX Design & Handoff with FigCraft

Use **FigCraft** (`storytold/figcraft` — `figcraft-cli` / MCP) to turn `docs/DESIGN.md` and `docs/FLOWS.md` into high-craft artboards (`docs/design/app.figcraft`), `@2x` per-screen PNGs (`docs/design/exports/`), and `docs/design/design-manifest.json` for pixel-accurate UI implementation and Visual QA parity.

> **Optional / Skippable**: If `has_ui: false` or the user chooses to skip, set `steps["app-figcraft-design"].status = "skipped"`, `has_figcraft: false` in `.agents/workflow-state.json` (and offer to prune unused `project-figcraft` / `figcraft-designer` artifacts if they were curated earlier) and hand off directly to **`app-plan-milestones`**.

## Scope Boundaries

- **Owns**: Curated visual references & Visual DNA (`docs/design/references/`), FigCraft file (`docs/design/app.figcraft`), `@2x` renders (`docs/design/exports/*.png`), handoff manifest (`docs/design/design-manifest.json`).
- **Excludes**: Requirements (`SPEC.md`), screen IA (`FLOWS.md`), design-system policy (`DESIGN.md`)—whenever visual craft uncovers better typography, surface polish, or UX, **back-sync** `DESIGN.md`/`FLOWS.md` immediately (and confirm `project-design-system` references `DESIGN.md` rather than stale copied tokens).

## Interaction & Hard-Stop Rules

- **Harness-Optimal UX**: At every gate (Mode Confirm, Gate 0 Reference Direction, Gate 1 Design System, Gate 2 Hero Screens, Final Sign-Off), use the harness's native interactive question tool (e.g., `ask_question`, `AskUserQuestion`) with `(Recommended)` first (or numbered `a/b/c` markdown + quick-reply hint). Never re-ask a mode/option the user already specified.
- **Strict Hard Stop**: Never advance past a gate or modify `app.figcraft` in the same turn that you ask for sign-off—**stop immediately** and wait for the user's reply.
- **State Discipline**: Keep `steps["app-figcraft-design"].status = "in_progress"` until final user approval; set `has_figcraft: true` and `"done"` only after final approval.

## Procedure

Load [visual-reference-discovery.md](./references/visual-reference-discovery.md) before Step 1 (Gate 0) and [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md) before Step 2 (commands, 10-Point Craft Check, manifest schema).

### Step 0 — Prerequisites, Auto-Detect & Minimal Manual Gate

1. Check `.agents/workflow-state.json`: if `has_ui: false` or `has_figcraft: false`, auto-skip to `app-plan-milestones`. Read `PRD.md`, `DESIGN.md`, `FLOWS.md`, `skills-manifest.json`, and `ROSTER.md` (stop if `DESIGN.md` or `FLOWS.md` is missing). Load curated FigCraft/UI skills.
2. **Auto-Detect Silently**: Probe for (a) an active FigCraft MCP tool in this harness, (b) `figcraft-cli` on `PATH` or standard OS paths (incl. Linux `.AppImage cli` — [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md) §1A), and auto-resolve `<ABS_DESIGN_DIR>` = `<repo-root>/docs/design`.
3. **Pick Lowest-Friction Path & Explain Any Manual Step First**: Set `status = "in_progress"`. Never bypass FigCraft security preferences/tokens or fabricate `.figcraft` files.
   - **Already-Active Live MCP**: Use immediately.
   - **Direct Headless CLI *(Recommended Zero-Config Default)***: Uses `figcraft-cli run` / `info` / `render` / `export` directly—**0 manual steps** once `figcraft-cli` exists (no MCP setup, no restart, no *Preferences* toggle; user can open `docs/design/app.figcraft` anytime to view/edit).
   - **Guided Live Canvas Mode *(Optional)***: Only if user explicitly wants live editing in an open window. First show the exact minimal manual checklist (§1B of [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md): enable *Preferences › AI agents…*, authorize `<repo-root>/docs/design`, and register/reload MCP only if missing) and **HARD STOP** until confirmed (or switched to Direct Headless CLI).
   - **If `figcraft-cli` is missing**: Explain the 1-step option upfront and **HARD STOP**—offer to run official install with consent (`brew install figcraft-cli` on macOS or official release binary on Windows/Linux), show the 1 manual download/command if offline, or **Skip FigCraft** (fallback skip → `app-plan-milestones`, offering to **remove (recommended)** or keep `project-figcraft` & `figcraft-designer`, keeping `visual-qa-auditor` if `has_ui: true`).
4. **Verify & Inspect**: Confirm `figcraft-cli --help` (or MCP ping) works, run `figcraft-cli commands --filter <area>` before authoring, and derive canvas sizes from `PRD.md`/`DESIGN.md`.

### Step 1 — Agentic Visual Reference Discovery & Direction Lock (Gate 0 — HARD STOP)

Never build `01-Design-System` from abstract text tokens alone—ground visual craft in real shipped apps first:
1. Follow [visual-reference-discovery.md](./references/visual-reference-discovery.md) to fetch real UI screenshots (no login/CAPTCHA bypass!) from Tier 1–3 public sources into `docs/design/references/candidates/` and **visually inspect** every candidate.
2. Present **3–4 contrasting visual directions** (including hybrid when surfaces differ, marking 1 `(Recommended)` with Visual DNA preview, trade-offs, clickable PNG links, plus options to supply own reference or skip external references) via Harness-Optimal UX and **HARD STOP**.
3. **After selection**: Copy winning PNG(s) to `docs/design/references/selected/`, write `docs/design/references/direction.md` (borrow craft, not brand), and **immediately back-sync** any font pairing, Bold `700`/tracking/mono, or surface/divider upgrades into `docs/DESIGN.md` before Step 2.

### Step 2 — Build `01-Design-System` Page First (Gate 1 — HARD STOP)

1. Create `docs/design/app.figcraft` with page **`01-Design-System`**:
   - Define Variables & Styles matching back-synced `docs/DESIGN.md` 1:1 (Light/Dark modes, calibrated typography, spacing, radii, elevation).
   - Build Auto-Layout Components & Variants for every `CMP-*` honoring `direction.md` anti-"box-soup" surface craft (zero clipped heights or clipped drop shadows).
   - **Mandatory Open-State Showcase**: Explicitly design open states of every complex control (`CMP-02-Select--open`, `CMP-02-Combobox--searching`, `CMP-03-DatePicker--open-calendar`, `CMP-04-Dialog--open`, `CMP-05-Drawer--open`).
2. Render `@2x` PNGs, run the **10-Point Visual Craft & Defect Check** ([figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md) §3) — delegating to read-only **`visual-qa-auditor`** when defined in `ROSTER.md` — fix all defects via `figcraft-designer` (sequential single-writer on `app.figcraft`), present to the user, and **HARD STOP** for Gate 1 Sign-Off.

### Step 3 — Hero Reference Screens (Gate 2 — HARD STOP)

1. Create page **`02-Screens`** and design the 2–3 highest-value hero `SCR-*` screens by **instantiating** `01-Design-System` components with realistic domain data matching `SPEC.md` (zero `"Lorem ipsum"`).
2. Render primary viewports (and both Light + Dark for the primary hero screen if dark mode is scoped).
3. Inspect every `@2x` PNG against the 10-Point Check (via **`visual-qa-auditor`** if available), refine until clean, present to the user, and **HARD STOP** for Gate 2 Sign-Off.

### Step 4 — Incremental Full Coverage, Handoff Bundle & Final Gate (HARD STOP)

1. Build remaining `SCR-*` surfaces in **sequential** batches of **3–4 screens** (using `figcraft-designer` if defined in `ROSTER.md`—never run two writers concurrently against `app.figcraft`; saving & inspecting each batch to avoid timeouts), arranged cleanly by `FLW-*` with zero frame overlaps.
2. Create page **`03-States-And-Overlays`** covering critical non-default states (`--empty`, `--loading`, `--error`, `--filtered-empty`, modals/drawers/open controls in context). Back-sync any UX/token/`CMP-*` improvements to `DESIGN.md`/`FLOWS.md`, and run a quick **skill sync check** confirming `.agents/skills/project-design-system/SKILL.md` and `project-figcraft` contain zero stale copied tokens or conflicting rules.
3. Run `figcraft-cli info docs/design/app.figcraft --json` (confirm **0 missing fonts** and all canonical `SCR-*`/`CMP-*` frames present).
4. Export deterministic `@2x` PNGs to `docs/design/exports/` and write **`docs/design/design-manifest.json`** per [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md) §4.
5. Present the exported screens & manifest summary via Harness-Optimal UX and **HARD STOP** for final sign-off.
6. **After explicit approval**: Update `.agents/workflow-state.json` (`has_figcraft: true`, `steps["app-figcraft-design"].status = "done"`) and recommend **`app-plan-milestones`**.
