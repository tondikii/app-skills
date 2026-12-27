---
name: project-design-system
description: Use when implementing or modifying any UI screen, component, token, layout, motion rule, or interactive state in a project with root DESIGN.md.
---

# Project Design System

Root `DESIGN.md` is the token/component handoff; links open `docs/design/prototype/index.html` (or `web.html`/`mobile.html`) and modular `screens/`.

1. **Tokens only:** use CSS/Tailwind/JSON tokens from `DESIGN.md` — no ad-hoc hex, font-size, shadow, or duration literals.
2. **Reuse & locked controls:** check `CMP-*` in `DESIGN.md` and `components/ui/` first. On web, no raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, or clipped menus.
3. **States & craft:** cover populated, loading, empty, filtered-empty, error; anti-slop, `prefers-reduced-motion: reduce`, `100dvh`, `>=16px` mobile inputs, `44x44` targets.
4. **Parity & check:** compare captures beside prototype PNGs in 1 parallel batch (`node docs/design/prototype/check-prototype.mjs --link="docs/design/prototype/<entry>.html?screen=..." --viewport=<desktop|mobile>`). Cite approved `SCR/CMP` and state, matching viewport evidence, keyboard and WCAG checks.
5. **Chained token lint:** after editing `DESIGN.md`, chain `npx @google/design.md@0.5.0 lint DESIGN.md && node docs/design/prototype/check-prototype.mjs --no-screenshots --link=...`.
