# Functional & Non-Functional Specification — <Project Name>

> **Status**: Draft | Approved | **Source**: `docs/PRD.md` | **Last Updated**: <YYYY-MM-DD>

## 1. Archetype Alignment
2–3 line alignment summary with `docs/PRD.md` and any sections marked `N/A`.

## 2. Logical Domain Model
> Conceptual entities only (physical DDL/indexes belong in `docs/ARCHITECTURE.md`).

| Entity | Key Attributes & Constraints | Lifecycle States |
| :--- | :--- | :--- |
| **<Entity>** | `id`, `name` (req, 1–120 chars), ... | `draft → active → archived` |

- **Relationships**: `<Entity A>` 1:N `<Entity B>` — delete cascade/restrict rule.

## 3. Business & Domain Rules (`BR-*`)

| ID | Rule / Invariant | Enforcement |
| :--- | :--- | :--- |
| `BR-001` | e.g., Invoice total equals sum of line items minus discount; negative totals forbidden. | Validation + domain logic |

## 4. Functional Requirements (`FR-*`)
Group by PRD V1 Capability. Every `FR-*` requires testable acceptance criteria.

### Capability 1: <PRD Capability>

#### `FR-001`: <Title> (`Must` | `Should`)
- **Behavior**: Clear, unambiguous statement. *(Rules: `BR-001`)*
- **Acceptance Criteria**:
  - **AC-1**: Given `<precondition>`, when `<action>`, then `<verifiable outcome>`.
  - **AC-2**: Given `<invalid/edge input>`, when `<action>`, then `<expected rejection/recovery>`.

## 5. Access Control & Permissions
> If single-user local: *"Single local user; no auth or roles required per `docs/PRD.md`."*

| Role | Allowed Capabilities | Explicit Restrictions |
| :--- | :--- | :--- |
| **<Role>** | ... | ... |

## 6. Domain Edge Cases & Failure Rules
> System/data invariants and failure semantics (UI empty/loading/screen recovery UX belongs in `docs/FLOWS.md`).

| Scenario | Trigger | Required System Rule | Related IDs |
| :--- | :--- | :--- | :--- |
| **Duplicate / Conflict** | Concurrent edit or duplicate key | Reject or merge deterministically without silent overwrite | `BR-001` |
| **Invalid Input** | Out-of-range or malformed payload | Reject atomically with field-specific error codes | `FR-001` |
| **Storage / Network Failure** | Local write or remote call fails | Preserve user payload; fail safely with retryable error | `NFR-002` |
| **Scale Bound** | 1,000+ records | Enforce pagination/bounded queries without degradation | `NFR-001` |

## 7. Non-Functional Requirements (`NFR-*`)

| ID | Category | Measurable Target | Verification |
| :--- | :--- | :--- | :--- |
| `NFR-001` | Performance | e.g., <100ms local / <500ms p95 API | Test / profiling |
| `NFR-002` | Reliability | Zero data loss across reload/restart | E2E persistence test |
| `NFR-003` | Security & Privacy | Boundary validation; zero client secrets | Security audit |
| `NFR-004` | Accessibility *(if UI)* | Keyboard nav, visible focus, WCAG AA | A11y & browser QA |
| `NFR-005` | Compatibility & Locale | Target platforms, timezone/currency rules | Cross-device check |

## 8. External Integrations & Data Portability
> State *"None for V1"* if self-contained.
- **Integrations**: e.g., Stripe, OAuth, local filesystem, hardware.
- **Import / Export**: Required formats (CSV/JSON/PDF) or backup guarantees.

## 9. Reinforced Exclusions
- Subtle edge capabilities explicitly kept out of V1.
