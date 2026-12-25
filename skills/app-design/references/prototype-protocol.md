# Interactive prototype and verification

## Build

After reference selection, build one `docs/design/prototype/index.html` with plain HTML/CSS/JS, shared components, exported `tokens.css` and shared simulated data. Use the product's copy and identity. Adapt approved structural and visual patterns. Keep production primitive choices in `ARCHITECTURE.md` and ordered flows and state inventory in `FLOWS.md`.

Every scoped screen must be reachable and every scoped flow runnable through the UI. Wire relevant controls, navigation, overlay dismissal, Back behavior, form validation, confirmation and recovery. Provide realistic populated, empty, loading and error states where inventoried. Use a common deep-link form `index.html?screen=SCR-01&state=populated&theme=light`. Link overlay and recovery views the same way. Set the rendered root's `data-screen`, `data-state` and `data-theme` once the linked view is ready. Document direct links, selected-reference patterns and production component reuse in `DESIGN.md`.

## Check and capture

Copy [check-prototype.mjs](check-prototype.mjs) into `docs/design/prototype/`. Install `playwright`, `@axe-core/playwright` and `@google/design.md@0.5.0` as project dev dependencies and install Chromium with `npx playwright install chromium`. Fill in the capture list and Playwright interaction cases in that script from the scope. Run it from project root:

```sh
node docs/design/prototype/check-prototype.mjs
```

The script lints DESIGN.md, exercises the interaction cases, runs axe, fails on `console.error`/failed requests/horizontal overflow/broken images/unguarded motion under `prefers-reduced-motion: reduce`, and generates PNGs. Each visible enabled button or link in a capture needs a `controls` case with a unique selector, its starting capture and an `effect(page)` assertion. The checker clicks it in a fresh context and requires an observable DOM, URL, storage, popup or download change. Add captures for overlay and other states whose controls need checking; controls in uncaptured states are not checked. Test every scoped FLW through the UI, including actual state changes and recovery. Check both desktop (1440×900) and phone (390×844), plus optional `tablet` (768×1024), and scoped themes. Capture the default view for each screen, plus representative samples of the other viewport, theme and opened overlays. Native mobile defaults to phone. Canonical filenames are `docs/design/screens/<SCR>-<viewport>-<theme>.png` with `desktop`, `tablet`, or `mobile` as viewport. Keep the default view in its canonical file. Set `canonical: true` in its capture case when the default state is something other than `populated`. Give supplemental state captures the suffix `--<state>` before `.png`.

For additional parity views use the same script with a quoted deep link and viewport. Pass `--only=<comma-separated PNG names>` during critique to refresh existing capture cases while running all checks.

```sh
node docs/design/prototype/check-prototype.mjs --link="docs/design/prototype/index.html?screen=SCR-01&state=error&theme=dark" --viewport=mobile
```

## Review the evidence

Open captures beside the chosen reference PNGs. Check layout, navigation, visual hierarchy, typography, density and each adopted pattern against the screen's needs. Check WCAG 2.2 AA with axe and manual review. Verify contrast, visible and unobscured focus, focus order, keyboard operation, 44×44 CSS px touch targets, reflow and reduced motion. For overlays check initial focus, Escape, focus containment for modals, return focus, layering and clipping on mobile. Verify text wrapping and that loading, empty and error states communicate the next action.

Use at most two critique rounds. Fix specific defects and refresh only changed captures. Optionally use pinned `npx --yes impeccable@4.13.20 detect docs/design/prototype/` for diagnosis. If image viewing is unavailable, report DOM and metric evidence and identify visual review as pending.


## Craft and complex controls

Review type hierarchy, restrained accents, consistent spacing, tonal separation, accessible contrast and focus, actionable states, numeric formatting, and overlays at both viewports. Apply [motion-and-anti-slop.md](motion-and-anti-slop.md) for visual/microcopy anti-slop rules, compositor-only motion tokens, `prefers-reduced-motion`, `100dvh`, sticky-hover guards, and dark-mode anti-FOUC.

For complex controls document selection, validation and recovery; keyboard navigation, Escape and focus return; layering, scrolling and mobile touch behavior. Dialogs need focus containment and restoration; forms need labels and inline errors; pickers and menus need usable open states. Use the primitives locked in ARCHITECTURE.md.
