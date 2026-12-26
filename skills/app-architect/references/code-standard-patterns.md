# Full-Stack Boundary Patterns

Stack-agnostic profile for layered web and application architectures. Adapt file names, frameworks, and tools to the project's chosen stack in `docs/ARCHITECTURE.md`.

## Contents
- [Boundary Rules](#boundary-rules)
- [Reference Vertical Slice](#reference-vertical-slice)
- [Persistence & Auth Conventions](#persistence--auth-conventions)
- [Optional Line Budgets](#optional-line-budgets)

## Boundary Rules

- **Routes & loaders:** keep route/screen entries thin and declarative, composing feature modules with explicit loading and error boundaries. Loaders resolve route parameters, call the server/domain public API, map missing records to not-found states, and pass minimal safe DTOs.
- **Transport handlers:** use dedicated HTTP/RPC/IPC handlers for external APIs, authentication, webhooks, and client queries. Validate input, resolve the trusted actor, and delegate directly to a service or use case.
- **Client UI & local state:** keep interactive client boundaries as small as possible; accept serializable DTO props and explicit event callbacks (`onX`) with deterministic initial state. Prefer local component state, then URL state, then a scoped feature store initialized cleanly per session or view.
- **Styling & remote state:** use design-token-backed, accessible semantic controls. For client-owned remote state, centralize cache/query keys per feature (scoped by tenant/actor and pagination), prefetch where supported, and clear account state on logout.
- **Mutations & services:** name mutations `<verb>-<noun>.action.<ext>` (or stack equivalent) with authenticated guards and schema validation at entry. Keep domain services isolated from UI bundles; return a typed `Result<T>` for expected failures and keep transport/session/cache calls outside service logic.
- **Caching & invalidation:** cache only safe, explicitly scoped reads with declared TTL and invalidation strategy; never cache per-tenant or session data under a shared public key. After a successful write, invalidate or refresh both server-side cache entries/tags and matching client query keys.

## Reference Vertical Slice

Illustrative structure adapted to your chosen language, framework, validator, and storage library:

```text
Entry (route/handler) -> Input Schema -> Mutation/Action -> Service/Use Case -> Storage Adapter
```

```ts
// features/posts/schemas/post.schema.ts — pure validation, zero server imports
export interface UpdatePostInput {
  id: string;
  title: string; // trimmed, bounded length
}
export function parseUpdatePost(raw: unknown): Result<UpdatePostInput> { /* ... */ }
```

```ts
// features/posts/actions/update-post.action.ts — entry guard + invalidation
export async function updatePostAction(raw: unknown, actorId: string) {
  const parsed = parseUpdatePost(raw);
  if (!parsed.ok) return parsed;

  const result = await updatePost(parsed.data, actorId);
  if (result.ok) {
    await cache.invalidate(postTags.list(), postTags.detail(result.data.id));
  }
  return result;
}
```

```ts
// features/posts/services/post.service.ts — invariants + authorization
export async function updatePost(
  input: UpdatePostInput,
  actorId: string,
): Promise<Result<{ id: string }>> {
  const updated = await postRepository.updateTitleByOwner(input.id, actorId, input.title);
  return updated
    ? { ok: true, data: updated }
    : { ok: false, error: { code: "NOT_FOUND" } };
}
```

*(Add tenant predicates in the repository/service query for multi-tenant systems. When a separate repository layer is unnecessary, keep the parameterized, owner-scoped query inside the service.)*

## Persistence & Auth Conventions

- Separate the storage client configuration from schema definitions (one entity/table per file, explicit foreign-key delete rules, FK indexes, and explicit DTO column selections).
- Keep ID generation and `updatedAt` timestamps consistent across every write path, including auth/identity tables. Commit versioned migrations; reserve direct schema push for throwaway local databases. Document the generated-file policy for UI primitives, auth schemas, and migrations.
- Align test layout with the project's runner: co-located unit tests, integration tests against a real DB/adapter with shared factories, and E2E specs organized by feature with page/screen helpers and isolated auth setup.

## Optional Line Budgets

Measure via linter line-count rules per path glob (excluding blanks, comments, and generated files); review cohesion even within caps.

| Cap | Roles |
| --- | --- |
| 40–60 | Barrels, cache tags, query keys, routes, loaders, env, factories, auth setup |
| 80–120 | Transport handlers, actions, hooks, schemas, stores, utils, schema tables, page objects, adapters |
| 150–200 | Components, services, relations, E2E specs, unit/integration tests |
