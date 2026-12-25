# DESIGN.md Template (Google DESIGN.md format + app-skills sections)

Write root `DESIGN.md`. YAML front matter holds normative tokens; prose explains why. Validate with `npx --yes @google/design.md@0.5.0 lint DESIGN.md`. Token references use `{path.to.token}`. The project exporter reads `colors-dark`, `motion`, `elevation`, `z-index`, and `breakpoints` as app-skills extensions (the upstream linter reports them as extensions). See [motion-and-anti-slop.md](motion-and-anti-slop.md) for craft and motion rules.

````markdown
---
name: <Project Name>
colors:            # light theme base; define dark overrides under colors-dark with the same keys
  primary: "#..."
  on-primary: "#..."
  secondary: "#..."
  tertiary: "#..."      # accent role chosen for this product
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
  button-primary: { background: "{colors.primary}", color: "{colors.on-primary}", radius: "{rounded.md}", height: 44px }
  input: { background: "{colors.surface}", border: "{colors.border}", radius: "{rounded.md}", height: 44px }
  card: { background: "{colors.surface}", radius: "{rounded.lg}", padding: "{spacing.md}" }
---

## Overview
<Product character, density and approved theme. Link the selected evidence in the handoff below.>

## Colors
<Role of each token. Verified WCAG 2.2 AA contrast pairs.>

## Typography
<Voice, scale usage, tabular-nums for numbers, tracking rules.>

## Layout
<Grid, product spacing, max content width, nav chrome (sidebar | top-nav | bottom tabs), breakpoints.>

## Elevation
<Surface layering; borders for static controls, elevation tokens only for floating overlays; z-index tokens.>

## Shapes
<Radius usage per component class; icon set and stroke.>

## Components
<Variants and states per component class (default, hover, focus, disabled, loading, error).>

## Design handoff
| Selected reference | Decision and target layout | `SCR-*` / `FLW-*` / `CMP-*` | Prototype views | Reuse from architecture |
|---|---|---|---|---|
| R1, link to selected evidence | Pattern adopted, project adaptation, and any pattern avoided | IDs | [Default](docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light), relevant state links | Primitive, shared component or owner |

Map every scoped screen and affected shared component. Cite an existing `direction.md` for legacy evidence when applicable. Use `FLOWS.md` for step order and state inventory and `ARCHITECTURE.md` for production primitive definitions.

### Complex controls
| Control / CMP | Behavior the screenshot cannot show | Keyboard and focus | Mobile adaptation | Prototype state |
|---|---|---|---|---|
| <Control> | <Selection, validation, recovery or dismissal> | <Open, navigate, Escape and return focus> | <Layout, touch targets, scroll and overlay handling> | <Deep link> |

## Feedback & A11y
<Toasts vs inline errors, destructive confirm vs undo, focus ring, focus order, motion tokens + reduced motion guard, touch target >= 44px, WCAG AA, microcopy tone.>
````

Rules: every `CMP-*`/`SCR-*` ID matches `FLOWS.md`; no lorem; light AND dark tokens complete when theme includes both; component tokens reference color/rounded/spacing tokens instead of repeating values.
