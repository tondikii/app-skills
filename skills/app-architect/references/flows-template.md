# Flows & Screen Inventory — <Project Name>

> **Status**: Draft | Approved | **Source**: `PRD.md`, `SPEC.md`, `ARCHITECTURE.md` | **Updated**: <YYYY-MM-DD>

## 1. Navigation Map *(prune auth if single-user local)*
```mermaid
flowchart LR
    Entry["Entry"] --> Guard{"Auth / First Run?"}
    Guard -- "No" --> Auth["SCR-01: Onboarding / Sign In"]
    Guard -- "Yes" --> Home["SCR-02: Dashboard"]
    Home --> Detail["SCR-03: Detail"]
    Home --> Create["SCR-04: Create / Edit Drawer"]
    Home --> Settings["SCR-05: Settings"]
```

## 2. Screen / Surface Inventory (`SCR-*`)
*(1:1 with `DESIGN.md`, `docs/tasks/`, E2E. For `!has_ui`, list commands/endpoints.)*

| Screen ID | Title | Surface | Priority | Type | Route / Trigger | Guard | Complex Controls | Required States | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SCR-01` | Dashboard | Web | Core | Page | `/` | Auth/Pub | `CMP-01`, `CMP-02` | Loading, Empty, Populated, Filtered-Empty, Error | `FR-001` |
| `SCR-02` | Create / Edit Item | Web | Core | Drawer/Modal | CTA | ... | `CMP-02`, `CMP-03` | Default, Dirty, Submitting, Validation, SaveError | `FR-002` |

*`Surface`: `Web`/`Mobile`/`Desktop`. `Priority`: `Core` (PNG-captured in `app-design`) or `Secondary`.*

## 2.5 Shared Components & Complex Controls (`CMP-*`)
| CMP ID | Name | Pattern | Used In | Key States / Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `CMP-01` | Status Filter Select | Custom Listbox | `SCR-01` | Arrow/Enter/Escape, active value |
| `CMP-02` | Toast Region | Live Status Toast | `SCR-01`, `SCR-02` | Slide in/out, optional undo |
| `CMP-03` | Item Form Drawer | Slide-over Drawer | `SCR-02` | Transition, dirty guard, focus return |

## 3. Per-Screen Functional IA *(no colors/fonts/CSS; repeat per `SCR-*`)*

### `SCR-01` — Dashboard
- **Route**: `/` | **Traces**: `FR-001`
- **Regions**: Header (title, count, `New Item` → `SCR-02`); Filter Bar (search, status Select, DateRangePicker, sort, `Clear`); Main (list/table + Row Menu → `SCR-03`/`SCR-02`/Confirm Delete); Footer (pagination).
- **States**: Standard (`loading`/`empty`/`filtered-empty`/`error` via `window.PROTO.ui.renderState`). **Unique**: none.

### `SCR-02` — Create / Edit Item
- **Route**: Drawer/Modal | **Traces**: `FR-002`
- **Regions**: Header (`New/Edit`, dirty guard); Fields (`title` req, `category` Combobox, `status` Select, `due_date` DatePicker, `notes` opt); Footer (`Cancel`, `Save` w/ spinner).
- **States**: Inline errors focusing first invalid; SaveError banner preserving values + `Retry`.

## 4. User Journeys (`FLW-*`) *(user-observable only)*

Map each requirement to a surface and journey. Give entry, action, outcome, relevant states and recovery with a check. For CLI/API document arguments or payload, stdout/response, exit/status code, invalid input and retry behavior where applicable.

### `FLW-01`: <Title>
- **Traces**: `FR-001`, `BR-001` | **Screens**: `SCR-01` → `SCR-02` → `SCR-01`
- **Happy Path**: `New Item` → focus first field → fill → `Save` (loading) → close, update list, toast.
- **Recovery**: Validation (inline + focus first invalid) | Dirty cancel (discard prompt) | Save fail (keep values + retry).

```mermaid
flowchart TD
    S["Open SCR-02"] --> F["Fill Form"] --> V{"Valid?"}
    V -- "No" --> E["Inline Errors"] --> F
    V -- "Yes" --> Sub["Submitting"] -- "Fail" --> R["Keep Values + Retry"] --> Sub
    Sub -- "OK" --> D["Close + Update + Toast"]
```

## 5. Stateful Lifecycles *(omit if none)*
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Active : Publish
    Active --> Completed : Complete
    Active --> Archived : Archive
    Archived --> [*]
```

## 6. Cross-Cutting UX
First-run empty | Destructive confirm/undo | Dirty-form guard | Session expiry *(if auth)* | Offline badge *(if local-first)* | `404` fallback.

## 7. Critical-Path E2E Matrix *(only `FLW-*` defined in §4)*
| Flow | Priority | Milestones | Controls & States |
| :--- | :--- | :--- | :--- |
| `FLW-01` | Critical | `M1` (Mock), `M2` (Real) | Open Select/DatePicker, submit, toast, reload persistence (`M2`) |
