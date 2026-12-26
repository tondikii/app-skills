---
name: app-design-figcraft
description: Use when authoring FigCraft artboards and PNG exports alongside the interactive prototype in a project with design_addon set to figcraft.
---

# FigCraft Visual Design Add-on (`design_addon: figcraft`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*.

**Owns**: `docs/design/{app.figcraft,exports,design-manifest.json}` (back-sync token/UX changes to root `DESIGN.md` and `docs/FLOWS.md`). Canonical parity PNGs stay in `docs/design/screens/` from the HTML prototype.
**Rules**: Never fabricate `.figcraft` files or bypass FigCraft preferences/tokens. If unavailable or declined, run `appctl transition --design-addon=none` and use the HTML prototype path.

## Procedure

Load [figcraft-handoff-schema.md](references/figcraft-handoff-schema.md) before authoring. Optional user-provided assets live in `docs/design/references/` when supplied.

1. **Detect mode:** read `.agents/workflow-state.json`, `DESIGN.md`, `docs/FLOWS.md`; probe FigCraft MCP or `figcraft-cli` (schema §1A). MCP active -> use it; CLI found `(Recommended)` -> headless `figcraft-cli run`; Live Canvas requested -> show §1B checklist and stop; missing -> ask once (install with consent / manual download / skip). Verify `--help` and `figcraft-cli commands --filter <area>`.
2. **Author artboards:** build selected artboards and overlay states with shared tokens (single writer for `app.figcraft`). View renders, fix defects, export requested frames, and run `figcraft-cli info docs/design/app.figcraft --json` for font checks.
3. **Hand off:** index artboards/states/exports in `design-manifest.json`, update `DESIGN.md` and `docs/design/prototype/index.html` using `app-design`'s `prototype-protocol.md`, run `check-prototype.mjs`, and return to the `app-design` gate.
