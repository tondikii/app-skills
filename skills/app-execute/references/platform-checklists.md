# Conditional Platform Checklists *(as scoped)*

Load only the sections matching the active project archetype at the Milestone Exit Gate.

## 1. SEO & Web Platform *(public web)*

- Unique `<title>` and `<meta name="description">` per indexable route.
- Canonical URL (`<link rel="canonical">`) and clean `noindex` on private/auth/staging routes.
- Open Graph / social preview tags (`og:title`, `og:description`, `og:image`, `twitter:card`) with verified absolute image URLs.
- Valid `robots.txt`, `sitemap.xml` (reflecting indexable routes), favicon set, and `webmanifest` where installable.
- Semantic heading hierarchy (one `<h1>` per page) and structured data (JSON-LD) only where it matches visible page content.

## 2. i18n & RTL *(multi-locale)*

- All user-visible strings externalized into message catalogs (no hardcoded copy or concatenated sentence fragments).
- Dates, times, numbers, lists, plurals, and currencies formatted via `Intl.*` (or ecosystem equivalent) with explicit locale and timezone handling.
- Layout resilience tested with ~30–40% expanded strings (no clipped buttons, truncated labels, or overflowing tabs).
- When RTL is scoped: `dir="rtl"` root attribute, logical CSS properties (`margin-inline-start`, `padding-inline-end`, `text-align: start`), and mirrored directional icons (chevrons/arrows) while keeping numerals/codes LTR.

## 3. Mobile Store Release Readiness *(iOS / Android)*

- **App metadata & privacy:** Privacy Labels (App Store) and Data Safety inventory (Google Play) match actual SDK/telemetry collection.
- **Account & purchase policy:** In-app account deletion flow if user accounts exist; restore purchases / entitlement sync if in-app purchases exist.
- **Signing & build integrity:** Release signing/keystore configured via CI secrets (never committed), version/build numbers incremented deterministically, and debug/test flags stripped.
- **Upgrade & compatibility:** Backend API min-version check and graceful force-update/soft-update prompt when breaking changes ship; verify cold-start migration from the prior installed schema.
- **Device matrix:** Spot-check Dynamic Type / system font scaling, orientation lock/rotation policy, safe-area insets, and dark/light status bar contrast.
