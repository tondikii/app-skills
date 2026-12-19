# Design System, Component Architecture & Interactive Controls — <Project Name>

> **Status**: Draft | Approved
> **Upstream Docs**: `docs/ARCHITECTURE.md` (UI primitives & stack), `docs/FLOWS.md` (`SCR-*` inventory & states)
> **Last Updated**: <YYYY-MM-DD>

---

## 1. Aesthetic Direction & Visual Principles

- **Design Tone**: Concise 2–3 sentence description of the visual character (e.g., crisp high-clarity utility, calm warm editorial, tactile mobile-native).
- **Core Principles**:
  1. Clear visual hierarchy over decorative clutter.
  2. Consistent spacing rhythm and predictable interactive states.
  3. Proper accessible custom controls—never degraded browser-native fallbacks.

---

## 2. Semantic Design Tokens

> Implemented via CSS variables / theme tokens (and mirrored 1:1 as FigCraft Variables if `app-figcraft-design` is used). Feature code MUST reference semantic tokens—never hardcoded hex values.

### 2.1 Color Tokens (Light / Dark)

| Semantic Token | Light Value | Dark Value *(or N/A)* | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#...` | `#...` | App background |
| `--bg-surface` | `#...` | `#...` | Cards, panels, modals |
| `--bg-surface-elevated` | `#...` | `#...` | Popovers, dropdown menus, date pickers |
| `--bg-subtle` | `#...` | `#...` | Secondary surfaces, hover backgrounds, table headers |
| `--border-default` | `#...` | `#...` | Inputs, cards, dividers |
| `--border-focus` | `#...` | `#...` | Active focus ring |
| `--text-primary` | `#...` | `#...` | Primary headings & body (≥ 4.5:1 contrast) |
| `--text-secondary` | `#...` | `#...` | Metadata, helper text, labels |
| `--text-muted` | `#...` | `#...` | Placeholders, disabled labels |
| `--accent-primary` | `#...` | `#...` | Primary CTAs, active nav, selected option |
| `--accent-primary-fg` | `#...` | `#...` | Foreground on primary accent |
| `--status-success` / `-bg` | `#...` / `#...` | `#...` / `#...` | Success badges, toasts |
| `--status-warning` / `-bg` | `#...` / `#...` | `#...` / `#...` | Warning banners, pending states |
| `--status-danger` / `-bg` | `#...` / `#...` | `#...` / `#...` | Destructive actions, inline errors |

- **Dark Mode Surface Discipline** *(if dark mode enabled)*: Never rely on shadows alone to separate floating menus/dialogs from dark backgrounds—pair stepped surface luminance (`--bg-canvas` < `--bg-surface` < `--bg-surface-elevated`) with crisp `1px` `--border-default` borders.

### 2.2 Typography Scale

- **Display / UI Sans**: `<Font Family>` (fallback stack)
- **Monospace** *(if needed)*: `<Mono Font>`
- **Numeric Discipline**: Apply `tabular-nums` on all prices, counts, dates, and table metrics.

| Token | Size / Line-Height | Weight | Usage |
| :--- | :--- | :--- | :--- |
| `text-page-title` | e.g., `24px / 32px` | `600` | Screen headers |
| `text-section-title` | e.g., `18px / 26px` | `600` | Card/drawer headers |
| `text-body` | e.g., `14px / 20px` | `400` | Primary copy, inputs, table cells |
| `text-label` | e.g., `13px / 18px` | `500` | Form labels, buttons, tabs |
| `text-caption` | e.g., `12px / 16px` | `400` | Helper text, timestamps, badges |

### 2.3 Spacing, Radii, Elevation & Z-Index Layering

- **Spacing Scale**: `4px` base unit (`4, 8, 12, 16, 20, 24, 32, 40, 48`).
- **Radii**: `sm` (`6px` inputs/buttons), `md` (`8px` popovers/cards), `lg` (`12px` modals/drawers), `full` (badges/avatars).
- **Elevation**: Subtle border + shadow distinction for cards (`shadow-sm`), floating menus/date pickers (`shadow-md`), and modals/drawers (`shadow-lg`).
- **Z-Index Scale (Prevents Clipping & Layer Collisions)**:
  - `z-base: 0` → `z-sticky: 10` (table headers, sticky bars) → `z-nav: 20` (sidebar/header) → `z-drawer: 40` → `z-modal: 50` → `z-popover: 60` (Select/Combobox/DatePicker/Dropdown menus inside or outside modals!) → `z-tooltip: 70` → `z-toast: 80`.

