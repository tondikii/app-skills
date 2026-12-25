# Architecture — <Project Name>

> **Status**: Draft | Approved | **Source**: `PRD.md`, `SPEC.md` | **Updated**: <YYYY-MM-DD>
> **Profile**: `<archetype>` | `<Single | JS/TS Monorepo | Polyglot Monorepo>`

## 1. Topology & Lifecycle

```mermaid
flowchart TB
    User["User"] --> Client["Client App"] --> Repo["Repository Boundary"]
    Repo -. "M1" .-> Mock["Mock Adapter"]
    Repo -- "M2+" .-> API["Backend API"] --> DB[("Database")]
    API --> Storage[("Storage")]
    API --> Ext["External API"]
```
*(Adapt the topology to active layers. With device-only persistence, connect the real adapter to a local store. Show request and error handling and add sequence diagrams for applicable stateful flows.)*

## 2. Tech Stack

| Layer | Choice and version/range | Requirement or constraint and rationale | Compatibility verification |
| :--- | :--- | :--- | :--- |
| Runtime / Language / Toolchain | ... | ... | <lockfile install, verified runtime, or Wave 0 check> |
| Client / Mobile / Desktop | ... | ... | ... |
| Backend | ... | ... | ... |
| UI Primitives | ... | ... | ... |
| Styling / State / Validation | ... | ... | ... |
| DB / Storage / Data Access | ... | ... | ... |
| Identity / Access | ... | ... | ... |
| Billing / Email / Other Integrations | ... | ... | ... |
| Realtime / Jobs / AI | ... | ... | ... |
| Testing / Lint / Build | ... | ... | ... |
| Observability / Analytics | ... | ... | ... |
| Deployment / Release | ... | ... | <build, packaging, or deploy smoke check on the target> |

Mark absent layers N/A with a reason. Link costly forks to their ADR. Record verified evidence or the pending check's stage, prerequisites, procedure, and expected result. Put baseline proofs in Wave 0 and feature-dependent proofs in the named task.

## 3. Persistence *(or `N/A — Stateless`)*

```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "owns"
    ENTITY_A { uuid id PK string name string status timestamp created_at }
    ENTITY_B { uuid id PK uuid entity_a_id FK string title }
```

| Table / Store | PK | Key Columns & Constraints | Indexes | Delete | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<table_a>` | `id` | `name VARCHAR(120) NOT NULL` | `idx_...` | Soft/Cascade | `BR-001` |

- **Concurrency & Migrations**. Describe the selected store's write consistency, versioned upgrade path, and test data setup. Link mandatory rules to Code Standards.
- **Mock→Real Seam**: Typed `<Domain>Repository` interfaces shared by M1 Mock and M2+ Real adapters (identical schemas/errors; zero UI rewrite on swap).

## 4. API, Realtime & Jobs *(or `N/A` if `!has_backend`)*
- **Envelope & Controls**: REST/tRPC/GraphQL; error `{ "error": { "code", "message", "details", "requestId" } }`; pagination, allowlisted sort, auth transport, CORS/CSRF, rate limits, idempotency keys.

| Endpoint / Procedure | Method | Auth | Request | Response | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/<resource>` | `GET` | Req | `ListQuerySchema` | `Paginated<Resource>` | `FR-001` |

## 5. External Integrations & Media *(or `N/A`)*
- Wrap SDKs behind typed adapters + M1 mocks (timeouts, retries, webhook signature checks). Presigned/local media with MIME allowlist, size cap, orphan cleanup. For PWA/offline, email deliverability, or billing edge cases, consult [domain-edge-cases.md](domain-edge-cases.md).

## 6. Folder Structure *(Insert ONLY the matching pattern)*
```text
<stack-adapted tree from folder-patterns.md>
```
- **Framework Traps**: e.g., thin `app/` routes (Next.js/Expo), `server-only` boundaries, typed Desktop IPC bridge.

## 7. Import Boundaries

Keep active layers only.
1. **UI**: `routes` → `features/*` → `components/shared` → `components/ui` → `lib`/`schemas`/`config` (no cross-feature internal imports; `components/ui/` domain-agnostic).
2. **Backend**: `routes` → `services` → `repositories` → `db`/`external` (keep HTTP `req`/`res` in transport).
3. **Desktop**: Renderer → typed preload/IPC bridge only.
4. **Monorepo**: `apps/*` → `packages/*` (or generated `contracts/*`) only. Zero circular deps.

## 8. Code Standards

Record active file roles, naming, responsibilities, and cross-cutting rules for the selected stack. Scope each mandatory rule to paths or flows. Link source contracts, repo rules, and the checks below. Use stable section links or rule labels so tasks can cite the exact rule.

| Rule | Scope | Enforcement | Mechanism and command, or diff evidence |
| :--- | :--- | :--- | :--- |
| <Label and project rule> | <Paths or operation> | Automated | <Tool/config/test, exact local command, prerequisites, and pass condition> |
| <Label and project rule> | <Paths or operation> | Review | <Boundary or code path and observable evidence to inspect> |

## 9. Env, Local Dev & Deployment
- Startup-validated env schema; `.env.example` synced; strict client vs. server secret prefixes; one-command local bootstrap; target runtime/release constraints.

| Variable | Scope (`client`/`server`) | Req | Purpose |
| :--- | :--- | :--- | :--- |
| `<VAR>` | `server` | Yes | ... |

## 10. Security, Privacy, Migrations & Observability
*(Follow [security-and-privacy.md](security-and-privacy.md); mark inapplicable items `N/A - <reason>`.)*
- Threat model & hardening: boundary validation, parameterized queries, resource-level authz/IDOR checks, CSP/HSTS/CSRF/CORS headers, SSRF allowlist, upload magic-bytes validation, rate limits, output encoding.
- Privacy & governance: PII redaction in logs/traces, consent gating, data export & in-app account deletion, retention policy, sensitive audit logs.
- Caching, sync & release safety: cache keys/invalidation, optimistic rollback, offline conflict policy, expand-and-contract migrations, backup/rollback plan, feature flags.
- Observability & AI features *(if applicable)*: structured JSON logs with correlation IDs, `/healthz` + `/readyz`, private source maps; for LLM features add prompt-injection boundary, schema validation, cost caps, and CI eval set.

## 11. Testing & Wave 0 Quality Gates
- Include shared enforcement and baseline compatibility checks here. Prove new structural guards with allowed and rejected examples. Link feature-specific tests and compatibility proofs to their tasks and CI suites. For headless projects, exercise the shipped endpoints or CLI commands.

| Check | Tool | Command |
| :--- | :--- | :--- |
| Typecheck | ... | `<cmd>` |
| Lint & Boundaries | ... | `<cmd>` |
| Format | ... | `<cmd>` |
| Unit / Integration | ... | `<cmd>` |
| E2E | ... | `<cmd>` |
| Build | ... | `<cmd>` |
| **CI** | GitHub Actions (see app-plan `ci-templates.md`) | Wave 0 creates `.github/workflows/ci.yml` with the applicable checks and their runtime and service setup |
| Dependency audit | `npm/pnpm audit` or ecosystem equivalent | `<cmd>` |

## 12. ADRs (`ADR-*`)

### `ADR-001`: <Title>
- **Context and requirements** | ...
- **Decision** | ...
- **Alternatives considered** | ...
- **Consequences** | ...
- **Evidence and revisit condition** | ...
