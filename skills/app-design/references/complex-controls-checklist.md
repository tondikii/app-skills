# Complex Interactive Controls Quality Checklist

> Reference rubric for `app-design`, `app-figcraft-design`, and `app-execute-milestone` QA gates. Apply every section matching controls present in `docs/FLOWS.md`.

## 1. Select / Multi-Select / Combobox
- **Portal & Collision**: Render in a portal at `z-popover` with viewport collision flip and scrollable `max-height`—never clipped by `overflow: hidden` cards, modals, or tables.
- **Visual & Multi-Select**: Rotating open chevron, truncated trigger text, elevated menu with `1px` border + shadow, distinct hover vs. selected checkmark. Multi-select shows removable chips (`+N` overflow) and stays open while toggling.
- **Searchable Combobox**: Auto-enable search when options >7 or async; show loading indicator and `"No matching options"`.
- **Keyboard & Mobile**: `Arrows/Home/End/Enter/Esc`/typeahead, `role="listbox"`/`"combobox"`, `aria-expanded`, `aria-activedescendant`; bottom sheet on narrow touch screens.
- **Ban**: Never use raw HTML `<select>` on web apps.

## 2. Date / Time / Date-Range Picker
- **Portal & Ergonomics**: Portal calendar popover (`z-popover`, collision flip) or mobile bottom sheet; quick **month + year selectors** (never force 36 clicks); distinct `Today`, `Selected`, `In-Range`, `Outside-Month`, and `Disabled` states; optional presets for range filters; clear action when optional.
- **Format & Keyboard**: Locale-formatted display emitting strict UTC ISO (`YYYY-MM-DD` or ISO timestamp per `ARCHITECTURE.md`); arrow-key grid + `PageUp/Down` month nav + `Esc`.
- **Ban**: Never use raw `<input type="date">` / `<input type="datetime-local">` on web apps.

## 3. Dialog / ConfirmDialog / Drawer / Bottom Sheet
- **Focus & Dismissal**: Focus trap while open, focus restored to trigger on close, body scroll lock. Close via Close button, `Esc`, or backdrop—**blocked** when form is dirty (prompt discard confirm) or destructive mutation is in flight.
- **Overflow & Destructive Clarity**: Sticky header + footer with scrollable body; destructive dialogs name the exact target item, use danger CTA styling, and show loading spinner.

## 4. Menus, Popovers, Tooltips, Tables, Forms & Toasts
- **Menus vs. Selects**: `DropdownMenu` for *actions*, `Select` for *values*. Tooltips trigger on hover AND keyboard focus and never hide required info or clickable links.
- **Tables**: Sticky header, active sort arrow, `tabular-nums` right-aligned numbers, skeleton rows, mobile card layout when horizontal scroll hurts UX.
- **Forms & Toasts**: Persistent `<label htmlFor>` (never placeholder-only), inline errors (`aria-invalid`, `aria-describedby`), double-submit guard; stackable `z-toast` with `aria-live` and optional Undo action.

## 5. Conditional Controls (Include When in `docs/FLOWS.md`)
- **Tabs / Segmented**: `ArrowLeft/Right` + `Home/End` roving tabindex; horizontal scroll fade on narrow mobile (never awkward 2-row wrap).
- **File Upload / Dropzone**: Drag-over highlight, accepted MIME/max-size hint, preview/progress, remove/replace, inline rejection error.
- **Command Palette (`Cmd/Ctrl+K`)**: Debounced entity-grouped results, keyboard nav, explicit loading & empty states.
