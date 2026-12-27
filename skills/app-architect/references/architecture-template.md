# Architecture — <Project Name>

> **Status**: Draft | Approved | **Source**: `PRD.md`, `SPEC.md` | **Updated**: <YYYY-MM-DD>
> **Profile**: `<archetype>` | `<Single | JS/TS Monorepo | Polyglot Monorepo>`
*(Convert skill-relative links to target-repo paths or plain text so `appctl check links` passes.)*

## 1. Topology & Lifecycle
```mermaid
flowchart TB
    User["User"] --> Client["Client App"] --> Repo["Repository Boundary"]
    Repo -. "M1" .-> Mock["Mock Adapter"]
    Repo -- "M2+" .-> API["Backend API"] --> DB[("Database")]
```
For each critical seam, cite the requirement and specify owner, interface, validation, access, persistence/lifecycle and failure behavior. For a failed save, identify which layer keeps the draft and how retry is signaled. Adapt to active layers.

## 2. Tech Stack

| Layer | Choice & version | Requirement & rationale | Compatibility |
| :--- | :--- | :--- | :--- |
| Runtime / Toolchain | ... | ... | ... |
| Client / Mobile / Desktop | ... | ... | ... |
| Backend / API | ... | ... | ... |
| UI Primitives / Styling | ... | ... | ... |
| State / Validation | ... | ... | ... |
| DB / Storage / Access | ... | ... | ... |
| Identity / Access | ... | ... | ... |
| Integrations / Jobs / AI | ... | ... | ... |
| Testing / Lint / Build | ... | ... | ... |
| Observability / Deploy | ... | ... | ... |

Mark absent layers `N/A - <reason>`; link costly forks to `ADR-*`; tag checks `Verified` or `Pending`. Assign each consequential pending choice to a Wave 0 check or named task with an owner and observable result.

## 3. Persistence *(or `N/A — Stateless`)*
```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "owns"
    ENTITY_A { uuid id PK string name timestamp created_at }
    ENTITY_B { uuid id PK uuid entity_a_id FK string title }
```
| Table / Store | PK | Constraints | Indexes | Delete | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<table_a>` | `id` | `name VARCHAR(120) NOT NULL` | `idx_...` | Soft/Cascade | `BR-001` |
- **Concurrency & Migrations:** write consistency, versioned upgrades, fixtures. **Mock->Real Seam:** shared `<Domain>Repository` interface (M1 mock & M2+ real).

## 4. API, Realtime & Jobs *(or `N/A`)*
Error envelope `{ "error": { "code", "message", "details", "requestId" } }`; pagination, sort allowlist, auth, CORS/CSRF, rate limits, idempotency.
| Endpoint / Procedure | Method | Auth | Request | Response | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/<resource>` | `GET` | Req | `ListQuerySchema` | `Paginated<Resource>` | `FR-001` |

## 5. External Integrations & Media *(or `N/A`)*
Typed SDK adapters + M1 mocks (timeouts, retries, HMAC webhooks, MIME/size uploads). Edge cases: [domain-edge-cases.md](domain-edge-cases.md).

## 6. Folder Structure
*(Insert ONLY matching pattern from [folder-patterns.md](folder-patterns.md).)*
```text
<stack-adapted tree>
```

## 7. Import Boundaries *(active layers only)*
1. **UI:** `routes` -> `features/*` -> `components/shared` -> `components/ui` -> `lib`/`schemas`/`config` (no cross-feature internals).
2. **Backend:** `routes` -> `services` -> `repositories` -> `db`/`external`.
3. **Desktop:** renderer -> typed preload/IPC bridge only.
4. **Monorepo:** `apps/*` -> `packages/*` (or generated `contracts/*`); zero cycles.

## 8. Code Standards
Link standalone `docs/CODE_STANDARD.md` (greenfield, via [code-standard-guide.md](code-standard-guide.md)) or existing repo docs (brownfield). Repo-specific overrides only:
| Rule | Override / Exception | Rationale | Enforcement |
| :--- | :--- | :--- | :--- |
| `<Rule or N/A>` | `<override>` | `<ADR/reason>` | Automated / Review |

## 9. Env, Local Dev & Deployment
Startup-validated env schema, synced `.env.example`, client/server prefixes, one-command bootstrap.
| Variable | Scope (`client`/`server`) | Req | Purpose |
| :--- | :--- | :--- | :--- |
| `<VAR>` | `server` | Yes | ... |

## 10. Security, Privacy, Migrations & Observability
*(Triggered sections from [security-and-privacy.md](security-and-privacy.md); others `N/A - <reason>`.)*
Threat model & hardening (§1–2) · Privacy/redaction/consent/export/deletion/audit (§3) · Migrations/rollback/flags/logs/`/healthz`+`/readyz` (§4) · AI/LLM boundary/caps/evals (§5).

## 11. Testing & Wave 0 Quality Gates
| Check | Tool | Command |
| :--- | :--- | :--- |
| Typecheck / Lint / Format | ... | `<cmd>` |
| Unit / Integration / E2E | ... | `<cmd>` |
| Build & Audit | ... | `<cmd>` |
| **CI** | GitHub Actions | Wave 0 creates `.github/workflows/ci.yml` |

## 12. ADRs (`ADR-*`)
### `ADR-001`: <Title>
**Context:** ... | **Decision:** ... | **Alternatives:** ... | **Consequences:** ... | **Revisit when:** ...
