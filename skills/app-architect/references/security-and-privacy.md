# Security, Privacy, Migrations & AI-Feature Guide

Use during `app-architect` to populate Section 10 (**Security, Caching, Sync & Observability**) and relevant `ADR-*` / `NFR-*` checks in `docs/ARCHITECTURE.md`. Mark inapplicable sections `N/A - <reason>`.

## 1. Lightweight Threat Model

Before finalizing architecture, document trust boundaries and concrete mitigations for each active high-risk flow:

| Boundary / Flow | Primary threats | Required mitigation |
| --- | --- | --- |
| Auth & sessions | Credential stuffing, hijacking, privilege escalation | Rate limits, secure cookies/tokens, rotation/revocation, MFA/passkey when sensitive |
| Resource read/write | IDOR / broken object-level authz, mass assignment | Explicit DTO allowlists + actor/tenant predicate in use case or RLS policy |
| File uploads & media | Malware, polyglot files, XSS via SVG, unbounded storage | Size cap, MIME + magic-byte validation, private bucket + signed URLs, `Content-Disposition: attachment` for untrusted downloads |
| Outbound fetches / webhooks | SSRF, forged webhook events, replay | Egress host allowlist (block private/loopback/metadata IPs), HMAC signature check, timestamp window, idempotency table |
| Multi-tenant / shared data | Cross-tenant leak via query, cache, or job | Include tenant ID in queries, cache keys, storage prefixes, and background job payloads |
| AI / LLM & tool calls | Prompt injection, data exfiltration, runaway spend | Untrusted output parsing, app-enforced tool permissions, step/token/cost caps |

## 2. Web & API Hardening

- **Security headers (web):** Configure CSP (prefer nonce/strict-dynamic; avoid `unsafe-eval`), HSTS in production HTTPS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and clickjacking protection (`frame-ancestors 'none'` or explicit allowlist).
- **Session & cookie flags:** `HttpOnly`, `Secure` (prod), `SameSite=Lax` (or `Strict` where compatible). Rotate session IDs on login/privilege change and revoke sessions on password reset/logout.
- **CSRF & CORS:** Enforce exact origin checks / CSRF tokens on cookie-authenticated state changes. Allowlist CORS origins explicitly — never reflect arbitrary origins with credentials.
- **Output encoding & injection:** Parameterize all DB/SQL queries, never pass untrusted input into shell commands or `dangerouslySetInnerHTML`/raw HTML sinks without a strict sanitizer.
- **Rate limiting & abuse control:** Limit per-IP and per-account on login, signup, OTP/password reset, public forms, file upload, and expensive AI/search endpoints; return `429` with `Retry-After`.
- **Auth depth (as scoped):** Offer MFA/TOTP or Passkeys/WebAuthn for privileged, admin, or financial roles. Protect admin routes with server-side role verification on every request.

## 3. Privacy & Data Governance (GDPR / UU PDP)

Apply when storing personal data (PII), analytics, or user accounts:

- **PII classification & redaction:** Inventory PII fields (email, phone, address, government ID, payment refs). Strip or redact PII, tokens, and raw payloads from logs, traces, error reports, and test fixtures.
- **Consent & tracking:** Gate non-essential cookies, session replay, and marketing analytics behind explicit consent where required by target regions (GDPR / Indonesia UU PDP). Mask sensitive inputs in session replay.
- **Account & data deletion:** Provide an in-app **account deletion** flow (also mandatory for App Store / Play Store apps with account creation) with documented cascade/anonymization rules for related records and backups.
- **Export & retention:** Support machine-readable data export when required. Define retention windows and automated cleanup jobs for expired tokens, orphan uploads, soft-deleted records, and temporary logs.
- **Audit logs:** Record immutable append-only events (`actor`, `action`, `target`, `timestamp`, `requestId`) for sensitive operations (role changes, billing, deletions, admin impersonation, permission updates).

## 4. Release Safety, Zero-Downtime Migrations & Observability

- **Expand-and-contract migrations:** For production databases serving live traffic, split breaking schema changes into: *(1) expand* (add nullable/new column or table), *(2) dual-write / backfill* (idempotent, batched), *(3) switch reads*, *(4) contract* (remove old column in a later release).
- **Backup & rollback rehearsal:** Take or verify snapshots before destructive migrations. Document rollback steps (code rollback vs forward-fix migration) for every production release.
- **Feature flags & kill switch:** Put risky integrations, migrations behind dual-read, or staged rollouts behind server-evaluated flags with an owner and removal task so stale flags do not accumulate.
- **Structured observability:** Emit structured JSON logs with consistent `correlationId`/`requestId` propagated across client → API → background jobs. Separate liveness (`/healthz`) from dependency readiness (`/readyz`). Upload source maps privately for error tracking (do not serve `.map` files publicly).

## 5. AI-Backed Features Gate *(Conditional)*

Include when the product calls LLMs, embeddings, RAG, or external agent tools:

- **Trust boundary:** Treat all retrieved documents, user prompts, and model outputs as untrusted data. Validate structured outputs with a schema (`Zod` / `Pydantic`) before acting or rendering.
- **Tool safety:** Enforce authorization, rate limits, and confirmation rules for destructive/external actions in application code — never rely on system prompt instructions alone.
- **Cost & latency caps:** Set explicit timeouts, max tokens, max tool steps, and per-user/day budget caps with graceful fallback behavior when providers fail or rate-limit.
- **Eval suite in CI:** Maintain a small redacted golden evaluation set covering expected quality, schema validity, refusal/safety cases, and prompt-injection attempts before shipping prompt or model changes.
