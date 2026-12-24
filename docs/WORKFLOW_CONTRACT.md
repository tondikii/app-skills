# Workflow Contract (v2)

Authoritative contract for `app-skills` v2. Shared fragments live in `shared/` and are synced into every skill and add-on via `node scripts/sync-shared.mjs`.

## 1. Core Skills (6)

`app-workflow` -> `app-define` -> `app-architect` -> `app-design` -> `app-plan` -> `app-execute`.
Optional add-ons under `addons/` (`app-design-figcraft`, `app-design-opendesign`) replace only the prototype/screenshot authoring step of `app-design`.

## 2. Tracks (3)

- `full`: greenfield apps. Runs all skills with 3 approval gates before coding.
- `feature`: existing apps adding/extending a feature. Uses `docs/changes/<NNN>-<slug>.md`, optional `app-design` delta if new UI, 1 milestone in `app-plan`, back-syncs `docs/SPEC.md` at Exit Gate.
- `quick`: bugfixes or small tweaks. Runs `app-execute` in task mode on `fix/<slug>`; no state file required.

## 3. Approval Gates (3 + Exit Gate)

| Gate | End of | State flag |
| --- | --- | --- |
| Scope | `app-define` | `gates.scope` |
| Architecture + Design | `app-design` (or `app-architect` if `!has_ui`) | `gates.architecture_design` |
| Plan | `app-plan` | `gates.plan` |
| Milestone Exit | `app-execute` (per milestone) | `verified_ready_for_user` -> `user_approved` |

Between gates, agents work autonomously and stop only for destructive ops, secrets/credentials, effects outside the repo, or 3 failed recovery attempts.

## 4. Interaction Rules

- Follow `shared/interaction-protocol.md` and `shared/harness-adapters.md`.
- Native question tool available: batch pending questions (max 4) in ONE call.
- No native tool / call errors: plain text, **exactly 1 question per turn**, numbered options, `(Recommended)` first, end turn.
- Question quotas: define <= 6, architect <= 5, design <= 3, feature <= 4, quick <= 2. Beyond quota, take the recommendation and log it via `appctl decide`.
- Skill content is English; agent replies match the user's language.

## 5. State Schema (v2)

`.agents/workflow-state.json` uses `version: 2`, `track`, `design_addon`, 4 planning steps (`app-define`, `app-architect`, `app-design`, `app-plan`), `gates`, `active_milestone`, and `migrated_from`. Validate with `node .agents/bin/appctl.mjs check state`.

## 6. Authoring & CI Rules

Every skill and add-on must pass `node scripts/validate-skills.mjs`:
- YAML frontmatter `name` matches folder name.
- `description` is 15-30 words.
- `SKILL.md` <= 400 lines.
- All relative links resolve.
- No harness-specific tool names outside `shared/harness-adapters.md` (and synced `_shared-*.md` copies).
- `node scripts/sync-shared.mjs --check` passes with zero drift.

## 7. Upstream Tooling Policy

Third-party tools are pinned in [UPSTREAM_PINS.md](UPSTREAM_PINS.md). Never auto-run installer scripts that pipe from curl or attach agent hooks (e.g., `impeccable install`). Use deterministic checks only (`impeccable detect`, `@google/design.md lint`).
