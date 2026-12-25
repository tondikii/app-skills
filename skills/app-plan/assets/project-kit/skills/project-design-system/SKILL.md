---
name: project-design-system
description: Enforce the project visual system defined in root DESIGN.md, prototype reference screenshots, locked UI controls, and accessibility checks.
---

# Project Design System

Root `DESIGN.md` defines the design handoff. Task deep links open states in `docs/design/prototype/index.html`.

## Rules

1. **Tokens only**: use CSS variables / Tailwind theme tokens generated from `DESIGN.md` (colors, spacing, typography, `motion`, `elevation`, `z-index`, `breakpoints`). Never invent ad-hoc hex colors, font sizes, shadows, or durations outside project tokens.
2. **Reuse before creating**: check the `CMP-*` design handoff in `DESIGN.md` and existing `components/ui/` + `components/shared/` before writing a new component.
3. **Locked controls**: follow the Complex Controls Contract in `DESIGN.md` and `docs/ARCHITECTURE.md`. On web, never use raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, or clipped non-portaled menus.
4. **States**: implement populated, loading, empty (actionable), filtered-empty, and error states for every screen that renders async or list data.
5. **Anti-slop & platform craft**: avoid nested card soup, gratuitous gradients/glassmorphism, emoji UI icons, and generic AI filler copy. Use actionable error messages and verb-first button labels. Use `100dvh`, `@media (hover: hover)` guards, `>=16px` mobile inputs, and anti-FOUC theme initialization.
6. **Motion & reduced motion**: animate compositor-only properties (`transform`, `opacity`), keep routine transitions ≤ 400ms, and enforce `@media (prefers-reduced-motion: reduce)` (and OS reduced-motion checks on mobile).
7. **Visual parity**. Follow the task deep links. Compare images at the same screen, viewport and theme and verify states by interacting with the prototype. For an unsampled view run `node docs/design/prototype/check-prototype.mjs --link="<task deep link from the project root>" --viewport=<desktop|tablet|mobile>`.
8. **Quality**. Compare layout, hierarchy, typography and density. Verify WCAG 2.2 AA, 44×44 CSS px touch targets and keyboard/overlay behavior.
9. **Token lint**: if `DESIGN.md` changes, re-run `npx --yes @google/design.md@0.5.0 lint DESIGN.md`.
