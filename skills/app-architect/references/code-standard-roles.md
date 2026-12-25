# Baseline, File Roles & Testing Standards

Security/privacy/migration/AI details live in [security-and-privacy.md](security-and-privacy.md) — do not duplicate them here.

## Baseline Rules (all stacks)

| Concern | Project rule |
| --- | --- |
| Toolchain & naming | Pin runtime + lockfile, frozen CI install. Strict TS; kebab-case files with dot role suffixes (`create-post.action.ts`), PascalCase types/components, camelCase fns/vars; localized strings at UI boundary. |
| Responsibility & imports | One primary responsibility per file. Thin entry points; one dependency graph; public module barrels (`index.ts` client-safe, `server.ts` guarded `server-only`). Alias imports across modules, relative inside. |
| Trust & authz | Parse untrusted input at entry; parameterize queries; map explicit DTO fields. Resolve actor/tenant from trusted session and enforce resource authz inside the use case/policy on every read and write. |
| Failures & env | One typed error contract (`ErrorCode` -> HTTP/exit/UI state); central unexpected error logging with redacted payloads. Validate env at startup in one module; keep pure utils free of I/O. |
| Consistency & cache | Transactions/constraints/idempotency for writes under concurrency. Cached reads declare key scope (incl. tenant/actor), TTL, invalidation, and refresh-failure behavior. |
| Contracts & external | Version API/CLI/IPC/DB formats; paginate lists; bounded timeouts + retries + HMAC webhook checks + dead-letter handling. |

### Public Data Flow & Result Contract

```text
Entry -> Parse input + resolve actor -> Use case (rules + authz) -> Storage adapter -> Minimal DTO -> Present / invalidate cache
```

```ts
export type ErrorCode = "VALIDATION" | "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT";
export type Result<T> = { ok: true; data: T } | { ok: false; error: { code: ErrorCode } };
```

## File Role Map

Adapt paths to your stack (e.g., FastAPI routers/Pydantic, Flutter presentation/domain/data). Add folders only when active.

| Role | Example path | Responsibility |
| --- | --- | --- |
| Route / screen / entry | `app/**/page.tsx`, `routes/<n>.ts`, `commands/<v>.ts` | Thin composition, parse input, resolve actor, delegate, map result. |
| Loader / skeleton | `features/<d>/components/<n>-loader.tsx`, `*-skeleton.tsx` | Request-dependent read returning safe DTO; pending skeleton. |
| UI components | `features/<d>/components/`, `components/{shared,layout}/` | One primary component/file; shared primitives domain-agnostic; explicit pending/empty/error states. |
| Action / mutation | `features/<d>/actions/<v>-<n>.action.ts` | Validate input + actor, call use case once, invalidate on success, return `Result`. |
| Service / repository | `features/<d>/services/<n>.service.ts`, `repositories/<n>.repository.ts` | Business invariants + authz (`Result`); DB queries behind repo/server-only service. |
| Schema | `features/<d>/schemas/<n>.schema.ts` | Pure validation schema + inferred type (zero server imports); enforced on server entry. |
| Cache / query keys | `cache-tags.ts`, `query-keys.ts` | Single factory per feature (tenant/pagination scoped) for read, prefetch, invalidation. |
| Hook / store / util / env | `hooks/use-*.ts`, `stores/*.store.ts`, `lib/{utils/*,env.ts}` | One responsibility/file; server data in query layer; pure utils I/O-free; centralized env. |
| DB schema & migrations | `db/schema/<table>.ts`, `relations.ts`, `migrations/` | Shared columns/FK `onDelete`/indexes; versioned upgrades; generated-file policy. |

## Testing Standards

| Suite | Placement & rules | Minimum proof |
| --- | --- | --- |
| Unit | Co-located `<file>.test.ts(x)`. Pure utils, schemas, domain branches, accessible UI interactions. Fake timers for time; mock I/O only in unit tests. | Malformed input returns expected code; disallowed actor denied; precise assertions over large snapshots. |
| Integration | `*.int.test.ts` + `tests/factories/`. Real DB/adapter (Compose / CI service container); isolate via transaction or fresh DB. | Migrations (fresh + populated prior fixture), DTO round-trip, tenant denial, concurrency/retry/rollback. |
| E2E | `tests/e2e/` (or `.maestro/`). Role/label selectors first; API/fixture seeding; isolated sessions; traces on failure. | Critical `FLW-*` journeys on built app (or CLI/HTTP entry for headless). |

When swapping a mock persistence adapter for real storage, run the same contract suite against both plus real failure-mode tests.
