# Complex Interactive Controls Checklist

> QA & design rubric for controls present in `docs/FLOWS.md`.

- **Select / Multi-Select / Combobox**: Portal (`z-popover`), collision flip, scrollable `max-height`; rotating chevron, truncated trigger, distinct hover vs. selected check; multi-select removable chips (`+N`) staying open while toggling; search auto-on >7 options/async w/ loading + `"No matching options"`; keyboard (`Arrows/Home/End/Enter/Esc`/typeahead), `role="listbox"`/`"combobox"`, `aria-expanded`, `aria-activedescendant`; mobile sheet. **Ban raw `<select>`.**
- **Date / Time / Range Picker**: Portal calendar (`z-popover`) or mobile sheet; quick **month + year selectors**; distinct `Today`/`Selected`/`In-Range`/`Outside-Month`/`Disabled` + presets/clear; locale display, UTC ISO output; arrow grid + `PageUp/Down` + `Esc`. **Ban raw `<input type="date">` / `datetime-local`.**
- **Dialog / ConfirmDialog / Drawer / Sheet**: Focus trap + restore, scroll lock, dismiss blocked when dirty (discard confirm) or submitting; sticky header/footer + scroll body; destructive names exact target item + danger CTA + spinner.
- **Menus / Tooltips / Tables / Forms / Toasts**: `DropdownMenu` = actions, `Select` = values; tooltips on hover + focus (no hidden required info/links); tables = sticky header, sort arrow, `tabular-nums`, mobile cards; forms = visible `<label htmlFor>`, inline `aria-invalid`/`aria-describedby`, double-submit guard; stackable `z-toast` (`aria-live`, optional Undo).
- **Conditional**: Tabs (`ArrowLeft/Right`, `Home/End`, roving tabindex, mobile scroll fade); Upload (drag-over, MIME/size hint, preview/progress, inline reject); Command Palette (`Cmd/Ctrl+K`, grouped debounced search, loading/empty).
