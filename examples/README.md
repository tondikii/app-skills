# Real Showcase Index (`examples/`)

To keep the `app-skills` repository lightweight and fast to install, full showcase applications live in separate repositories rather than inside this repo.

## Reference Showcase
- **Repository:** [`tondikii/app-skills-showcase-pantry`](https://github.com/tondikii/app-skills-showcase-pantry)
- **Scenario:** `web-mvp` (built end-to-end with `app-skills` v2)
- **Status:** External showcase repository (linked for inspection and grading).

## Gate & Exit Gate Artifact Checklist
When reviewing or verifying a showcase repo, confirm each gate's artifacts exist on disk:

### Gate 1 — Scope (`app-define`)
- [ ] `docs/PRD.md` (vision, personas, archetype, V1 capabilities, non-goals)
- [ ] `docs/SPEC.md` (entities, `BR-*`, Given/When/Then `FR-*`, access matrix, `NFR-*`)

### Gate 2 — Architecture + Design (`app-architect` + `app-design`)
- [ ] `docs/ARCHITECTURE.md` (stack, persistence seam, folder tree, `ADR-*`, Wave 0 checks)
- [ ] `docs/FLOWS.md` (nav map, `SCR-*`, `FLW-*`, E2E matrix)
- [ ] `DESIGN.md` (tokens, component lock, visual system)
- [ ] `docs/design/prototype/*.html` and `docs/design/screens/*.png`

### Gate 3 — Plan (`app-plan`)
- [ ] `docs/tasks/INDEX.md` and `docs/tasks/M*.md`
- [ ] `AGENTS.md`, `README.md`, and `.github/workflows/ci.yml`
- [ ] `.agents/workflow-state.json` and `.agents/decisions.md`

### Exit Gate — Verified Build (`app-execute`)
- [ ] Unit/integration tests passing and E2E tests (Playwright + axe) committed
- [ ] Clean git history on feature branches merged without committing secrets (`.env`)

## Inspecting Git History & Branches
```bash
git clone https://github.com/tondikii/app-skills-showcase-pantry.git
cd app-skills-showcase-pantry
git log --graph --oneline --decorate -n 25
git branch -a
```

## Automated Grading Commands
Run from inside the cloned showcase repo (pointing to your local `app-skills` checkout):

```bash
# 1. State, ID, link, ADR, and lockfile integrity
node /path/to/app-skills/skills/app-workflow/scripts/appctl.mjs check all

# 2. Structural scenario scorecard + test run
node /path/to/app-skills/evals/grade-project.mjs --scenario=web-mvp --project=. --run-tests
```

## UI task handoff example

A task to implement an inventory filter cites `SCR-01`, `FLW-02` and `CMP-03`. Its default and open-filter prototype links use `docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light` and `docs/design/prototype/index.html?screen=SCR-01&state=filter-open&theme=light`. The task points to `docs/design/prototype/tokens.css` and the filter primitive in `ARCHITECTURE.md`. Compare the app against `SCR-01-mobile-light.png`. If the open-filter capture is absent, run the project check script with the open-filter link and `--viewport=mobile`, then compare the resulting `SCR-01-mobile-light--filter-open.png` and test Escape and focus restoration in both surfaces.
