---
name: app-design-opendesign
description: Use when designing UI screens on the Open Design visual canvas with pin-to-comment feedback in a project with design_addon set to opendesign.
---

# Open Design Add-on (`design_addon: opendesign`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*.

**Safety:** Never run `curl ... | sh` or install scripts without explicit user approval. On Windows, use `od` CLI directly (`install.sh` is POSIX-only). Always show dry-run `od mcp install <agent> --print` before installing.

## Procedure

1. **Detect:** check `od --version` or active MCP. If missing, explain setup, show `od mcp install <agent> --print`, ask once (install manually / fall back to `design_addon: none` via `appctl transition --design-addon=none`), and stop until answered.
2. **Design on canvas:** load root `DESIGN.md` direction/tokens, any user-provided references, and scoped `docs/FLOWS.md` inventory with real product copy.
3. **Iterate & export:** apply pin-to-comment edits, sync token changes to `DESIGN.md`, consolidate into `docs/design/prototype/index.html` with shared `tokens.css` per `app-design`'s `prototype-protocol.md`, then run `check-prototype.mjs` and return to the `app-design` gate.
