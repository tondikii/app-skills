# User Journeys, Screen Inventory & Interaction Flows — <Project Name>

> **Status**: Draft | Approved
> **Upstream Docs**: `docs/PRD.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md`
> **Last Updated**: <YYYY-MM-DD>

---

## 1. Global Navigation & Surface Map

```mermaid
flowchart LR
    Entry["App Entry / Launch"] --> Guard{"Auth / Onboarding Check"}
    Guard -- "First Run / Unauthenticated" --> Auth["SCR-01: Onboarding / Sign In"]
    Guard -- "Ready" --> Home["SCR-02: Main Dashboard"]
    Home --> Detail["SCR-03: Item Detail"]
    Home --> Create["SCR-04: Create / Edit Drawer"]
    Home --> Settings["SCR-05: Settings"]
```
*(Adapt strictly to the app's actual navigation hierarchy—remove auth branch if single-user local.)*

---

## 2. Canonical Screen / Surface Inventory (`SCR-*`)

> Canonical IDs defined here are reused 1:1 across `docs/DESIGN.md`, `docs/design/app.figcraft` (if used), `docs/tasks/`, and E2E tests.
> *(For headless/CLI apps where `has_ui: false`, list commands/endpoints here instead of screens.)*

| Screen ID | Name & Surface Type | Route / Trigger | Auth / Guard | Required Complex Controls (Feeds `DESIGN.md`) | Required States | Traces To |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SCR-01-Dashboard` | Page (Primary) | `/` | Public / Auth | Search input, Status Select, DateRangePicker, Sortable List/Table, Action Menu | Loading, Empty, Populated, Filtered-Empty, Error | `FR-001`, `FR-002` |
| `SCR-02-CreateItem` | Drawer / Modal / Page | CTA from `SCR-01` | ... | Text inputs, Category Combobox, Due DatePicker, Inline Validation, Submit Loader | Default, Dirty, Validating, Submitting, ValidationError, SaveError | `FR-003` |
| `SCR-03-ItemDetail` | Page | `/items/:id` | ... | Status Select, Confirm Delete Dialog, Toast | Loading, Populated, NotFound, Error | `FR-004` |

---

## 3. Per-Screen Functional Breakdown (`SCR-*`)

> Functional Information Architecture per screen/page/modal (what content, data fields, controls, and actions live on each surface—**no visual styling/CSS here**; visual tokens & component styling belong in `docs/DESIGN.md`).

### `SCR-01-Dashboard` — <Screen Title>
- **Route / Surface**: `/` (Primary Page) | **Traces To**: `FR-001`, `FR-002`
- **Sections & Content**:
  - **Header Region**: Page title, item count summary, Primary CTA ("New Item" → opens `SCR-02-CreateItem`).
  - **Filter & Control Bar**: Search input (debounced), Status Select (single/multi), DateRangePicker, Sort selector, "Clear Filters" action (visible when filters active).
  - **Main Content Region**: Sortable Table / Card List displaying fields: `title`, `status` (badge), `category`, `due_date`, `updated_at`, plus Row Action Menu (`View` → `SCR-03-ItemDetail`, `Edit` → `SCR-02-CreateItem`, `Delete` → Confirm Dialog).
  - **Footer Region**: Pagination / load-more control showing total count.
- **State-Specific Content**:
  - **Loading**: Skeleton header stats + 6 table/card skeleton rows.
  - **Empty (No Data Yet)**: Illustration/icon slot + message explaining first item + Primary CTA ("Create your first item" → `SCR-02-CreateItem`).
  - **Filtered Empty**: "No items match current filters" + "Reset filters" button.
  - **Error**: Inline error banner with failure reason + "Retry" button.

### `SCR-02-CreateItem` — <Create / Edit Surface Title>
- **Route / Surface**: Slide-over Drawer / Modal (triggered from `SCR-01` or `SCR-03`) | **Traces To**: `FR-003`
- **Sections & Content**:
  - **Header**: Title ("New Item" / "Edit Item"), Close button (triggers dirty-form check if modified).
  - **Form Fields**: `title` (required text), `category` (required searchable Combobox), `status` (Select, default `draft`), `due_date` (optional DatePicker), `notes` (optional multiline text).
  - **Footer Actions**: Secondary "Cancel", Primary "Save" (disabled while submitting, shows spinner).
- **State-Specific Content**:
  - **Validation Error**: Inline field errors under invalid inputs; focus jumps to first invalid field.
  - **Save Error**: Top alert banner inside drawer preserving all entered values + "Retry".

*(Repeat for every `SCR-*` in Section 2.)*

---

## 4. End-to-End User Journeys (`FLW-*`)

> Focus strictly on **user-observable interactions, feedback, and recovery UX**. Do NOT repeat technical repository/API/database internals already documented in `docs/ARCHITECTURE.md`.

### `FLW-01`: <Primary Journey Title>
- **Traces To**: `FR-001`, `BR-001`
- **Screens**: `SCR-01-Dashboard` → `SCR-02-CreateItem` → `SCR-01-Dashboard`
- **Preconditions**: User is on `SCR-01-Dashboard`.
- **Happy Path**:
  1. User clicks primary "New Item" CTA on `SCR-01-Dashboard`.
  2. `SCR-02-CreateItem` drawer opens and focuses the first input field.
  3. User fills required fields (using custom Select & DatePicker controls) and clicks "Save".
  4. Save button enters loading/disabled state while submission is in flight.
  5. On success, drawer closes, new item appears at the top of `SCR-01-Dashboard`, and a non-blocking success toast is shown.
- **Validation, Alternate & Error Recovery UX**:
  - **Validation Error**: Submission is blocked, invalid fields show inline error messages, entered values stay intact, and focus moves to the first invalid field.
  - **Cancel with Unsaved Changes**: Clicking Cancel/Close with dirty fields opens a confirmation dialog ("Discard unsaved changes?").
  - **Save Failure**: Drawer remains open with all entered values preserved and displays an actionable error banner with a "Retry" button.

```mermaid
flowchart TD
    Start["Open SCR-02-CreateItem"] --> Input["Fill Form (Select / DatePicker / Inputs)"]
    Input --> Validate{"Inputs Valid?"}
    Validate -- "No" --> InlineErr["Show Inline Field Errors + Focus First Invalid"]
    InlineErr --> Input
    Validate -- "Yes" --> Submit["Show Submitting State"]
    Submit -- "Failure" --> RetryErr["Keep Form Data + Show Error Banner with Retry"]
    RetryErr --> Submit
    Submit -- "Success" --> Done["Close Drawer + Update List + Show Success Toast"]
```

### `FLW-02`: <Next Journey Title>
- **Traces To**: ...
- **Screens**: ...
- **Preconditions**: ...
- **Happy Path**: ...
- **Validation, Alternate & Error Recovery Paths**: ...

---

## 5. Complex Lifecycle State Machines *(Conditional — include for stateful entities/wizards/sync)*

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Active : Publish (BR-001 valid)
    Active --> Completed : Mark Done
    Active --> Archived : Archive
    Completed --> Active : Reopen
    Archived --> [*]
```

---

## 6. Cross-Cutting UX Flows

> Document **user-visible behavior only** (technical auth/sync/caching mechanics stay in `docs/ARCHITECTURE.md`).

- **First-Run / Empty Workspace**: Exact experience when user opens the app with zero data (guided empty state, primary CTA, or optional sample data toggle).
- **Destructive Actions & Undo**: Confirmation dialog policy vs. immediate delete with Undo toast.
- **Unsaved Changes Protection**: Dirty-form guard when closing modals/drawers or navigating away.
- **Session Expiry / Unauthorized UX** *(if auth exists)*: User-visible redirect to sign-in preserving intended destination (or re-auth modal) without silently losing unsaved work.
- **Offline & Reconnect UX** *(if offline/local-first)*: Visible offline indicator, pending-sync badge, and user-facing conflict resolution prompt.
- **Deep Links & Not-Found**: Behavior for invalid routes/IDs (`404` / friendly fallback with navigation back to home).

---

## 7. Critical-Path E2E Verification Matrix

> Flows marked **Critical** MUST be verified end-to-end during Milestone Exit Gates (via `playwright-cli` for web or platform E2E runner for mobile/desktop), including **opening and interacting with complex controls** (Select, Combobox, DatePicker, Dialog/Drawer).

| Flow ID | Priority | Target Milestone | Must-Verify Interactive Controls & States |
| :--- | :--- | :--- | :--- |
| `FLW-01` | Critical | `M1` (Mock), `M2` (Real DB) | Open Select menu, pick DatePicker date, submit, verify toast & persistence |
| `FLW-02` | Critical | `M1` / `M2` | Empty state → create → filter → delete confirmation dialog |
