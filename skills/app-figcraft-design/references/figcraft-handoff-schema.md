# FigCraft Commands, 10-Point Visual Craft Rubric & Handoff Schema

> Reference guide for `app-figcraft-design` and downstream UI / Visual QA subagents.

## 1. Key `figcraft-cli` & MCP Commands (`storytold/figcraft`)
> Ensure `<repo-root>/docs/design/` is within FigCraft's authorized **Automation Roots**.

| Task | Command |
| :--- | :--- |
| **Live Window (GUI)** | FigCraft desktop: *Preferences › AI agents… › Let AI agents use this window* |
| **Attach MCP to live window** | `figcraft --control 7979` then `figcraft-cli mcp --attach 7979 --timeout 120` |
| **Headless MCP** | `figcraft-cli mcp --headless --timeout 120` |
| **Discover commands** | `figcraft-cli commands --filter layout` |
| **Audit structure & fonts** | `figcraft-cli info docs/design/app.figcraft --json` |
| **Deterministic page render** | `figcraft-cli render docs/design/app.figcraft --page "01-Design-System" -o docs/design/exports/design-system.png --scale 2 --no-system-fonts` |
| **Export frame `@2x`** | `figcraft-cli export docs/design/app.figcraft --node "<SCR-ID>--desktop" --format png --scale 2 -o docs/design/exports/<SCR-ID>--desktop.png` |
| **Batch export / script** | `figcraft-cli export docs/design/app.figcraft -o docs/design/exports/ --format png` / `figcraft-cli run batch.script` |

## 2. Canonical Frame & Export Naming
- **Screen**: `<SCR-ID>--<viewport>` (dark: `<SCR-ID>--dark--<viewport>`)
- **State**: `<SCR-ID>--<state>--<viewport>` (e.g., `SCR-01-Dashboard--empty--desktop`)
- **Open Control**: `<CMP-ID>-<Name>--<state>` (e.g., `CMP-02-Select--open`, `CMP-03-DatePicker--open-calendar`)

## 3. Mandatory 10-Point Visual Craft & Defect Check
Inspect every rendered `@2x` PNG before Gate 1, Gate 2, and Final Sign-Off:

1. **Zero Overlap or Clipping**: No colliding text/icons/badges, no fixed-height cards slicing bottom content, no elevation drop-shadows clipped by tight parent frames.
2. **Spacing & Numeric Alignment**: Uniform padding, baseline alignment, right-aligned tabular currency/metrics matching `DESIGN.md`.
3. **Visual Hierarchy**: Primary CTA, page heading, hero figures, and secondary metadata separate instantly at a glance.
4. **WCAG AA & Dark Elevation**: Crisp text/border legibility; dark floating overlays use stepped surface luminance + `1px` border.
5. **Realistic Copy & Spec Fidelity**: Real domain data (zero `"Lorem ipsum"`), zero contradictions with `PRD.md`/`SPEC.md`/`FLOWS.md`/`DESIGN.md` (plan limits, role permissions, control rules like masked PINs or `×` on removable tags).
6. **Completeness vs. `FLOWS.md`**: Every section, field, filter, button, and state from Per-Screen Functional Breakdown is present.
7. **Open-State Control Polish**: Open Selects, DatePickers (logical today/range/disabled days), and Dialogs/Sheets look elevated, rotate open chevrons, and distinguish hover vs. selected.
8. **Viewport & Touch Ergonomics**: Zero horizontal overflow, safe-area margins, minimum touch targets from `DESIGN.md`.
9. **Distinctive Typographic Voice (Anti-Slop)**: Uses approved font pairing from `direction.md`/`DESIGN.md` (never uncalibrated generic `Inter` slop), clear scale jumps, Bold (`700`) anchors, calibrated tight display tracking, and tabular/mono where appropriate.
10. **Reference Alignment & Anti-"Box-Soup"**: Honors `direction.md`—intentional tonal separation, borderless tiles, and `1px` hairline dividers instead of heavy bordered cards nested inside bordered cards.

## 4. `docs/design/design-manifest.json` Schema

```json
{
  "version": 1,
  "source_file": "docs/design/app.figcraft",
  "generated_at": "YYYY-MM-DD",
  "reference_direction": {
    "direction_doc": "docs/design/references/direction.md",
    "selected_references": ["docs/design/references/selected/ref-primary.png"]
  },
  "themes": ["light", "dark"],
  "viewports": {
    "desktop": { "width": 1440, "height": 900 },
    "mobile": { "width": 390, "height": 844 }
  },
  "tokens": {
    "light": { "--bg-canvas": "#FFFFFF", "--bg-surface": "#F8FAFC", "--accent-primary": "#..." },
    "dark": { "--bg-canvas": "#0B0D12", "--bg-surface": "#121620", "--accent-primary": "#..." },
    "typography": {
      "font_sans": "<Approved UI Font>",
      "font_mono": "<Approved Mono Font>",
      "page_title": { "size": 24, "line_height": 32, "weight": 700 },
      "body": { "size": 14, "line_height": 20, "weight": 400 }
    },
    "spacing_base_px": 4,
    "radii_px": { "sm": 6, "md": 8, "lg": 12 }
  },
  "components": [
    {
      "id": "CMP-02",
      "name": "Select",
      "figcraft_node_id": "node-id",
      "states_exported": ["docs/design/exports/CMP-02-Select--open.png"]
    }
  ],
  "screens": [
    {
      "screen_id": "SCR-01-Dashboard",
      "route": "/",
      "components_used": ["CMP-01", "CMP-02", "CMP-03"],
      "layout_notes": "240px sidebar, 24px content padding, 16px section gap",
      "variants": [
        {
          "state": "populated",
          "theme": "light",
          "viewport": "desktop",
          "figcraft_node_id": "node-id",
          "png_path": "docs/design/exports/SCR-01-Dashboard--desktop.png"
        }
      ]
    }
  ]
}
```

## 5. Design-to-Code Visual Parity Loop (Phase C)
- **Before UI Coding**: UI writer inspects the target screen entry in `design-manifest.json` + its PNG in `docs/design/exports/` (and `figcraft-cli info --json` if spacing/metrics need verification).
- **After UI Coding**: `visual-qa-auditor` compares live screenshots (`playwright-cli` / simulator, including open complex controls) side-by-side against `docs/design/exports/*.png` before passing the Milestone Exit Gate.
