# User Journeys, Screen Inventory & Interaction Flows — <Project Name>

> **Status**: Draft | Approved | **Upstream**: `docs/PRD.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md` | **Updated**: <YYYY-MM-DD>

## 1. Global Navigation & Surface Map
*(Remove auth branch if single-user local; adapt to actual hierarchy.)*
```mermaid
flowchart LR
    Entry["App Entry"] --> Guard{"Auth / Onboarding?"}
    Guard -- "No / First Run" --> Auth["SCR-01: Onboarding / Sign In"]
    Guard -- "Ready" --> Home["SCR-02: Dashboard"]
    Home --> Detail["SCR-03: Item Detail"]
    Home --> Create["SCR-04: Create / Edit Drawer"]
    Home --> Settings["SCR-05: Settings"]
```

---

## 2. Canonical Screen / Surface Inventory (`SCR-*`)
> Reused 1:1 across `DESIGN.md`, FigCraft frames, `docs/tasks/`, and E2E tests. *(For `has_ui: false`, list CLI commands/endpoints.)*

| Screen ID | Surface Type | Route / Trigger | Guard | Required Complex Controls (Feeds `DESIGN.md`) | Required States | Traces To |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SCR-01-Dashboard` | Primary Page | `/` | Auth/Public | Search, Status Select, DateRangePicker, Sortable Table, Row Menu | Loading, Empty, Populated, Filtered-Empty, Error | `FR-001` |
| `SCR-02-CreateItem` | Drawer / Modal | CTA from `SCR-01` | ... | Combobox, Select, DatePicker, Inline Errors, Submit Loader | Default, Dirty, Submitting, ValidationError, SaveError | `FR-002` |

---

## 3. Per-Screen Functional Breakdown (`SCR-*`)
> Functional Information Architecture ONLY (no colors, typography, or CSS). Repeat for every `SCR-*`.

### `SCR-01-Dashboard` — <Title>
- **Route / Surface**: `/` (Primary Page) | **Traces To**: `FR-001`
- **Regions & Fields**:
  - **Header**: Page title, count summary, Primary CTA (`New Item` → `SCR-02-CreateItem`).
  - **Filter Bar**: Debounced search, Status Select, DateRangePicker, Sort selector, `Clear Filters` (when active).
  - **Main Content**: Table/Card list (`title`, `status` badge, `category`, `due_date`, `updated_at`) + Row Menu (`View` → `SCR-03`, `Edit` → `SCR-02`, `Delete` → Confirm Dialog).
  - **Footer**: Pagination / load-more with total count.
- **State Content**:
  - **Loading**: Header + 6 skeleton rows.
  - **Empty**: Icon/message explaining first item + Primary CTA (`SCR-02-CreateItem`).
  - **Filtered Empty**: `"No items match filters"` + `Reset filters` button.
  - **Error**: Inline error banner + `Retry` button.

### `SCR-02-CreateItem` — <Title>
- **Route / Surface**: Slide-over Drawer / Modal | **Traces To**: `FR-002`
- **Regions & Fields**: Header (`New/Edit Item`, Close with dirty guard); Fields (`title` req, `category` req Combobox, `status` Select, `due_date` opt DatePicker, `notes` opt); Footer (`Cancel`, `Save` with submitting spinner).
- **State Content**: Inline field errors focusing first invalid input; Save Error banner inside drawer preserving entered values + `Retry`.

---

## 4. End-to-End User Journeys (`FLW-*`)
> Strictly **user-observable** interactions, feedback, and recovery UX—never duplicate `ARCHITECTURE.md` internals.

### `FLW-01`: <Primary Journey Title>
- **Traces To**: `FR-001`, `BR-001` | **Screens**: `SCR-01` → `SCR-02` → `SCR-01`
- **Preconditions**: User is on `SCR-01-Dashboard`.
- **Happy Path**:
  1. User clicks `New Item` on `SCR-01`; `SCR-02` opens and focuses first input.
  2. User completes fields (via custom Select/DatePicker) and clicks `Save`.
  3. `Save` enters disabled/loading state; on success drawer closes, item appears in list, non-blocking toast confirms.
- **Alternate & Recovery UX**:
  - **Validation Error**: Block submit, show inline errors, keep input, focus first invalid field.
  - **Dirty Cancel**: Prompt `"Discard unsaved changes?"` before closing.
  - **Save Failure**: Keep drawer open & data intact; show retryable error banner.

```mermaid
flowchart TD
    Start["Open SCR-02"] --> Fill["Fill Form (Select / DatePicker)"]
    Fill --> Valid{"Valid?"}
    Valid -- "No" --> Err["Inline Errors + Focus First Invalid"] --> Fill
    Valid -- "Yes" --> Sub["Submitting State"]
    Sub -- "Fail" --> Retry["Keep Values + Error Banner w/ Retry"] --> Sub
    Sub -- "OK" --> Done["Close Drawer + Update List + Toast"]
```

---

## 5. Stateful UX Lifecycles *(Conditional — omit if no multi-step/stateful flows)*
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Active : Publish
    Active --> Completed : Complete
    Active --> Archived : Archive
    Archived --> [*]
```

---

## 6. Cross-Cutting UX Flows
- **First-Run / Empty Workspace**: Guided empty state / primary CTA / optional sample data.
- **Destructive Actions & Undo**: Confirm dialog naming target item vs. instant delete + Undo toast.
- **Unsaved Changes Guard**: Prompt before closing dirty modal/drawer or navigating away.
- **Session Expiry UX** *(if auth)*: Redirect/re-auth modal preserving destination and draft work.
- **Offline & Reconnect UX** *(if local-first)*: Visible offline badge, pending count, conflict prompt.
- **Not Found / Invalid Route**: Friendly `404` fallback with navigation back to primary home screen.

---

## 7. Critical-Path E2E Verification Matrix

| Flow ID | Priority | Target Milestones | Interactive Controls & States to Verify |
| :--- | :--- | :--- | :--- |
| `FLW-01` | Critical | `M1` (Mock), `M2` (Real) | Open Select & DatePicker, submit, verify toast & reload persistence (`M2`) |
| `FLW-02` | Critical | `M1`, `M2` | Empty → create → filter → delete confirmation dialog |
