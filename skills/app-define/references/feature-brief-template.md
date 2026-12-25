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
- <test names or checks that prove each FR>

## Back-sync (done when shipped)
- [ ] `docs/SPEC.md` updated with the delta IDs
- [ ] `docs/FLOWS.md` / `DESIGN.md` updated if UI changed
- [ ] `README.md` Features list updated
```

ID numbering continues from the highest ID already in `docs/SPEC.md`.
