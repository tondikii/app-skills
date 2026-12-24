# Upstream verification log

Facts re-verified against primary sources on 2026-12-24, before writing the v2 catalog. Re-verify before each release.

## Codex: `default_mode_request_user_input`

- Source: `openai/codex` `codex-rs/features/src/lib.rs` — `key: "default_mode_request_user_input"`, `stage: UnderDevelopment`, `default_enabled: false`.
- Meaning: lets `request_user_input` run in Default mode. Without it the tool exists only in Plan mode.
- Enable: `[features]` → `default_mode_request_user_input = true` in `~/.codex/config.toml`, or `codex features enable default_mode_request_user_input`.
- Caveat: the flag is **under development (unstable)**. Skills must never depend on it. The one-question-per-turn text fallback stays mandatory, and the README must label the flag experimental.

## Open Design (`nexu-io/open-design`, Apache-2.0)

- Agent install (per its README): `curl -fsSL https://open-design.ai/install.sh | sh -s <agent>` (`claude`, `codex`, `opencode`, `antigravity`, ...). It is a thin wrapper over `od mcp install <agent>`.
- With the CLI: `od mcp install <agent>`. Use `--print` for a dry run and `--uninstall` to remove.
- Caveat: the first form pipes a remote script into `sh`. The add-on must show the `od mcp install <agent> --print` dry-run first and must never run the `curl | sh` form without user approval. `install.sh` is POSIX, so on Windows use `od` directly.

## Impeccable (`pbakaus/impeccable`)

- License: **Apache-2.0** (GitHub and npm agree).
- npm `impeccable` latest: **4.13.20** (published 2026-12-21), bin `impeccable` → `cli/bin/cli.js`.
- Integrity: `sha512-HJ/IN6eqQUlLemDCgxU4wMXxqrF5v5QEd1MEA1gh5NdZapQLoQM0m76gyKcIOs4sM/kUbmi3CmEH72r06m0upA==`
- Git: release tag `skill-v4.13.20`; `main` HEAD at check time `d4e8ca0c553560ed57cd5a7bebf036a187c12d7c`.
- Commands: `npx impeccable install`, `npx impeccable detect <dir|url>`, with `--json`, `--github` and `--sarif`. The detector is deterministic (63 rules, no LLM).
- Decision: **passes the license gate.** Pin `impeccable@4.13.20` in the catalog (`npx impeccable@4.13.20 detect src/`). The security audit of its code and install hooks (plan, caution) is still open. Run `detect` only. Do not run `install` automatically, because it wires agent hooks.

## Additional npm tooling pins (re-verified 2026-12-25)

| Package | Version | License | Usage |
| --- | --- | --- | --- |
| `@google/design.md` | `0.5.0` | Omitted in npm metadata (repo: `google-labs-code/design.md`; verify repo license before commercial bundling) | `npx --yes @google/design.md@0.5.0 lint DESIGN.md` |
| `playwright` | `1.66.1` | `Apache-2.0` | Prototype screenshots via `npx --yes playwright@1.66.1` |
| `@playwright/test` | `1.66.1` | `Apache-2.0` | Committed web E2E test suite (`tests/e2e/*.spec.ts`) |
| `@axe-core/playwright` | `4.14.1` | `MPL-2.0` | Automated WCAG a11y gate in web E2E tests |
| `@lhci/cli` | `0.18.0` | `Apache-2.0` | Lighthouse CI NFR gate (`npx --yes @lhci/cli@0.18.0 autorun`) |
