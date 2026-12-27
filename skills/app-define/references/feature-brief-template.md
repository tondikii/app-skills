# Feature Brief — `docs/changes/<NNN>-<slug>.md`

```markdown
# <NNN> <Feature title>
- **Status**: draft | approved | shipped (M<n>)
- **Problem / why now**: <2-3 sentences>
- **Users affected**: <roles>
- **New UI?**: yes | no  (yes -> app-design delta for the listed `SCR-*`)

## Requirements (delta)
- `FR-<next>`: Given <state> When <action> Then <observable result>. (add/change/remove)
- `BR-<next>`: <rule> (if any)
- `NFR-<next>`: <measurable target> (if any)

## Impact
- Screens: `SCR-*` added/changed
- Flows: `FLW-*` added/changed
- Data / API: entities or endpoints touched; migration needed? yes/no
- Architecture: <affected stack, boundaries or standards; cite existing sections and identify any scoped change for planning>
- ADR needed? <title or none>

## Non-goals
- <explicitly out of scope>

## Acceptance
- <initial state, changed behavior and observable result for each FR and affected regression>

## Back-sync (done when shipped)
- [ ] `docs/SPEC.md` updated with the delta IDs
- [ ] `docs/FLOWS.md` / `DESIGN.md` updated if UI changed
- [ ] `README.md` Features list updated
```

Use existing IDs for affected requirements and allocate new ones after the highest IDs in the current specification and existing briefs. Cite the existing specification sections. Set `active_change` to this brief and link it from its milestone.
