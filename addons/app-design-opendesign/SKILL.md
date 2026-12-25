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
2. **Design on canvas**. Load selected references, root `DESIGN.md` tokens and the scoped inventory in `docs/FLOWS.md`. Use the canvas to design the scoped screens and states with product copy.
3. **Apply feedback**. Use pin-to-comment edits when requested and sync token changes to `DESIGN.md`.
4. **Export**. Consolidate the result into `docs/design/prototype/index.html` with shared `tokens.css`, deep links, working controls and complete scoped flows under the [prototype protocol](../../skills/app-design/references/prototype-protocol.md). Integrate canvas exports into the single HTML entry when the exporter emits separate files.
5. **Return to app-design**. Use the same project check script, review and approval gate.