### 2.4 Iconography, Avatars & Media
- **Icon Library**: e.g., `lucide-react` / `Phosphor` / `SF Symbols` / `Material Symbols` (single library across the entire app—no mixed random SVGs).
- **Icon Sizes & Stroke**: `16px` inline/buttons/inputs, `20px` navigation/toolbars, `24px` empty states/headers; consistent `1.75px` or `2px` stroke width.
- **Avatars & Media**: Explicit aspect ratios (`1:1`, `16:9`), `object-cover`, deterministic initials fallback when avatar image is missing/fails to load.

### 2.5 Global Interactive State Rules

| State | Visual Contract |
| :--- | :--- |
| **Hover** | Subtle surface tint (`--bg-subtle`) or primary shade shift; smooth `120ms` transition |
| **Active / Pressed** | Slightly deeper fill or subtle `scale(0.99)` feedback |
| **Focus-Visible** | Mandatory `2px` `--border-focus` ring with `2px` offset (never `outline: none` without replacement) |
| **Selected / Current** | Distinct accent tint + high-contrast text/checkmark (visually unambiguous from Hover) |
| **Disabled** | Reduced opacity (`0.5`), `cursor-not-allowed`, non-interactive |
| **Read-Only** | Muted surface with selectable text—clearly distinct from Disabled and Editable |
| **Invalid / Error** | `--status-danger` border + inline error message bound via `aria-describedby` |

### 2.6 Motion & Reduced Motion
- Fast micro-interactions (`120–180ms ease-out` for popovers/hover; `200–250ms` for drawers/modals).
- Respect `prefers-reduced-motion: reduce` by disabling non-essential translate/scale transitions.

---

## 3. Layout Shell, Screen Archetypes & Platform Ergonomics

- **Navigation Chrome**: Exact shell (e.g., collapsible `240px` left sidebar on desktop → bottom tab bar or slide-out sheet on mobile) mapped to `docs/FLOWS.md`.
- **Breakpoints & Container**: `sm (640px)`, `md (768px)`, `lg (1024px)`, `xl (1280px)`; max content width (e.g., `1280px` workspace, `720px` forms/settings).
- **Screen Layout Archetypes (Maps `SCR-*` to Spatial Composition without repeating `FLOWS.md`)**:
  - **List / Table Workspace** (e.g., `SCR-01`): Sticky page header → horizontal filter toolbar (wraps cleanly on mobile) → full-width table (desktop) / stacked cards (mobile).
  - **Split Detail View** (e.g., `SCR-03`): 2-column `8/4` split on `lg+` → single stacked column on `<lg`.
  - **Form Drawer / Sheet** (e.g., `SCR-02`): `480px` right slide-over on desktop → full-height bottom sheet on mobile with sticky header/footer.
- **Platform Ergonomics**:
  - *Touch / Mobile*: Minimum `44×44px` hit targets, safe-area insets (`env(safe-area-inset-*)`), keyboard avoidance keeping active inputs & submit bars visible.
  - *Desktop / Power-User* *(if applicable)*: Consistent keyboard shortcuts (`Cmd/Ctrl+K`, `Esc`, `Enter`) and minimum viewport handling.

---

## 4. Component Reuse Matrix (`CMP-*`)

> Every component used across 2+ screens MUST be built once in `components/ui/` or `components/shared/` and reused everywhere (enforcing the DRY policy in `docs/ARCHITECTURE.md`).

