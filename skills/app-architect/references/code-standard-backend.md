# Backend Code Standard (API, Server Layers & Async)

RFC-2119 rules for standalone APIs (Express, Fastify, Hono, NestJS, FastAPI, Django, Go, Axum, Laravel) and meta-framework server layers. File caps: [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## 1. Vertical Flow
`Entry -> Parse & Resolve Actor -> Middleware/Guards -> Service/Use Case -> Repository/Adapter -> DTO -> Map Response / Invalidate`
Skipping layers or reversing direction MUST NOT occur unless merged by `ADR-*` for tiny read-only apps. `[enforced]`

## 2. Entry / Controller / Route Handler / Action
- Thin wrapper only: validate all inputs with the shared pure schema (§4), resolve actor/tenant strictly from **verified server auth context** (never client `userId`/`tenantId`/`role`/`price`), delegate once, invalidate after commit, map `Result<T>`. `[enforced]`
- No business rules, transactions, or raw SQL in entry handlers. `[review]`

## 3. Middleware Ordering
1. Request/correlation ID -> 2. Security headers & strict CORS -> 3. Rate limit -> 4. Auth/session -> 5. Body size & timeout -> 6. Redacted access log -> 7. Route -> Central error handler (last).
Hardening details: [security-and-privacy.md](security-and-privacy.md#2-web--api-hardening). `[review]`

## 4. Service / Use Case
- Owns business invariants, orchestration, and object/tenant authz. `[review]`
- MUST stay **free of HTTP transport APIs** (`req`/`res`, cookies, headers, `redirect()`, cache invalidation). Return `Result<T>` (or Go `(T, error)`) for expected outcomes (`NOT_FOUND`, `CONFLICT`, `FORBIDDEN`, `VALIDATION_ERROR`); let unexpected faults bubble. `[enforced]`/`[review]`
- Accept repos/adapters via parameters/interfaces for test substitution. `[review]`

## 5. Repository / Data-Access Adapter
- Only layer allowed to import the DB client/ORM (unless merged by `ADR-*`). `[enforced]`
- Follow DB query/tenant rules (parameterized, explicit columns, `tenantId` predicate, RLS): [code-standard-database.md](code-standard-database.md#6-multi-tenant-scoping). Return domain records/projections, never driver internals. `[enforced]`/`[review]`

```ts
export async function cancelOrder(actor: Actor, orderId: string, repo: OrderRepo): Promise<Result<OrderDto>> {
  const order = await repo.findById(actor.tenantId, orderId);
  if (!order) return { ok: false, error: { code: 'NOT_FOUND', message: 'Order not found' } };
  if (order.ownerId !== actor.id && !actor.isAdmin)
    return { ok: false, error: { code: 'FORBIDDEN', message: 'Not allowed' } };
  if (order.status !== 'pending')
    return { ok: false, error: { code: 'CONFLICT', message: 'Only pending orders can be cancelled' } };
  const updated = await repo.markCancelled(actor.tenantId, orderId);
  return updated
    ? { ok: true, data: toOrderDto(updated) }
    : { ok: false, error: { code: 'CONFLICT', message: 'Order status changed concurrently' } };
}
```

## 6. DTO & Serialization
- Explicit DTO mappers (`toOrderDto`) and strict request allowlists (prevent mass assignment of `role`, `isAdmin`, `tenantId`, `balance`). `[enforced]`
- Dates as ISO-8601 UTC strings; money as minor units + ISO 4217 (canonical: [code-standard-database.md](code-standard-database.md#5-foreign-keys-constraints--types)). `[review]`

## 7. Error Handling & Response Envelope
- Map `ErrorCode` (§7) centrally: `VALIDATION_ERROR` 400/422 · `UNAUTHENTICATED` 401 · `FORBIDDEN` 403 · `NOT_FOUND` 404 · `CONFLICT` 409 · `RATE_LIMITED` 429 · `INTERNAL_ERROR` 500.
- Envelope: `{ "error": { "code": "...", "message": "...", "details": {}, "requestId": "req_..." } }`. Zero stack traces, SQL, table names, or secrets in prod responses. Log unexpected errors centrally with `requestId` and redacted context. `[enforced]`
- Provide one shared client error normalizer. `[review]`

## 8. API Contracts
- Version public APIs (`/v1/...`). Deprecate before removing fields for independent clients. `[review]`
- Bound list endpoints (default + max page size, e.g., `20`/`100`; prefer keyset pagination). Allowlist sort/filter fields — never interpolate raw strings into `ORDER BY`. `[enforced]`
- Support **idempotency keys** on non-idempotent writes (payments, order creation). `[review]`

## 9. External Integrations & Webhooks
- Wrap third-party SDKs behind typed adapter interfaces + test fakes. Set **bounded timeouts** on every outbound call. `[enforced]`
- Retry with exponential backoff + jitter only for safe/idempotent ops on `429`/`5xx`/timeouts. Route unrecoverable failures to durable DLQ + alert. `[review]`
- Verify webhook **HMAC signature + timestamp tolerance** on raw body before parsing; persist event IDs to deduplicate replays. `[enforced]`

## 10. Background Jobs, Queues & Realtime
- Versioned event/job envelope (`eventId`, `type`, `tenantId`, `occurredAt`, schema-validated `payload`) with idempotent consumers (at-least-once delivery). `[enforced]`
- Bounded retries + backoff; ack **only after durable commit**; move exhausted jobs to terminal/DLQ. `[review]`
- Authorize realtime channels on connect and revalidate on sensitive broadcasts; never broadcast tenant data globally. `[enforced]`
