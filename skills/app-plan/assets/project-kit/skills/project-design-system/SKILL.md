---
name: project-design-system
description: Enforce the project visual system defined in root DESIGN.md, prototype reference screenshots, locked UI controls, and accessibility checks.
---

# Project Design System

Root `DESIGN.md` defines the design handoff. Task deep links open states in `docs/design/prototype/index.html`.

## Rules

1. **Tokens only**: use CSS variables / Tailwind theme tokens generated from `DESIGN.md`. Never invent ad-hoc hex colors, font sizes, or spacing outside the project tokens.
2. **Reuse before creating**: check the `CMP-*` design handoff in `DESIGN.md` and existing `components/ui/` + `components/shared/` before writing a new component.
3. **Locked controls**: follow the Complex Controls Contract in `DESIGN.md` and `docs/ARCHITECTURE.md`. On web, never use raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, or clipped non-portaled menus.
4. **States**: implement populated, loading, empty (actionable), filtered-empty, and error states for every screen that renders async or list data.
5. **Visual parity**. Follow the task deep links. Compare images at the same screen, viewport and theme and verify states by interacting with the prototype. For an unsampled view run `node docs/design/prototype/check-prototype.mjs --link="<task deep link from the project root>" --viewport=<desktop|mobile>`.
6. **Quality**. Compare layout, hierarchy, typography and density. Verify WCAG 2.2 AA, 44×44 CSS px touch targets and keyboard/overlay behavior.
7. **Token lint**: if `DESIGN.md` changes, re-run `npx --yes @google/design.md@0.5.0 lint DESIGN.md`.
