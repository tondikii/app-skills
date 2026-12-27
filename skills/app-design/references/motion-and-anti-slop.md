# Motion, Anti-Slop & Platform Craft

Full-animation choreography and strict anti-slop guardrails for `app-design` and UI implementation (enforced by `check-prototype.mjs`).

## 1. Strict Anti-Slop Invariants
- **Hierarchy & rhythm:** one clear focal element per viewport, consistent grid/spacing, deliberate density aligned to the locked archetype.
- **No card soup:** avoid nested bordered/shadowed cards; prefer whitespace, hairlines, or subtle surface shifts.
- **No AI cliché layout or color soup:** avoid unmotivated purple-indigo gradients, fake KPI bento grids with meaningless deltas, and crowded badge clutter.
- **Typography:** 1–2 families (+ optional mono); clear scale/weight steps; negative tracking only on display text (`>=1.5rem`); `tabular-nums` for numbers, prices, dates, and IDs.
- **Icons & media:** single cohesive SVG icon family. Zero pictographic emoji UI icons inside interactive controls (`button, a[href], [role="tab"], [role="menuitem"]`) unless explicitly marked `data-emoji-allowed`. Explicit aspect ratios and media fallbacks.

## 2. Microcopy
- Banned AI filler *(enforced by `check-prototype.mjs`)*: `empower your workflow`, `unlock seamless`, `effortlessly manage`, `supercharge your`, `revolutionize your`, `seamlessly streamline`, `elevate your experience`, `next-gen platform`.
- Verb-first buttons (`Save invoice`, not `Submit`/`OK`).
- Actionable errors: what failed + why + next action; preserve input.
- Empty states: explain what belongs here + one CTA (`Reset filters` for filtered-empty).

## 3. Full-Animation Choreography (Compositor-Only)

| Interaction | Class / Pattern | Timing & Easing |
| --- | --- | --- |
| Hover, press, toggle | `.proto-press` (`:active` scale) | `120–180ms` (`--motion-fast`, `--ease-standard`) |
| Dropdown, popover, tab indicator, state swap | `.proto-tab-indicator` (`translateX`), fade/translate | `200–280ms` (`--motion-base`, `--ease-enter`/`--ease-spring`) |
| Screen enter & staggered reveals | `.proto-enter`, `.proto-stagger` (`--i`, cap `450ms`) | `240–360ms` (`--motion-base`/`--motion-slow`, `--ease-enter`) |
| Modal, drawer, bottom sheet enter + exit | `.proto-modal`, `.proto-drawer`, `.proto-sheet` | `240–360ms` (`--ease-enter` / `--ease-exit`) |
| Loading skeleton & toast | `.proto-shimmer`, `.proto-toast` | `1.4s` shimmer / `150–240ms` toast slide+fade |

- Animate compositor-only properties (`transform`, `opacity`); keep routine feedback `<=400ms`, staggers `<=500ms`, and interruptible.
- Reserve `data-motion="essential"` / `role="progressbar"` for indeterminate loaders only.
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## 4. Responsive, Mobile & Theme Craft
- **Web/responsive:** `100dvh` (not bare `100vh`); `@media (hover: hover) and (pointer: fine)` hover guards; `>=16px` mobile editable inputs; `overscroll-behavior: contain` on scrollable overlays.
- **Mobile:** safe areas (`--safe-top`, `--safe-bottom`, `env(safe-area-inset-*)`); thumb-zone primary actions; bottom sheets (top radius, scrim, `overscroll-behavior: contain`); crisp `:active` press feedback; graceful wrapping.
- **Theme:** `color-scheme: light dark`, pre-paint theme init (anti-FOUC), borders/surfaces preserved under `forced-colors: active` and `prefers-reduced-transparency: reduce`.
