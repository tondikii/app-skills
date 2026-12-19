---
name: app-figcraft-design
description: >-
  Optional Step 8: Run visual reference discovery and author FigCraft artboards,
  @2x PNGs, and design-manifest.json under docs/design/. Skippable when
  has_figcraft is false.
---

# Optional FigCraft Visual Design (`docs/design/`)

Build `app.figcraft`, `@2x` exports, and `design-manifest.json` from `DESIGN.md` + `FLOWS.md`. If `!has_ui` or skipped, set `has_figcraft: false`, `steps["app-figcraft-design"].status = "skipped"` (offer to prune unused `project-figcraft` / `figcraft-designer`), and route to **`app-plan-milestones`**.

**Scope**: Owns `docs/design/{references,app.figcraft,exports,design-manifest.json}`. Back-sync token/UX upgrades directly into `DESIGN.md` / `FLOWS.md`.

**Rules**: Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). **HARD STOP** at **Gate 0 (Direction)**, **Gate 1 (DS + Hero)**, and **Final Sign-Off** (plus missing-CLI or Live-Canvas setup). Never bypass FigCraft preferences/tokens or fabricate `.figcraft` files. Keep `status = "in_progress"` until final approval.

## Procedure

Load [visual-reference-discovery.md](./references/visual-reference-discovery.md) before Step 1 and [figcraft-handoff-schema.md](./references/figcraft-handoff-schema.md) before Step 2.

0. **Auto-Detect & Mode**: Read `.agents/workflow-state.json`, `PRD`, `DESIGN`, `FLOWS`, `skills-manifest.json`, `ROSTER.md` in parallel (stop if `DESIGN`/`FLOWS` missing; skip if `!has_ui` or `!has_figcraft`). Probe active FigCraft MCP and `figcraft-cli` on `PATH`/OS paths (§1A). Set `status = "in_progress"`.
   - **Active MCP** → use directly.
   - **`figcraft-cli` found (Recommended)** → use headless `figcraft-cli run` (0 manual steps).
   - **Live Canvas requested** → show §1B manual checklist and **STOP**.
   - **CLI missing** → offer official install with consent, manual download, or **Skip FigCraft** (prune offer) and **STOP**.
   - Verify `--help` (or MCP ping) and inspect `figcraft-cli commands --filter <area>` before authoring.
1. **Gate 0 — References & Direction (STOP)**: Fetch 2–3 real shipped UI screenshots **in parallel** (no login/CAPTCHA bypass) into `docs/design/references/candidates/`, inspect together, present 3 contrasting directions (`(Recommended)` first, plus supply-own/skip), **STOP**. On selection, copy winner(s) to `selected/`, write `direction.md`, and back-sync upgrades into `DESIGN.md`.
2. **Gate 1 — Design System + Hero Preview (STOP)**: Author `01-Design-System` (Light/Dark tokens, Auto-Layout `CMP-*`, **open states**: `Select--open`, `Combobox--searching`, `DatePicker--open-calendar`, `Dialog--open`, `Drawer--open`) + 1–2 primary hero `SCR-*` screens on `02-Screens` (real `SPEC.md` copy, Light+Dark if scoped). Render `@2x` PNGs, run the **10-Point Craft Check** (`visual-qa-auditor` if present), fix defects sequentially (re-render changed frames only), show PNGs, **STOP**.
3. **Full Coverage & Sign-Off (STOP)**: Build remaining `SCR-*` in sequential batches of 4–5 (single writer `figcraft-designer`, never parallel on `app.figcraft`). Add `03-States-And-Overlays` (`--empty`, `--loading`, `--error`, `--filtered-empty`, modals/open controls). Back-sync upgrades to `DESIGN.md`/`FLOWS.md`. Run `figcraft-cli info docs/design/app.figcraft --json` (0 missing fonts), export `@2x` PNGs, write `docs/design/design-manifest.json`, show summary, **STOP**. On approval, set `has_figcraft: true`, `status = "done"`, and recommend **`app-plan-milestones`**.
