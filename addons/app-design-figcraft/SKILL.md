---
name: app-design-figcraft
description: Optional add-on for app-design. Authors selected FigCraft artboards and exports alongside the interactive prototype, used when design_addon is figcraft.
---

# Optional FigCraft Visual Design (`docs/design/`)

Add-on for `app-design` (`design_addon: figcraft` in `.agents/workflow-state.json`). It authors selected artboards. The interactive prototype, checks and gate follow the app-design contract. Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

**Owns**: `docs/design/{app.figcraft,exports,design-manifest.json}`. Back-sync token/UX upgrades into root `DESIGN.md` and `docs/FLOWS.md`.
**Output contract**. Keep FigCraft PNG exports under `docs/design/exports/`. The interactive prototype provides canonical parity PNGs under `docs/design/screens/`.
**Rules**: Never bypass FigCraft preferences/tokens or fabricate `.figcraft` files. If FigCraft is unavailable or declined, set `design_addon: none` and let `app-design` use the HTML prototype path.

## Procedure

Load [figcraft-handoff-schema.md](references/figcraft-handoff-schema.md) before authoring. Visual reference discovery is done by `app-design` already (`docs/design/references/`).

0. **Detect mode**: read `.agents/workflow-state.json`, `DESIGN.md`, `docs/FLOWS.md`. Probe an active FigCraft MCP and `figcraft-cli` on `PATH` / OS paths (schema section 1A).
   - Active MCP: use it. `figcraft-cli` found (Recommended): headless `figcraft-cli run`. Live Canvas requested: show checklist 1B and stop. CLI missing: ask once: install with consent / manual download / skip (then `design_addon: none`).
   - Verify `--help` (or MCP ping) and run `figcraft-cli commands --filter <area>` before authoring.
1. **Author selected artboards**. Use approved references and shared tokens. Build the artboards and overlay states needed for design review, using one writer for `app.figcraft`. View renders, fix defects and export requested frames. Check missing fonts via `figcraft-cli info docs/design/app.figcraft --json`.
2. **Hand off**. Index artboards, states and export paths in `design-manifest.json`. Apply relevant decisions to root `DESIGN.md` and the complete `index.html` prototype under the [prototype protocol](../../skills/app-design/references/prototype-protocol.md).
3. **Return to app-design**. Run the shared check script for canonical parity PNGs and complete the Architecture+Design gate.
