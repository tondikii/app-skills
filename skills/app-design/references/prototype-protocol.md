# Interactive Prototype & Verification

## 1. Adaptive Zero-Build Structure

Build plain HTML/CSS/JS prototypes with exported `tokens.css` *(plus `--tailwind`/`--json` if matching stack)*, `SPEC.md` fixtures, and real copy. Use classic `<script defer>` files on `window.PROTO` (never `<script type="module">`, blocked over `file://`).

| Topology | When | Files under `docs/design/prototype/` |
| --- | --- | --- |
| **Compact** | `1–2` screens / tiny delta | `index.html` *(inline motion + compact `window.PROTO.ui`)*, `tokens.css`, `check-prototype.mjs` |
| **Modular** | `3+` screens, 1 surface *(incl. responsive web)* | `index.html`, `tokens.css`, `styles.css`, `data.js`, `components.js`, `screens/SCR-XX.js`, `app.js`, `check-prototype.mjs` |
| **Multi-surface** | `2+` distinct FE platforms | Thin `index.html` hub + `web.html`, `mobile.html`, `desktop.html`; shared `tokens.css`/`data.js`; isolated `styles/<surface>.css`, `components/<surface>.js`, `screens/<surface>/SCR-XX.js`, `check-prototype.mjs` |

- Deep-link: `<entry>.html?screen=SCR-01&state=populated&theme=light`; set root `data-screen`, `data-state`, `data-theme`.
- Every `SCR-*` reachable and every `FLW-*` runnable end-to-end (`populated`/`loading`/`empty`/`filtered-empty`/`error`, overlays, Back, validation, confirm/undo, recovery).
- Use system/local font stacks offline (`file://`) to avoid `requestfailed`; apply [motion-and-anti-slop.md](motion-and-anti-slop.md).

## 2. Starter `window.PROTO.ui` Primitives

`scaffold-prototype.mjs` parses `docs/FLOWS.md` `Priority` (`Core` -> `core: true`, fallback first 3 screens) and emits token-wired motion CSS plus accessible, animated `window.PROTO.ui` helpers in `components.js` *(or `components/<surface>.js`)*:

- `renderState(kind, opts)`: `'loading'` (shimmer skeletons), `'empty'`, `'filtered-empty'`, `'error'`.
- `openOverlay({ kind: 'modal'|'drawer'|'sheet', title, content, onClose })`: animated enter/exit, Escape + scrim dismiss, focus return.
- `createSelect({ id, label, options, value, onChange })`: accessible custom listbox (ArrowUp/Down/Enter/Escape; zero raw `<select>`).
- `createTabs({ items, activeId, onChange })`: sliding indicator (`transform: translateX`) + ArrowLeft/Right keyboard nav.
- `showToast(message, { tone, duration, undo })`: animated `role="status"` toast with optional undo action.

Reuse these primitives instead of re-authoring boilerplate controls per screen.

## 3. Mobile Shell & Parallel Authoring

- **Mobile:** safe-area vars (`--safe-top`, `--safe-bottom`), `100dvh`, bottom tabs (`3–5` items `>=56px`), bottom sheets (`overscroll-behavior: contain`), `>=44x44` targets, `>=16px` inputs, hidden `[data-preview-chrome]` at `@media (max-width: 519px)`.
- **Parallel authoring:** inline for `1–3` screens. For `>=4` screens or multi-surface, lock `DESIGN.md`, `tokens.css`, `styles.css`, `data.js`, and `components.js` first; fan out `ui-designer` on disjoint `screens/.../SCR-XX.js` modules (`2–5` scoped skills, target `SCR/FLW` only).

## 4. Tiered Fast Self-Review & Surgical Iteration (`<=2` Rounds)

Run `scaffold-prototype.mjs --topology=<auto|compact|modular|multi-surface>`, fill `captures` and `flows`, then verify with tiered screenshots and fast probing:

```sh
node docs/design/prototype/check-prototype.mjs --screenshots=core --fast-probe
```

- `--screenshots=core|all|none` (default `all`; `--no-screenshots` aliases `none`). Under `core`, **100%** of `captures` run axe WCAG 2.2 AA, runtime/overflow/image/raw-control/mobile/AI-copy/emoji-icon/reduced-motion checks and `flows`, while PNGs write **only** for `core: true` / `canonical: true` views (fallback: first view per unique `screen`).
- `--fast-probe` probes independent controls in-place, falling back to `resetView()` automatically if a click navigates, opens an overlay, or removes the next target.
- Use `--only=<png1,png2>` for targeted fix rounds and Gate 2 user-feedback edits; use `--full-probe` to force cross-theme re-probing.

Open Core PNGs *(beside any user refs)* in 1 batch; critique hierarchy, typography, density, motion feel, focus/Escape/return, wrapping, and recovery. Fix defects together and re-verify only affected views via `--only=...`.
