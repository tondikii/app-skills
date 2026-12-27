# Domain Edge Cases *(as scoped)*

Consult during architecture, planning, and review for PWA/offline, email, or billing. Mark unused sections `N/A - <reason>` in `docs/ARCHITECTURE.md`.

## 1. PWA, Service Worker & Offline Update UX
- **Caching:** hashed static bundles = `CacheFirst` (immutable); HTML/nav = `NetworkFirst` (short TTL); auth/PII API = `NetworkOnly` (or encrypted per-user cache wiped on logout).
- **Safe updates:** never blindly `skipWaiting()` + reload mid-edit/checkout; prompt non-blocking "New version available — Reload" toast/banner.
- **Offline queue:** client idempotency keys, visible status (`pending`/`syncing`/`failed`), explicit conflict policy (LWW/merge/prompt), backoff retry.
- **Quota:** handle `QuotaExceededError`, bound caches, purge stale versions on `activate`.

## 2. Email Deliverability & Transactional Lifecycle
- **DNS:** verify **SPF**, **DKIM**, **DMARC**; align `From:` with verified sender.
- **Suppressions:** process hard-bounce/complaint webhooks idempotently into suppression list.
- **Unsubscribe:** one-click `List-Unsubscribe` + `List-Unsubscribe-Post` (RFC 8058) for non-essential mail; separate marketing from transactional streams.
- **Safety:** idempotency keys on send jobs, sandbox/sink allowlist outside prod, multipart (`html` + `text`) templates.

## 3. Billing, Subscriptions & Payments
- **Money:** integer minor units + ISO 4217 currency (canonical: [code-standard-database.md](code-standard-database.md#5-foreign-keys-constraints--types)); explicit rounding rules.
- **Webhooks:** verify signature on raw body; persist event ID for dedup; expect out-of-order/delayed events (fetch canonical state or compare timestamps/versions).
- **Dunning/grace:** handle `past_due` with payment-update banner, retry notice, grace period before downgrade, zero silent data deletion.
- **Proration/refunds/chargebacks:** preview proration before confirm; reverse entitlements/ledger with immutable audit records on refund/dispute.
- **Entitlements:** derive strictly from server-verified subscription state (never client flags/query params); support restore-purchase on mobile.
