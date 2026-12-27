# Code Standard Template (`docs/CODE_STANDARD.md`)

Instantiate as `docs/CODE_STANDARD.md` on greenfield after drafting `docs/ARCHITECTURE.md`. Adapt rules/examples, replace `<...>` placeholders, and link (do not copy) `docs/ARCHITECTURE.md` SSOT tables.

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

**RFC-2119:** **MUST / MUST NOT** (blocks merge) · **SHOULD / SHOULD NOT** (justify exceptions in PR/`ADR-*`) · **MAY** (optional). **Tags:** `[enforced]` = CI check · `[review]` = diff review.

---

## 1. Principles

1. **Thin entry points** — routes/pages/screens/actions/CLI parse input, resolve actor, delegate once, map response.
2. **One concern per file** — split files mixing responsibilities or crossing §4 caps.
3. **Explicit & dynamic by default** — declare inputs, outputs, caching, errors, and authz; cache only when scoped and safe.
4. **Server data stays private** — never send secrets, raw DB rows, or internal tokens to clients.
5. **Machine-check structure** — lint/type/schema/test rules MUST run in CI.
6. **Single typed error contract** — expected failures cross layers as `Result<T>` (or stack equivalent).

---

## 2. Architecture Links & Version Policy

Strip outer backticks when instantiating so links resolve inside `docs/`:

- `[Tech Stack](ARCHITECTURE.md#2-tech-stack)`
- `[Folder Structure](ARCHITECTURE.md#6-folder-structure)`
- `[Import Boundaries](ARCHITECTURE.md#7-import-boundaries)`
- `[Testing & Wave 0 Quality Gates](ARCHITECTURE.md#11-testing--wave-0-quality-gates)`

- **Core deps MUST be exact-pinned** (no `^`/`~`/`latest` on framework, runtime, ORM, auth). `[enforced]`
- **Frozen lockfile installs** in CI/clean envs (`npm ci`, `pnpm install --frozen-lockfile`, `uv sync --frozen`). `[enforced]`
- **Declare runtime version** (`engines`, `.nvmrc`, `.python-version`, `go.mod`). `[enforced]`
- **Upgrades:** batch minor/patch with full CI; major upgrades need a dedicated PR + verification note. `[review]`
- **Generated/vendor files** (auth/ORM schemas, codegen, lockfiles) MUST NOT be hand-edited; regenerate via owning command or isolate overrides. `[enforced]`

---

## 3. Module Boundaries & Public API

Concrete arrows live in `ARCHITECTURE.md#7-import-boundaries`.

- **Unidirectional imports only**; zero circular module imports. `[enforced]`
- **Public API barrels:** expose minimal client-safe entry (`index.ts`) and separate server-only entry (`server.ts`) when applicable. `[enforced]`
- **No deep cross-module imports** (import public entry, never `modules/orders/repo/order-repo`). `[enforced]`
- **No client leakage through barrels:** `index` MUST NOT re-export server-only modules, DB clients, secrets, or server SDKs. `[enforced]`
- **Barrel discipline:** re-exports only (no logic, no cross-module `export *`). `[review]`

---

## 4. Global Rules (All Files)

- **Language:** English for code, identifiers, comments, commits/PRs, error codes, logs, and tech docs; user copy follows i18n/locale. `[review]`
- **Naming:** `kebab-case` files with dot role suffix (`order.service.ts`, `order-card.tsx`) unless language overrides (§5). Symbols: `PascalCase` types/components/classes, `camelCase` functions/vars, `SCREAMING_SNAKE_CASE` constants. `[enforced]`
- **Exports:** named only; default exports MUST NOT be used unless framework-required (§5). `[enforced]`
- **Imports:** path aliases across modules (`@/modules/...`), relative inside a module. Order: built-ins -> third-party -> aliases -> relative -> types. `[enforced]`
- **Strict typing:** strict compiler/typechecker on. Untyped hatches (`any`, bare `@ts-ignore`, unsafe casts) MUST NOT be added without scoped rationale + ticket. Prefer `type` aliases unless merging/implements is needed. `[enforced]`
- **Function size:** non-UI functions **<= 40 lines** (excl. blanks/comments). UI render/build bodies use the file cap below. `[enforced]`
- **Env access:** read/validate in **one** startup module (`env.ts` / `config.py`). No direct `process.env`/`os.environ` elsewhere except tests/build configs. `[enforced]`
- **Comments & dead code:** explain *why*, never *what*; delete commented-out code, unused exports, and dead branches. `[review]`
- **Pure vs side-effecting:** pure utils do no I/O, clock, RNG, or network; inject side effects in adapters/services. `[review]`
- **Shared validation schemas:** pure (zero server/DB/secret imports); SSOT for rules, messages, and inferred types. `[enforced]`

