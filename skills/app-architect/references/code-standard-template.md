# Code Standard Template (`docs/CODE_STANDARD.md`)

After drafting `docs/ARCHITECTURE.md`, instantiate this structure as `docs/CODE_STANDARD.md` on greenfield projects. Adapt rules and examples to its decisions and replace `<...>` placeholders with real stack choices, paths, and commands. Do **not** copy snapshot tables from `docs/ARCHITECTURE.md` — keep links to those SSOT sections.

## Contents

- [Header Metadata & Legend](#header-metadata--legend)
- [1. Principles](#1-principles)
- [2. Architecture Links & Version Policy](#2-architecture-links--version-policy)
- [3. Module Boundaries & Public API](#3-module-boundaries--public-api)
- [4. Global Rules (All Files)](#4-global-rules-all-files)
- [5. Stack Idiom Mapping & Exceptions](#5-stack-idiom-mapping--exceptions)
- [6. Active Layer Standards](#6-active-layer-standards)
- [7. Cross-Cutting Rules](#7-cross-cutting-rules)
- [8. Enforcement Matrix](#8-enforcement-matrix)
- [9. Items to Verify During Scaffolding](#9-items-to-verify-during-scaffolding)
- [10. Out of Scope](#10-out-of-scope)

---

## Header Metadata & Legend

Include this header block at the top of the target app's `docs/CODE_STANDARD.md`:

- **Status:** `Draft | Active` · **Updated:** `<YYYY-MM-DD>` · **Applies to:** `<app>` · **Stack:** `<profile>`
- **Companion Docs:** `docs/ARCHITECTURE.md`, `AGENTS.md` · **Audience:** Humans & AI agents

**RFC-2119:** **MUST / MUST NOT** (blocks merge) · **SHOULD / SHOULD NOT** (default; justify exceptions in PR/`ADR-*`) · **MAY** (optional).
**Tags:** `[enforced]` = automated check in CI · `[review]` = human/agent diff review.

---

## 1. Principles

1. **Thin entry points.** Routes, pages, screens, actions, and CLI commands validate input, resolve actor, delegate once, and map the response. Logic lives in services/use cases.
2. **One responsibility per file.** Split files that mix concerns or cross the §4 cap.
3. **Explicit & dynamic by default.** Declare inputs, outputs, caching, errors, and authz explicitly. Opt into caching only where safe and scoped.
4. **Server data stays private.** Never send secrets, raw DB rows, or internal tokens to clients.
5. **Machine-check structure.** Structural rules expressible in lint, types, schema, or tests MUST run in CI.
6. **Single typed error contract.** Expected failures cross layers as `Result<T>` (or stack equivalent), never ad-hoc strings or swallowed errors.

---

## 2. Architecture Links & Version Policy

Keep these pointers in the target app's `docs/CODE_STANDARD.md` instead of copying snapshots (SSOT lives in `docs/ARCHITECTURE.md`). When instantiating, strip the outer backticks so links resolve relative to `docs/`:

- `[Tech Stack](ARCHITECTURE.md#2-tech-stack)` — languages, frameworks, runtime, package manager, core libraries.
- `[Folder Structure](ARCHITECTURE.md#6-folder-structure)` — directory layout and module locations.
- `[Import Boundaries](ARCHITECTURE.md#7-import-boundaries)` — concrete allowed/forbidden dependency arrows.
- `[Testing & Wave 0 Quality Gates](ARCHITECTURE.md#11-testing--wave-0-quality-gates)` — test commands, quality gates, and scaffold checks.

**Dependency & generated-file rules:**
- **Core deps MUST be exact-pinned** (no `^`/`~` on framework, runtime, ORM, or auth packages; no floating `latest` tags). `[enforced]`
- **Installs MUST use the frozen lockfile** in CI and clean environments (`npm ci`, `pnpm install --frozen-lockfile`, `uv sync --frozen`, etc.). `[enforced]`
- **Runtime version MUST be declared** via `engines`, `.nvmrc`, `.python-version`, `go.mod`, or equivalent. `[enforced]`
- **Update cadence:** batch minor/patch upgrades on a predictable cadence with full CI; major upgrades require a dedicated PR and verification note. `[review]`
- **Generated/vendor files** (auth/ORM schemas, OpenAPI clients, codegen, lockfiles) MUST NOT be hand-edited; regenerate via their owning command or isolate overrides in a sibling module. `[enforced]`

---

## 3. Module Boundaries & Public API

Concrete layer arrows live in `ARCHITECTURE.md#7-import-boundaries` (inside `docs/`). These structural rules apply across all modules:

- **Unidirectional imports only.** Dependencies flow strictly down the declared layers; circular module imports MUST NOT exist. `[enforced]`
- **Public API barrels.** Each feature/domain module exposes its contract through a minimal client-safe entry (e.g., `index.ts`) and, when applicable, a separate server-only entry (e.g., `server.ts`). `[enforced]`
- **No deep cross-module imports.** Code outside a module MUST import from its public entry, never from internal subpaths like `modules/orders/repo/order-repo`. `[enforced]`
- **No client leakage through barrels.** A client-safe `index` barrel MUST NOT re-export server-only modules, DB clients, secrets, or heavy server SDKs. `[enforced]`
- **Barrel discipline.** Barrels contain re-exports only (no logic, no `export *` across unrelated modules) and stay compact per the §4 cap table. `[review]`

---

## 4. Global Rules (All Files)

- **Language:** Code, identifiers, comments, commit/PR messages, error codes, logs, and technical docs MUST be written in English. User-facing copy follows the project's i18n/locale setup. `[review]`
- **File & symbol naming:** Use `kebab-case` filenames with dot role suffixes (e.g., `order.service.ts`, `order.repo.ts`, `order.schema.ts`, `order-card.tsx`) unless the language dictates another idiom (record overrides in §5). Symbols use `PascalCase` for types/components/classes, `camelCase` for functions/variables, `SCREAMING_SNAKE_CASE` for module-level constants. `[enforced]`
- **Exports:** Prefer named exports only. Default exports MUST NOT be used except where the framework requires them (route entries, layouts, config files — record in §5). `[enforced]`
- **Imports:** Use configured path aliases across module boundaries (e.g., `@/modules/...`) and relative paths inside the same module. Group imports: built-ins/runtime -> third-party -> internal aliases -> relative -> types. `[enforced]`
- **Strict typing:** Enable strict compiler/typechecker mode. Untyped escape hatches (`any`, bare `@ts-ignore`, unsafe casts, unchecked dynamic dicts) MUST NOT be introduced without a justified, scoped comment and narrower fix ticket. Prefer `type` aliases (or language equivalent) for object shapes unless declaration merging or interface implementation is needed. `[enforced]`
- **Function size:** Non-UI functions MUST stay **<= 40 lines** (excluding blanks and comments). Extract cohesive helpers rather than nesting deeply. UI component render/build bodies are bounded by the file cap below. `[enforced]`
- **Environment access:** Read and validate environment variables in **one** centralized startup module (e.g., `env.ts` / `config.py`). Direct `process.env`, `os.environ`, or equivalent reads elsewhere MUST NOT occur (except tests and build configs). `[enforced]`
- **Comments & dead code:** Comments explain *why* (invariant, workaround, trade-off), never *what* the code does. Commented-out code, unused exports, and dead branches MUST be deleted. `[review]`
- **Pure utils vs side-effecting infra:** Pure helpers have no I/O, clock, randomness, or network calls. Anything touching FS, network, DB, clock, or env belongs in an adapter/service with explicit inputs. `[review]`
- **Shared validation schemas:** Schemas shared between client and server MUST be pure (zero server, DB, or secret imports) and serve as the single source of truth for validation messages and inferred types. `[enforced]`

### Master File Size Cap Table (Authoritative SSOT)

Line counts exclude blank lines, comment-only lines, and generated files. Layer modules reference this table and note only layer-specific overrides (e.g., private subcomponent `<30` lines).

| Max Lines | Role / File Category |
| --- | --- |
| **40** | Barrel / public API (`index`, `server`), route/config constants, query-key factories |
| **60** | Entry wrappers (route handlers, pages, server actions, thin controllers, CLI commands), env/config module, single middleware/guard |
| **80** | Validation schemas (`*.schema`), DTO mappers, error-code maps, pure utility modules |
| **100** | Focused UI components (web/mobile leaf or form), custom hooks/composables, small adapters |
| **120** | Feature/screen containers, stores/state slices, single DB table/entity schema file, repository/data-access adapter |
| **150** | Domain service / use case, external integration adapter, background job/worker handler |
| **200** | Test files (`*.test`, `*.spec`, E2E specs), shared test factories/fixtures |

*Escape valve:* Crossing a cap requires either splitting the file or documenting an `ADR-*` / inline rationale and updating the scoped lint override. `[enforced]`

---

## 5. Stack Idiom Mapping & Exceptions

Record every deliberate deviation from §4 defaults (language idioms, framework mandates, or ADR exceptions):

| Default Rule | Stack Choice | Idiomatic Equivalent / Exception | Rationale |
| --- | --- | --- | --- |
| `kebab-case` filenames | Python | `snake_case.py` | Required for Python module imports (PEP 8) |
| `Result<T>` discriminated union | Go | `(T, error)` return pair with typed sentinel/custom errors | Standard Go error-handling idiom |
| Named exports only | Next.js / SvelteKit / Nuxt | Default export for route entries (`page.tsx`, `layout.tsx`, config) | Framework file-convention requirement |
| `<Add project rows here>` | `<stack>` | `<equivalent>` | `<ADR or reason>` |

---

## 6. Active Layer Standards

When instantiating `docs/CODE_STANDARD.md`, insert the adapted rules from each active module below. For inapplicable layers, write **`N/A - <reason>`** (never leave blank placeholders).

- **Web Frontend:** instantiate from [code-standard-frontend.md](code-standard-frontend.md)
- **Mobile:** instantiate from [code-standard-mobile.md](code-standard-mobile.md)
- **Backend / API / Async:** instantiate from [code-standard-backend.md](code-standard-backend.md)
- **Database / Persistence:** instantiate from [code-standard-database.md](code-standard-database.md)
- **Extra Runtimes (Desktop / CLI / AI):** instantiate from [code-standard-extra-runtimes.md](code-standard-extra-runtimes.md)
- **Testing:** instantiate from [code-standard-testing.md](code-standard-testing.md)

---

## 7. Cross-Cutting Rules

- **Standard data flow:** `Entry -> Parse & Resolve Actor -> Use Case -> Storage Adapter -> Minimal DTO -> Present / Invalidate`.
- **Error contract (`Result<T>` & `ErrorCode`):** Define one shared `ErrorCode` enum/union (`VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR`, plus domain codes). Map codes centrally to HTTP/RPC status, CLI exit code, and safe user-facing messages. `[enforced]`
- **Reading data & DTOs:** Return explicit DTO projections only — never raw DB rows, password hashes, tokens, or internal audit columns. `[review]`
- **Caching discipline:** Every cache entry MUST declare: (1) scoped key including tenant/actor when user-specific, (2) TTL or invalidation trigger, and (3) failure/stale behavior. Never cache private or auth-sensitive data in shared caches. `[review]`
- **Mutations & invalidation:** Validate -> authorize -> execute atomically -> commit -> invalidate affected caches/queries. Do not fire invalidation before durable commit. `[review]`
- **Observability & logging redaction:** Emit structured logs with correlation/request ID. Redact secrets, tokens, cookies, passwords, payment data, and PII before logging or error reporting. `[enforced]`
- **Security, privacy & domain edge cases:** Follow [security-and-privacy.md](security-and-privacy.md) and [domain-edge-cases.md](domain-edge-cases.md).

---

## 8. Enforcement Matrix

Instantiate the matrix, guard snippets, and CI stages from [code-standard-enforcement.md](code-standard-enforcement.md). Every `[enforced]` rule in §§2–7 MUST map to a real command in CI.

---

## 9. Items to Verify During Scaffolding

Pointer: `ARCHITECTURE.md#11-testing--wave-0-quality-gates` (inside `docs/`). Additionally confirm in Wave 0:

- Flat-config/linter glob overrides match the real folder structure and block **both** alias and relative-path boundary bypasses.
- ORM casing mapping matches DB `snake_case` columns and language-idiomatic code properties.
- Auth library uses the project's ID strategy (e.g., UUID v7) rather than silently generating incompatible IDs.
- Formatter and linter rules do not conflict when run sequentially in CI.

---

## 10. Out of Scope

*(When instantiating into a target app, replace these `app-skills` links with the target repo's own docs or plain notes.)*

- Security, threat modeling, privacy (GDPR/UU PDP), zero-downtime migrations, AI safety caps: [security-and-privacy.md](security-and-privacy.md)
- PWA/offline updates, email deliverability, billing/subscriptions: [domain-edge-cases.md](domain-edge-cases.md)
- SEO, i18n/RTL, mobile store readiness: [platform-checklists.md](../../app-execute/references/platform-checklists.md)
- Git branch/commit safety: [git-safety.md](../../app-execute/references/git-safety.md)
- Day-to-day agent workflow & repo map: target app's `AGENTS.md`
