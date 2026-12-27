# Style Archetypes & Inspiration Sources

Read on-demand during **Stop 1** only when no user-supplied style ref exists.

## Domain-to-Archetype Matrix

| Domain | Archetype (`preview.layout`) | Real-World Refs | Characteristics | Typography | Density | Avoid | Palettes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **SaaS Workspace** | Precision Workspace (`workspace`) | Linear, Notion, Cron | Hairlines, crisp sidebar, keyboard-first, 1 accent | Neo-grotesque, tight display, `tabular-nums` | Balanced–compact | Dark purple gradients, nested cards | Slate + cobalt/teal; warm stone + charcoal |
| **Analytics / Ops** | Calm Telemetry (`dashboard`) | Stripe Dashboard, PostHog, Vercel | Generous KPI whitespace, flat surfaces, clear alerts | Neutral/geo sans + mono IDs/amounts | Compact–balanced | Rainbow charts, fake KPI deltas | Off-white + navy/emerald; graphite + amber/cyan |
| **Consumer Mobile** | Warm Tactile (`mobile`) | Things 3, Arc Search, Monzo, Bear | Thumb-zone CTAs, soft separated cards, friendly progress | Humanist sans, strong weights | Airy | `<44px` buttons, raw OS pickers, emoji icons | Sand/linen + terracotta/forest; paper + coral |
| **Dev / CLI / Infra** | Technical Studio (`studio`/`workspace`) | Raycast, GitHub Primer, Supabase | Mono accents, crisp status pills, split inspectors, focus rings | Crisp sans + mono labels | Compact | Neon glow soup, low-contrast muted text | Zinc + emerald/sky; cool gray + graphite |
| **Editorial / Content** | Quiet Editorial (`editorial`) | Substack, Readwise, Stripe Press | Strong type rhythm, generous margins, subtle dividers | Serif/display heading + neutral body | Airy | Wall of text, cramped prose cards | Ivory/paper + ink + single rust/forest |
| **Creative / Studio** | Gallery Canvas (`studio`) | Figma, Framer, Loom | Borderless canvas, quiet chrome, crisp inspectors | Neutral sans | Balanced | Loud chrome fighting user content | True neutral + high-contrast primary |
| **Commerce** | Structured Showcase (`saas`) | Airbnb, Shopify Polaris, Apple Store | Clear aspect ratios, scannable rows, sticky CTA, trust cues | Neo-grotesque, `tabular-nums` prices | Balanced | Fake urgency badges, noisy promos | Crisp white + charcoal + 1 accent |

## Blend & Fit Rubric

Score each candidate `/10` on **Domain Fit**, **Task Clarity**, **`SCR-*` Scalability**, **Anti-Slop Distinctiveness**. Propose **1 blended rec** with `%` weights (e.g., `70% Linear + 30% Notion`), role of each part, 3–5 principles, and type voice. Match `preview.layout` (`workspace`, `saas`, `studio`, `dashboard`, `editorial`, `mobile`) for `render-explorer.mjs`.

## Credible Reference Directory

Public links for Stop 1 / `sources[]` (never scrape or bypass gates):

| Source | URL | Best Use |
| --- | --- | --- |
| Mobbin | `https://mobbin.com` | Shipped mobile/web flows |
| Refero | `https://refero.design` | UI patterns & anatomy |
| Page Flows | `https://pageflows.com` | End-to-end journeys/transitions |
| SaaSFrame | `https://www.saasframe.io` | SaaS marketing/onboarding/dashboards |
| SaaS UI | `https://www.saasui.design` | Production SaaS workspaces |
| Dribbble | `https://dribbble.com` | Mood exploration |
| Behance | `https://www.behance.net` | Brand/editorial case studies |
| Land-book | `https://land-book.com` | Landing compositions |
| Awwwards | `https://www.awwwards.com` | Motion & editorial craft |
