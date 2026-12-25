# Changelog

## 2.0.0 — 2026-12-25

### Breaking Changes
- Consolidated 11 skills into 6: `app-workflow`, `app-define`, `app-architect`, `app-design`, `app-plan`, `app-execute`.
- Removed v1 skills: `app-prd`, `app-spec`, `app-architecture`, `app-flows`, `app-curate-skills`, `app-design-subagents`, `app-plan-milestones`, `app-agents-md`, `app-execute-milestone`, `app-figcraft-design` (moved to `addons/app-design-figcraft`).
- Workflow state schema bumped from `version: 1` to `version: 2` (automatic migration via `appctl.mjs migrate` with `.v1.bak` backup).
- `DESIGN.md` moved from `docs/DESIGN.md` to repository root (Google/Stitch/Open Design/Impeccable convention).

### Added
- **Cross-harness shared protocol** (`shared/interaction-protocol.md`, `shared/harness-adapters.md`, `scripts/sync-shared.mjs`) supporting Antigravity, Claude Code, Codex, and OpenCode with one-question-per-turn text fallback.
- **3 workflow tracks** (`full`, `feature`, `quick`) and **3 approval gates** (Scope, Architecture+Design, Plan) plus Milestone Exit Gate.
- **`appctl.mjs`** zero-dependency Node CLI (`status`, `migrate`, `check ids|state|agents|readme`, `decide`).
- **Design-as-code pipeline**: Google `DESIGN.md` template, `export-tokens.mjs` (CSS vars + Tailwind), HTML prototype + Playwright screenshot protocol, 10-point quality bar, pinned `@google/design.md@0.5.0` lint and `impeccable@4.13.20 detect`.
- **Stack and standards handoff**. Project architecture records selected rules and compatibility checks. `AGENTS.md` links them, and task planning and execution carry them into verification.
- **Optional add-ons**: `addons/app-design-figcraft`, `addons/app-design-opendesign`.
- **Ready-made project kit** (`app-debugging`, `app-verification`, `app-review`, `project-design-system`, 4 canonical subagents) and `install-project-kit.mjs` emitting `.claude/agents/*.md`, `.codex/agents/*.toml`, `.opencode/agents/*.md`, and `CLAUDE.md`.
- **Mandatory `README.md` template**, CI templates, Git Safety protocol, Web & Mobile E2E protocols, NFR/a11y/security gates.
- **Repo validator & CI**: `scripts/validate-skills.mjs`, `node --test tests/`, `.github/workflows/validate.yml`, and `bench/` kit.
- **Docs**: `docs/UPSTREAM_PINS.md`, `docs/MIGRATION.md`, `docs/COMPATIBILITY.md`, updated `README.md` and `docs/WORKFLOW_CONTRACT.md`.
- **`appctl.mjs` v2.1**: gate-vs-step and `active_milestone` checks, `INDEX.md` link & `ADR-*` checks, `check lock`, `check all`, `decisions [--limit=N]`, `status` decisions summary, and `status --json`.
- **External skill auditor & upstream pinning**: `skills/app-plan/scripts/audit-external-skill.mjs` with deterministic SHA-256 hashing and lockfile verification, `external-skills-audit.md`, pinned `@lhci/cli@0.18.0` and `playwright@1.66.1`, and validator guards against `@latest` / unpinned `npx --yes`.
- **Project-kit safe update & optional session hooks**: `--no-overwrite` and `--check` flags on `install-project-kit.mjs`; zero-dep read-only `session-start.mjs` with `--with-hooks` / `--remove-hooks` (Antigravity, Claude Code, OpenCode).
- **3-layer automated eval suite (`evals/`)**: multilingual EN/ID `triggers.json`, `eval-triggers.mjs` (Jaccard overlap + offline CI routing + optional live runner), `grade-compliance.mjs`, and `grade-project.mjs`.
- **Open benchmark kit vs `obra/superpowers` (`bench/`)**: zero-dep `pantry-base` brownfield starter app, `init-brownfield-fixture.mjs`, `summarize.mjs`, updated `results-template.csv`, and honest `bench/RESULTS.md`.
- **Real showcase index (`examples/README.md`)**: links to `tondikii/app-skills-showcase-pantry` with gate checklist and grading commands.
- **Release & marketplace manifests**: root `package.json` (`2.0.0`), `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `scripts/prepare-release.mjs`, `.github/workflows/release.yml`, and manifest/version parity validation in `scripts/validate-skills.mjs`.
