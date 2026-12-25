# Prototype Protocol (HTML prototype + real screenshots)

Goal: give the user and the later `app-execute` visual parity check **real rendered images**, using only HTML/CSS and Playwright, in any harness.

## 1. Tokens
Export tokens from `DESIGN.md` (front matter) to CSS variables:
`node <skill-dir>/scripts/export-tokens.mjs DESIGN.md docs/design/prototype/tokens.css` (also `--tailwind` to emit a Tailwind theme snippet). Dark values go under `[data-theme="dark"]`. Wave 0 of `app-execute` reuses this file or the Tailwind snippet as the app's token source.

## 2. Directions (only when the user has not chosen a direction)
After [visual-reference-discovery.md](visual-reference-discovery.md): build ONE `docs/design/prototype/directions.html` synthesized from `docs/design/references/shortlist.md` (3–5 references), showing the same hero screen in 3 contrasting directions using real copy from `SPEC.md`. Label each option with its source reference badges (`R1`–`R5`), Visual DNA summary, and trade-offs. Screenshot it, view it, and ask ONE question to choose (Recommended first; allow mixing traits from `R1`–`R5` or supplying own references). Skip this step if the user supplied a direction.

## 3. Prototype screens
- One HTML file per hero `SCR-*` (default 2-3 heroes; expand for user requests or unrepresented important patterns: the most-used screen, the densest form/table, one empty/first-run state) in `docs/design/prototype/<SCR>.html`, linking `tokens.css`. No frameworks, no build; inline small JS only to toggle open states.
- **Token-only discipline**: every color, radius, spacing, and font value in prototype HTML must reference `tokens.css` variables — do not hardcode stray hex values that drift from `direction.md`.
- Real content from `SPEC.md` (names, numbers, currency); never lorem.
- States per hero: populated, empty, loading, error, plus every complex control OPEN (select, date picker, dialog, drawer) via `?state=<name>` or `data-state`.
- Light AND dark if the theme includes both. Mobile-native apps: the prototype is the visual reference at 390x844; parity in the simulator is checked in `app-execute`.

## 4. Screenshots

Create a minimum coverage matrix mapping important tasks, data, states and open controls to viewport and scoped theme. Cover each relevant viewport, theme and important control at least once; avoid an unnecessary full cross product. Re-capture only affected entries after changes.
Use Playwright (install on demand, no project dependency needed yet):
```
npx --yes playwright@1.66.1 install chromium
npx --yes playwright@1.66.1 screenshot --viewport-size=1440,900 --color-scheme=light "file:///<abs>/docs/design/prototype/<SCR>.html?state=populated" docs/design/screens/<SCR>-desktop-light.png
```
*(Use forward slashes in `<abs>` on Windows.)*
Include `390,844` (`-mobile-`) and `--color-scheme=dark` (`-dark`) where scoped in the matrix. Name: `docs/design/screens/<SCR>-<viewport>-<theme>.png` (open-state variants: `<SCR>-<state>-<viewport>-<theme>.png`). Script the matrix entries, not a full cross product by default. If a browser cannot be installed, say so and fall back to DOM/metric checks; do not claim visual verification.

## 5. Look at them yourself
Open every screenshot with your harness's image-view method before critique. Do not present images you have not viewed.

## 6. Critique loop (max 3 rounds)
1. `npx --yes @google/design.md@0.5.0 lint DESIGN.md` (contrast, broken refs). Fix errors.
2. `npx --yes impeccable@4.13.20 detect docs/design/prototype/` (deterministic anti-slop detector; `detect` only, never `install`). Fix high findings. If unavailable, use the [quality bar](design-quality-bar.md) alone.
3. Walk the 10-point [quality bar](design-quality-bar.md) against the screenshots.
4. **Reference Fidelity Audit (side-by-side)**: open each `docs/design/references/selected/<file>.png` beside `docs/design/screens/<SCR>-<viewport>-<theme>.png` and check 5 items: (a) shell/nav rhythm, (b) surface ladder & anti box-soup, (c) typography hierarchy, tracking & `tabular-nums`, (d) accent budget `<= 10%`, (e) all 3–5 signature patterns in `direction.md` and `Reference Realization Matrix` actually rendered. When a reference conflicts with accessibility, **WCAG AA + touch targets (`>= 44px`) + `FLOWS.md` complex controls always win**.
5. List defects, fix HTML/tokens, re-screenshot only changed screens. Still failing after round 3: show remaining defects honestly at the gate.
