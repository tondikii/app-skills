# FigCraft Design Handoff Schema, Visual QA Rubric & Parity Protocol

> Reference guide for `app-figcraft-design` and downstream UI / Visual QA subagents.

---

## 1. Key `figcraft-cli` & MCP Commands (`storytold/figcraft`)

> Official source: `https://github.com/storytold/figcraft` (`cargo build --release -p figcraft-cli` or packaged binary). Ensure `<project-root>/docs/design/` is permitted in FigCraft's **Automation Roots** configuration.

| Task | Command |
| :--- | :--- |
| **Live Window Mode (GUI preference)** | In FigCraft desktop: *Preferences › AI agents… › Let AI agents use this window* (publishes port + token to `agent-connection.json`) |
| **Attach MCP to live FigCraft desktop window** | Start desktop app: `figcraft --control 7979`, then MCP: `figcraft-cli mcp --attach 7979 --timeout 120` |
| **Run MCP headless (no GUI window)** | `figcraft-cli mcp --headless --timeout 120` (or `figcraft-cli mcp`) |
| **Discover available engine commands** | `figcraft-cli commands --filter layout` (e.g., `create_node`, `layout.add`, variables, styles) |
| **Inspect pages, frames, variables, styles & missing fonts** | `figcraft-cli info docs/design/app.figcraft --json` |
| **Render full page preview PNG (deterministic)** | `figcraft-cli render docs/design/app.figcraft --page "01-Design-System" -o docs/design/exports/design-system.png --scale 2 --no-system-fonts` (or set `FIGCRAFT_NO_SYSTEM_FONTS=1`) |
| **Export specific frame/node by name or ID** | `figcraft-cli export docs/design/app.figcraft --node "SCR-01-Dashboard--desktop" --format png --scale 2 -o docs/design/exports/SCR-01-Dashboard--desktop.png` |
| **Batch export directory (PNG/SVG/WebP/PDF)** | `figcraft-cli export docs/design/app.figcraft -o docs/design/exports/ --format png` |
| **Run deterministic command script** | `figcraft-cli run batch.script` (or JSON command batch) |

---

## 2. Canonical Frame & Export Naming Convention

Every top-level frame MUST match its canonical ID from `docs/FLOWS.md` or `docs/DESIGN.md`:

- **Screens**: `<SCR-ID>--<viewport>` (e.g., `SCR-01-Dashboard--desktop`, `SCR-01-Dashboard--mobile`)
- **Theme Variant (when verifying dark mode)**: `<SCR-ID>--dark--<viewport>`
- **Screen States**: `<SCR-ID>--<state>--<viewport>` (e.g., `SCR-01-Dashboard--empty--desktop`, `SCR-02-CreateItem--error--desktop`)
- **Open Control Showcase**: `<CMP-ID>-<Name>--<state>` (e.g., `CMP-02-Select--open`, `CMP-03-DatePicker--open-calendar`)

---

## 3. Mandatory 8-Point Visual Defect Check (Self-Inspection Rubric)

Before presenting ANY rendered PNG at Gate 1, Gate 2, or Stage 3, open/inspect the `@2x` PNG and verify:

1. **Zero Text Overlap or Clipping**: No truncated labels without intent, no text colliding with icons, badges, or container edges.
2. **Consistent Spacing & Alignment**: Uniform padding, gaps, baseline alignment, and visual rhythm matching `docs/DESIGN.md` spacing scale.
3. **Clear Visual Hierarchy**: Primary CTA, page heading, key data, and secondary metadata are immediately distinguishable at a glance.
4. **WCAG AA Contrast & Dark-Mode Elevation**: Text, placeholders, borders, and floating open menus/dialogs are crisp and legible (including stepped surface + `1px` border in dark mode).
5. **Realistic Domain Content**: Real domain labels, realistic long titles, formatted dates/currencies, and status badges—zero `"Lorem ipsum"` or `"Item 1 / Item 2"` slop.
6. **Completeness vs. `docs/FLOWS.md`**: Every section, data field, filter, button, and state listed in `FLOWS.md` Per-Screen Functional Breakdown is present.
7. **Proper Open-State Polish**: Open Select menus, DatePicker calendars, and Dialogs look elevated, uncluttered, and clearly distinguish hovered vs. selected items.
8. **Viewport & Touch Ergonomics**: Mobile frames fit cleanly with zero horizontal overflow, safe-area margins, and `≥44×44px` tap targets.

---

## 4. `docs/design/design-manifest.json` Schema

```json
{
  "version": 1,
  "source_file": "docs/design/app.figcraft",
  "generated_at": "YYYY-MM-DD",
  "themes": ["light", "dark"],
  "viewports": {
    "desktop": { "width": 1440, "height": 900 },
    "mobile": { "width": 390, "height": 844 }
  },
  "tokens": {
    "light": {
      "--bg-canvas": "#FFFFFF",
      "--bg-surface": "#F8FAFC",
      "--accent-primary": "#..."
    },
    "dark": {
      "--bg-canvas": "#0B0D12",
      "--bg-surface": "#121620",
      "--accent-primary": "#..."
    },
    "typography": {
      "font_sans": "Inter",
      "page_title": { "size": 24, "line_height": 32, "weight": 600 },
      "body": { "size": 14, "line_height": 20, "weight": 400 }
    },
    "spacing_base_px": 4,
    "radii_px": { "sm": 6, "md": 8, "lg": 12 }
  },
  "components": [
    {
      "id": "CMP-02",
      "name": "Select",
      "figcraft_node_id": "node-id-here",
      "states_exported": [
        "docs/design/exports/CMP-02-Select--open.png"
      ]
    }
  ],
  "screens": [
    {
      "screen_id": "SCR-01-Dashboard",
      "route": "/",
      "components_used": ["CMP-01", "CMP-02", "CMP-03", "CMP-06", "CMP-07"],
      "layout_notes": "240px left sidebar, 24px content padding, 16px section gap",
      "variants": [
        {
          "state": "populated",
          "theme": "light",
          "viewport": "desktop",
          "figcraft_node_id": "node-id-here",
          "png_path": "docs/design/exports/SCR-01-Dashboard--desktop.png"
        },
        {
          "state": "empty",
          "theme": "light",
          "viewport": "desktop",
          "figcraft_node_id": "node-id-here",
          "png_path": "docs/design/exports/SCR-01-Dashboard--empty--desktop.png"
        }
      ]
    }
  ]
}
```

---

## 5. Design-to-Code Visual Parity Protocol (Used During Execution)

When `docs/design/design-manifest.json` exists:
1. **Before Implementing a UI Task**: The UI subagent reads the screen entry in `design-manifest.json`, inspects its exported PNG (`docs/design/exports/<screen>.png`), reviews `components_used` and `layout_notes`, and queries exact node specs via `figcraft-cli info --json` / `export` if any spacing or alignment detail is ambiguous.
2. **After Implementing a UI Task**: The Visual QA / E2E subagent launches the running app at the matching viewport (`1440×900` / `390×844`), captures live screenshots via `playwright-cli screenshot` (including clicking open complex controls like Select and DatePicker), and compares them side-by-side against `docs/design/exports/<screen>.png` and `CMP-*-open.png` to catch visual drift, missing borders, clipping, or spacing errors before marking the milestone complete.
