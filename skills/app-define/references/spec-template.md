# Specification — <Project Name>

> **Status**: Draft | Approved | **Source**: `docs/PRD.md` | **Updated**: <YYYY-MM-DD>

## 1. Archetype Alignment
<1–2 lines noting alignment and any `N/A` sections.>

## 2. Logical Domain Model

| Entity | Key Attributes & Constraints | Lifecycle |
| :--- | :--- | :--- |
| **<Entity>** | `id`, `name` (req, 1–120), ... | `draft → active → archived` |

- **Relationships**: `<A>` 1:N `<B>` — cascade/restrict rule.

## 3. Business Rules (`BR-*`)

| ID | Rule / Invariant | Enforcement |
| :--- | :--- | :--- |
| `BR-001` | ... | Validation + domain |

## 4. Functional Requirements (`FR-*`)

Map every V1 capability to requirements. Give preconditions and observable outcomes, including relevant boundary values, permissions, failures and recovery. Specify what persists or rolls back and how to verify it.

### <PRD Capability 1>

#### `FR-001`: <Title> (`Must` | `Should`)
- **Behavior**: ... *(Rules: `BR-001`)*
- **AC-1**: Given ..., when ..., then ...
- **AC-2**: Given `<invalid/edge>`, when ..., then `<rejection/recovery>`

## 5. Access Control
*(If single-user local: "None — single local user.")*

| Role | Allowed | Restricted |
| :--- | :--- | :--- |
| **<Role>** | ... | ... |

## 6. Domain Edge Cases & Failure Rules

| Scenario | Rule | IDs |
| :--- | :--- | :--- |
| Duplicate / Conflict | Reject or merge deterministically; no silent overwrite | `BR-001` |
| Invalid Input | Atomic reject with field-level error codes | `FR-001` |
| Storage / Network Fail | Preserve input; retryable error | `NFR-002` |
| Scale (1,000+ rows) | Bounded pagination/queries | `NFR-001` |

## 7. Non-Functional Requirements (`NFR-*`)

| ID | Category | Target | Verify |
| :--- | :--- | :--- | :--- |
| `NFR-001` | Performance | e.g., <100ms local / <500ms p95 | Profile/test |
| `NFR-002` | Reliability | Zero data loss across reload/restart | E2E test |
| `NFR-003` | Security | Boundary validation; no client secrets | Audit |
| `NFR-004` | A11y *(if UI)* | Keyboard nav, focus ring, WCAG AA | E2E QA |
| `NFR-005` | Locale/Compat | Platforms, tz/currency rules | Cross-device |

## 8. Integrations & Data Portability
*(Or "None for V1".)* Integrations / Import-Export formats.

## 9. Reinforced Exclusions
- ...
