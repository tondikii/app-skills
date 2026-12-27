---
name: ui-prototype-craft
description: Use when authoring, animating, or reviewing high-craft anti-slop HTML prototypes and UI screens alongside DESIGN.md tokens and shared components.
---

# UI Prototype Craft

## Composition & Anti-Slop
- One focal hierarchy per viewport; favor whitespace and hairline dividers over nested card-in-card soup.
- Use `tabular-nums` for metrics, dates, and IDs; keep density intentional and aligned to the locked archetype.
- Single cohesive SVG icon family — zero pictographic emoji UI icons unless marked `data-emoji-allowed`.
- Domain-authentic copy only; zero lorem ipsum, `TODO`/`TBD`, or AI cliché phrases.

## Motion Choreography
- Animate compositor-only properties (`transform`, `opacity`).
- Screen enters via `.proto-enter`; cap staggers (`.proto-stagger` `--i`) at `<= 500ms`.
- Wire enter+exit transitions on modals, drawers, sheets, sliding tab indicators, `:active` press feedback (`.proto-press`), skeleton shimmer (`.proto-shimmer`), and toasts.
- Guard all non-essential motion with `@media (prefers-reduced-motion: reduce)`.

## Modular Prototype & Self-Review
- Consume `tokens.css` variables and `window.PROTO.ui` primitives (`renderState`, `openOverlay`, `createSelect`, `createTabs`, `showToast`).
- Self-review Core PNGs via `check-prototype.mjs --screenshots=core --fast-probe`; fix in `<= 2` rounds with `--only=...`.
- Compose cleanly with `project-design-system` and any installed external design skills.
