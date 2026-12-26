# Enforcement Matrix, Guards & CI Stages

Instantiate this module into `docs/CODE_STANDARD.md` §8 and wire every `[enforced]` rule into Wave 0 CI. Pin all tool and action versions explicitly (semver or full 40-char commit SHA; no floating tags).

## Contents

- [1. Enforcement Matrix](#1-enforcement-matrix)
- [2. Copyable Structural Guard Snippets](#2-copyable-structural-guard-snippets)
- [3. Required CI Pipeline Stages](#3-required-ci-pipeline-stages)
- [4. Proving Every Structural Guard](#4-proving-every-structural-guard)

---

## 1. Enforcement Matrix

| Rule Category | JS / TS Tooling | Python / Go / Dart Equivalents | Review Evidence |
| --- | --- | --- | --- |
| File-size caps (§4 master table) | ESLint `max-lines` (skip blanks/comments) | Ruff / `pylint` · `golangci-lint` (`funlen`/script) · line-count check | Splits keep one clear responsibility |
| Function cap (<= 40 lines) | ESLint `max-lines-per-function` | Ruff `PLR0915` · `golangci-lint` `funlen` · custom lint | Cohesive helper extraction |
| Layer & import boundaries | ESLint `no-restricted-imports` / `eslint-plugin-boundaries` | `import-linter` · `depguard` · Dart `custom_lint` | Matches `docs/ARCHITECTURE.md#7-import-boundaries` |
| Module public API / barrels | Restricted deep-import glob patterns | `__all__` + `import-linter` · Go `internal/` · Dart `lib/src/` | Client `index` never exports server code |
| Export policy (named only) | ESLint `import/no-default-export` (allow framework entries) | Python explicit exports · Go exported caps | Exceptions logged in §5 |
| Strict typing / no untyped escape | `tsc --noEmit` (`strict: true`) + `@typescript-eslint/no-explicit-any` | `mypy --strict` / `pyright` · `go vet` · `dart analyze --fatal-infos` | Scoped rationale if unavoidable |
| Centralized env access | ESLint `no-restricted-properties` on `process.env` | Ruff/regex guard on `os.environ` · Go `os.Getenv` · Dart `Platform.environment` | Single validated startup module |
| Client / server boundaries | Framework server-only marker + ESLint import rules | API-only repo / package separation | Minimal client leaves; serializable DTOs |
| Caching bans / scoped keys | Key-factory lint/grep + review | Explicit cache wrapper enforcing tenant/TTL | TTL + invalidation declared |
| Formatting | Prettier / Biome `--check` | `ruff format --check` · `gofmt -l` · `dart format --output=none` | Matches committed config |
| Accessibility | `jsx-a11y` set to `error` | Semantics/label checks + automated a11y scan | Keyboard/focus/contrast verified |
| Generated-file integrity | Regenerate + `git diff --exit-code` in CI | Same codegen diff check | Zero manual edits inside generated files |
| Unit / Integration / Contract / E2E | Vitest/Jest + Playwright (or Maestro/Detox) | `pytest` · `go test -race` · `flutter test` | Real DB in integration; zero arbitrary sleeps |
| Dependency audit & secrets | `npm audit --audit-level=high` + pinned secret scanner | `pip-audit` · `govulncheck` · pinned `gitleaks` | Zero high/critical unwaived CVEs |

## 2. Copyable Structural Guard Snippets

### JS / TS (ESLint Flat Config — `eslint.config.mjs`)

> **Bypass caveat:** Path-based `no-restricted-imports` rules MUST block **both** alias paths (`@/modules/*/*`) **and** relative parent traversals (`../**/modules/*/*`). A rule that only checks aliases is trivially bypassed with `../../` or `../../../`.

```js
export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/generated/**', '**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'Import validated config from @/env instead.' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@/modules/*/*', '../**/modules/*/*'], message: 'Import only from module public entry (index/server).' },
            { group: ['**/db/**', '**/server/**'], message: 'Restricted server/DB import outside repository/service layer.' },
          ],
        },
      ],
    },
  },
  {
    // UI component render/build bodies are bounded by the file cap (template §4), not 40 lines
    files: ['src/**/*.tsx'],
    rules: { 'max-lines-per-function': 'off' },
  },
  {
    // Allow DB/server imports strictly inside repositories, db setup, and server-only entries
    files: ['src/db/**', 'src/**/*.repo.ts', 'src/**/*.server.ts', 'src/modules/*/server.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    // Allow env reads strictly inside the single validated env module and tests
    files: ['src/env.ts', 'src/env.server.ts', '**/*.config.{ts,mjs,js}'],
    rules: { 'no-restricted-properties': 'off' },
  },
  {
    // Role-specific max-lines override matching docs/CODE_STANDARD.md §4 (repeat per tier)
    files: ['src/modules/*/index.ts', 'src/modules/*/server.ts'],
    rules: { 'max-lines': ['error', { max: 40, skipBlankLines: true, skipComments: true }] },
  },
];
```

### Python (`pyproject.toml` — `ruff` + `import-linter`)

```toml
[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B", "SIM", "PLR0915"]
[tool.ruff.lint.pylint]
max-statements = 40

[tool.importlinter]
root_package = "app"
[[tool.importlinter.contracts]]
name = "Layer direction"
type = "layers"
layers = ["app.api", "app.services", "app.repositories", "app.db"]
```

### Go (`.golangci.yml` — `depguard` + `funlen`)

```yaml
linters:
  enable: [depguard, funlen, errcheck, govet, staticcheck]
linters-settings:
  funlen:
    lines: 40
  depguard:
    rules:
      handlers-no-db:
        files: ["**/handler/**/*.go"]
        deny:
          - pkg: "database/sql"
            desc: "Handlers must call services, never the DB directly."
```

### Dart / Flutter (`analysis_options.yaml`)

```yaml
analyzer:
  language:
    strict-casts: true
    strict-raw-types: true
  errors:
    missing_return: error
linter:
  rules: [always_declare_return_types, avoid_dynamic_calls, cancel_subscriptions, close_sinks]
```
Pair with `custom_lint` (or a small CI import check) to block `presentation/` importing `data/` or platform plugins directly.

## 3. Required CI Pipeline Stages

Align CI workflows with [ci-templates.md](../../app-plan/references/ci-templates.md):

1. **Frozen install** — `npm ci` / `pnpm install --frozen-lockfile` / `uv sync --frozen` (zero unpinned tool fetches).
2. **Typecheck** — `tsc --noEmit` / `mypy --strict` / `go vet` / `dart analyze`.
3. **Lint & structural guards** — ESLint / Ruff / `golangci-lint` / `import-linter` (zero `--fix` in CI).
4. **Format check** — Prettier / Biome / `ruff format --check` / `gofmt -l`.
5. **Unit & contract tests** — fast isolated suite (mock external I/O only).
6. **Integration tests** *(when a persistent DB is active)* — spin up a pinned DB/adapter service container, apply migrations (empty + populated prior fixture), run real DB tests.
7. **Build** — production build ensuring zero dead imports or client/server bundle leaks.
8. **E2E tests** *(when UI/critical flows apply)* — headless smoke/journey specs with failure artifacts uploaded under a git-ignored directory.
9. **Dependency audit** — language audit command failing on high/critical CVEs.
10. **Secret scanning** *(Recommended)* — run a pinned scanner CLI version (e.g., `gitleaks` pinned release) or GitHub Action pinned to a full 40-char commit SHA (per `docs/WORKFLOW_CONTRACT.md` §7).

## 4. Proving Every Structural Guard

Before trusting any new lint, boundary, or custom CI check, verify both directions on temporary fixtures:

1. **Allowed fixture** — a clean file following the rule MUST exit `0`.
2. **Rejected fixture** — a file deliberately violating the rule (including alias **and** relative-path bypass attempts) MUST exit non-zero with the expected rule name.
3. **Cleanup** — remove temporary proof fixtures or keep them under a dedicated rule-test directory; record the verified command in the Wave 0 PR or `docs/ARCHITECTURE.md` §11.
