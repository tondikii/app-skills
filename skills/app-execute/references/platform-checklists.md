# Conditional Platform Checklists *(as scoped)*

Load only sections matching the active archetype at Exit Gate.

## 1. SEO & Web Platform *(public web)*
- Unique `<title>` + `<meta name="description">`, canonical URL, `noindex` on private/auth/staging.
- OG/Twitter tags w/ absolute verified image URLs; valid `robots.txt`, `sitemap.xml`, favicons, `webmanifest` (if installable).
- One `<h1>`/page; JSON-LD matching visible content only.

## 2. i18n & RTL *(multi-locale)*
- Externalize all user copy (no concatenated fragments); format dates/numbers/plurals/currency via `Intl.*` + explicit locale/TZ.
- Test ~30–40% expanded strings for clipping/overflow.
- RTL: `dir="rtl"`, logical CSS (`margin-inline-start`, `padding-inline-end`, `text-align: start`), mirror directional icons (keep numerals/codes LTR).

## 3. Mobile Store Release Readiness *(iOS / Android)*
- Privacy Labels / Data Safety match actual SDKs/telemetry; in-app account deletion & restore-purchases/entitlement sync when applicable.
- Release signing via CI secrets, deterministic build numbers, debug flags stripped.
- API min-version check + force/soft-update prompt; cold-start migration from prior schema.
- Spot-check Dynamic Type, orientation policy, safe areas, light/dark status bar contrast.