| Component ID | Name | Layer (`ui` / `shared`) | Key Variants & Sizes | States to Support | Reused On (`SCR-*`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CMP-01` | `Button` | `ui` | `primary`, `secondary`, `ghost`, `danger`; `sm/md/lg` | Default, Hover, Focus, Active, Loading, Disabled | All `SCR-*` |
| `CMP-02` | `Select` / `Combobox` | `ui` | Single, Multi, Searchable | Closed, Open, Highlighted, Selected, Empty, Loading, Error, Disabled | `SCR-01`, `SCR-02`, `SCR-03` |
| `CMP-03` | `DatePicker` / `DateRangePicker` | `ui` | Single date, Date range | Closed, Open Calendar, Selected, Disabled Dates, Error | `SCR-01`, `SCR-02` |
| `CMP-04` | `Dialog` / `ConfirmDialog` | `ui` / `shared` | Default, Destructive | Open, Closing, Submitting | `SCR-01`, `SCR-02`, `SCR-03` |
| `CMP-05` | `Drawer` / `BottomSheet` | `ui` | Right drawer (desktop), Bottom sheet (mobile) | Open, Dirty-guard, Scrollable body | `SCR-02` |
| `CMP-06` | `PageHeader` | `shared` | Title + subtitle + breadcrumb + CTA slot | Default, Loading | `SCR-01`, `SCR-03` |
| `CMP-07` | `EmptyState` & `ErrorBanner` | `shared` | Initial empty, Filtered empty, Retryable error | Default, Actionable CTA | `SCR-01`, `SCR-03` |

*(Expand to cover 100% of reusable primitives and shared composites required by `docs/FLOWS.md`.)*

---

## 5. Complex Interactive Controls Quality Contract

> Built strictly on the accessible primitive library locked in `docs/ARCHITECTURE.md`. Every control below MUST satisfy its open-state, portal, keyboard, and responsive requirements (verified in E2E QA).

### 5.1 Select, Multi-Select & Combobox (`CMP-02`)
- **Primitive Foundation**: `<Locked primitive, e.g., Radix Select / cmdk / RN BottomSheet>`
- **Required Behavior**: Portal-rendered floating menu (`z-popover`) with collision flip & max-height scroll; checkmark on selected item; full keyboard navigation (`ArrowUp/Down`, `Home/End`, `Enter`, `Escape`, typeahead); inline search input when options > 7; clearable button & graceful "No results" empty state; bottom sheet on mobile viewports.
- **Forbidden**: Raw browser `<select>` or non-portaled `position: absolute` menus clipped by parent containers.

### 5.2 Date, Time & Date-Range Picker (`CMP-03`)
- **Primitive Foundation**: `<Locked primitive, e.g., Popover + react-day-picker + date-fns>`
- **Required Behavior**: Portal-rendered calendar popover (desktop) / sheet (mobile) with month & year selector, Today highlight, keyboard navigation, disabled/min/max date support, optional quick presets (for range), clear button, and locale-formatted display backed by UTC ISO storage.
- **Forbidden**: Raw browser `<input type="date">` / `<input type="datetime-local">` on web.

### 5.3 Dialogs, Modals, Drawers & Bottom Sheets (`CMP-04`, `CMP-05`)
- **Required Behavior**: Focus trap while open, focus restored to trigger on close, dimmed backdrop, `Escape` and backdrop close (respecting dirty-form guard), body scroll lock, sticky header/footer with internally scrollable body on small viewports.

### 5.4 Dropdown Menus, Popovers & Tooltips
- **Required Behavior**: Portal-rendered with viewport collision/flip, `Arrow` + `Escape` keyboard support, clear hover/focus states, never blocking sibling controls or overflowing screen edges.

### 5.5 Data Tables, Lists, Forms & Toasts
- **Data Tables**: Sticky header, explicit sort indicators, text truncation with tooltip/expand, skeleton loading rows, responsive mobile card fallback.
- **Forms**: Visible persistent labels (never placeholder-only labels), inline field error messages directly beneath inputs, clear required markers, loading spinner + disabled submit button during submission.
- **Toasts**: Non-blocking (`z-toast`), accessible `aria-live`, semantic icons, auto-dismiss for info/success, persistent or longer duration for errors/undo actions.

---

## 6. Feedback States, Content Resilience & Microcopy

- **Loading**: Layout-matched skeletons for initial page/list loads; inline spinners for button mutations (avoid full-screen blocking spinners unless app boot).
- **Empty States**: Clear icon/visual slot + concise explanation + primary CTA button.
- **Error States**: Distinct inline field validation vs. section/banner retryable error vs. fatal error boundary fallback.
- **Content Resilience & Overflow**:
  - Apply `min-w-0` on flex children containing truncatable text; single-line `truncate` (with full-text tooltip) for titles/emails, `line-clamp-2` for descriptions.
  - Never display `"undefined"`, `"null"`, or `"NaN"`—use `—` (em-dash) for empty optional metadata cells.
  - Wrap or collapse tag/chip lists with `+N` overflow badge when exceeding container width.
- **Microcopy Consistency**:
  - Use specific `Verb + Noun` CTAs (`"Create Invoice"`, `"Save Changes"`, `"Delete Project"`)—avoid generic `"Submit"` / `"OK"`.
  - Destructive confirmations name the exact target item (`Delete "Q4 Budget"?`) and state whether the action is irreversible.

---

## 7. Accessibility & Visual QA Checklist

- [ ] Text and interactive controls meet WCAG 2.1 AA contrast (`≥ 4.5:1` normal text, `≥ 3:1` large text & UI borders).
- [ ] Every interactive element is keyboard-reachable with a clearly visible `:focus-visible` ring.
- [ ] All complex controls (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`, `Menu`) render in portals with zero clipping and pass open-state visual inspection.
- [ ] Screen-reader semantics (`aria-label`, `aria-describedby`, `aria-invalid`, `role="dialog"`, `aria-live`) are wired on all custom primitives.
