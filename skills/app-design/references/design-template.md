# Design System, Component Reuse & Interactive Controls — <Project Name>

> **Status**: Draft | Approved | **Upstream**: `docs/ARCHITECTURE.md`, `docs/FLOWS.md` | **Updated**: <YYYY-MM-DD>

## 1. Aesthetic Direction & Principles
- **Tone**: 2–3 crisp sentences defining visual character.
- **Principles**: Clear hierarchy over clutter; predictable spacing & states; accessible custom primitives (zero raw native fallbacks).

---

## 2. Semantic Design Tokens
> Implemented via CSS variables / theme tokens (mirrored 1:1 in FigCraft if used). Feature code MUST reference semantic tokens—never raw hex values.

### 2.1 Colors (Light / Dark)

| Token | Light | Dark *(or N/A)* | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#...` | `#...` | App canvas |
| `--bg-surface` | `#...` | `#...` | Cards, panels, modals |
| `--bg-surface-elevated` | `#...` | `#...` | Popovers, dropdowns, date pickers |
| `--bg-subtle` | `#...` | `#...` | Hover fills, secondary bars, table headers |
| `--border-default` / `--border-focus` | `#...` / `#...` | `#...` / `#...` | Control borders / focus rings |
| `--text-primary` / `-secondary` / `-muted` | `#...` / `#...` / `#...` | `#...` / `#...` / `#...` | Headings+body (≥4.5:1) / labels / placeholders |
| `--accent-primary` / `-fg` | `#...` / `#...` | `#...` / `#...` | Primary CTA, active nav, selected option |
| `--status-success` / `warning` / `danger` (+ `-bg`) | `#...` | `#...` | Badges, banners, toasts, errors |

- **Dark Mode Surface Discipline** *(if dark enabled)*: Pair stepped surface luminance (`--bg-canvas` < `--bg-surface` < `--bg-surface-elevated`) with crisp `1px` `--border-default` borders—never shadows alone.

### 2.2 Typography, Spacing, Radii, Z-Index, Icons & Motion
- **Fonts**: `<UI/Display Font>` (+ `<Mono Font>` if needed); enforce `tabular-nums` on prices, counts, dates, and table metrics.
- **Scale**: `page-title` (`24/32 600–700`), `section-title` (`18/26 600`), `body` (`14/20 400`), `label` (`13/18 500`), `caption` (`12/16 400`). *(Tune to locked direction.)*
- **Spacing & Radii**: `4px` base (`4..48`); radii `sm: 6px`, `md: 8px`, `lg: 12px`, `full`.
- **Z-Index Scale**: `base: 0` → `sticky: 10` → `nav: 20` → `drawer: 40` → `modal: 50` → `popover: 60` (Select/Combobox/DatePicker even inside modals!) → `tooltip: 70` → `toast: 80`.
- **Icons & Media**: Single library (`lucide-react` / `Phosphor` / `SF Symbols`); sizes `16px` inline, `20px` nav, `24px` empty states; explicit aspect ratios + initials fallback for avatars.
- **Motion**: `120–180ms ease-out` popovers/hover, `200–250ms` drawers/modals; honor `prefers-reduced-motion: reduce`.

### 2.3 Global Interactive States
- **Hover**: `--bg-subtle` tint (`120ms`). **Active**: subtle deeper fill/`scale(0.99)`. **Focus-Visible**: mandatory `2px` `--border-focus` ring + `2px` offset. **Selected**: distinct accent tint + checkmark (unambiguous from Hover). **Disabled**: `0.5` opacity, `cursor-not-allowed`. **Read-Only**: muted surface, selectable text. **Error**: `--status-danger` border + `aria-describedby` inline message.

---

## 3. Layout Shell, Screen Archetypes & Ergonomics
- **Navigation Chrome & Breakpoints**: e.g., `240px` sidebar (`lg+`) → bottom tabs / sheet (`<md`); `sm 640`, `md 768`, `lg 1024`, `xl 1280`; max workspace `1280px` / forms `720px`.
- **Layout Archetypes (`SCR-*` Mapping)**:
  - **List/Table Workspace** (`SCR-01`): Sticky header → wrapping filter bar → table (`lg+`) / cards (`<md`).
  - **Split Detail** (`SCR-03`): `8/4` columns (`lg+`) → stacked (`<lg`).
  - **Form Drawer/Sheet** (`SCR-02`): `480px` right slide-over (desktop) → full bottom sheet (mobile) with sticky header/footer.
