# `README.md` Template (Mandatory Artifact)

Generated during `app-plan` setup and updated at every Milestone Exit Gate. Verified by `node .agents/bin/appctl.mjs check readme`. No placeholders (`TODO`, `TBD`, `{{...}}`, lorem).

```markdown
# <Project Name>

<1-2 sentence overview of what the app does and who it is for.>

## Overview
<Brief summary of the problem solved and core workflow.>

## Features
- **M1**: <shipped capabilities>
- *(planned)* <upcoming milestones>

## Tech Stack
- **Frontend / App**: <framework, UI primitives, state>
- **Backend / Data**: <runtime, DB, auth, or "local-only">
- **Testing & QA**: <unit, integration, E2E, visual checks>

## Prerequisites
- <Node >= 18, package manager, Docker/simulator if needed>

## Setup
```bash
<install command>
cp .env.example .env   # fill in required values (if any)
```

| Variable | Required | Description |
| --- | --- | --- |
| `<VAR>` | Yes/No | <purpose> |

## Run
```bash
<dev command>
```
Open `<url or simulator instruction>`.

## Test & Build
```bash
<typecheck>
<lint>
<unit / integration tests>
<e2e tests>
<build>
```

## Project Structure
```text
<short tree of top-level folders with 1-line purpose each>
```

## Documentation
- `docs/PRD.md` — product scope and non-goals
- `docs/SPEC.md` — requirements (`FR-*`, `BR-*`, `NFR-*`)
- `docs/ARCHITECTURE.md` — stack, data model, ADRs
- `docs/FLOWS.md` — screen inventory and journeys
- `DESIGN.md` — visual tokens and component rules
- `docs/tasks/INDEX.md` — milestone roadmap

## Deploy
<Target hosting/distribution steps, or "Local-only / not deployed yet".>

## Troubleshooting
- **<Common issue>**: <exact fix>

## Screenshots
<!-- Initially link docs/design/screens/*.png; replace with real app screenshots after M1. -->
```
