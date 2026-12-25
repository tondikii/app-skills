---
name: app-design
description: Design UI as code. Discovers visual references, writes Google-format DESIGN.md, builds HTML prototypes with screenshots, runs lint and critique, then stops at Architecture+Design gate.
---

# App Design (`DESIGN.md` + Prototype + Screenshots)

Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

**Owns**: root `DESIGN.md` (Google format + app-skills sections), `docs/design/references/`, `docs/design/prototype/*.html`, `docs/design/prototype/tokens.css`, `docs/design/screens/*.png`.
**Excludes**: requirements (`docs/SPEC.md`), stack/folders (`docs/ARCHITECTURE.md`), screen inventory/journeys (`docs/FLOWS.md`).

If `has_ui: false` (and user did not ask for a CLI format spec), set `steps["app-design"].status = "skipped"` and proceed to the Architecture+Design gate (architecture only).

## Direct invocation and state

Before any state transition, find or copy the bundled [appctl helper](../app-workflow/scripts/appctl.mjs) to `.agents/bin/appctl.mjs`. For v1 run `migrate`; for a new project or incomplete v2 run `node .agents/bin/appctl.mjs bootstrap` and review provisional defaults against the [schema](../app-workflow/references/state-schema.md). Bootstrap preserves existing gate values. Do not treat malformed or unknown-version state as v1. Run `node .agents/bin/appctl.mjs check state` before every transition; resolve errors without inventing approvals. If Node is unavailable perform these checks manually and report it.

## Procedure

1. **Extract (1 batch):** read `.agents/workflow-state.json`, `docs/ARCHITECTURE.md` (UI primitive lock), `docs/FLOWS.md` (`SCR-*`, `CMP-*` candidates, complex controls), `docs/SPEC.md` (real copy/data). Stop if `FLOWS.md` is missing.
2. **References & direction:** follow [visual-reference-discovery.md](references/visual-reference-discovery.md). Run `node <skill-dir>/scripts/fetch-references.mjs catalog --archetype=<archetype>` against [source-catalog.json](references/source-catalog.json), gather 6–10 candidates into `docs/design/references/candidates/` (`itunes` / public-browse / optional `register` for user uploads), screen images visually, and score to a **3–5 reference shortlist** (`docs/design/references/shortlist.md`). Build `docs/design/prototype/directions.html` with 3 contrasting directions synthesized from the shortlist (`R1`–`R5` badges, real `SPEC.md` copy), screenshot it, view it, and ask one decision at a time and wait for each answer: select or mix a direction, then resolve theme and other unsettled choices separately. Skip if the user supplied a direction. Promote winner(s) via `promote` and write measurable Visual DNA to `docs/design/references/direction.md`.
3. **Author root `DESIGN.md`:** use [design-md-template.md](references/design-md-template.md) and [complex-controls-checklist.md](references/complex-controls-checklist.md). Map every `SCR-*` to a layout archetype, build the `CMP-*` reuse matrix (`ui` vs `shared`), contract every complex control with the locked primitive library from `ARCHITECTURE.md`, add the `## Reference Realization Matrix` linking `R1`–`R5` traits to tokens/`SCR-*`/`CMP-*`, and complete both light and dark tokens when theme includes both.
4. **Export tokens & lint:**
   - `node <skill-dir>/scripts/export-tokens.mjs DESIGN.md docs/design/prototype/tokens.css` (and `--tailwind` if using Tailwind; Wave 0 reuses this output).
   - `npx --yes @google/design.md@0.5.0 lint DESIGN.md` — fix broken refs and WCAG contrast errors.
5. **Prototype & screenshots:**
   - If `design_addon` is `figcraft`: delegate prototype + screenshot steps to `app-design-figcraft` and expect PNGs at `docs/design/screens/<SCR>-<viewport>-<theme>.png`.
   - If `design_addon` is `opendesign`: delegate HTML prototype authoring to `app-design-opendesign` (writes `docs/design/prototype/<SCR>.html`), then return here to run the Playwright screenshot step.
   - Otherwise follow [prototype-protocol.md](references/prototype-protocol.md): build token-only HTML prototypes for 2-3 hero `SCR-*` by default; expand for user-requested screens or important unrepresented patterns. Map tasks, states and important specification data. Include populated, empty, loading, error and relevant open control states. Capture the minimum viewport and scoped theme coverage matrix via Playwright. Mobile-native apps use the 390x844 HTML prototype as the visual reference; simulator parity is checked in `app-execute`.
6. **View & critique loop (max 3 rounds):** open every screenshot with your harness's image-view method. Run `npx --yes impeccable@4.13.20 detect docs/design/prototype/` (`detect` only, NEVER `install`). Walk the 10-point [design-quality-bar.md](references/design-quality-bar.md) **and** run the side-by-side **Reference Fidelity Audit** against `docs/design/references/selected/`. Fix defects, re-screenshot changed screens only. If still failing after round 3, report remaining defects honestly.
7. **Architecture+Design gate (stop):** 5-8 lines summarizing stack/repo shape (from `ARCHITECTURE.md`), `SCR/FLW/CMP` counts, visual direction, theme, lint/impeccable status, and links to screenshots. Ask approve/edit. On approval: `app-design` -> `done`, `gates.architecture_design = true`, route to `app-plan`.

## Feature track (delta)

When `track: feature` and the feature brief marks `New UI? yes`: skip reference discovery unless the user asks for a redesign, update only affected tokens/`CMP-*`/`SCR-*` in `DESIGN.md`, prototype and screenshot only the changed screens, run the critique loop, then pass to `app-plan`.

## Rules

- Adapt structural grammar and craft from references — never copy proprietary logos, brand marks, or marketing copy.
- Never bypass logins, paywalls, CAPTCHAs, or anti-bot gates; use `register` only for local user-uploaded screenshots.
- Never present screenshots you have not viewed (if your harness cannot view images, state that explicitly and report DOM/metric checks only).
- Never use `impeccable install` (it wires agent hooks). Only `detect`.
- Keep Impeccable pinned at `4.13.20`; if unavailable or failing audit, rely on the 10-point quality bar and axe.
