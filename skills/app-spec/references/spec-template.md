# Functional & Non-Functional Specification — <Project Name>

> **Status**: Draft | Approved
> **Source PRD**: `docs/PRD.md`
> **Last Updated**: <YYYY-MM-DD>

---

## 1. Specification Overview & Archetype Alignment

Brief 2–3 line summary confirming how this specification maps to `docs/PRD.md` (e.g., single-user local-DB mobile app vs. fullstack web app) and noting any sections intentionally marked N/A.

---

## 2. Logical Domain Model & Entities

> Conceptual entities and relationships only (physical schema/DDL belongs in `docs/ARCHITECTURE.md`).

| Entity | Description | Key Attributes & Constraints | Lifecycle States |
| :--- | :--- | :--- | :--- |
| **<Entity 1>** | ... | `id`, `name` (required, 1–120 chars), ... | `draft` → `active` → `archived` |
| **<Entity 2>** | ... | ... | ... |

### Relationships
- `<Entity 1>` 1:N `<Entity 2>` — cascade / restrict rule on delete.

---

## 3. Business & Domain Rules (`BR-*`)

| ID | Rule | Enforcement Scope |
| :--- | :--- | :--- |
| `BR-001` | e.g., An invoice total must equal the sum of its line items minus discount; negative totals are forbidden. | Input validation + domain logic |
| `BR-002` | ... | ... |

---

## 4. Functional Requirements (`FR-*`)

Group by PRD V1 Core Capability. Every `FR-*` must have verifiable acceptance criteria.

### Capability 1: <PRD Capability Name>

#### `FR-001`: <Concise Requirement Title>
- **Priority**: Must | Should
- **Description**: Clear, unambiguous statement of required behavior.
- **Rules**: `BR-001` (if applicable)
- **Acceptance Criteria**:
  - **AC-1**: Given `<precondition>`, when `<action>`, then `<verifiable outcome>`.
  - **AC-2**: Given `<invalid/edge condition>`, when `<action>`, then `<expected validation/error outcome>`.

#### `FR-002`: <Concise Requirement Title>
- **Priority**: Must | Should
- **Description**: ...
- **Acceptance Criteria**:
  - **AC-1**: ...

---

## 5. Access Control & Permissions

> If single-user local app with no auth, explicitly state: *"Single local user; no authentication or role separation required per `docs/PRD.md`."*

| Role / Actor | Capabilities Allowed | Explicit Restrictions |
| :--- | :--- | :--- |
| **<Role 1>** | ... | ... |

---

## 6. Edge Cases & Failure Modes

| Scenario | Trigger | Required System Behavior | Related IDs |
| :--- | :--- | :--- | :--- |
| **Empty state** | User has zero records | Show actionable empty state with primary CTA; never render blank screen or broken table | `FR-001` |
| **Invalid input** | Malformed or out-of-range fields | Block submission, preserve entered values, show inline field-level error | `BR-001` |
| **Offline / Storage failure** | Network unavailable or local write fails | Surface clear recovery message; never silently drop user work | `NFR-002` |
| **Large dataset** | 1,000+ items | Support pagination, virtualization, or incremental loading without UI freeze | `NFR-001` |

---

## 7. Non-Functional Requirements (`NFR-*`)

| ID | Category | Measurable Target | Verification Method |
| :--- | :--- | :--- | :--- |
| `NFR-001` | Performance | e.g., Primary interactive actions respond within <100ms locally / <500ms p95 API | Automated test / profiling |
| `NFR-002` | Reliability & Persistence | e.g., Zero data loss across app reload/restart | E2E reload persistence test |
| `NFR-003` | Security & Privacy | e.g., Input validated at all boundaries; no secrets in client bundle | Security review + static scan |
| `NFR-004` | Accessibility & Usability | e.g., Full keyboard navigation, visible focus states, WCAG AA contrast (if `has_ui: true`) | Accessibility & browser QA |
| `NFR-005` | Compatibility & Locale | e.g., Target browsers/OS versions, responsive breakpoints, timezone/currency formatting | Cross-viewport / device check |

---

## 8. External Integrations & Data Portability

> State *"None for V1"* if self-contained.

- **Integrations**: e.g., Stripe, OAuth provider, local filesystem export/import (JSON/CSV).
- **Data Portability**: Required import/export formats or backup guarantees.

---

## 9. Explicit Exclusions (Reinforced)

- Reconfirm any subtle edge features intentionally excluded from V1 so downstream architecture and tasks do not gold-plate them.
