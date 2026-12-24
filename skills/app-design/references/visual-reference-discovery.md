# Visual Reference Discovery (Gate 0)

> Ground `01-Design-System` in real shipped products. **Never bypass logins, paywalls, CAPTCHAs, or anti-bot gates.**

## 1. Public Sources (Priority Order)
1. **Apple iTunes Search API**: `https://itunes.apple.com/search?term=<query>&entity=software&limit=5` (`&country=id/us/jp`) → extract `screenshotUrls` / `ipadScreenshotUrls` (`mzstatic` PNGs). Best for mobile/tablet POS, fintech, consumer.
2. **Official Product / Design System Sites**: Square, Shopify/Polaris, Toast, Stripe, Linear, Ramp, Mercury, Vercel, Cal.com, `component.gallery`, `designsystems.surf`.
3. **Free Galleries**: `saasinterface.com`, `kombai.com`, `pixlpin.com`, `refero.design`, `saasframe.io`, `designspells.com`, `land-book.com`, `godly.website`. *(Skip paywalled Mobbin/Page Flows and anti-bot Dribbble unless user uploads.)*

## 2. Protocol
1. Fetch **1–2 real UI screenshots** (no marketing photos) **in parallel** for **2–3 shipped products** into `docs/design/references/candidates/<slug>-<n>.png`; inspect all together in 1 turn.
2. Present **3 contrasting directions** (1 `(Recommended)`, clickable PNG links, Visual DNA preview, trade-offs, plus supply-own/skip) via interactive prompt and **STOP**.
3. On selection, copy winner(s) to `docs/design/references/selected/`, write `direction.md` below, and back-sync font/tracking/surface upgrades to `docs/DESIGN.md`.

## 3. `docs/design/references/direction.md`

```markdown
# Visual Direction — <Project Name>
- **Primary**: <Product> (`docs/design/references/selected/<file>.png`) | **Secondary**: <optional>
- **Why**: <1–2 sentences>
- **Typography Voice**: `<UI Font>` + `<Mono>`, Bold `700` anchors, `-0.02em`..`-0.03em` display tracking, `tabular-nums`.
- **Surface / Anti-"Box-Soup"**: Tonal canvas contrast, borderless tiles, `1px` hairlines (borders for interactive controls, shadows for floating overlays).
- **Color & Motifs**: e.g., 85% neutral / 10% tonal / 5% accent; 2–3 signature patterns.
- **Back-Synced**: `docs/DESIGN.md` §§1–2 (preserve brand, WCAG AA, touch targets, controls contract).
```
