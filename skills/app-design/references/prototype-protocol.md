# Interactive Prototype & Verification

## Build

After reference selection, build `docs/design/prototype/index.html` (plain HTML/CSS/JS + exported `tokens.css` + shared simulated data + real product copy). Keep primitive choices in `ARCHITECTURE.md` and flows/states in `FLOWS.md`.

- Every scoped screen is reachable and every `FLW-*` runnable through the UI (controls, overlays, Back, validation, confirmation, recovery, populated/empty/loading/error states).
- Deep-link contract: `index.html?screen=SCR-01&state=populated&theme=light`. Set rendered root `data-screen`, `data-state`, and `data-theme` once ready.
- Follow [motion-and-anti-slop.md](motion-and-anti-slop.md) for all visual craft, microcopy, motion tokens, reduced-motion, `100dvh`, sticky-hover, and dark-mode anti-FOUC rules.

## Check & Capture

Copy [check-prototype.mjs](check-prototype.mjs) into `docs/design/prototype/`. Install `playwright`, `@axe-core/playwright`, and `@google/design.md@0.5.0` as devDeps (+ `npx playwright install chromium`). Fill in `captures`, `flows`, and `controls`, then run:

```sh
node docs/design/prototype/check-prototype.mjs [--concurrency=4]
```

The checker lints `DESIGN.md`, runs `flows`, `controls`, and `captures` in a bounded parallel pool, verifies axe WCAG 2.2 AA, `console.error`/failed requests, overflow, broken images, raw `<select>`/`input[type=date]`, mobile `<16px` inputs, placeholder/AI-filler copy, token definitions, 44×44 touch targets, and `prefers-reduced-motion: reduce` (in-context).

- Canonical filenames: `docs/design/screens/<SCR>-<viewport>-<theme>.png` (`desktop` 1440×900, `tablet` 768×1024, `mobile` 390×844). Supplemental states add `--<state>`; use `canonical: true` if default state != `populated`.
- Extra view: `--link="docs/design/prototype/index.html?screen=SCR-01&state=error&theme=dark" --viewport=mobile`.
- Critique refresh: `--only=<comma-separated PNG names>`.

## Review Loop (≤2 Rounds)

Open captures beside selected reference PNGs. Check hierarchy, typography, density, focus/Escape/containment/restoration, layering, wrapping, and actionable empty/loading/error states. Optional diagnostic: `npx --yes impeccable@4.13.20 detect docs/design/prototype/`. Fix specific defects and refresh only changed PNGs. If images cannot be viewed, report DOM/metric evidence and mark visual review pending.
