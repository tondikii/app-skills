# DESIGN.md Template (Google DESIGN.md + app-skills extensions)

Write root `DESIGN.md`. YAML holds normative tokens (`{path.to.token}`); validate via `npx @google/design.md@0.5.0 lint DESIGN.md`. `export-tokens.mjs` reads `colors-dark`, `motion`, `elevation`, `z-index`, `breakpoints` extensions and outputs CSS, `--tailwind`, or `--json` (`token-like-ignored`/`orphaned-tokens` warnings expected). Craft: [motion-and-anti-slop.md](motion-and-anti-slop.md).

````markdown
---
name: <Project Name>
colors:            # light base; mirror keys under colors-dark when dark mode is scoped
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
<Selected style archetype & blend breakdown (e.g., 70% Linear + 30% Notion — roles of each), product tone from PRD, density/data complexity from SPEC, locked palette rationale & contrast mode (light/dark), type voice, surface/elevation character, motion feel, and any explicit user brand constraints.>

## User-Provided References
*None — model-native direction.* *(Or replace with the table below when the user supplies references.)*

| Source | Modality & intent | Adopt | Avoid / Adapt | Target `SCR`/`CMP`/tokens |
|---|---|---|---|---|
| `<path or URL>` | `<image/video/web/design/notes>` | `<principles>` | `<what to adapt/avoid>` | `<IDs or tokens>` |

## Colors
<Token roles + verified WCAG 2.2 AA contrast pairs.>

## Typography, Layout, Elevation & Shapes
<Scale/tabular-nums; grid/max-width/nav chrome; static borders vs overlay shadows; radius & icon family.>

## Components
<Variants and states: default, hover, focus, disabled, loading, error.>

## Design handoff
| Surface & module | Decision & layout | `SCR-*` / `FLW-*` / `CMP-*` | Prototype views | Architecture reuse |
|---|---|---|---|---|
| `web (screens/SCR-01.js)` | Key layout, density & interaction decisions | IDs | [Default](docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light) | Primitive / owner |

### Complex controls
| Control / CMP | Non-visual behavior | Keyboard & focus | Mobile adaptation | Prototype state |
|---|---|---|---|---|
| <Control> | Selection/validation/recovery | Open/nav/Escape/return | Touch target/scroll/overlay | <Deep link> |

## Feedback & A11y
<Toasts vs inline errors, confirm vs undo, focus ring, motion + reduced motion, 44px touch targets, microcopy tone.>
````

Rules: every `CMP-*`/`SCR-*` matches `FLOWS.md`; zero lorem; complete light + dark tokens when both are scoped; component tokens reference base tokens.
