---
name: app-design-figcraft
description: Optional add-on for app-design. Replaces the HTML prototype step with FigCraft artboards and exported PNGs under docs/design/, used when design_addon is figcraft.
---

# Optional FigCraft Visual Design (`docs/design/`)

Add-on for `app-design` (`design_addon: figcraft` in `.agents/workflow-state.json`). It replaces ONLY the prototype and screenshot steps; reference discovery, `DESIGN.md`, lint, quality bar and the Architecture+Design gate stay in `app-design`. Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

**Owns**: `docs/design/{app.figcraft,exports,design-manifest.json}`. Back-sync token/UX upgrades into root `DESIGN.md` and `docs/FLOWS.md`.
**Output contract**: PNGs in `docs/design/screens/<SCR>-<viewport>-<theme>.png` so `app-execute` visual parity works the same as with HTML prototypes (copy or export there; keep `design-manifest.json` as an index).
**Rules**: Never bypass FigCraft preferences/tokens or fabricate `.figcraft` files. If FigCraft is unavailable or declined, set `design_addon: none` and let `app-design` use the HTML prototype path.

## Procedure

Load [figcraft-handoff-schema.md](references/figcraft-handoff-schema.md) before authoring. Visual reference discovery is done by `app-design` already (`docs/design/references/`).

0. **Detect mode**: read `.agents/workflow-state.json`, `DESIGN.md`, `docs/FLOWS.md`. Probe an active FigCraft MCP and `figcraft-cli` on `PATH` / OS paths (schema section 1A).
   - Active MCP: use it. `figcraft-cli` found (Recommended): headless `figcraft-cli run`. Live Canvas requested: show checklist 1B and stop. CLI missing: ask once: install with consent / manual download / skip (then `design_addon: none`).
   - Verify `--help` (or MCP ping) and run `figcraft-cli commands --filter <area>` before authoring.
1. **Design system + hero**: author `01-Design-System` (light/dark tokens from `DESIGN.md`, auto-layout `CMP-*`, open states: select, combobox, date picker, dialog, drawer) and 1-2 hero `SCR-*` on `02-Screens` with real `SPEC.md` copy. Render `@2x` PNGs, view them yourself, run the 10-point check from `app-design` quality bar, fix defects (re-render changed frames only).
2. **Full coverage**: remaining `SCR-*` in sequential batches of 4-5 (single writer, never parallel on `app.figcraft`). Add `03-States-And-Overlays` (empty, loading, error, filtered-empty, modals, open controls). Run `figcraft-cli info docs/design/app.figcraft --json` (0 missing fonts), export `@2x` PNGs, write `design-manifest.json`.
3. Return to `app-design` for the critique loop and the Architecture+Design gate (show the exported PNGs).
