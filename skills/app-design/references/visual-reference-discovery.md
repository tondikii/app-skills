# Visual Reference Discovery

> Ground root `DESIGN.md` in real shipped products and realize their structural grammar faithfully. **Never bypass logins, paywalls, CAPTCHAs, or anti-bot gates.** Adapt structure and craft — never copy proprietary logos, brand marks, or marketing copy.

## 1. Archetype & Sub-Need Mapping

Use [source-catalog.json](source-catalog.json) via the zero-dependency helper script:

```bash
node <skill-dir>/scripts/fetch-references.mjs catalog --archetype=<archetype> [--surfaces=landing,email,components] [--include-user-upload]
```

Archetype rules (matching `PRD.md` §3):
- **`mobile-local-db` / `mobile-fullstack`**: mobile UI, flows, components (add `email` for `mobile-fullstack`). Prefer Apple iTunes Search API for shipped mobile/tablet POS/fintech/consumer apps.
- **`client-only-web` / `fullstack-web`**: web SaaS dashboards, components, flows, landing (add `email` for `fullstack-web`).
- **`desktop`**: Apple HIG (macOS), Fluent 2 (Windows), Linear, Raycast, Notion, plus shared components/flows.
- **`cli-api` (`has_ui: false`)**: skip `app-design` for headless APIs; activate CLI/TUI references (`clig.dev`, `awesome-tuis`, Charm, Textual) **only** when the user explicitly requests a CLI/TUI format spec.
- **`hybrid` / monorepo (`7A`/`7B`)**: shortlist per app under `apps/*`, then unify core brand, neutral surface ladder, typography, and radius tokens in root `DESIGN.md` with per-platform density notes.

## 2. Access-Tier Policy

Every source in [source-catalog.json](source-catalog.json) declares an honest `access_tier`:
- **`auto`**: scriptable public API (e.g., Apple iTunes Search API via `fetch-references.mjs itunes`). Always visually screen downloaded images to reject App Store promo posters (`quality_gate: screen-promo-frames`).
- **`public-browse`**: free public galleries and official product/design-system sites. Guardrails: `godly.website` and `awwwards.com` carry `bold-marketing-only` (landing pages only, never daily SaaS/dashboard UI); `uiverse.io` carries `strict-quality-gate`.
- **`limited-preview`**: very limited free previews (e.g., `refero.design`, `nicelydone.club`). Use selectively; do not assume full access.
- **`user-upload`**: paywalled, login-gated, or anti-bot protected (`mobbin.com`, `screensdesign.com`, `pageflows.com`, `screenlane.com` → redirects to Page Flows, `dribbble.com`). Skip automatically unless the user attaches local screenshots via:

```bash
node <skill-dir>/scripts/fetch-references.mjs register --file=<path> --source-id=<id> --name="<Product>" --role=<role> [--url="https://..."] --out=docs/design/references
```

## 3. Discovery Protocol (Pool → Shortlist 3–5 → Direction)

1. **Query catalog** for the project's archetype and sub-needs (`landing`, `flows`, `components`, `email`, `cli-tui`).
2. **Build candidate pool (6–10 refs)**: fetch real UI screenshots into `docs/design/references/candidates/` (`itunes` for mobile/tablet, public-browse captures, or optional user uploads registered with `register`). Inspect all candidate images visually before scoring — assess UI inside promotional frames separately from surrounding marketing; reject unreadable or irrelevant UI, paywall placeholders, and blurry thumbnails. Prioritize task and domain relevance.
3. **Score & shortlist 3–5 best references** using the 100-point rubric below:
   - Adaptive count: **3** for a simple single-surface app; **4–5** when the project adds landing, transactional email, heavy complex controls, or monorepo surfaces.
4. **Write `docs/design/references/shortlist.md`** (format in §5).
5. **Synthesize 3 contrasting directions** in `docs/design/prototype/directions.html` from the shortlist (see [prototype-protocol.md](prototype-protocol.md)), screenshot and inspect it, then ask **ONE** question offering: pick a direction, mix traits from `R1`–`R5`, or supply your own reference. **STOP** until answered.
6. **Promote winner(s) & write DNA**: run `fetch-references.mjs promote --id=<id> --slot=<R1..R5> --out=docs/design/references` to copy winners to `docs/design/references/selected/` and update `manifest.json`. Write `docs/design/references/direction.md` (§6) and back-sync tokens/matrix into root `DESIGN.md`.

## 4. 100-Point Shortlist Rubric

