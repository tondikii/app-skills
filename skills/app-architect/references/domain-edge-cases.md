# Domain Edge Cases *(as scoped)*

Consult the relevant section during architecture, task planning, and diff review when the project ships PWA/offline support, transactional/marketing email, or billing/subscriptions. Mark inapplicable sections `N/A - <reason>` in `docs/ARCHITECTURE.md`.

## 1. PWA, Service Worker & Offline Update UX

- **Caching strategy by asset type:**
  - Hashed static bundles (`/_next/static`, `/assets/*`): `CacheFirst` with immutable cache headers.
  - HTML/navigation documents: `NetworkFirst` (or short TTL) so users receive fresh entry points and bundle hashes.
  - Authenticated or PII-bearing API responses: `NetworkOnly` (or explicit per-user encrypted local cache cleared on logout).
- **Safe update prompt UX:** Do **not** blindly call `skipWaiting()` + forced `location.reload()` while a user is editing a form or checkout flow. Detect the waiting service worker, surface a non-blocking "New version available — Reload" toast/banner, and apply the update on user confirmation (or next clean navigation).
- **Offline mutation queue:** Persist pending writes with client-generated **idempotency keys**, clear queue status (`pending` / `syncing` / `failed`), explicit conflict policy (last-write-wins vs. merge vs. manual prompt), and safe retry backoff on reconnect.
- **Storage quota & eviction:** Handle `QuotaExceededError` gracefully, keep cached asset budgets bounded, and purge stale cache versions on `activate`.

## 2. Email Deliverability & Transactional Lifecycle

- **DNS authentication:** Document and verify **SPF**, **DKIM**, and **DMARC** records for the sending domain before production launch; align the `From:` domain with verified sender identity.
- **Bounce & complaint suppression:** Process provider webhooks (hard bounce, spam complaint) idempotently and add affected addresses to a suppression list so future sends are skipped automatically.
- **Unsubscribe & preference center:** Marketing, digest, and non-essential notifications must include **one-click unsubscribe** (`List-Unsubscribe` + `List-Unsubscribe-Post` per RFC 8058) and honor preferences immediately. Keep transactional receipts/security alerts separate from marketing streams.
- **Safety & reliability:**
  - Use idempotency keys on outbound send jobs to prevent duplicate emails on queue retries.
  - Gate non-production environments to a sandbox/sink (or allowlisted recipient domain) so test runs never email real customers.
  - Render multipart (`html` + plain `text`) templates with accessible contrast and clear fallback links.

## 3. Billing, Subscriptions & Payments

- **Monetary precision:** Store amounts in **integer minor units** (e.g., cents/sen) plus ISO 4217 currency code—never floating-point numbers. Define rounding rules explicitly for tax, discounts, and splits.
- **Webhook integrity & ordering:**
  - Verify cryptographic webhook signatures on the raw request body before parsing.
  - Deduplicate by provider event ID in persistent storage (idempotent handlers).
  - Expect **out-of-order and delayed events**: fetch canonical subscription/invoice state from the provider (or compare event timestamps/versions) before overwriting entitlements.
- **Dunning & grace period:** Handle `past_due` / failed renewal flows explicitly—in-app payment-update banner, retry schedule notice, configurable grace period before downgrade/lockout, and zero silent data deletion.
- **Proration, refunds & chargebacks:**
  - Preview proration amount and effective date before confirming plan upgrades/downgrades.
  - Handle full/partial refunds and dispute/chargeback webhooks by reversing entitlements/ledger entries with an immutable audit record.
- **Entitlement single source of truth:** Derive feature access from server-side verified subscription state (not client flags or redirect query params). Support restore-purchase flow for mobile app-store billing.
