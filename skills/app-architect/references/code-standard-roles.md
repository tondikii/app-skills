# Baseline, file roles and tests

## Baseline for all stacks

| Concern | Project rule and adaptation |
| --- | --- |
| Reproducible toolchain | Declare the runtime and package manager where supported, commit locks, and use frozen installs in CI. Choose pinning and update cadence explicitly for core dependencies. Use Renovate or Dependabot if it fits, prioritize security updates, and use the same runtime locally and in CI. |
| Language and naming | Use the project's documented language for identifiers and developer-facing text. Keep localized messages at the presentation boundary. In TS/JS prefer kebab-case file names, PascalCase components/types, camelCase functions/variables and dot-separated role suffixes such as `create-post.action.ts`. Use named exports subject to framework conventions. Enable strict TS, type boundary contracts explicitly, and narrow `unknown` before use. Apply ecosystem naming conventions elsewhere. |
| File responsibilities | Each source file has one primary responsibility and a clear public surface. Split by a coherent concern or role. If the team adopts line budgets for TS/JS, use per-glob rules and generated-file exclusions. The Next.js profile provides starter thresholds. |
| Entry points and imports | Keep routes, screens, controllers, commands, and IPC handlers thin. Adopt one dependency graph and public module API; restrict private cross-module imports. In TS, use the configured app alias for module boundaries and relative imports inside the module. Keep foundational utilities, config, and DB definitions below features. |
| Trust boundaries | Parse untrusted HTTP, CLI, IPC, file, device, or webhook input at entry. Define allowed fields, sizes and ranges. Map explicit fields to commands, parameterize storage queries, and encode output for the destination. Select or map explicit DTO fields before passing results to clients or writing external output. Keep secrets and storage representations behind their owning boundary. |
| Identity and authorization | Resolve identity and allowed tenant scope from trusted session or token context. Check ownership, role, and tenant scope on the resource in the use case or data policy, for reads and writes. Exercise the same policy through every entry point, including direct calls to actions, handlers or jobs where applicable. |
| Failures | Define one convention for expected errors with stable codes. Map them at the boundary to status, exit code, form feedback or UI state. Preserve deliberate distinctions between malformed input, missing data, conflict and access denial as defined by policy. Report unexpected failures centrally with safe correlation context and expose a generic fallback. Redact tokens and sensitive payloads from logs, traces and test artifacts. |
| Env and infrastructure | Validate configuration at startup or the framework's applicable entry point. Centralize raw env access, distinguish public and secret values, and keep example configuration current. Give infrastructure its own adapters and keep pure utilities free of I/O. Use comments to capture intent and remove commented-out code. |
| Write consistency | Use transactions, conditional writes, constraints, or the store's equivalent to preserve invariants under concurrency. Include actor/tenant scope in the write or protect access and change in the same consistency boundary. If delivery can repeat, persist deduplication state at the side-effect boundary. Use a durable handoff where committed data must eventually cause an external side effect. |
| Read/cache/sync | Define whether each consumer needs fresh data. For cached paths specify key scope, lifetime, invalidation and the observable behavior if refresh fails after commit. Include tenant, actor or permission-sensitive dimensions where needed. For offline sync, persist pending intent and define ordering, conflicts, retries, deletion propagation, and restart recovery. |
| Persistent schema | Choose ID and timestamp conventions, relationship/delete behavior, and indexes for actual queries. Version and review migrations. Exercise fresh installs and upgrades with populated fixtures. For rolling releases, sequence incompatible changes so old and new binaries can coexist and rehearse recovery for destructive changes. Use schema push for disposable databases if adopted. |
| External calls and jobs | Validate incoming events and use bounded timeouts and retry policies for dependencies. Authenticate webhooks before processing and use stable event IDs and deduplication for replay. Define terminal failure handling, safe recovery, and how operators observe stuck or failed work. Test timeouts, redelivery, and partial success where in scope. |
| Public compatibility | Treat emitted API, CLI, event, IPC and persisted formats as contracts. Check independently deployed or older consumers before tightening inputs, removing fields, or changing codes or formats. Define pagination ordering and bounds on list contracts that need them. |

### Public API and data flow

Use the same responsibility split for a UI route, API endpoint, CLI command, or desktop IPC request. Adapt the error shape and layer names to the language and framework.

```text
Entry point -> Parse input and resolve actor -> Use case
Use case -> Enforce business rule and resource access -> Storage adapter
Storage adapter -> Select and map permitted fields -> Typed result
Entry point -> Present result; invalidate affected caches after successful write
```

A TypeScript feature can expose client-safe types, schemas and UI from `features/posts/index.ts` and server services from `features/posts/server.ts`. Keep both public entry files as re-exports. Add a server-only guard where the framework provides one. Inspect the client entry's transitive imports. Use an existing compatible result contract or adopt a typed contract for expected failures:

```ts
export type ErrorCode =
  | "VALIDATION" | "UNAUTHENTICATED" | "FORBIDDEN"
  | "NOT_FOUND" | "CONFLICT";

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ErrorCode } };
```

