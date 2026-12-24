---
name: app-design-opendesign
description: Optional add-on for app-design. Uses Open Design (nexu-io/open-design) for visual canvas and pin-to-comment editing, exporting HTML prototypes into docs/design/prototype/ for screenshots and critique.
---

# Optional Open Design Add-on (`design_addon: opendesign`)

Add-on for `app-design` when `.agents/workflow-state.json` sets `design_addon: "opendesign"`. It replaces ONLY the HTML prototype authoring step; `DESIGN.md`, lint, screenshots, critique, and the Architecture+Design gate stay in `app-design`. Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

**Safety (mandatory):**
- NEVER run `curl ... | sh` or install scripts without explicit user approval.
- On Windows, `install.sh` is POSIX-only; use the `od` CLI directly.
- Always show the dry-run command first: `od mcp install <agent> --print` (where `<agent>` is `claude`, `codex`, `opencode`, or `antigravity`).

## Procedure

1. **Detect**: check if `od` (Open Design CLI, Apache-2.0, `nexu-io/open-design`) is installed (`od --version`) or if its MCP server is already active.
   - Missing: explain the setup and show `od mcp install <agent> --print` so the user can review it before running. Ask once: install manually and continue / fall back to `design_addon: none` (plain HTML prototype). Stop until answered.
   - Available: confirm MCP connection or CLI help.
2. **Design on canvas**: load root `DESIGN.md` tokens and `docs/FLOWS.md` hero `SCR-*` list into Open Design. Build 2-3 hero screens with real `SPEC.md` copy, light and dark themes, and open states for complex controls.
3. **Iterate via comments**: let the user inspect and add pin-to-comment feedback if requested, then apply changes on the canvas and back-sync any token changes into root `DESIGN.md`.
4. **Export back to the repo**: export HTML/CSS prototypes into `docs/design/prototype/<SCR>.html` (linking `tokens.css` or self-contained).
5. **Return to `app-design`**: run the Playwright screenshot loop, view the PNGs, run `impeccable detect` and the 10-point quality bar, then proceed to the Architecture+Design gate.
