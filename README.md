# app-skills (v2)

Cross-harness workflow skills for building, extending, and fixing apps with AI coding agents (**Antigravity**, **Codex**, **Claude Code**, **OpenCode**).

v2 consolidates 11 skills into **6 core skills**, cuts approval gates before the first line of code from ~17 to **3**, adds **design-as-code** (`DESIGN.md` in Google format + HTML prototype + Playwright screenshots + Impeccable), and moves harness-dependent capabilities into repo scripts and artifacts.

## Pipeline & Tracks

| Track | When | Route |
| --- | --- | --- |
| `full` | Empty repo / new app | `app-define` -> *Gate 1 (Scope)* -> `app-architect` -> `app-design` -> *Gate 2 (Arch+Design)* -> `app-plan` -> *Gate 3 (Plan)* -> `app-execute` |
| `feature` | Existing app + add/extend feature | `app-define` (feature brief) -> `app-design` (delta, if UI) -> `app-plan` (1 milestone) -> `app-execute` |
| `quick` | Bugfix / small tweak | `app-execute` (task mode, no state file needed) |

## Core Skills

| Skill | Purpose | Main Outputs |
| --- | --- | --- |
| [`app-workflow`](skills/app-workflow/SKILL.md) | Router, track detection, v1->v2 migration, `appctl.mjs` helper | `.agents/workflow-state.json`, `.agents/bin/appctl.mjs` |
| [`app-define`](skills/app-define/SKILL.md) | Product scope + testable spec (or feature brief) | `docs/PRD.md`, `docs/SPEC.md` (or `docs/changes/*.md`) |
| [`app-architect`](skills/app-architect/SKILL.md) | Stack, DB seam, Wave 0 + CI, screen/flow map | `docs/ARCHITECTURE.md`, `docs/FLOWS.md` |
| [`app-design`](skills/app-design/SKILL.md) | Visual references, `DESIGN.md`, HTML prototype, screenshots, critique | `DESIGN.md`, `docs/design/prototype/`, `docs/design/screens/` |
| [`app-plan`](skills/app-plan/SKILL.md) | Milestones, ready-made project kit, multi-harness adapters, `AGENTS.md`, `README.md` | `docs/tasks/`, `.agents/skills/`, `AGENTS.md`, `README.md` |
| [`app-execute`](skills/app-execute/SKILL.md) | Wave execution (test-first, Exit Gate) or quick task mode | Verified milestone or fix branch |

### Optional Design Add-ons

- [`addons/app-design-figcraft`](addons/app-design-figcraft/SKILL.md) — FigCraft artboards & PNG exports (`design_addon: "figcraft"`)
- [`addons/app-design-opendesign`](addons/app-design-opendesign/SKILL.md) — Open Design canvas & pin-to-comment (`design_addon: "opendesign"`)

## Install per Harness

Requires Node >= 18 for helper scripts (`appctl.mjs`, `export-tokens.mjs`, `install-project-kit.mjs`).

| Harness | Skills directory | Project instructions | Optional setup |
| --- | --- | --- | --- |
| Antigravity | `.agents/skills` | `AGENTS.md` | Native `ask_question`, `update_steps`, `invoke_subagent` |
| Claude Code | `.claude/skills` | `CLAUDE.md` (`@AGENTS.md`) | `install-project-kit.mjs --harness=claude` emits `.claude/agents/*.md` |
| Codex | `.agents/skills` | `AGENTS.md` | `install-project-kit.mjs --harness=codex` emits `.codex/agents/*.toml` |
| OpenCode | `.agents/skills` | `AGENTS.md` | `install-project-kit.mjs --harness=opencode` emits `.opencode/agents/*.md` |

Using the `skills` CLI (run from this repo or GitHub URL):

```bash
npx skills add . --list
```

Using the Claude Code plugin marketplace manifest (`.claude-plugin/marketplace.json`):

```bash
/plugin marketplace add tondikii/app-skills
/plugin install app-skills@app-skills-marketplace
```

Optional read-only `SessionStart` hooks (Antigravity, Claude Code, OpenCode) can be installed with the project kit:

```bash
node skills/app-plan/scripts/install-project-kit.mjs --harness=all --with-hooks
```

To keep existing customized project-kit files untouched on update, pass `--no-overwrite`, or detect drift with `--check`.

### Codex optional experimental flag

By default, Codex's `request_user_input` tool is only available in Plan mode, so `app-*` skills fall back cleanly to asking **one numbered text question per turn**. If you want interactive one-at-a-time prompts in Default mode, you can opt in to Codex's **experimental** flag (`stage: UnderDevelopment`, default `false`, verified 2026-12-24 in `openai/codex`):

```toml
# ~/.codex/config.toml (optional, experimental)
[features]
default_mode_request_user_input = true
```

Or: `codex features enable default_mode_request_user_input`. Skills never depend on this flag.

## Validation & Tests (Repo)

```bash
node scripts/sync-shared.mjs --check
node scripts/validate-skills.mjs
node --test "tests/*.test.mjs"
node evals/eval-triggers.mjs --mode=offline
node scripts/prepare-release.mjs --check
```

## Documentation

- [docs/WORKFLOW_CONTRACT.md](docs/WORKFLOW_CONTRACT.md) — v2 contract (gates, state, authoring rules)
- [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md) — honest harness compatibility matrix & promotion protocol
- [docs/MIGRATION.md](docs/MIGRATION.md) — migrating from v1 to v2
- [docs/UPSTREAM_PINS.md](docs/UPSTREAM_PINS.md) — verified upstream versions and licenses
- [evals/README.md](evals/README.md) — 3-layer automated eval suite
- [bench/README.md](bench/README.md) — open benchmark kit vs `obra/superpowers`
- [examples/README.md](examples/README.md) — external real showcase index & grading guide
- [CHANGELOG.md](CHANGELOG.md) — release history

## License

See [LICENSE](LICENSE).
