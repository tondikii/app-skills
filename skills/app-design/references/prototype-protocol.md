# Interactive Prototype & Verification

## 1. Adaptive Zero-Build Structure

Plain HTML/CSS/JS using exported `tokens.css` *(+ `--tailwind`/`--json` if matching stack)*, `SPEC.md` fixtures, and real copy. Use classic `<script defer>` on `window.PROTO` (never `type="module"`, blocked on `file://`).

| Topology | When | Files under `docs/design/prototype/` |
| --- | --- | --- |
| **Compact** | `1–2` screens / tiny delta | `index.html` *(inline motion + `window.PROTO.ui`)*, `tokens.css`, `check-prototype.mjs` |
| **Modular** | `3+` screens, 1 surface | `index.html`, `tokens.css`, `styles.css`, `data.js`, `components.js`, `screens/SCR-XX.js`, `app.js`, `check-prototype.mjs` |
| **Multi-surface** | `2+` FE platforms | Thin `index.html` hub + `web.html`/`mobile.html`/`desktop.html`; shared `tokens.css`/`data.js`; isolated `styles/<surface>.css`, `components/<surface>.js`, `screens/<surface>/SCR-XX.js`, `check-prototype.mjs` |

- Deep-link: `<entry>.html?screen=SCR-01&state=populated&theme=light`; set root `data-screen`, `data-state`, `data-theme`.
- Every `SCR-*` reachable and `FLW-*` runnable end-to-end (`populated`/`loading`/`empty`/`filtered-empty`/`error`, overlays, Back, validation, confirm/undo, recovery). Use system/local font stacks offline (`file://`); apply [motion-and-anti-slop.md](motion-and-anti-slop.md).

## 2. Starter `window.PROTO.ui` Primitives

`scaffold-prototype.mjs` maps `docs/FLOWS.md` `Priority` (`Core` -> `core: true`, fallback first 3 screens) and emits motion CSS + `window.PROTO.ui` helpers in `components.js` *(or `components/<surface>.js`)*:
- `renderState(kind, opts)`: `'loading'` (shimmer), `'empty'`, `'filtered-empty'`, `'error'`.
- `openOverlay({ kind: 'modal'|'drawer'|'sheet', title, content, onClose })`: animated enter/exit, Esc/scrim dismiss, focus return.
- `createSelect({ id, label, options, value, onChange })`: accessible listbox (Arrow/Enter/Esc; zero raw `<select>`).
- `createTabs({ items, activeId, onChange })`: sliding indicator (`translateX`) + ArrowLeft/Right.
- `showToast(message, { tone, duration, undo })`: animated `role="status"` toast + optional undo.

## 3. Mobile Shell & Parallel Authoring

- **Mobile:** `--safe-top`/`--safe-bottom`, `100dvh`, bottom tabs (`3–5` items `>=56px`), bottom sheets (`overscroll-behavior: contain`), `>=44x44` targets, `>=16px` inputs, hide `[data-preview-chrome]` at `@media (max-width: 519px)`.
- **Parallel authoring:** inline `1–3` screens. For `>=4` screens / multi-surface, lock `DESIGN.md`, `tokens.css`, `styles.css`, `data.js`, `components.js` first; dispatch `ui-designer` on disjoint `screens/.../SCR-XX.js` (`2–5` scoped skills, target `SCR/FLW` only). Lead owns integration/self-review/Gate 2.

## 4. Tiered Fast Self-Review (`<=2` Rounds)

- Walk core `FLW-*` through `SCR-*` and `CMP-*` deep links. Operate controls and verify the visible result, relevant failure/retry, keyboard/focus, labels and token use.
- Open matching viewport, theme and state captures alongside supplied references. Check hierarchy, motion and visual consistency. Record unavailable image review and report the observed DOM or metric checks.

Run `scaffold-prototype.mjs --topology=<auto|compact|modular|multi-surface>`, fill `captures`/`flows`, then:

```sh
node docs/design/prototype/check-prototype.mjs --screenshots=core --fast-probe
```

- `--screenshots=core|all|none` (`--no-screenshots` aliases `none`). `core` runs **100%** of `captures` (axe WCAG 2.2 AA, runtime/overflow/image/raw-control/mobile/AI-copy/emoji-icon/reduced-motion) + `flows`, writing PNGs only for `core: true`/`canonical: true` (fallback: first per unique `screen`).
- `--fast-probe` probes independent controls in-place (auto-`resetView()` if click navigates/opens overlay/removes target). Use `--only=<png1,png2>` for targeted fixes/Gate 2 edits; `--full-probe` forces cross-theme re-probing.

Open Core PNGs *(+ user refs)* in 1 batch; critique hierarchy, type, density, motion, focus/Esc/return, wrapping, recovery. Fix together and re-run `--only=...`.
