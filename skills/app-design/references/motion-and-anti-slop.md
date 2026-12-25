# Motion, Anti-Slop & Platform Craft

Use alongside [prototype-protocol.md](prototype-protocol.md) and root [DESIGN.md](design-md-template.md) during `app-design` and UI implementation.

## 1. Anti-Slop Visual Craft

- **Layout & rhythm:** Establish one focal element per viewport with clear visual weight. Align items to a consistent grid and spacing scale. Vary section density deliberately instead of repeating identical card grids.
- **No card soup:** Avoid nesting bordered/shadowed cards inside cards. Separate grouped content with whitespace, hairline dividers, or subtle surface contrast first.
- **Typography & hierarchy:** Limit to 1–2 typeface families (plus optional monospace for codes/numbers). Pair clear size/weight steps rather than slight 1–2px shifts. Use negative tracking only on large display text (`>= 1.5rem`) and `tabular-nums` for aligned numbers, prices, and tables.
- **Color, gradient & shadow budget:** Keep one dominant primary accent; reserve semantic colors (`success`/`warning`/`danger`) for state. Avoid gratuitous gradients, neon glows, and decorative glassmorphism. Use borders for static controls and elevation shadows only for floating overlays (menus, popovers, dialogs, toasts).
- **Icons & media:** Use one cohesive icon family with consistent stroke weight and optical size. Never use emojis as UI icons. Provide explicit aspect ratios and intentional fallbacks (initials/monograms, structured empty graphics) for missing media.
- **Density profiles:** Match spacing to product type — compact for data-dense ops/dashboards, balanced for SaaS forms, generous for editorial/marketing and touch-first mobile lists.

## 2. UX Writing & Microcopy Anti-Slop

- **Cut AI filler:** Avoid vague marketing slogans such as *"Empower your workflow"*, *"Unlock seamless..."*, *"Effortlessly manage..."*, or *"Supercharge your..."*. Name the concrete user action and outcome.
- **Button labels:** Start with a clear verb (`Save invoice`, `Archive project`, `Retry sync`) rather than ambiguous labels (`Submit`, `OK`, `Yes`).
- **Actionable errors:** State *(1) what failed*, *(2) why when safe to share*, and *(3) what the user can do next* — preserve user input on recoverable failures.
- **Empty states:** Explain what belongs here and provide one primary CTA (or a `Reset filters` action for filtered-empty views).
- **Consistent tone:** Match the product's voice and keep terminology identical across navigation, buttons, confirmations, and documentation.

## 3. Motion & Micro-Interaction Engineering

### Token Mapping
Define normative motion tokens in `DESIGN.md` front matter and export them with `export-tokens.mjs`:

| Token | Suggested range | Use |
| --- | --- | --- |
| `duration-fast` | `120ms`–`180ms` | Hover, press feedback, toggle, small tooltip |
| `duration-base` | `200ms`–`280ms` | Dropdown, popover, tab indicator, state swap |
| `duration-slow` | `300ms`–`400ms` | Modal/drawer enter, route or layout transition |
| `easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` | In-view state changes |
| `easing-enter` | `cubic-bezier(0, 0, 0.2, 1)` | Elements entering the viewport |
| `easing-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Elements leaving the viewport (faster than enter) |

### Engineering Rules
- **Compositor-only properties:** Animate `transform` and `opacity` (and `clip-path` only when measured smooth). Do not animate `width`, `height`, `top`, `left`, `margin`, `padding`, or heavy `filter`/`blur` transitions.
- **Non-blocking & restrained:** Keep routine UI feedback ≤ 400ms. Cap staggered list entrances so total sequence finishes within ~500ms, and skip stagger on repeated filter/pagination updates.
- **Interruptible:** Prefer CSS transitions, springs, or cancellable animations so rapid user interactions never stall or queue behind an old transition.
- **Web transitions:** Use CSS transitions for micro-interactions and the View Transitions API for stateful route/list swaps where supported, with progressive fallback.
- **Mobile 60/120fps:** Run gesture-driven and scroll-linked animations on the UI thread (e.g., Reanimated worklets, Flutter implicit/explicit animations) rather than the JS bridge. Pair key physical confirmations (toggle, delete confirm, error shake) with subtle, optional haptics.
- **Essential motion marker:** Reserve `data-motion="essential"` (or `role="progressbar"`) strictly for indeterminate loading indicators that convey active work.

### Mandatory Reduced-Motion Guard
Include a global guard wherever CSS transitions or animations exist (`check-prototype.mjs` validates this under `prefers-reduced-motion: reduce`):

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

For JS/mobile animations, read the OS/browser reduced-motion preference (`matchMedia('(prefers-reduced-motion: reduce)')`, `AccessibilityInfo.isReduceMotionEnabled`, `MediaQuery.disableAnimations`) and switch to instant or subtle opacity crossfades.

## 4. Responsive, Cross-Browser & Dark-Mode Craft

- **Viewport units:** Use `100dvh` (with `100vh` fallback if needed) instead of bare `100vh` on full-height mobile layouts so browser address bars and soft keyboards do not clip actions.
- **Hover & pointer hygiene:** Guard hover-only styles with `@media (hover: hover) and (pointer: fine)` to prevent sticky hover states on touch devices.
- **iOS form zoom guard:** Keep editable `<input>`, `<textarea>`, and trigger text `>= 16px` (`1rem`) on mobile viewports so iOS Safari does not auto-zoom on focus.
- **Scroll & container resilience:** Set `overscroll-behavior: contain` on scrollable drawers/modals. Prefer container queries for reusable widgets embedded in variable-width regions.
- **Dark-mode & anti-FOUC:** Declare `color-scheme: light dark` (or match the active theme on `<html>`) so native scrollbars and system controls match. Apply the saved theme attribute in a minimal inline script before first paint to avoid light/dark flash on reload.
- **High-contrast & transparency:** Keep borders/focus indicators visible under `forced-colors: active` and preserve readable surfaces when `prefers-reduced-transparency: reduce` is enabled.
