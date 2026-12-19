# Design System — <Project Name>

> **Status**: Draft | Approved | **Source**: `ARCHITECTURE.md`, `FLOWS.md` | **Updated**: <YYYY-MM-DD>

## 1. Aesthetic Direction
- **Tone**: <2–3 sentences.>
- **Principles**: Clear hierarchy; consistent spacing/states; accessible custom primitives only.

## 2. Semantic Tokens *(Never hardcode hex in features; mirror 1:1 in FigCraft)*

| Token | Light | Dark *(or N/A)* | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` / `--bg-surface` / `--bg-surface-elevated` | `#...` | `#...` | Canvas / cards / popovers |
| `--bg-subtle` | `#...` | `#...` | Hover fills, secondary bars, headers |
| `--border-default` / `--border-focus` | `#...` | `#...` | Borders / focus rings |
| `--text-primary` / `-secondary` / `-muted` | `#...` | `#...` | Body (≥4.5:1) / labels / placeholders |
| `--accent-primary` / `-fg` | `#...` | `#...` | Primary CTA, active nav, selected |
| `--status-success` / `warning` / `danger` (+ `-bg`) | `#...` | `#...` | Badges, banners, toasts, errors |

- **Dark Elevation** *(if dark)*: Stepped luminance (`canvas < surface < elevated`) + `1px` `--border-default`.
- **Typography**: `<UI Font>` (+ `<Mono>` if needed), `tabular-nums` on numbers/prices/dates; `page-title 24/32`, `section 18/26`, `body 14/20`, `label 13/18`, `caption 12/16`.
- **Space / Radii / Z-Index**: `4px` base; radii `sm 6 / md 8 / lg 12 / full`; z-index `base 0 < sticky 10 < nav 20 < drawer 40 < modal 50 < popover 60 < tooltip 70 < toast 80`.
- **Icons & Motion**: One library (`16/20/24px`), initials avatar fallback; `120–180ms` popovers, `200–250ms` drawers; honor `prefers-reduced-motion`.
- **States**: Hover (`--bg-subtle`), Active (`scale(0.99)`), Focus (`2px` `--border-focus` + offset), Selected (accent tint + check), Disabled (`0.5`), Read-only (muted, selectable), Error (danger border + `aria-describedby`).

## 3. Layout Shell & `SCR-*` Archetypes
- **Chrome & Breakpoints**: e.g., `240px` sidebar (`lg+`) → bottom tabs/sheet (`<md`); `640/768/1024/1280`; max workspace `1280px` / forms `720px`.
- **Archetypes**: List/Table (`SCR-01`), Split Detail (`SCR-03`), Form Drawer/Sheet (`SCR-02`, `480px` desktop → bottom sheet mobile).
- **Ergonomics**: `≥44×44px` touch (`≥48dp` mobile), safe areas, keyboard avoidance, shortcuts if applicable.

## 4. Component Reuse Matrix (`CMP-*`)

| ID | Component | Layer | Variants | States | `SCR-*` Consumers |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CMP-01` | `Button` | `ui` | primary/secondary/ghost/danger; sm/md/lg | Default, Hover, Focus, Loading, Disabled | All |
| `CMP-02` | `Select` / `Combobox` | `ui` | Single, Multi, Search | Closed, Open, Highlight, Selected, Empty, Error | `SCR-01`, `SCR-02` |
| `CMP-03` | `DatePicker` / `Range` | `ui` | Single, Range | Closed, Calendar, Selected, Disabled, Error | `SCR-01`, `SCR-02` |
| `CMP-04` | `Dialog` / `ConfirmDialog` | `ui`/`shared` | Default, Destructive | Open, Closing, Submitting | `SCR-01`..`SCR-03` |
| `CMP-05` | `Drawer` / `BottomSheet` | `ui` | Right / Bottom | Open, Dirty-guard, Scrollable | `SCR-02` |
| `CMP-06` | `PageHeader` / `EmptyState` / `ErrorBanner` | `shared` | Default, Filtered, Retry | Default, Loading | `SCR-01`, `SCR-03` |

## 5. Complex Controls Contract
*(Include ONLY controls in `FLOWS.md`, built on `ARCHITECTURE.md`'s locked primitive library. Detail checklist lives in `complex-controls-checklist.md`.)*
- **Select / Combobox (`CMP-02`)**: Portal (`z-popover`), collision flip, search when >7 options, keyboard nav, mobile sheet. **Banned**: raw `<select>`.
- **Date / Range Picker (`CMP-03`)**: Portal calendar, month+year selectors, keyboard grid, locale display / UTC ISO value. **Banned**: raw `<input type="date">`.
- **Dialog / Drawer (`CMP-04`, `CMP-05`)**: Focus trap + restore, scroll lock, dirty-form guard, sticky header/footer.
- **Menus / Tables / Forms / Toasts**: `DropdownMenu` vs `Select`; sticky sort headers + mobile cards; visible `<label>` + inline errors + double-submit guard; `z-toast` `aria-live`.

## 6. Feedback, Resilience & A11y
- Skeletons on load, inline button spinners, actionable empty states, retryable error banners + boundary.
- `min-w-0` + `truncate`/tooltip, `line-clamp-2`, `—` for empty optionals (never `null`/`NaN`), `+N` chip overflow, `Verb + Noun` CTAs.
- WCAG 2.1 AA (`≥4.5:1` text, `≥3:1` UI), `:focus-visible`, full keyboard nav, `aria-invalid`/`aria-describedby`/`role="dialog"`/`aria-live`.
