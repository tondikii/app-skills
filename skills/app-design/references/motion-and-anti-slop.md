# Motion, Anti-Slop & Platform Craft

Choreography and anti-slop guardrails for `app-design` & UI builds (enforced by `check-prototype.mjs`).

## 1. Anti-Slop Invariants
- **Hierarchy:** one focal element/viewport, consistent grid/spacing, density matching locked archetype.
- **No card soup:** avoid nested bordered/shadowed cards; use whitespace, hairlines, or subtle surface shifts.
- **No AI clichés:** no unmotivated purple-indigo gradients, fake KPI bento grids, or badge clutter.
- **Typography:** 1–2 families (+ optional mono); negative tracking only on display (`>=1.5rem`); `tabular-nums` for numbers, prices, dates, IDs.
- **Icons & media:** single cohesive SVG family; zero pictographic emoji inside interactive controls (`button, a[href], [role="tab"], [role="menuitem"]`) unless `data-emoji-allowed`. Explicit aspect ratios + fallbacks.

## 2. Microcopy
- Banned AI filler *(enforced)*: `empower your workflow`, `unlock seamless`, `effortlessly manage`, `supercharge your`, `revolutionize your`, `seamlessly streamline`, `elevate your experience`, `next-gen platform`.
- Verb-first buttons (`Save invoice`, not `Submit`/`OK`). Actionable errors (what + why + next action; preserve input). Empty states explain purpose + 1 CTA (`Reset filters` for filtered-empty).

## 3. Compositor-Only Motion Choreography

| Interaction | Class / Pattern | Timing & Easing |
| --- | --- | --- |
| Hover, press, toggle | `.proto-press` (`:active` scale) | `120–180ms` (`--motion-fast`, `--ease-standard`) |
| Dropdown, popover, tab indicator, state swap | `.proto-tab-indicator` (`translateX`), fade/translate | `200–280ms` (`--motion-base`, `--ease-enter`/`--ease-spring`) |
| Screen enter & staggered reveals | `.proto-enter`, `.proto-stagger` (`--i`, cap `450ms`) | `240–360ms` (`--motion-base`/`--motion-slow`, `--ease-enter`) |
| Modal, drawer, bottom sheet enter/exit | `.proto-modal`, `.proto-drawer`, `.proto-sheet` | `240–360ms` (`--ease-enter`/`--ease-exit`) |
| Skeleton & toast | `.proto-shimmer`, `.proto-toast` | `1.4s` shimmer / `150–240ms` slide+fade |

Animate `transform`/`opacity` only; routine feedback `<=400ms`, staggers `<=500ms`, interruptible. Reserve `data-motion="essential"`/`role="progressbar"` for indeterminate loaders only.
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
- **Web:** `100dvh`, `@media (hover: hover) and (pointer: fine)` hover guards, `>=16px` mobile inputs, `overscroll-behavior: contain` on scrollable overlays.
- **Mobile:** `--safe-top`/`--safe-bottom` (`env(safe-area-inset-*)`), thumb-zone CTAs, bottom sheets (`overscroll-behavior: contain`), crisp `:active` feedback, graceful wrapping.
- **Theme:** `color-scheme: light dark`, pre-paint init (anti-FOUC), borders/surfaces preserved under `forced-colors: active` and `prefers-reduced-transparency: reduce`.
