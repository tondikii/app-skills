# `README.md` Template (Mandatory Artifact)

Generated in `app-plan` and updated at every Exit Gate. Omit unused layers/links, remove placeholders; verify via `node .agents/bin/appctl.mjs check readme`.

````markdown
# <Project Name>

<1-2 sentence overview of what the app does and who it is for.>

## Overview
<Brief problem summary and core workflow.>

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
<top-level folders with 1-line purpose each>
```

## Documentation
- `docs/PRD.md` · `docs/SPEC.md` · [Architecture](docs/ARCHITECTURE.md) · [Code Standard](docs/CODE_STANDARD.md) · `docs/FLOWS.md` · `DESIGN.md` · `docs/tasks/INDEX.md`

## Deploy
<Hosting/distribution steps, or "Local-only / not deployed yet".>

## Troubleshooting
- **<Common issue>**: <exact fix>

## Screenshots
<!-- Initially link docs/design/screens/*.png; replace with real screenshots after M1. -->
````
