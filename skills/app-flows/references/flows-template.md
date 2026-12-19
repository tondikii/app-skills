# Flows & Screen Inventory — <Project Name>

> **Status**: Draft | Approved | **Source**: `PRD.md`, `SPEC.md`, `ARCHITECTURE.md` | **Updated**: <YYYY-MM-DD>

## 1. Navigation Map
*(Prune auth if single-user local.)*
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
*(1:1 with `DESIGN.md`, FigCraft, `docs/tasks/`, and E2E. For `!has_ui`, list commands/endpoints.)*

| Screen ID | Type | Route / Trigger | Guard | Complex Controls | Required States | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SCR-01-Dashboard` | Page | `/` | Auth/Pub | Search, Select, DateRangePicker, Table, Row Menu | Loading, Empty, Populated, Filtered-Empty, Error | `FR-001` |
| `SCR-02-CreateItem` | Drawer/Modal | CTA | ... | Combobox, Select, DatePicker, Inline Errors | Default, Dirty, Submitting, Validation, SaveError | `FR-002` |

## 3. Per-Screen Functional IA *(No colors/fonts/CSS; repeat per `SCR-*`)*

### `SCR-01-Dashboard` — <Title>
- **Route**: `/` | **Traces**: `FR-001`
- **Regions & Fields**: Header (title, count, `New Item` → `SCR-02`); Filter Bar (search, status Select, DateRangePicker, sort, `Clear`); Main (list/table cols + Row Menu → `SCR-03`/`SCR-02`/Confirm Delete); Footer (pagination).
- **States**: Loading (6 skeletons) | Empty (CTA → `SCR-02`) | Filtered-Empty (`Reset filters`) | Error (banner + `Retry`).

### `SCR-02-CreateItem` — <Title>
- **Route**: Drawer/Modal | **Traces**: `FR-002`
- **Regions & Fields**: Header (`New/Edit`, close w/ dirty guard); Fields (`title` req, `category` Combobox, `status` Select, `due_date` DatePicker, `notes` opt); Footer (`Cancel`, `Save` w/ spinner).
- **States**: Inline errors focusing first invalid input; SaveError banner preserving values + `Retry`.

## 4. User Journeys (`FLW-*`) *(User-observable only)*

### `FLW-01`: <Title>
- **Traces**: `FR-001`, `BR-001` | **Screens**: `SCR-01` → `SCR-02` → `SCR-01`
- **Happy Path**: Click `New Item` → focus first field → fill (custom Select/DatePicker) → `Save` (disabled/loading) → drawer closes, list updates, toast confirms.
- **Recovery**: Validation error (inline + focus first invalid) | Dirty cancel (discard prompt) | Save fail (keep values + retry banner).

```mermaid
flowchart TD
    S["Open SCR-02"] --> F["Fill Form"] --> V{"Valid?"}
    V -- "No" --> E["Inline Errors"] --> F
    V -- "Yes" --> Sub["Submitting"] -- "Fail" --> R["Keep Values + Retry"] --> Sub
    Sub -- "OK" --> D["Close + Update + Toast"]
```

## 5. Stateful Lifecycles *(Omit if none)*
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Active : Publish
    Active --> Completed : Complete
    Active --> Archived : Archive
    Archived --> [*]
```

## 6. Cross-Cutting UX
- First-run empty state | Destructive confirm/undo | Dirty-form guard | Session expiry *(if auth)* | Offline/reconnect badge *(if local-first)* | `404` fallback.

## 7. Critical-Path E2E Matrix

| Flow | Priority | Milestones | Controls & States to Verify |
| :--- | :--- | :--- | :--- |
| `FLW-01` | Critical | `M1` (Mock), `M2` (Real) | Open Select & DatePicker, submit, toast, reload persistence (`M2`) |
| `FLW-02` | Critical | `M1`, `M2` | Empty → create → filter → confirm delete dialog |
