# Complex Interactive Controls Quality Checklist

> Reference rubric for `app-design`, `app-figcraft-design`, and `app-execute-milestone` QA gates. Include every control applicable to the project's `docs/FLOWS.md` in `docs/DESIGN.md`.

---

## 1. Select / Multi-Select / Combobox

- **Rendering & Layering**: Always rendered inside a **portal** at `z-popover` with automatic collision detection/flip (opens upward if near bottom edge) and `max-height` scrollable viewport—never clipped by `overflow: hidden` cards, modals, or tables.
- **Visual Polish**: Trigger shows consistent border, chevron indicator that rotates when open, clear focus ring, and proper truncation for long values. Open menu shows elevated surface, subtle border + shadow, comfortable item padding, distinct hover/keyboard-highlight background, and explicit checkmark/indicator on selected option(s).
- **Multi-Select**: Displays removable chips/tags (with overflow `+N` summary when crowded) and supports selecting/deselecting multiple options without abruptly closing the menu.
- **Searchable Combobox**: Include search input automatically when list can exceed ~7 items or loads asynchronously; show explicit loading indicator and `"No matching options"` empty state.
- **Keyboard & Accessibility**: `ArrowUp/Down`, `Home/End`, `Enter/Space`, `Escape`, type-ahead search, `role="listbox"`/`role="combobox"`, `aria-expanded`, `aria-activedescendant`.
- **Mobile Adaptation**: Use a responsive bottom sheet/drawer picker on narrow touch viewports when option lists are long.
- **Hard Ban**: Never use raw unstyled HTML `<select>` on web apps.

---

## 2. Date / Time / Date-Range Picker

- **Rendering & Layering**: Portal-rendered calendar popover on desktop (or full-width bottom sheet on mobile) at `z-popover` with collision flip.
- **Calendar Ergonomics**:
  - Clear month & year navigation (including quick month/year dropdowns so users do not click 36 times to reach a birth year or distant date!).
  - Distinct visual states: `Today` indicator, `Selected` date, `In-Range` highlight (for range pickers), `Outside-Month` muted days, `Disabled` dates (min/max/blackout) with clear cursor/contrast.
  - Optional quick presets for date ranges (e.g., Today, Last 7 days, This Month) when filtering analytics/lists.
  - Clear/reset action when the field is optional.
- **Input & Formatting**: Support clean locale-aware display formatting while storing/emitting strict UTC ISO-8601 (`YYYY-MM-DD` for date-only or ISO timestamp per `docs/ARCHITECTURE.md`).
- **Keyboard & Accessibility**: Full arrow-key grid navigation, `PageUp/PageDown` month switching, `Escape` to close, accessible aria-labels for every day button.
- **Hard Ban**: Never rely on raw inconsistent browser `<input type="date">` / `<input type="datetime-local">` on web apps.

---

## 3. Dialog / Modal / Confirmation Dialog / Drawer / Bottom Sheet

- **Focus & Scroll**: Traps keyboard focus inside the surface while open, restores focus to the trigger element on close, locks background body scroll.
- **Dismissal Safety**: Closes via explicit Close button, `Escape`, or backdrop click—EXCEPT when a form inside has unsaved changes (must prompt dirty-form confirmation) or when a destructive mutation is actively submitting.
- **Responsive Overflow**: Fixed header + sticky action footer with independently scrollable body so tall forms never push the Save/Cancel buttons off-screen.
- **Destructive Confirmation**: Clearly states what will be deleted/affected, uses danger styling on the confirm CTA, and shows loading state while executing.

---

## 4. Dropdown Menu / Context Menu / Popover / Tooltip

- **Menus vs. Selects**: Use `DropdownMenu` for *actions* (Edit, Duplicate, Delete) and `Select` for *value selection*—never mix their semantics.
- **Popovers**: Support click-outside dismissal, `Escape` close, and safe positioning even when opened from inside a modal or sticky table row.
- **Tooltips**: Never place critical required information or clickable links inside a hover-only tooltip (touch devices cannot hover); trigger on both hover and keyboard focus.

---

## 5. Data Tables, Rich Lists & Forms

- **Data Tables**: Sticky header during scroll, clear active sort arrow, graceful truncation + detail access, aligned numeric columns (`tabular-nums`, right-aligned numbers), loading skeleton rows matching column count, responsive mobile card layout when horizontal scrolling hurts usability.
- **Forms**: Persistent visible `<label>` bound via `htmlFor`/`id`, inline validation error directly below the offending control (`aria-invalid="true"`, `aria-describedby`), disabled + spinner submit button preventing double-submit.
- **Toasts**: Positioned cleanly at `z-toast`, stackable without covering primary CTAs, accessible `aria-live="polite"` (or `"assertive"` for critical errors), optional Undo button for soft-destructive actions.

---

## 6. Conditional Controls (Include When Present in `docs/FLOWS.md`)

- **Tabs & Segmented Controls**: Full `ArrowLeft/Right`, `Home/End` roving tabindex navigation, clear active indicator, horizontal scroll fade on narrow mobile screens (never wrap awkwardly into 2 broken rows).
- **File Upload / Dropzone**: Visible drag-over highlight state, accepted file type & max-size helper text, upload progress/preview, remove/replace button, and clear inline rejection error for invalid MIME/size.
- **Command Palette / Global Search Overlay**: Triggered via button or `Cmd/Ctrl+K`, debounced results grouped by entity, keyboard arrow + `Enter` navigation, explicit loading & no-results states.
