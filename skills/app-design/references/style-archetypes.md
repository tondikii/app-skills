# Style Archetypes & Inspiration Sources

Read on-demand during **Stop 1** only when no user-supplied style reference is provided.

## Contents

- [Domain-to-Archetype Matrix](#domain-to-archetype-matrix)
- [Blend & Fit Scoring Rubric](#blend--fit-scoring-rubric)
- [Credible Reference Directory](#credible-reference-directory)

## Domain-to-Archetype Matrix

| Domain / Product Type | Archetype & Layout Key | Real-World References | Visual Characteristics | Typography Voice | Density | Anti-Slop Pitfalls | Recommended Palette Pairings |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **SaaS Workspace / Productivity** | Precision Workspace (`workspace`) | Linear, Notion, Cron/Notion Calendar | Hairline borders, crisp sidebar, keyboard-first actions, restrained single accent | Clean grotesque / system neo-grotesque, tight display tracking, `tabular-nums` | Balanced to compact | Generic dark purple gradients, nested bordered cards inside cards | Neutral slate + cobalt/indigo or deep teal; warm stone + charcoal ink |
| **Analytics / Ops Dashboard** | Calm Telemetry (`dashboard`) | Stripe Dashboard, PostHog, Vercel Analytics | Generous whitespace around KPI groups, tabular metrics, clear alert hierarchy, flat surfaces | Geometric or neutral sans + monospace for IDs/amounts | Compact to balanced | Rainbow chart clutter, fake KPI bento grids with meaningless deltas | Cool off-white + crisp navy/emerald; graphite dark + restrained amber/cyan |
| **Consumer / Lifestyle Mobile** | Warm Tactile (`mobile`) | Things 3, Arc Search, Monzo, Bear | Clear thumb-zone CTAs, soft rounded cards with intentional separation, friendly progress cues | Humanist sans with strong weight contrast and friendly numerals | Airy | Cluttered tiny buttons (`<44px`), raw OS pickers, emoji icon soup | Warm sand/linen + terracotta/forest; crisp paper + coral/slate |
| **Developer / CLI / Infra** | Technical Studio (`studio` / `workspace`) | Raycast, GitHub Primer, Supabase Studio | Monospace accents, high-contrast status pills, split-pane inspectors, fast keyboard focus rings | Crisp sans + monospace code/data labels | Compact | Neon cyberpunk glow soup, unreadable low-contrast muted comments | Near-black/zinc + emerald/sky; cool gray + sharp graphite |
| **Editorial / Content / Knowledge** | Quiet Editorial (`editorial`) | Substack, Readwise Reader, Stripe Press | Strong typographic rhythm, generous line-height & margins, minimal chrome, subtle dividers | Editorial serif/display heading paired with readable neutral body | Airy | Wall-of-text without hierarchy, cramped card wrappers around prose | Warm ivory/paper + ink black + single rust/forest accent |
| **Creative / Design / Studio** | Gallery Canvas (`studio`) | Figma, Framer, Loom | Borderless canvas area, quiet neutral chrome framing user work, crisp inspector panels | Neutral sans so user content dominates | Balanced | Over-designed chrome competing with canvas content | True neutral gray/white + high-contrast primary action |
| **Commerce / Marketplace** | Structured Showcase (`saas`) | Airbnb, Shopify Polaris, Apple Store | Clear imagery aspect ratios, scannable metadata rows, sticky summary/CTA, obvious trust cues | Clean neo-grotesque with clear price/unit hierarchy (`tabular-nums`) | Balanced | Fake urgency badges, noisy promo banners, weak mobile checkout tap targets | Crisp white + rich charcoal + single domain accent |

## Blend & Fit Scoring Rubric

- Score each candidate direction out of `10` across: **Domain Fit**, **Task Clarity**, **Scalability across `SCR-*`**, and **Anti-Slop Distinctiveness**.
- Always propose **1 recommended blended direction** with explicit `%` weights (e.g., `70% Linear + 30% Notion`), stating each part's role, 3–5 concrete design principles, and a typography voice.
- Match the `explorer-data.json` `preview.layout` field (`workspace`, `saas`, `studio`, `dashboard`, `editorial`, `mobile`) so `render-explorer.mjs` generates accurate scaled mini-UI mockups.

## Credible Reference Directory

Public links to share in Stop 1 and `explorer-data.json` `sources[]` so users can explore further directly (never scrape or bypass login/paywall/CAPTCHA gates):

| Source | Public URL | Best Use |
| --- | --- | --- |
| **Mobbin** | `https://mobbin.com` | Real shipped mobile & web app screen flows |
| **Refero** | `https://refero.design` | Searchable UI patterns and component anatomy |
| **Page Flows** | `https://pageflows.com` | End-to-end user journeys and state transitions |
| **SaaSFrame** | `https://www.saasframe.io` | SaaS marketing, onboarding, and dashboard layouts |
| **SaaS UI** | `https://www.saasui.design` | Clean production SaaS workspaces and settings |
| **Dribbble** | `https://dribbble.com` | Visual mood exploration (filter for usability) |
| **Behance** | `https://www.behance.net` | Deep brand/editorial case studies and typography |
| **Land-book** | `https://land-book.com` | Curated landing and marketing page compositions |
| **Awwwards** | `https://www.awwwards.com` | Motion choreography and expressive editorial craft |