- **Platform Ergonomics**: Touch targets `≥44×44px` (`≥48dp` mobile), safe-area insets, keyboard avoidance; desktop shortcuts (`Cmd/Ctrl+K`, `Esc`, `Enter`) if applicable.

---

## 4. Component Reuse Matrix (`CMP-*`)
> Every component used on 2+ screens MUST be built once in `components/ui/` or `components/shared/` and reused everywhere.

| ID | Component | Layer | Variants / Sizes | Required States | Reused On (`SCR-*`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CMP-01` | `Button` | `ui` | primary, secondary, ghost, danger; sm/md/lg | Default, Hover, Focus, Loading, Disabled | All `SCR-*` |
| `CMP-02` | `Select` / `Combobox` | `ui` | Single, Multi, Searchable | Closed, Open, Highlighted, Selected, Empty, Loading, Error | `SCR-01`, `SCR-02` |
| `CMP-03` | `DatePicker` / `Range` | `ui` | Single, Range | Closed, Open Calendar, Selected, Disabled Dates, Error | `SCR-01`, `SCR-02` |
| `CMP-04` | `Dialog` / `ConfirmDialog` | `ui` / `shared` | Default, Destructive | Open, Closing, Submitting | `SCR-01`..`SCR-03` |
| `CMP-05` | `Drawer` / `BottomSheet` | `ui` | Right drawer / Bottom sheet | Open, Dirty-guard, Scrollable | `SCR-02` |
| `CMP-06` | `PageHeader` / `EmptyState` / `ErrorBanner` | `shared` | Header+CTA, Empty, Filtered, Retry Error | Default, Loading | `SCR-01`, `SCR-03` |

*(Expand to cover 100% of reusable components required by `docs/FLOWS.md`.)*

---

## 5. Complex Interactive Controls Quality Contract
> Built strictly on the accessible primitive library locked in `docs/ARCHITECTURE.md` (verified open in live E2E QA). Include only controls present in `docs/FLOWS.md`.

- **Select / Multi-Select / Combobox (`CMP-02`)**: Portal (`z-popover`) with collision flip & scroll; rotating chevron, checkmark on selected, keyboard nav (`Arrows/Home/End/Enter/Esc`/typeahead); search when >7 options + `"No results"`; bottom sheet on mobile. **Forbidden**: raw `<select>` or clipped non-portaled dropdowns.
- **Date / Range Picker (`CMP-03`)**: Portal calendar popover (desktop) / sheet (mobile) with month+year dropdowns, Today highlight, disabled bounds, clear button, keyboard grid nav, locale display + UTC ISO storage. **Forbidden**: raw `<input type="date">`.
- **Dialog / Drawer / Sheet (`CMP-04`, `CMP-05`)**: Focus trap + restore on close, scroll lock, dimmed backdrop, `Esc`/backdrop dismiss respecting dirty-form guard, sticky header/footer + scrollable body.
- **Menus / Popovers / Tables / Forms / Toasts**: Portal menus (`DropdownMenu` for actions vs `Select` for values); sticky table headers + sort arrows + mobile card fallback; persistent visible form labels + inline errors + disabled submit spinner; non-blocking `z-toast` `aria-live` notifications.

---

## 6. Feedback States, Content Resilience & Accessibility
- **States**: Layout-matched skeletons for initial loads; inline button spinners for mutations; actionable Empty States; distinct inline vs. retryable banner vs. fatal error boundary.
- **Overflow & Microcopy**: `min-w-0` + `truncate` (with tooltip) on titles/emails, `line-clamp-2` on descriptions; show `—` for empty optional values (never `"null"`/`"undefined"`/`"NaN"`); `+N` chip overflow; `Verb + Noun` CTAs (`"Save Changes"`, never `"Submit"`), destructive confirmations naming the exact item.
- **A11y Baseline**: WCAG 2.1 AA contrast (`≥4.5:1` text, `≥3:1` UI), visible `:focus-visible`, full keyboard reachability, proper ARIA (`aria-invalid`, `aria-describedby`, `role="dialog"`, `aria-live`).
