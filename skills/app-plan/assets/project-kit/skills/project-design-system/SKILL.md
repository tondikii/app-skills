---
name: project-design-system
description: Enforce the project visual system defined in root DESIGN.md, prototype reference screenshots, locked UI controls, and deterministic anti-slop checks.
---

# Project Design System

Single source of truth: root `DESIGN.md` and reference screenshots in `docs/design/screens/`.

## Rules

1. **Tokens only**: use CSS variables / Tailwind theme tokens generated from `DESIGN.md`. Never invent ad-hoc hex colors, font sizes, or spacing off the 4/8 scale.
2. **Reuse before creating**: check the `CMP-*` reuse matrix in `DESIGN.md` and existing `components/ui/` + `components/shared/` before writing a new component.
3. **Locked controls**: follow the Complex Controls Contract in `DESIGN.md` and `docs/ARCHITECTURE.md`. On web, never use raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, or clipped non-portaled menus.
4. **States**: implement populated, loading, empty (actionable), filtered-empty, and error states for every screen that renders async or list data.
5. **Visual parity**: compare rendered app screenshots (desktop 1440x900 and mobile 390x844, light and dark if scoped) against `docs/design/screens/<SCR>-*.png`. Open both images before judging.
6. **Deterministic check**: run `npx --yes impeccable@4.13.20 detect src/` (`detect` only, never `install`) and fix high findings.
7. **Token lint**: if `DESIGN.md` changes, re-run `npx --yes @google/design.md@0.5.0 lint DESIGN.md`.
