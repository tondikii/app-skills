# Interactive Prototype & Verification

## 1. Adaptive Zero-Build Structure

Build plain HTML/CSS/JS prototypes with exported `tokens.css` *(plus `--tailwind`/`--json` if matching stack)*, `SPEC.md` fixtures, and real copy. Use classic `<script defer>` files on `window.PROTO` (never `<script type="module">`, blocked over `file://`).

| Topology | When | Files under `docs/design/prototype/` |
| --- | --- | --- |
| **Compact** | `1–2` screens / tiny delta | `index.html`, `tokens.css`, `check-prototype.mjs` |
| **Modular** | `3+` screens, 1 surface *(incl. responsive web)* | `index.html`, `tokens.css`, `styles.css`, `data.js`, `components.js`, `screens/SCR-XX.js`, `app.js`, `check-prototype.mjs` |
| **Multi-surface** | `2+` distinct FE platforms | Thin `index.html` hub *(redirects legacy `?screen=`)* + `web.html`, `mobile.html`, `desktop.html`; shared `tokens.css`/`data.js`; isolated `styles/<surface>.css`, `components/<surface>.js`, `screens/<surface>/SCR-XX.js`, `check-prototype.mjs` |

- Deep-link: `<entry>.html?screen=SCR-01&state=populated&theme=light`; set root `data-screen`, `data-state`, `data-theme`.
- Every `SCR-*` reachable and every `FLW-*` runnable end-to-end (`populated`/`loading`/`empty`/`filtered-empty`/`error`, overlays, Back, validation, confirm/undo, recovery).
- Use system/local font stacks offline (`file://`) to avoid `requestfailed`; apply [motion-and-anti-slop.md](motion-and-anti-slop.md) and `DESIGN.md` ref notes.

## 2. Mobile Shell & Auto-Collapsing Preview Stage

For mobile surfaces (`mobile-local-db`, `mobile-fullstack`, `mobile.html`):
- Safe-area vars (`--safe-top`, `--safe-bottom`), `100dvh`, bottom tabs (`3–5` items `>=56px`) or stack header, sticky thumb CTA/FAB, bottom sheets (`overscroll-behavior: contain`, Escape/scrim close), custom pickers (no raw `<select>`/`input[type=date]`), `>=44x44` targets, `>=16px` inputs.
- Wrap desktop review chrome (screen/state/theme switcher) in `[data-preview-chrome]` under `@media (min-width: 520px)` framing a centered `390x844` stage. Hide `[data-preview-chrome]` at `@media (max-width: 519px)` so `390x844` Playwright PNGs render edge-to-edge.

## 3. Parallel Authoring *(Optional)*

Inline for `1–3` screens. For `>=4` screens or multi-surface, lock `DESIGN.md`, `tokens.css`, shared CSS, `data.js`, and `components.js` first; fan out active `ROSTER.md` writers on **disjoint** `screens/.../SCR-XX.js` or surfaces (`2–5` scoped skills, target `SCR/FLW` only). Lead integrates and verifies.

## 4. Check, Capture & Critique (<=2 Rounds)

Run `node <app-design-dir>/scripts/scaffold-prototype.mjs --topology=<auto|compact|modular|multi-surface>` *(add `--surfaces=web,mobile`, `--tailwind`, `--json-tokens` as needed)* to generate the skeleton, export `tokens.css`, and pre-populate `check-prototype.mjs`. Fill `captures` and `flows` (optional `controls` only for custom `effect(page)`; visible enabled `button, a[href]` are **auto-probed** via fast `MutationObserver` once per unique `(urlPath, screen, state)` in pooled contexts):

```sh
node docs/design/prototype/check-prototype.mjs [--concurrency=4] [--no-screenshots] [--full-probe] [--probe-timeout=300]
```

Checks `DESIGN.md` lint, `SCR/FLW`, auto-probed controls, axe WCAG 2.2 AA, runtime/network errors, overflow, broken images, raw controls, `<16px` mobile inputs, hidden `[data-preview-chrome]` at `390x844`, placeholder/AI copy, `tokens.css`, `44x44` targets, and `prefers-reduced-motion: reduce`.

- PNGs: `docs/design/screens/<SCR>-<viewport>-<theme>.png` (`--<state>` if non-default; `canonical: true` if default != `populated`).
- Extra: `--link="docs/design/prototype/<entry>.html?screen=SCR-01&state=error&theme=dark" --viewport=mobile`.
- Refresh: `--only=<png1,png2>` (changed views + their flows only).

Open PNGs *(beside any user refs)* in 1 batch; critique hierarchy, type, density, focus/Escape/return, layering, wrapping, thumb ergonomics, and recovery. Fix defects together; re-capture changed PNGs only. If images cannot be viewed, report DOM/metric evidence and mark visual review pending.
