---
name: project-design-system
description: Use when implementing or modifying any UI screen, component, token, layout, motion rule, or interactive state in a project with root DESIGN.md.
---

# Project Design System

Root `DESIGN.md` is the authoritative token and component handoff; task deep links open states in `docs/design/prototype/index.html`.

1. **Tokens only:** use generated CSS/Tailwind tokens from `DESIGN.md` (colors, spacing, type, motion, elevation, z-index, breakpoints) — no ad-hoc hex, font-size, shadow, or duration literals.
2. **Reuse & locked controls:** check `CMP-*` in `DESIGN.md` and `components/ui/` before creating primitives. On web, never use raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, or clipped non-portaled menus.
3. **States & craft:** cover populated, loading, empty (actionable), filtered-empty, and error states. Follow `DESIGN.md` anti-slop, motion (`prefers-reduced-motion: reduce`), `100dvh`, `>=16px` mobile inputs, and `44x44` touch targets.
4. **Parity & check:** compare real screenshots beside linked prototype PNGs at matching viewport/theme/state (`node docs/design/prototype/check-prototype.mjs --link="docs/design/prototype/index.html?screen=..." --viewport=<desktop|mobile>`). Verify WCAG 2.2 AA and keyboard/overlay behavior.
5. **Token lint:** after editing `DESIGN.md`, run `npx --yes @google/design.md@0.5.0 lint DESIGN.md`.
