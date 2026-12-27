# DESIGN.md Template (Google DESIGN.md + app-skills extensions)

Write root `DESIGN.md`. YAML holds normative tokens (`{path.to.token}`); validate via `npx @google/design.md@0.5.0 lint DESIGN.md`. `export-tokens.mjs` reads `colors-dark`, `motion`, `elevation`, `z-index`, `breakpoints` extensions -> CSS, `--tailwind`, or `--json` (`token-like-ignored`/`orphaned-tokens` warnings expected). Craft: [motion-and-anti-slop.md](motion-and-anti-slop.md).

````markdown
---
name: <Project Name>
colors:            # light base; mirror under colors-dark when dark mode scoped
  primary: "#..."
  on-primary: "#..."
  secondary: "#..."
  tertiary: "#..."
  neutral: "#..."
  surface: "#..."
  on-surface: "#..."
  muted: "#..."
  border: "#..."
  success: "#..."
  warning: "#..."
  danger: "#..."
colors-dark:
  primary: "#..."
  on-primary: "#..."
  secondary: "#..."
  tertiary: "#..."
  neutral: "#..."
  surface: "#..."
  on-surface: "#..."
  muted: "#..."
  border: "#..."
  success: "#..."
  warning: "#..."
  danger: "#..."
typography:
  display: { fontFamily: "<UI font>", fontSize: 2.25rem, fontWeight: 700, lineHeight: 1.15, letterSpacing: -0.02em }
  h1: { fontFamily: "<UI font>", fontSize: 1.75rem, fontWeight: 700, lineHeight: 1.2 }
  h2: { fontFamily: "<UI font>", fontSize: 1.25rem, fontWeight: 600, lineHeight: 1.3 }
  body-md: { fontFamily: "<UI font>", fontSize: 1rem, fontWeight: 400, lineHeight: 1.5 }
  caption: { fontFamily: "<UI font>", fontSize: 0.8125rem, fontWeight: 400, lineHeight: 1.4 }
  mono: { fontFamily: "<Mono font>", fontSize: 0.875rem, fontWeight: 400, lineHeight: 1.5 }
rounded: { sm: 4px, md: 8px, lg: 12px, full: 9999px }
spacing: { xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px }
motion:
  duration-fast: 150ms
  duration-base: 240ms
  duration-slow: 360ms
  easing-standard: cubic-bezier(0.2, 0, 0, 1)
  easing-enter: cubic-bezier(0, 0, 0.2, 1)
  easing-exit: cubic-bezier(0.4, 0, 1, 1)
elevation:
  none: none
  sm: 0 1px 2px rgba(0, 0, 0, 0.06)
  md: 0 4px 12px rgba(0, 0, 0, 0.1)
  lg: 0 12px 32px rgba(0, 0, 0, 0.16)
z-index: { base: 0, dropdown: 100, sticky: 200, overlay: 300, modal: 400, toast: 500 }
breakpoints: { sm: 640px, md: 768px, lg: 1024px, xl: 1280px }
components:
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", typography: "{typography.body-md}", rounded: "{rounded.md}", height: 44px }
  input: { backgroundColor: "{colors.surface}", textColor: "{colors.on-surface}", typography: "{typography.body-md}", rounded: "{rounded.md}", height: 44px }
  card: { backgroundColor: "{colors.surface}", textColor: "{colors.on-surface}", rounded: "{rounded.lg}", padding: "{spacing.md}" }
---

## Overview
<Character, density tier, approved themes, platform surfaces.>

## Design Direction
<Archetype & blend `%` (roles), PRD tone, SPEC density, palette rationale & mode, type voice, elevation, motion feel, user brand constraints.>

## User-Provided References
*None — model-native direction.* *(Or replace with table below.)*

| Source | Modality & intent | Adopt | Avoid / Adapt | Target `SCR`/`CMP`/tokens |
|---|---|---|---|---|
| `<path/URL>` | `<image/video/notes>` | `<principles>` | `<adapt/avoid>` | `<IDs/tokens>` |

## Colors
<Token roles + verified WCAG 2.2 AA contrast pairs.>

## Typography, Layout, Elevation & Shapes
<Scale/`tabular-nums`; grid/max-width/nav; static borders vs overlay shadows; radius & icon family.>

## Components
<Variants & states: default, hover, focus, disabled, loading, error.>

## Design handoff
| Surface & module | Decision & layout | `SCR-*`/`FLW-*`/`CMP-*` | Prototype views | Architecture reuse |
|---|---|---|---|---|
| `web (screens/SCR-01.js)` | Key layout/density/interaction decisions | IDs | [Default](docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light) | Primitive/owner |

### Complex controls
| Control / CMP | Behavior | Keyboard & focus | Mobile | Prototype state |
|---|---|---|---|---|
| <Control> | Selection/validation/recovery | Open/nav/Esc/return | Target/scroll/overlay | <Deep link> |

## Feedback & A11y
<Toasts vs inline errors, confirm vs undo, focus ring, motion/reduced motion, 44px targets, microcopy.>
````

Rules: match `FLOWS.md` `CMP-*`/`SCR-*`; zero lorem; complete light+dark tokens when scoped; component tokens reference base tokens. Link core journeys to working controls, tokens and applicable loading, empty, validation, error and recovery states with expected results.
