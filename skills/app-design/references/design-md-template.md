# DESIGN.md Template (Google DESIGN.md format + app-skills sections)

Write root `DESIGN.md`. YAML front matter holds normative tokens; prose explains why. Validate with `npx --yes @google/design.md@0.5.0 lint DESIGN.md`. Token references use `{path.to.token}`.

````markdown
---
name: <Project Name>
colors:            # light theme base; define dark overrides under colors-dark with the same keys
  primary: "#..."
  on-primary: "#..."
  secondary: "#..."
  tertiary: "#..."      # the single accent; interactive emphasis only
  neutral: "#..."       # canvas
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
  neutral: "#..."
  surface: "#..."
  on-surface: "#..."
  muted: "#..."
  border: "#..."
typography:
  display: { fontFamily: "<UI font>", fontSize: 2.25rem, fontWeight: 700, lineHeight: 1.15, letterSpacing: -0.02em }
  h1: { fontFamily: "<UI font>", fontSize: 1.75rem, fontWeight: 700, lineHeight: 1.2 }
  h2: { fontFamily: "<UI font>", fontSize: 1.25rem, fontWeight: 600, lineHeight: 1.3 }
  body-md: { fontFamily: "<UI font>", fontSize: 1rem, fontWeight: 400, lineHeight: 1.5 }
  caption: { fontFamily: "<UI font>", fontSize: 0.8125rem, fontWeight: 400, lineHeight: 1.4 }
  mono: { fontFamily: "<Mono font>", fontSize: 0.875rem, fontWeight: 400, lineHeight: 1.5 }
rounded: { sm: 4px, md: 8px, lg: 12px, full: 9999px }
spacing: { xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px }
components:
  button-primary: { background: "{colors.primary}", color: "{colors.on-primary}", radius: "{rounded.md}", height: 44px }
  input: { background: "{colors.surface}", border: "{colors.border}", radius: "{rounded.md}", height: 44px }
  card: { background: "{colors.surface}", radius: "{rounded.lg}", padding: "{spacing.md}" }
---

## Overview
<aesthetic direction, mood, 2-3 reference products (see docs/design/references/direction.md), density, theme (light/dark/both).>

## Colors
<Role of each token. Accent budget <= 10% of area. Contrast pairs verified AA.>

## Typography
<Voice, scale usage, tabular-nums for numbers, tracking rules.>

## Layout
<Grid, spacing rhythm 4/8, max content width, nav chrome (sidebar | top-nav | bottom tabs), breakpoints.>

## Elevation
<Surface layering; borders for controls, shadows only for floating overlays; z-index scale.>

## Shapes
<Radius usage per component class; icon set and stroke.>

## Components
<Variants and states per component class (default, hover, focus, disabled, loading, error).>

## Do's and Don'ts
- Do: <...>
- Don't: <...> (include project bans: gradient-purple default, card-in-card, ...)

## Layout Archetypes (per `SCR-*`)
| SCR | Archetype (list+detail, form page, dashboard, ...) | Primary region | Key `CMP-*` |
|---|---|---|---|

## Component Reuse Matrix (`CMP-*`)
| CMP | Name | Layer (`ui` or `shared`) | Used by `SCR-*` | Variants/states |
|---|---|---|---|---|

## Complex Controls Contract
<One row per control present in FLOWS.md; see complex-controls-checklist.md. Locked library from ARCHITECTURE.md.>
| Control | Library | Open/search/empty/disabled/error behavior | Keyboard | Touch/overflow |
|---|---|---|---|---|

## Reference Realization Matrix
| Ref ID | Trait / Pattern | `DESIGN.md` Token or Section | Target `SCR-*` / `CMP-*` | Fidelity Check |
|---|---|---|---|---|
| `R1` | `<e.g., borderless tonal KPI tiles>` | `{colors.surface}`, `## Elevation` | `SCR-01` / `CMP-02` | `<side-by-side visual check>` |

## Feedback & A11y
<Toasts vs inline errors, destructive confirm vs undo, focus ring, focus order, reduced motion, touch target >= 44px, WCAG AA, microcopy tone.>
````

Rules: every `CMP-*`/`SCR-*` ID matches `FLOWS.md`; no lorem; light AND dark tokens complete when theme includes both; component tokens reference color/rounded/spacing tokens instead of repeating values.
