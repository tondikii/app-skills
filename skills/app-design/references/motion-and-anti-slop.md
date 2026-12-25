# Motion, Anti-Slop & Platform Craft

Authoritative visual craft reference for `app-design` and UI implementation (mechanical checks enforced by `check-prototype.mjs`).

## 1. Anti-Slop Visual Craft
- **Hierarchy & rhythm:** one clear focal element per viewport, consistent grid/spacing scale, deliberate density variation (compact ops/dashboards, balanced SaaS, generous editorial/mobile).
- **No card soup:** avoid nested bordered/shadowed cards; use whitespace, hairlines, or subtle surface shifts first.
- **Typography:** 1–2 font families (+ optional mono); clear size/weight steps; negative tracking only on display text (`>=1.5rem`); `tabular-nums` for numbers/prices/tables.
- **Color, shadows & icons:** one dominant primary accent; semantic colors reserved for state; avoid gratuitous gradients/glows/glassmorphism; borders for static controls, elevation shadows only for floating overlays. One icon family, no emoji UI icons, explicit aspect ratios + intentional media fallbacks.

## 2. Microcopy
- No AI filler (`Empower your workflow`, `Unlock seamless`, `Effortlessly manage`, `Supercharge your`).
- Verb-first buttons (`Save invoice`, not `Submit`/`OK`).
- Actionable errors: what failed + why (when safe) + next action; preserve user input.
- Empty states: explain what belongs here + one primary CTA (`Reset filters` for filtered-empty).

## 3. Motion Tokens & Rules

| Token | Suggested range | Use |
| --- | --- | --- |
| `duration-fast` | `120ms`–`180ms` | Hover, press, toggle, tooltip |
| `duration-base` | `200ms`–`280ms` | Dropdown, popover, tab, state swap |
| `duration-slow` | `300ms`–`400ms` | Modal/drawer enter, route transition |
| `easing-standard` / `enter` / `exit` | `(0.2,0,0,1)` / `(0,0,0.2,1)` / `(0.4,0,1,1)` | In-view / entering / exiting (faster) |

- Animate compositor-only properties (`transform`, `opacity`); keep routine feedback `<= 400ms`, stagger sequences `<= 500ms`, and interruptible. Run mobile gesture/scroll animations on the UI thread (with optional haptics).
- Reserve `data-motion="essential"` / `role="progressbar"` strictly for indeterminate loading indicators.
- Mandatory global guard (plus OS preference checks for JS/mobile):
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

## 4. Responsive & Dark-Mode Craft
- Full-height mobile layouts use `100dvh` (not bare `100vh`).
- Guard hover rules with `@media (hover: hover) and (pointer: fine)`.
- Mobile editable inputs/textareas `>= 16px` (`1rem`) to prevent iOS Safari zoom.
- `overscroll-behavior: contain` on scrollable modals/drawers; container queries for embedded widgets.
- Declare `color-scheme: light dark`, apply saved theme before first paint (anti-FOUC), and preserve borders/surfaces under `forced-colors: active` and `prefers-reduced-transparency: reduce`.
