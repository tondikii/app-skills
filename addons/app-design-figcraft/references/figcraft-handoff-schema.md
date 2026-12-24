# FigCraft Commands, Craft Rubric & Handoff Schema

## 1. Setup & Core Commands (`storytold/figcraft`)

### 1A. OS Detection
- **Linux AppImage**: `./FigCraft.AppImage cli <cmd>` (`.deb`/`.rpm` install `figcraft-cli` on `PATH`).
- **macOS**: Check `PATH`, `/opt/homebrew/bin/figcraft-cli`, `/usr/local/bin/figcraft-cli` (missing → ask to run `brew install figcraft-cli` or download release zip).
- **Windows**: Check `PATH`, `Program Files`, `%LOCALAPPDATA%` (missing → ask to fetch official release archive or show manual download).

### 1B. Live Canvas Manual Checklist *(Headless CLI needs 0 steps)*
1. FigCraft desktop → **Preferences › AI agents…** → enable **"Let AI agents use this window"**.
2. Authorize `<repo-root>/docs/design` as automation folder.
3. Register & reload MCP only if absent.

### 1C. Commands
| Task | Command |
| :--- | :--- |
| Discover | `figcraft-cli commands --filter layout` |
| Headless batch | `figcraft-cli run batch.json --in docs/design/app.figcraft --out docs/design/app.figcraft` *(omit `--in` to create)* |
| Audit/fonts | `figcraft-cli info docs/design/app.figcraft --json` |
| Render page | `figcraft-cli render docs/design/app.figcraft --page "01-Design-System" -o docs/design/exports/design-system.png --scale 2 --no-system-fonts` |
| Export frame | `figcraft-cli export docs/design/app.figcraft --node "<SCR-ID>--desktop" --format png --scale 2 -o docs/design/exports/<SCR-ID>--desktop.png` |
| Headless MCP | `figcraft-cli mcp --headless --automation-read-root "<ABS_DESIGN_DIR>" --automation-write-root "<ABS_DESIGN_DIR>"` |
| Live MCP | `figcraft-cli mcp --automation-read-root "<ABS_DESIGN_DIR>" --automation-write-root "<ABS_DESIGN_DIR>"` *(or `--attach <port>`)* |

`batch.json` format (atomic array): `[{ "command": "frame.create", "params": { "width": 1440, "height": 900, "name": "SCR-01-Dashboard--desktop" } }]`

## 2. Export Naming
`<SCR-ID>--<viewport>` (`--dark--` if dark) | `<SCR-ID>--<state>--<viewport>` | `<CMP-ID>-<Name>--<state>` (e.g., `CMP-02-Select--open`).

## 3. 10-Point Craft Check *(Before Architecture+Design Gate and Exit Gate)*
1. **No overlap/clipping** (text, badges, fixed heights, parent-clipped shadows).
2. **Spacing & alignment** (uniform padding, baselines, right-aligned `tabular-nums`).
3. **Hierarchy** (CTA, title, KPIs, metadata separate instantly).
4. **WCAG AA & dark elevation** (stepped luminance + `1px` border).
5. **Real copy & spec fidelity** (zero Lorem ipsum; matches `PRD`/`SPEC`/`FLOWS`/`DESIGN` rules).
6. **`FLOWS.md` completeness** (every region, field, filter, action, state).
7. **Open-state polish** (elevated Select/DatePicker/Dialog, rotated chevron, hover vs. selected).
8. **Viewport/touch** (zero overflow, safe areas, min touch targets).
9. **Typography voice** (approved pairing, Bold `700` anchors, tight display tracking, mono/tnum).
10. **Anti-"box-soup"** (tonal surfaces, borderless tiles, `1px` hairlines — not nested bordered cards).

## 4. `docs/design/design-manifest.json`

```json
{
  "version": 1,
  "source_file": "docs/design/app.figcraft",
  "generated_at": "YYYY-MM-DD",
  "reference_direction": { "direction_doc": "docs/design/references/direction.md", "selected_references": ["docs/design/references/selected/ref.png"] },
  "themes": ["light", "dark"],
  "viewports": { "desktop": { "width": 1440, "height": 900 }, "mobile": { "width": 390, "height": 844 } },
  "tokens": {
    "light": { "--bg-canvas": "#FFFFFF", "--bg-surface": "#F8FAFC", "--accent-primary": "#..." },
    "dark": { "--bg-canvas": "#0B0D12", "--bg-surface": "#121620", "--accent-primary": "#..." },
    "typography": { "font_sans": "<Font>", "font_mono": "<Mono>", "page_title": { "size": 24, "line_height": 32, "weight": 700 }, "body": { "size": 14, "line_height": 20, "weight": 400 } },
    "spacing_base_px": 4,
    "radii_px": { "sm": 6, "md": 8, "lg": 12 }
  },
  "components": [{ "id": "CMP-02", "name": "Select", "figcraft_node_id": "id", "states_exported": ["docs/design/exports/CMP-02-Select--open.png"] }],
  "screens": [{
    "screen_id": "SCR-01-Dashboard", "route": "/", "components_used": ["CMP-01", "CMP-02"], "layout_notes": "240px sidebar, 24px pad",
    "variants": [{ "state": "populated", "theme": "light", "viewport": "desktop", "figcraft_node_id": "id", "png_path": "docs/design/exports/SCR-01-Dashboard--desktop.png" }]
  }]
}
```

## 5. Parity Handoff
Copy or export canonical screen PNGs to `docs/design/screens/<SCR>-<viewport>-<theme>.png` (matching `app-design`'s contract). UI writers inspect `design-manifest.json` + target PNGs before coding; `e2e-qa` diffs live screenshots (incl. open controls) vs. `docs/design/screens/*.png` before Exit Gate.
