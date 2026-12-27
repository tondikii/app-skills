# Extra Runtime Profiles (Conditional)

Load **only** matching active surfaces. File caps: [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## 1. Desktop (Tauri / Electron)
- **Typed IPC:** shared request/response schemas for every renderer <-> main/core command (no untyped JSON bags). `[enforced]`
- **Allowlisted bridge:** expose only named commands via preload/capabilities — never generic shell-exec, arbitrary FS, or raw Node APIs. `[enforced]`
- **Privileged validation:** validate/authorize every argument in main/Rust as untrusted input. `[enforced]`
- **Sandboxed renderer:** keep FS, keychain, OS dialogs, and auto-updater behind backend adapters. `[enforced]`
- **OS matrix:** CI build/IPC smoke/path tests across supported OSes (Win/macOS/Linux); normalize separators & EOL. `[review]`

## 2. CLI Binaries
- **Thin entry:** parse flags, call one pure core function, format stdout/stderr, return deterministic exit code. `[review]`
- **Stable exit codes:** map `ErrorCode` (`0` ok, `1` runtime, `2` usage/validation + domain codes). `[enforced]`
- **Dual output:** structured results on `stdout`, diagnostics/progress on `stderr`; versioned `--json` when promised. `[review]`
- **Isolated adapters:** wrap FS, network, env, subprocess behind testable adapters. `[enforced]`
- **Temp-dir tests:** run against isolated temp dirs/local mocks, never caller's home or repo state. `[enforced]`

## 3. AI / LLM-Backed Features
Threat-model/privacy/cost gates: [security-and-privacy.md](security-and-privacy.md#5-ai-backed-features-gate-conditional).
- **Versioned prompts & schemas:** keep templates and output schemas in versioned source files (no ad-hoc concatenation). `[enforced]`
- **Untrusted boundary:** treat model outputs, tool args, and RAG/web content as untrusted; schema-validate before storing/rendering and escape HTML/markdown. `[enforced]`
- **Runtime caps in code:** enforce tool allowlists, token/cost budgets, timeouts, and max loop steps in code (never prompt-only). `[enforced]`
- **Stub contract tests:** wrap providers behind typed adapters with deterministic fakes (no live paid APIs in CI). `[enforced]`
- **Redacted golden evals:** versioned PII-redacted eval set for prompt/model upgrades logging latency, cost, schema-pass rate, accuracy. `[review]`
