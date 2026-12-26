# Extra Runtime Profiles (Conditional)

Load **only** the sections matching active project surfaces. File-size caps live in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## 1. Desktop (Tauri / Electron)

- **Typed IPC contracts:** define shared request/response schemas for every renderer <-> main/core command; generate or share types rather than passing untyped JSON bags. `[enforced]`
- **Allowlisted bridge / capabilities:** expose only explicitly named commands through the preload/capabilities manifest — never expose a generic shell-exec, arbitrary FS-read, or raw Node/system API to the renderer. `[enforced]`
- **Privileged validation:** validate and authorize every argument inside the privileged main/Rust handler as untrusted input (assume renderer content could be compromised). `[enforced]`
- **Zero Node/FS in renderer:** keep renderer code strictly browser-sandboxed; isolate FS, keychain, OS dialogs, and auto-updater calls behind typed backend adapters. `[enforced]`
- **OS matrix checks:** run build, IPC smoke, and path/permission tests across every supported target OS (Windows, macOS, Linux) in CI — normalize path separators and line endings cleanly. `[review]`

## 2. CLI Binaries

- **Thin command entry:** parse flags/args, invoke one pure core/use-case function, format stdout/stderr, and return a deterministic exit code. No business logic inside command handlers. `[review]`
- **Stable exit codes:** map `ErrorCode` consistently (`0` success, `1` runtime/internal error, `2` usage/validation error, plus documented domain codes). `[enforced]`
- **Dual output contract:** write structured data/results to `stdout` and human diagnostics/errors/progress to `stderr`. Support a `--json` flag with a stable versioned schema when machine consumption is promised. `[review]`
- **Isolated adapters:** keep filesystem, network, env, and subprocess calls behind testable adapters; pure core logic receives plain typed inputs. `[enforced]`
- **Temp-dir tests:** test CLI commands against isolated temporary directories and mocked/local endpoints; never mutate the caller's real home directory or repo state. `[enforced]`

## 3. AI / LLM-Backed Features

For threat-model, privacy, cost, and prompt-injection safety gates, follow [security-and-privacy.md](security-and-privacy.md#5-ai-backed-features-gate-conditional).

- **Versioned prompts & output schemas:** store system prompts, prompt templates, and structured output schemas in versioned source files — never concatenate ad-hoc prompt strings inside route handlers. `[enforced]`
- **Untrusted content boundary:** treat all model outputs, tool arguments, and retrieved RAG/web content as **untrusted external input**. Validate structured outputs against a schema before parsing, storing, or rendering; escape HTML/markdown safely. `[enforced]`
- **Enforced runtime caps in code:** enforce tool allowlists, per-request token/cost budgets, wall-clock timeouts, and max agent/tool loop steps in executable code — never rely on prompt text alone to stop runaway calls. `[enforced]`
- **Deterministic stub contract tests:** wrap every LLM provider behind a typed adapter interface with a deterministic fake/stub so unit and CI tests never hit live paid APIs. `[enforced]`
- **Redacted golden eval set:** maintain a small, versioned, **PII-redacted** golden evaluation set for prompt or model upgrades, logging latency, cost, schema-pass rate, and task accuracy. `[review]`
