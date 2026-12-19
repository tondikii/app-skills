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

- **Harness-Optimal UX**: At every gate (**Gate 0 Direction → Gate 1 DS + Hero Preview → Final Sign-Off**; add Mode/Install pause *only* when CLI is missing or Live Canvas requested), use the harness's native interactive question tool with `(Recommended)` first (or numbered `a/b/c` markdown). Never re-ask stated options.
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
1. Follow [visual-reference-discovery.md](./references/visual-reference-discovery.md) to fetch **2–3 strong** real UI screenshots **in parallel** (no login/CAPTCHA bypass!) into `docs/design/references/candidates/` and inspect them together in one turn.
2. Present **3 contrasting visual directions** (marking 1 `(Recommended)`, brief Visual DNA + PNG links, plus supply-own/skip options) via Harness-Optimal UX and **HARD STOP**.
3. **After selection**: Copy winning PNG(s) to `docs/design/references/selected/`, write `docs/design/references/direction.md` (borrow craft, not brand), and **immediately back-sync** any font/tracking/surface upgrades into `docs/DESIGN.md` before Step 2.

### Step 2 — `01-Design-System` + Primary Hero Preview (Combined Gate 1 — HARD STOP)

*(Combines DS + hero verification into one fast sign-off gate without sacrificing craft.)*
1. Create `docs/design/app.figcraft` with page **`01-Design-System`**: Variables/Styles matching `docs/DESIGN.md` 1:1 (Light/Dark, calibrated typography, spacing, radii, elevation), Auto-Layout `CMP-*` components honoring `direction.md` (zero clipped heights/shadows), and **Mandatory Open-State Showcase** (`Select--open`, `Combobox--searching`, `DatePicker--open-calendar`, `Dialog--open`, `Drawer--open`).
2. Add the **1–2 primary hero `SCR-*` screens** on page **`02-Screens`** instantiating `01-Design-System` components with realistic `SPEC.md` domain data (both Light + Dark for the hero screen if dark mode is scoped).
3. Render `@2x` PNGs (DS + open states + hero screen), run the **10-Point Craft Check** ([figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md) §3, via read-only `visual-qa-auditor` if in `ROSTER.md`), fix any defects via sequential `figcraft-designer` (**re-render changed frames only**), present to the user, and **HARD STOP** for Gate 1 Sign-Off.

### Step 3 — Full Coverage, Handoff Bundle & Final Sign-Off (HARD STOP)

1. Build remaining `SCR-*` surfaces in **sequential** batches of **4–5 screens** (single writer `figcraft-designer`—never run concurrent writers on `app.figcraft`; save & inspect each batch, re-rendering changed frames only), arranged by `FLW-*` with zero overlaps.
2. Create page **`03-States-And-Overlays`** covering critical non-default states (`--empty`, `--loading`, `--error`, `--filtered-empty`, modals/drawers/open controls in context). Back-sync any UX/token/`CMP-*` upgrades to `DESIGN.md`/`FLOWS.md`, and quickly confirm `project-design-system` / `project-figcraft` hold zero stale copied tokens.
3. Run `figcraft-cli info docs/design/app.figcraft --json` (confirm **0 missing fonts** and all canonical `SCR-*`/`CMP-*` frames present).
4. Export deterministic `@2x` PNGs to `docs/design/exports/` and write **`docs/design/design-manifest.json`** per [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md) §4.
5. Present the concise export & manifest summary via Harness-Optimal UX and **HARD STOP** for final sign-off.
6. **After explicit approval**: Update `.agents/workflow-state.json` (`has_figcraft: true`, `steps["app-figcraft-design"].status = "done"`) and recommend **`app-plan-milestones`**.
