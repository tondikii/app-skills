# Security, Privacy, Migrations & AI-Feature Guide

Populate only triggered sections in `docs/ARCHITECTURE.md` §10; mark others `N/A - <reason>`.

| Trigger | Section |
| --- | --- |
| Web UI, API, auth, uploads, webhooks | [§1 Threat Model](#1-lightweight-threat-model), [§2 Hardening](#2-web--api-hardening) |
| PII, analytics, user accounts | [§3 Privacy & Governance](#3-privacy--data-governance-gdpr--uu-pdp) |
| Persistent DB / prod deploys | [§4 Release Safety & Observability](#4-release-safety-zero-downtime-migrations--observability) |
| LLM, embeddings, RAG, agent tools | [§5 AI-Backed Features Gate](#5-ai-backed-features-gate-conditional) |

## 1. Lightweight Threat Model

| Boundary / Flow | Threats | Mitigation |
| --- | --- | --- |
| Auth & sessions | Stuffing, hijacking, priv escalation | Rate limits, secure cookies/tokens, rotation/revocation, MFA/passkey when sensitive |
| Resource read/write | IDOR, mass assignment | Explicit DTO allowlists + actor/tenant predicate (or RLS) |
| File uploads & media | Polyglots, SVG XSS, unbounded storage | Size cap, MIME + magic-byte check, private bucket + signed URLs, `attachment` disposition |
| Outbound fetches / webhooks | SSRF, forged/replayed events | Egress allowlist (block loopback/private/metadata IPs), HMAC + timestamp, idempotency table |
| Multi-tenant data | Cross-tenant query/cache/job leak | `tenantId` in queries, cache keys, storage prefixes, job payloads |
| AI / LLM & tool calls | Prompt injection, exfil, runaway spend | Schema-validated outputs, code-enforced tool authz, step/token/cost caps |

## 2. Web & API Hardening
- **Headers:** CSP (nonce/`strict-dynamic`, avoid `unsafe-eval`), HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'`.
- **Sessions/cookies:** `HttpOnly`, `Secure`, `SameSite=Lax|Strict`; rotate on login/priv change; revoke on logout/reset.
- **CSRF/CORS:** origin/CSRF checks on cookie-auth writes; allowlist CORS origins (never reflect arbitrary w/ creds).
- **Injection/XSS:** parameterized SQL; no raw shell or unsanitized HTML sinks.
- **Rate limits & authz:** per-IP/account limits on auth/OTP/forms/uploads/AI/search (`429` + `Retry-After`); MFA/passkey for privileged roles; server-side admin checks.

## 3. Privacy & Data Governance (GDPR / UU PDP)
- Inventory PII; redact PII/tokens/raw payloads from logs, traces, error reports, fixtures.
- Gate non-essential cookies/replay/marketing analytics behind consent; mask sensitive inputs.
- In-app **account deletion** (mandatory on mobile stores) + machine-readable export + cleanup for expired tokens/orphan uploads/tombstones.
- Append-only audit logs (`actor`, `action`, `target`, `timestamp`, `requestId`) for role/billing/deletion/permission changes.

## 4. Release Safety, Zero-Downtime Migrations & Observability
- **Expand-and-contract:** (1) expand (nullable/new) -> (2) dual-write / batched idempotent backfill -> (3) switch reads -> (4) contract later.
- Verify backups pre-destructive migration; document rollback vs forward-fix; gate risky rollouts behind owned flags.
- Structured JSON logs w/ `correlationId`/`requestId`; separate `/healthz` & `/readyz`; private source maps.

## 5. AI-Backed Features Gate *(Conditional)*
- Untrusted prompts/docs/outputs -> schema-validate before acting/rendering; enforce tool authz, rate limits, confirmation in code (never prompt alone).
- Timeouts, max tokens/steps, per-user/day budget caps + fallbacks; redacted golden eval set (quality, schema, refusal, injection) in CI.