### Master File Size Cap Table (SSOT)

Excludes blanks, comment-only lines, and generated files.

| Max Lines | Role / File Category |
| --- | --- |
| **40** | Barrels (`index`, `server`), route/config constants, query-key factories |
| **60** | Entry wrappers (routes, pages, actions, controllers, CLI commands), env/config, single guard/middleware |
| **80** | Schemas (`*.schema`), DTO mappers, error-code maps, pure utils |
| **100** | Focused UI components, hooks/composables, small adapters |
| **120** | Feature/screen containers, stores/slices, single table/entity schema, repo/data adapter |
| **150** | Domain service/use case, external integration adapter, job/worker handler |
| **200** | Test files (`*.test`, `*.spec`, E2E), shared test factories/fixtures |

*Escape valve:* split file or record `ADR-*`/inline rationale + scoped lint override. `[enforced]`

---

## 5. Stack Idiom Mapping & Exceptions

| Default Rule | Stack Choice | Idiomatic Equivalent / Exception | Rationale |
| --- | --- | --- | --- |
| `kebab-case` files | Python | `snake_case.py` | PEP 8 module imports |
| `Result<T>` union | Go | `(T, error)` + sentinel/custom errors | Go idiom |
| Named exports only | Next.js / SvelteKit / Nuxt | Default export for route entries/config | Framework convention |
| `<Add rows>` | `<stack>` | `<equivalent>` | `<ADR or reason>` |

---

## 6. Active Layer Standards

Insert adapted rules from active modules; mark inapplicable layers **`N/A - <reason>`**.

- **Web Frontend:** [code-standard-frontend.md](code-standard-frontend.md)
- **Mobile:** [code-standard-mobile.md](code-standard-mobile.md)
- **Backend / API / Async:** [code-standard-backend.md](code-standard-backend.md)
- **Database / Persistence:** [code-standard-database.md](code-standard-database.md)
- **Extra Runtimes:** [code-standard-extra-runtimes.md](code-standard-extra-runtimes.md)
- **Testing:** [code-standard-testing.md](code-standard-testing.md)

---

## 7. Cross-Cutting Rules

- **Data flow:** `Entry -> Parse & Resolve Actor -> Use Case -> Storage Adapter -> Minimal DTO -> Present / Invalidate`.
- **Error contract:** one shared `ErrorCode` union (`VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR` + domain codes), mapped centrally to status/exit code and safe user messages. `[enforced]`
- **DTO projections:** never return raw DB rows, hashes, tokens, or internal columns. `[review]`
- **Caching:** declare (1) scoped key incl. tenant/actor when private, (2) TTL or invalidation trigger, (3) failure/stale behavior. Never cache private/auth data in shared caches. `[review]`
- **Mutations:** validate -> authorize -> execute atomically -> commit -> invalidate (never before commit). `[review]`
- **Observability & redaction:** structured logs with correlation/request ID; redact secrets, tokens, cookies, passwords, payment data, and PII. `[enforced]`
- **Security & domain:** follow [security-and-privacy.md](security-and-privacy.md) and [domain-edge-cases.md](domain-edge-cases.md).

---

## 8. Enforcement Matrix

Instantiate from [code-standard-enforcement.md](code-standard-enforcement.md). Every `[enforced]` rule in §§2–7 MUST map to a CI command.

---

## 9. Items to Verify During Scaffolding

See `ARCHITECTURE.md#11-testing--wave-0-quality-gates` (inside `docs/`). Also confirm in Wave 0:

- Linter glob overrides match real folders and block **both** alias and relative-path boundary bypasses.
- ORM casing maps DB `snake_case` to language-idiomatic properties.
- Auth library uses the project ID strategy (e.g., UUID v7).
- Formatter and linter do not conflict when run sequentially.

---

## 10. Out of Scope

*(Replace `app-skills` links with target-repo docs or plain notes when instantiating.)*

- Security, privacy, zero-downtime migrations, AI caps: [security-and-privacy.md](security-and-privacy.md)
- PWA/offline, email, billing: [domain-edge-cases.md](domain-edge-cases.md)
- SEO, i18n/RTL, store readiness: [platform-checklists.md](../../app-execute/references/platform-checklists.md)
- Git safety: [git-safety.md](../../app-execute/references/git-safety.md)
- Day-to-day agent workflow: target app's `AGENTS.md`
