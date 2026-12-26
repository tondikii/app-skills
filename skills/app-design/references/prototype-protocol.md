# Interactive Prototype & Verification

## Build

After reference selection, build `docs/design/prototype/index.html` (plain HTML/CSS/JS + exported `tokens.css` + shared simulated data + real product copy). Keep primitive choices in `ARCHITECTURE.md` and flows/states in `FLOWS.md`.

- Every scoped screen is reachable and every `FLW-*` runnable through the UI (controls, overlays, Back, validation, confirmation, recovery, populated/empty/loading/error states).
- Deep-link contract: `index.html?screen=SCR-01&state=populated&theme=light`. Set rendered root `data-screen`, `data-state`, and `data-theme` once ready.
- Prefer system/local font stacks in `file://` prototypes so external font requests never stall offline or trigger `requestfailed`.
- Follow [motion-and-anti-slop.md](motion-and-anti-slop.md) for all visual craft, microcopy, motion tokens, reduced-motion, `100dvh`, sticky-hover, and dark-mode anti-FOUC rules.

## Check & Capture

Copy [check-prototype.mjs](check-prototype.mjs) into `docs/design/prototype/`. Install `playwright`, `@axe-core/playwright`, and `@google/design.md@0.5.0` as devDeps (+ `npx playwright install chromium`). Keep `captures` **lean and representative** (avoid `SCR × viewport × theme × state` Cartesian explosions):

- **1 canonical capture per `SCR-*`** at the primary viewport/theme (`desktop` light for web; `mobile` light for mobile).
- **Responsive:** primary screen + 1 complex form/overlay at the secondary viewport (`mobile` for web; `tablet` if scoped).
- **Dark mode (if scoped):** 1–2 representative screens in `dark`.
- **States:** only key interactive states (`empty`, `error`, primary modal/drawer/dropdown open).

Fill in `captures`, `flows`, and `controls`, then run:

```sh
node docs/design/prototype/check-prototype.mjs [--concurrency=4]
```

The checker lints `DESIGN.md`, runs `flows`, `captures`, and `controls` in flat bounded pools (max `concurrency` pages), verifies axe WCAG 2.2 AA, `console.error`/failed requests, overflow, broken images, raw `<select>`/`input[type=date]`, mobile `<16px` inputs, placeholder/AI-filler copy, token definitions, 44×44 touch targets, and `prefers-reduced-motion: reduce`.

- Canonical filenames: `docs/design/screens/<SCR>-<viewport>-<theme>.png` (`desktop` 1440×900, `tablet` 768×1024, `mobile` 390×844). Supplemental states add `--<state>`; use `canonical: true` if default state != `populated`.
- Extra view: `--link="docs/design/prototype/index.html?screen=SCR-01&state=error&theme=dark" --viewport=mobile`.
- Critique refresh: `--only=<comma-separated PNG names>` (checks and re-captures only those views and flows starting on them).

## Review Loop (≤2 Rounds)

Open captures beside selected reference PNGs. Check hierarchy, typography, density, focus/Escape/containment/restoration, layering, wrapping, and actionable empty/loading/error states. Fix specific defects and refresh only changed PNGs. If images cannot be viewed, report DOM/metric evidence and mark visual review pending.
