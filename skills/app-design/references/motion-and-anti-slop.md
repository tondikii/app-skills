# Motion, Anti-Slop & Platform Craft

Craft invariants for `app-design` and UI implementation (enforced by `check-prototype.mjs`). They guard usability while keeping palette mood, type voice, surface character, and aesthetic personality open to the model and product.

## 1. Visual Craft Invariants
- **Hierarchy & rhythm:** one clear focal element per viewport, consistent grid/spacing, deliberate density (compact ops, balanced SaaS, generous editorial/mobile).
- **No card soup:** avoid nested bordered/shadowed cards; prefer whitespace, hairlines, or subtle surface shifts.
- **Typography:** 1–2 families (+ optional mono); clear scale/weight steps; negative tracking only on display text (`>=1.5rem`); `tabular-nums` for numbers/prices/tables.
- **Color, surface & icons:** disciplined accent + semantic state colors. Expressive color, type, or surface character is welcome when gradients/glows/translucency preserve contrast and focal hierarchy. Borders for static controls; shadows for overlays. One icon family, no emoji UI icons, explicit aspect ratios, media fallbacks.

## 2. Microcopy
- No AI filler (`Empower your workflow`, `Unlock seamless`, `Effortlessly manage`, `Supercharge your`).
- Verb-first buttons (`Save invoice`, not `Submit`/`OK`).
- Actionable errors: what failed + why + next action; preserve input.
- Empty states: explain what belongs here + one CTA (`Reset filters` for filtered-empty).

## 3. Motion Tokens & Rules

| Token | Suggested range | Use |
| --- | --- | --- |
| `duration-fast` | `120–180ms` | Hover, press, toggle, tooltip |
| `duration-base` | `200–280ms` | Dropdown, popover, tab, state swap |
| `duration-slow` | `300–400ms` | Modal/drawer/sheet enter, route transition |
| `easing-standard`/`enter`/`exit` | `(0.2,0,0,1)` / `(0,0,0.2,1)` / `(0.4,0,1,1)` | In-view / entering / exiting |

- Compositor-only (`transform`, `opacity`); routine feedback `<=400ms`, staggers `<=500ms`, interruptible. Mobile gestures on UI thread.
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
- **Web/responsive:** `100dvh` (not bare `100vh`); `@media (hover: hover) and (pointer: fine)` hover guards; `>=16px` mobile editable inputs; `overscroll-behavior: contain` on scrollable overlays; container queries for embedded widgets.
- **Mobile:** safe areas (`--safe-top`, `--safe-bottom`, `env(safe-area-inset-*)`); thumb-zone primary actions; bottom sheets (top radius, drag handle, scrim, `overscroll-behavior: contain`); crisp `:active` press feedback; graceful wrapping at larger text scales.
- **Theme:** `color-scheme: light dark`, pre-paint theme init (anti-FOUC), borders/surfaces preserved under `forced-colors: active` and `prefers-reduced-transparency: reduce`.
