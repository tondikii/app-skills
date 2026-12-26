# Backend Code Standard (API, Server Layers & Async)

Reusable RFC-2119 rules for standalone HTTP/RPC APIs (Express, Fastify, Hono, NestJS, FastAPI, Django, Go, Rust/Axum, Laravel) and meta-framework server layers (Server Actions, `+server.ts`, `server/api/`). File-size caps live in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## Contents

- [1. Vertical Flow](#1-vertical-flow)
- [2. Entry / Controller / Route Handler / Action](#2-entry--controller--route-handler--action)
- [3. Middleware & Pipeline Ordering](#3-middleware--pipeline-ordering)
- [4. Service / Use Case](#4-service--use-case)
- [5. Repository / Data-Access Adapter](#5-repository--data-access-adapter)
- [6. DTO & Serialization](#6-dto--serialization)
- [7. Error Handling & Response Envelope](#7-error-handling--response-envelope)
- [8. API Contracts](#8-api-contracts)
- [9. External Integrations & Webhooks](#9-external-integrations--webhooks)
- [10. Background Jobs, Queues & Realtime](#10-background-jobs-queues--realtime)

---

## 1. Vertical Flow

Every server request or mutation flows strictly downward:

`Entry -> Parse & Resolve Actor -> Middleware/Guards -> Service/Use Case -> Repository/Adapter -> DTO -> Map Response / Invalidate`

Skipping layers (e.g., route handler importing DB client directly) or reversing direction (repository importing HTTP/framework cache APIs) MUST NOT occur unless explicitly merged by an `ADR-*` for tiny read-only apps. `[enforced]`

## 2. Entry / Controller / Route Handler / Action

- Stay **thin** (validate, resolve trusted actor, delegate once, invalidate after commit, map `Result<T>` to protocol status/envelope). `[enforced]`
- Validate all inputs (params, query, headers, body, form data) with the shared pure schema before invoking any service. `[enforced]`
- Resolve actor/tenant identity strictly from **verified server-side auth/session context** — never trust client-supplied `userId`, `tenantId`, `role`, or `price`. `[enforced]`
- Do NOT embed business rules, transactions, or raw SQL inside controllers, route handlers, or server actions. `[review]`

## 3. Middleware & Pipeline Ordering

Order global HTTP middleware consistently so security and observability never get bypassed:

1. Request ID / correlation ID
2. Security headers & strict CORS allowlist
3. Rate limiting (auth, writes, expensive reads)
4. Authentication / session resolution
5. Body size limits & request timeout
6. Structured access logging (redacted)
7. Route handler -> Central unexpected error handler (last)

For auth, CSRF, SSRF, headers, and rate-limit hardening details, follow [security-and-privacy.md](security-and-privacy.md#2-web--api-hardening). `[review]`

## 4. Service / Use Case

- Owns **business invariants, workflow orchestration, and object/tenant authorization checks** (check ownership/role even when the route is authenticated). `[review]`
- MUST remain **pure of HTTP transport APIs** (no `req`/`res`, cookies, headers, `redirect()`, or framework cache invalidation calls). Pass plain typed inputs and return `Result<T>` (or idiomatic Go `(T, error)`). `[enforced]`
- Return typed `Result<T>` failure variants for **expected** domain outcomes (`NOT_FOUND`, `CONFLICT`, `FORBIDDEN`, `VALIDATION_ERROR`). Let **unexpected** failures (DB outage, network drop, invariant bug) bubble to the central error handler. `[review]`
- Accept repository/integration adapters via parameters or module interface so unit and contract tests can swap mocks cleanly. `[review]`

```ts
// Stack-adaptable Result<T> & ErrorCode contract
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ErrorCode; message: string; details?: Record<string, string[]> } };
```

## 5. Repository / Data-Access Adapter

- Only layer permitted to import the DB client, ORM, or query builder (unless explicitly merged into a server-only service by `ADR-*`). `[enforced]`
- Use **parameterized queries** and **explicit column selection** — never string-interpolated SQL or `SELECT *`. `[enforced]`
- Require explicit `tenantId` / owner predicates on every tenant-scoped read, update, and delete (defense-in-depth alongside DB RLS when enabled). `[review]`
- Return domain records or typed DB projections; never leak framework-specific cursor/driver internals upward. `[review]`

```ts
// Thin entry -> pure service -> repository seam
export async function cancelOrderAction(input: unknown) {
  const actor = await requireActor();
  const parsed = cancelOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input' } } as const;
  }
  const result = await cancelOrder(actor, parsed.data.orderId, orderRepo);
  if (result.ok) await revalidateOrderViews(actor.tenantId, parsed.data.orderId);
  return result;
}

export async function cancelOrder(actor: Actor, orderId: string, repo: OrderRepo): Promise<Result<OrderDto>> {
  const order = await repo.findById(actor.tenantId, orderId);
  if (!order) return { ok: false, error: { code: 'NOT_FOUND', message: 'Order not found' } };
  if (order.ownerId !== actor.id && !actor.isAdmin) {
    return { ok: false, error: { code: 'FORBIDDEN', message: 'Not allowed to cancel this order' } };
  }
  if (order.status !== 'pending') {
    return { ok: false, error: { code: 'CONFLICT', message: 'Only pending orders can be cancelled' } };
  }
  const updated = await repo.markCancelled(actor.tenantId, orderId);
  if (!updated) {
    return { ok: false, error: { code: 'CONFLICT', message: 'Order status changed concurrently' } };
  }
  return { ok: true, data: toOrderDto(updated) };
}
```

## 6. DTO & Serialization

- Project responses through explicit **DTO mappers** (`toOrderDto`). Never return raw DB rows, ORM entity instances, password hashes, secrets, or internal flags. `[enforced]`
- Use strict **request allowlists** (explicit field picks after schema validation) to prevent mass assignment (`role`, `isAdmin`, `tenantId`, `balance`). `[enforced]`
- Serialize dates as ISO-8601 UTC strings and money as integer minor units + ISO 4217 currency code. `[review]`

## 7. Error Handling & Response Envelope

- Map `ErrorCode` centrally to transport status:
  - `VALIDATION_ERROR` -> `400`/`422` · `UNAUTHENTICATED` -> `401` · `FORBIDDEN` -> `403` · `NOT_FOUND` -> `404` · `CONFLICT` -> `409` · `RATE_LIMITED` -> `429` · `INTERNAL_ERROR` -> `500`.
- Use one consistent HTTP error envelope:
  `{ "error": { "code": "NOT_FOUND", "message": "Order not found", "details": {}, "requestId": "req_..." } }` `[enforced]`
- Never expose stack traces, SQL fragments, table names, or secret values to clients in production. `[enforced]`
- Provide one shared client error normalizer so UI layers handle typed codes uniformly. `[review]`
- Log unexpected errors centrally with `requestId` and **redacted** request context. `[enforced]`

## 8. API Contracts

- Version public/external APIs explicitly (e.g., `/v1/...`). `[review]`
- Bound all list endpoints with a **default and maximum page size** (e.g., default `20`, max `100`). Prefer keyset/cursor pagination for large or volatile tables. `[enforced]`
- Allowlist sort fields and filter operators — never pass raw client strings into `ORDER BY` or dynamic query builders. `[enforced]`
- Support **idempotency keys** on non-idempotent write endpoints (payments, order creation, retries). `[review]`
- Preserve backward compatibility when clients ship independently (mobile apps, public consumers); deprecate before removing fields. `[review]`

## 9. External Integrations & Webhooks

- Wrap every third-party SDK/API behind a **typed adapter interface** with a mock/fake implementation for tests. `[enforced]`
- Configure **bounded timeouts** on every outbound request; never rely on unbounded defaults. `[enforced]`
- Retry with exponential backoff + jitter **only** on safe/idempotent operations and transient errors (`429`, `5xx`, network timeout). `[review]`
- Verify incoming webhook **HMAC signature + timestamp tolerance** against the raw request body before parsing or executing, and persist event IDs to deduplicate replays. `[enforced]`
- Route unrecoverable integration failures to a durable dead-letter state/queue with alerting. `[review]`

## 10. Background Jobs, Queues & Realtime

- Use a **typed, versioned event/job envelope** carrying `eventId`, `type`, `tenantId`, `occurredAt`, and schema-validated `payload`. `[enforced]`
- Enforce **idempotency/deduplication** on every consumer — assume at-least-once delivery. `[enforced]`
- Configure **bounded retries** with backoff; acknowledge messages **only after durable commit**; move exhausted jobs to a visible terminal/dead-letter state. `[review]`
- Authorize every realtime channel/subscription on connect and revalidate membership on sensitive broadcasts. Never broadcast tenant data on global topics. `[enforced]`
