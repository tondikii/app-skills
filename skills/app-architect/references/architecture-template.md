# Architecture — <Project Name>

> **Status**: Draft | Approved | **Source**: `PRD.md`, `SPEC.md` | **Updated**: <YYYY-MM-DD>
> **Profile**: `<archetype>` | `<Single | JS/TS Monorepo | Polyglot Monorepo>`
*(When emitting into a target repo, convert skill-relative template links to target-repo paths or plain text so `appctl check links` passes.)*

## Contents
- [1. Topology & Lifecycle](#1-topology--lifecycle) · [2. Tech Stack](#2-tech-stack) · [3. Persistence](#3-persistence) · [4. API & Jobs](#4-api-realtime--jobs)
- [5. Integrations](#5-external-integrations--media) · [6. Folder Structure](#6-folder-structure) · [7. Import Boundaries](#7-import-boundaries) · [8. Code Standards](#8-code-standards)
- [9. Env & Deploy](#9-env-local-dev--deployment) · [10. Security & Privacy](#10-security-privacy-migrations--observability) · [11. Wave 0 Gates](#11-testing--wave-0-quality-gates) · [12. ADRs](#12-adrs-adr-)

## 1. Topology & Lifecycle

```mermaid
flowchart TB
    User["User"] --> Client["Client App"] --> Repo["Repository Boundary"]
    Repo -. "M1" .-> Mock["Mock Adapter"]
    Repo -- "M2+" .-> API["Backend API"] --> DB[("Database")]
```
*(Adapt to active layers; add sequence diagrams for stateful/error flows.)*

## 2. Tech Stack

| Layer | Choice & version/range | Requirement & rationale | Compatibility verification |
| :--- | :--- | :--- | :--- |
| Runtime / Toolchain | ... | ... | ... |
| Client / Mobile / Desktop | ... | ... | ... |
| Backend | ... | ... | ... |
| UI Primitives / Styling | ... | ... | ... |
| State / Validation | ... | ... | ... |
| DB / Storage / Access | ... | ... | ... |
| Identity / Access | ... | ... | ... |
| Integrations / Jobs / AI | ... | ... | ... |
| Testing / Lint / Build | ... | ... | ... |
| Observability / Deploy | ... | ... | ... |

Mark absent layers `N/A - <reason>`. Link costly forks to `ADR-*`; tag checks `Verified` or `Pending` (Wave 0 vs named task).

## 3. Persistence
*(or `N/A — Stateless`)*

```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "owns"
    ENTITY_A { uuid id PK string name timestamp created_at }
    ENTITY_B { uuid id PK uuid entity_a_id FK string title }
```

| Table / Store | PK | Constraints | Indexes | Delete | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<table_a>` | `id` | `name VARCHAR(120) NOT NULL` | `idx_...` | Soft/Cascade | `BR-001` |

- **Concurrency & Migrations:** write consistency, versioned upgrades, test fixtures.
- **Mock->Real Seam:** shared `<Domain>Repository` interface across M1 mock and M2+ real adapter (identical schemas/errors).

## 4. API, Realtime & Jobs
*(or `N/A` if `!has_backend`)* — Error envelope `{ "error": { "code", "message", "details", "requestId" } }`; pagination, sort allowlist, auth, CORS/CSRF, rate limits, idempotency.

| Endpoint / Procedure | Method | Auth | Request | Response | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/<resource>` | `GET` | Req | `ListQuerySchema` | `Paginated<Resource>` | `FR-001` |

## 5. External Integrations & Media
*(or `N/A`)* — Typed SDK adapters + M1 mocks (timeouts, retries, HMAC webhooks, MIME/size upload checks). Conditional edge cases: [domain-edge-cases.md](domain-edge-cases.md).

## 6. Folder Structure
*(Insert ONLY the matching pattern from [folder-patterns.md](folder-patterns.md).)*
```text
<stack-adapted tree>
```

## 7. Import Boundaries
Keep active layers only:
1. **UI:** `routes` -> `features/*` -> `components/shared` -> `components/ui` -> `lib`/`schemas`/`config` (no cross-feature internals).
2. **Backend:** `routes` -> `services` -> `repositories` -> `db`/`external`.
3. **Desktop:** renderer -> typed preload/IPC bridge only.
4. **Monorepo:** `apps/*` -> `packages/*` (or generated `contracts/*`); zero cycles.

## 8. Code Standards

See standalone `docs/CODE_STANDARD.md` (greenfield, assembled from [code-standard-guide.md](code-standard-guide.md) + [code-standard-template.md](code-standard-template.md) + active layer modules) or existing repo convention docs (brownfield). Record only critical repo-specific overrides here:

| Rule | Override / Exception | Rationale | Enforcement |
| :--- | :--- | :--- | :--- |
| `<Rule or N/A>` | `<override>` | `<ADR or reason>` | Automated / Review |

## 9. Env, Local Dev & Deployment
Startup-validated env schema, synced `.env.example`, strict client/server prefixes, one-command local bootstrap.

| Variable | Scope (`client`/`server`) | Req | Purpose |
| :--- | :--- | :--- | :--- |
| `<VAR>` | `server` | Yes | ... |

## 10. Security, Privacy, Migrations & Observability
*(Populate only sections triggered in [security-and-privacy.md](security-and-privacy.md); mark others `N/A - <reason>`.)*
- Threat model & hardening (§1–2)
- Privacy, PII redaction, consent, export/deletion, audit logs (§3)
- Migrations, rollback, flags, structured logs, `/healthz` + `/readyz` (§4)
- AI/LLM trust boundary, caps, CI eval set (§5)

## 11. Testing & Wave 0 Quality Gates

| Check | Tool | Command |
| :--- | :--- | :--- |
| Typecheck / Lint / Format | ... | `<cmd>` |
| Unit / Integration / E2E | ... | `<cmd>` |
| Build & Audit | ... | `<cmd>` |
| **CI** | GitHub Actions | Wave 0 creates `.github/workflows/ci.yml` |

## 12. ADRs (`ADR-*`)

### `ADR-001`: <Title>
- **Context:** ... | **Decision:** ... | **Alternatives:** ... | **Consequences:** ... | **Revisit when:** ...
