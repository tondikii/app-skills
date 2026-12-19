# Agentic Visual Reference Discovery & Direction Protocol (Gate 0)

> Loaded during `app-figcraft-design` Step 1 (Gate 0) to ground visual design in real, shipped products and prevent generic "default font + bordered-box soup" artboards.

## 1. Public, No-Login Reference Sources (Priority Order)
**Never bypass login walls, paywalls, CAPTCHAs, or anti-bot gates.** If a source blocks access, move to the next tier or invite the user to share screenshots.

| Tier | Source | Best For | Retrieval |
| :--- | :--- | :--- | :--- |
| **1** | **Apple iTunes Search API** (`itunes.apple.com/search`) | Shipped mobile/tablet UIs (POS, fintech, consumer, productivity) | `https://itunes.apple.com/search?term=<query>&entity=software&limit=5` (+ `&country=id/us/jp`). Extract `screenshotUrls` & `ipadScreenshotUrls`; download `mzstatic` high-res PNGs. |
| **2** | **Official Product Pages & Public Design Systems** | Desktop SaaS, dashboards, typography & component craft | Category leaders (Square, Shopify/Polaris, Toast, Stripe, Linear, Ramp, Mercury, Vercel, Cal.com) + `polaris.shopify.com`, `component.gallery`, `designsystems.surf`. |
| **3** | **Free No-Login UI Galleries** | Web/SaaS layouts, tables, forms, modals | Public pages on `saasinterface.com`, `kombai.com`, `pixlpin.com`, `refero.design`, `saasframe.io`, `designspells.com`, `land-book.com`, `godly.website`. |

- **Avoid as primary sources**: Paywalled galleries (Mobbin, Page Flows—use only if user uploads screenshots) and decorative concept galleries (Dribbble—often anti-bot gated & unrealistic operational ergonomics).

## 2. Discovery & Curation Steps
1. Identify domain, target platforms, and density mix from `PRD.md`, `FLOWS.md`, and `DESIGN.md`.
2. Fetch **1–2 real UI screenshots** (skip lifestyle marketing photos) **in parallel** for **2–3 top shipped products** into `docs/design/references/candidates/<slug>-<n>.png`. **Inspect all PNGs together in one turn** before recommending them.
3. Synthesize **3 contrasting visual directions** (include a hybrid option when surfaces differ, e.g., touch register + dense desktop admin), marking **1 `(Recommended)`** with: reference product(s) + clickable PNG links, Visual DNA preview (font voice, anti-box-soup surface strategy, color proportion, signature patterns), and trade-offs. Include options for user-supplied reference or no external references.
4. **HARD STOP**: Present via Harness-Optimal UX and wait for selection before touching `app.figcraft`.

## 3. Visual DNA Template (`docs/design/references/direction.md`)
After selection, copy winning PNG(s) to `docs/design/references/selected/` and write:

```markdown
# Visual Reference Direction — <Project Name>

## 1. Selected Reference(s)
- **Primary**: <Product / Direction> (`docs/design/references/selected/<file>.png`)
- **Secondary (if hybrid)**: <Product / Surface Scope> (`docs/design/references/selected/<file>.png`)
- **Why Chosen**: <1–2 sentences tying to PRD personas & ergonomics>

## 2. Extracted Visual DNA (Borrow Craft, Not Brand)
- **Typography Voice (Anti-Slop)**: `<UI/Display Font>` + `<Mono Font>` (never uncalibrated generic `Inter` default); clear scale jumps, Bold (`700`) hero anchors, tight display tracking (`-0.02em` to `-0.03em`), tabular numerals (`tnum`).
- **Surface & Anti-"Box-Soup" Strategy**: Where to use tonal canvas contrast, borderless tiles, and `1px` hairline dividers instead of nested bordered cards; reserve `1px` borders for interactive controls and shadows for floating overlays.
- **Color Proportion & Signature Patterns**: e.g., 85% neutral / 10% tonal surface / 5% accent + semantic status; 2–3 concrete layout/component motifs borrowed.

## 3. Guardrails & Immediate Back-Sync to `docs/DESIGN.md`
- Preserve project brand identity, WCAG AA contrast, touch targets, and Complex Controls rules.
- Back-sync updated font pairing, `700`/tracking/mono roles, and surface/divider rules into `docs/DESIGN.md` §§1–2.
```
