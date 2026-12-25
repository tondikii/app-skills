# Security, Privacy, Migrations & AI-Feature Guide

Populate only triggered sections in `docs/ARCHITECTURE.md` §10; mark unused sections `N/A - <reason>`.

| Trigger | Load section |
| --- | --- |
| Any web UI, API, auth, uploads, webhooks | [§1 Threat Model](#1-lightweight-threat-model), [§2 Hardening](#2-web--api-hardening) |
| Stores personal data (PII), analytics, or user accounts | [§3 Privacy & Governance](#3-privacy--data-governance-gdpr--uu-pdp) |
| Persistent DB or production deploys | [§4 Release Safety & Observability](#4-release-safety-zero-downtime-migrations--observability) |
| LLM, embeddings, RAG, or agent tool calls | [§5 AI-Backed Features Gate](#5-ai-backed-features-gate-conditional) |

## 1. Lightweight Threat Model

| Boundary / Flow | Primary threats | Required mitigation |
| --- | --- | --- |
| Auth & sessions | Credential stuffing, hijacking, privilege escalation | Rate limits, secure cookies/tokens, rotation/revocation, MFA/passkey when sensitive |
| Resource read/write | IDOR / broken object-level authz, mass assignment | Explicit DTO allowlists + actor/tenant predicate in use case or RLS policy |
| File uploads & media | Polyglot files, SVG XSS, unbounded storage | Size cap, MIME + magic-byte check, private bucket + signed URLs, `Content-Disposition: attachment` |
| Outbound fetches / webhooks | SSRF, forged events, replay | Egress host allowlist (block loopback/private/metadata IPs), HMAC + timestamp window, idempotency table |
| Multi-tenant data | Cross-tenant leak via query, cache, or job | Include tenant ID in queries, cache keys, storage prefixes, and job payloads |
| AI / LLM & tool calls | Prompt injection, exfiltration, runaway spend | Schema-validated outputs, app-enforced tool authz, step/token/cost caps |

## 2. Web & API Hardening

- **Headers (web):** CSP (nonce/`strict-dynamic`, avoid `unsafe-eval`), HSTS (prod HTTPS), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'` (or allowlist).
- **Cookies & sessions:** `HttpOnly`, `Secure` (prod), `SameSite=Lax|Strict`; rotate on login/privilege change; revoke on logout/reset.
- **CSRF & CORS:** Exact origin/CSRF checks on cookie-auth mutations. Allowlist CORS origins — never reflect arbitrary origins with credentials.
- **Injection & XSS:** Parameterized SQL; no raw shell or unsanitized HTML sinks.
- **Rate limits & auth depth:** Per-IP/account limits on auth, OTP, public forms, uploads, AI/search (`429` + `Retry-After`). MFA/passkey for privileged/financial roles; server-side role check on every admin route.

## 3. Privacy & Data Governance (GDPR / UU PDP)

- **PII & redaction:** Inventory PII fields; strip/redact PII, tokens, and raw payloads from logs, traces, error reports, and fixtures.
- **Consent & tracking:** Gate non-essential cookies, replay, and marketing analytics behind consent; mask sensitive inputs.
- **Deletion, export & retention:** In-app **account deletion** (mandatory for mobile stores with accounts) with cascade/anonymization rules; machine-readable export where required; automated cleanup for expired tokens, orphan uploads, and soft-deleted rows.
- **Audit logs:** Append-only events (`actor`, `action`, `target`, `timestamp`, `requestId`) for role changes, billing, deletions, and permission updates.

## 4. Release Safety, Zero-Downtime Migrations & Observability

- **Expand-and-contract migrations:** *(1)* expand (nullable/new column) -> *(2)* dual-write / batched idempotent backfill -> *(3)* switch reads -> *(4)* contract later.
- **Backup & rollback:** Verify snapshots before destructive migrations; document rollback vs forward-fix steps.
- **Feature flags:** Gate risky integrations/rollouts behind server-evaluated flags with an owner and removal task.
- **Observability:** Structured JSON logs with propagated `correlationId`/`requestId`; separate `/healthz` and `/readyz`; upload source maps privately.

## 5. AI-Backed Features Gate *(Conditional)*

- **Trust boundary & tools:** Treat prompts, retrieved docs, and outputs as untrusted; validate structured output via schema before acting/rendering. Enforce tool authz, rate limits, and confirmation in code (never prompt alone).
- **Caps & CI evals:** Explicit timeouts, max tokens, max tool steps, and per-user/day budget caps with graceful fallbacks. Maintain a redacted golden eval set (quality, schema validity, refusal, prompt-injection) in CI.