The boundary maps the code to approved copy, status, or an exit code. Keep any field-level validation details scoped to the boundary's response schema.

## Standards by file role

Paths below use a TypeScript feature slice as an example. Map them to the selected stack, such as FastAPI routers and Pydantic schemas, or Flutter presentation, domain, and data. Add a directory only when the app uses its role.

| File role | Path example | What belongs there |
| --- | --- | --- |
| UI route, screen, layout | `app/**/page.tsx`, Expo screen, Flutter route | Compose feature UI, loading and error states. Move request-dependent reads to a loader/presenter and rules to the use case. |
| HTTP, CLI, IPC entry | `routes/<noun>.ts`, `commands/<verb>.ts` | Parse input, resolve actor, call a use case, map result to protocol. Keep storage queries behind the use case. |
| Loader and skeleton | `features/<d>/components/<noun>-loader.tsx`, `<noun>-skeleton.tsx` | Loader reads through the use case and passes a safe DTO to presentation. Skeleton owns the pending UI. |
| Domain, shared and layout UI | `features/<d>/components/<noun>-form.tsx`, `components/shared/`, `components/layout/` | One primary component per file. Keep shared primitives domain-agnostic and place app shell in layout. Use component composition, semantic controls, labels, and explicit pending, empty, and error states. |
| Mutation entry point | `features/<d>/actions/<verb>-<noun>.action.ts` | Validate input and actor, delegate once, use successful result for invalidation, return the stable result. Map validation errors to fields and other failures to the intended UI state. |
| Service/use case and repository | `features/<d>/services/<noun>.service.ts`, `repositories/<noun>.repository.ts` | Service owns invariants and access, returns typed business failures, and lets the error boundary handle unexpected infrastructure failures. Repository owns DB access when present. In a small app a server-only service can own queries if the graph explicitly allows it. Keep transport objects out of both. |
| Validation schema | `features/<d>/schemas/<noun>.schema.ts` | Pure, reusable schema with messages and inferred/derived input type. Keep storage and server-only code out of client-shared schemas. Apply schema on trusted entry even when the UI has already validated. |
| Cache tags and client query keys | `cache-tags.ts`, `query-keys.ts` | One factory per feature for list/detail keys, including tenant and search/pagination scope where applicable. Use the same factory for read, prefetch, and invalidation. |
| Hook / UI state store | `hooks/use-<name>.ts`, `stores/<name>.store.ts` | One hook or store per file with a deliberate API. Prefer named hook return fields and store selectors. Keep server query state in its data layer and ephemeral UI state close to its consumer. |
| Pure util / infrastructure / env | `lib/utils/<name>.ts`, `lib/<adapter>.ts`, `lib/env.ts` | Utilities handle one topic without I/O. Infrastructure owns clients/side effects and stays independent of features. Env schema centralizes runtime reads and exports typed values for the intended boundary. |
| Schema, relations, migrations | `db/schema/<table>.ts`, `relations.ts`, `migrations/` | Keep table definitions and shared columns independent of features. Name relationship behavior explicitly, manage versioned upgrades, and document ownership of generated files. |
| Test support and suites | `<file>.test.ts`, `*.int.test.ts`, `tests/factories/`, `e2e/` | Use the [testing standards](#testing-standards) to place suites and support files. |

### Testing standards

| Type | Design | Concrete check |
| --- | --- | --- |
| Unit | Co-locate with the source where supported. Cover pure utilities, schemas, and domain branches. Test interactive component behavior through accessible controls. Mock I/O only for isolated logic tests; use fixed time or fake timers where time matters. Organize arrange, act, assert around observable behavior. | Malformed input produces the expected code. A role check denies the disallowed actor. Prefer precise assertions to large snapshots. |
| Integration | Use a real instance of the selected DB/adapter when exercising persistence. Run against a CI service container or equivalent and a local Compose service where applicable. Use factories for valid defaults and isolate each test with a transaction, fresh DB, or deterministic cleanup. | Check applied migrations, round-trip DTOs, tenant denial, and writes under the project's retry/transaction rules. For SQLite, exercise fresh and prior schema fixtures. |
| Factories / fixtures | Provide one builder per entity with explicit override points for tests. Reuse fixtures for integration and E2E where practical. | Two tests can create independent records and run in either order. |
| E2E | Keep specs independent and seed through API or fixtures. Use role/label selectors first, test IDs as fallback, and wait on user-observable conditions. Use page objects for repeated interactions. Reuse auth fixtures/storage state when it keeps tests isolated. Retain traces, screenshots, or recordings on failure in ignored output paths. | Run a critical journey against the built app. Verify cross-user paths with separate sessions and independent test data. For headless work run the actual CLI or HTTP entry instead. |

Select tests by changed behavior. For a write, cover success plus the applicable malformed, denied, duplicate, concurrent, retry and rollback paths. For migrations, use a populated prior-version fixture and assert preservation of business data and constraints. When replacing the workflow's mock persistence adapter, run the same contract cases against mock and real implementations and separately test real storage failure behavior.