| Criterion | Weight | What to Score |
| :--- | :---: | :--- |
| **Domain & Platform Fit** | 25 | Matches archetype, device class, and primary `FLOWS.md` tasks |
| **UI-Signal Purity** | 20 | Real in-app UI (not marketing poster/device frame/ad copy). Score `0` if pure promo for an app-screen slot |
| **Component & Flow Coverage** | 20 | Covers actual `SCR-*` and complex controls (tables, filters, pickers, drawers, onboarding/checkout, empty/error) |
| **Visual Craft & Anti-Slop** | 20 | Clear type hierarchy, tonal surface layering (no box-soup), accent `<= 10%`, consistent spacing rhythm |
| **Feasibility & Implementability** | 15 | Buildable with the locked UI primitives in `ARCHITECTURE.md`, WCAG AA achievable, responsive mobile+desktop |

**Automatic disqualifiers**: pure marketing poster for an app-screen slot, login/paywall placeholder, low-resolution/blurry capture, low-contrast or neon glassmorphism failing AA, or heavy WebGL/Awwwards spectacle for daily SaaS/admin UI.

**Slot role diversity (`R1`–`R5`)**:
- `R1` — **Primary Shell / Visual North Star** *(required)*
- `R2` — **Domain Peer** *(required — closest task/industry)*
- `R3` — **Contrasting Alternative** *(required — distinct density, tone, or nav chrome)*
- `R4` — **Component / Interaction Specialist** *(optional — complex controls or micro-interactions)*
- `R5` — **Secondary Surface Specialist** *(optional — landing, email, CLI/TUI, or second monorepo app)*

## 5. `docs/design/references/shortlist.md`

```markdown
# Reference Shortlist — <Project Name>
- **Archetype**: `<archetype>` | **Surfaces**: `<comma-separated>` | **Pool Screened**: `<N>` candidates

| Slot | Role | Product / Source | Tier | Score | File / URL | Adopt | Reject | Maps to `SCR-*` / `CMP-*` |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `R1` | Primary Shell | <Product> | `auto` | 91 | `candidates/<file>.png` | <traits> | <anti-traits> | `SCR-01`, `CMP-01` |
| `R2` | Domain Peer | <Product> | `public-browse` | 86 | `<url or file>` | <traits> | <anti-traits> | `SCR-02`, `CMP-03` |
| `R3` | Contrasting Alt | <Product> | `public-browse` | 82 | `<url or file>` | <traits> | <anti-traits> | `SCR-01`, `SCR-03` |
```

## 6. `docs/design/references/direction.md` (Measurable Visual DNA)

```markdown
# Visual Direction — <Project Name>
- **Selected Shortlist Mix**: `R1` (shell & hierarchy), `R2` (neutral ladder & domain patterns), `R4` (table/filter anatomy) *(list actual IDs and files under `selected/`)*
- **Why**: <1–2 sentences on why this mix fits the user's product and audience>
- **Macro Layout Recipe**: <nav chrome + width/height>, max-width `<e.g., 1280px>`, grid `<e.g., 12-col / 24px gutter>`, density `<compact | comfortable | airy>`
- **Surface Ladder (4-step hex)**: canvas `#...` -> surface `#...` -> elevated `#...` -> border/hairline `#...` (anti box-soup: borders for controls, shadows only for floating overlays)
- **Color Budget**: `<e.g., 85% neutral / 10% tonal / 5% accent>` (accent `<= 10%`)
- **Typography DNA**: display `<Font>` + UI `<Font>` + mono `<Font>`, tracking `-0.02em`..`-0.03em`, Bold `700` anchors, `tabular-nums` for metrics/currency
- **Shape & Elevation**: radius `<sm/md/lg/full>` per component class, icon set `<name>` + stroke `<e.g., 1.75px>`
- **Signature Patterns to Adopt (3–5)**:
  1. `<Pattern>` -> `SCR-*` / `CMP-*`
  2. `<Pattern>` -> `SCR-*` / `CMP-*`
  3. `<Pattern>` -> `SCR-*` / `CMP-*`
- **Anti-Patterns to Reject (3+)**:
  1. `<Do NOT copy proprietary logo/brand color/marketing copy>`
  2. `<e.g., heavy outer card borders / neon gradients>`
  3. `<e.g., raw native select for complex pickers>`
- **Adaptation Notes**: locale copy/currency (e.g., `Rp` with `tabular-nums`), touch targets `>= 44px`, WCAG AA contrast.
- **Back-Synced**: root `DESIGN.md` tokens + `## Reference Realization Matrix`
```
