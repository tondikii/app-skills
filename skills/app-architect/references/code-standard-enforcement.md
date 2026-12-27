# Enforcement Matrix, Guards & CI Stages

Instantiate into `docs/CODE_STANDARD.md` §8; wire every `[enforced]` rule into Wave 0 CI. Pin tool/action versions (semver or 40-char SHA).

## 1. Enforcement Matrix

| Rule | JS / TS | Python / Go / Dart | Evidence |
| --- | --- | --- | --- |
| File/function caps (§4) | ESLint `max-lines`, `max-lines-per-function` | Ruff `PLR0915` · `golangci-lint` `funlen` · line-count script | Single concern |
| Import boundaries | `no-restricted-imports` / `eslint-plugin-boundaries` | `import-linter` · `depguard` · `custom_lint` | Matches `ARCHITECTURE.md#7` |
| Barrels / public API | Restricted deep-import globs | `__all__` + `import-linter` · Go `internal/` · Dart `lib/src/` | Client `index` stays clean |
| Named exports | `import/no-default-export` (allow entries) | Python explicit · Go caps | Exceptions in §5 |
| Strict typing | `tsc --noEmit` (`strict`) + `no-explicit-any` | `mypy --strict`/`pyright` · `go vet` · `dart analyze --fatal-infos` | Scoped rationale |
| Centralized env | `no-restricted-properties` on `process.env` | Regex/Ruff on `os.environ` · `os.Getenv` · `Platform.environment` | One startup module |
| Client/server split | Server-only marker + ESLint rules | Package/API separation | Serializable DTOs |
| Scoped cache keys | Key-factory lint/grep + review | Explicit cache wrapper | Tenant + TTL + trigger |
| Formatting | Prettier / Biome `--check` | `ruff format --check` · `gofmt -l` · `dart format --output=none` | Matches config |
| Accessibility | `jsx-a11y` at `error` | Semantics checks + a11y scan | Keyboard/focus/contrast |
| Generated files | Regenerate + `git diff --exit-code` | Same codegen diff | Zero manual edits |
| Test tiers | Vitest/Jest + Playwright (Maestro/Detox) | `pytest` · `go test -race` · `flutter test` | Real DB; no sleeps |
| Audit & secrets | `npm audit --audit-level=high` + pinned scanner | `pip-audit` · `govulncheck` · pinned `gitleaks` | Zero high/crit CVEs |

## 2. Structural Guard Snippets

> **Bypass caveat:** Path-based `no-restricted-imports` rules MUST block **both** aliases (`@/modules/*/*`) **and** relative traversals (`../**/modules/*/*`).

```js
// eslint.config.mjs (flat config)
export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/generated/**', '**/*.{test,spec}.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
      'no-restricted-properties': ['error', { object: 'process', property: 'env', message: 'Use @/env.' }],
      'no-restricted-imports': ['error', { patterns: [
        { group: ['@/modules/*/*', '../**/modules/*/*'], message: 'Use module public entry (index/server).' },
        { group: ['**/db/**', '**/server/**'], message: 'DB/server import restricted to repo/service.' },
      ] }],
    },
  },
  { files: ['src/**/*.tsx'], rules: { 'max-lines-per-function': 'off' } },
  { files: ['src/db/**', 'src/**/*.repo.ts', 'src/**/*.server.ts', 'src/modules/*/server.ts'], rules: { 'no-restricted-imports': 'off' } },
  { files: ['src/env.ts', 'src/env.server.ts', '**/*.config.{ts,mjs,js}'], rules: { 'no-restricted-properties': 'off' } },
  { files: ['src/modules/*/{index,server}.ts'], rules: { 'max-lines': ['error', { max: 40, skipBlankLines: true, skipComments: true }] } },
];
```

**Equivalents:**
- **Python (`pyproject.toml`):** `ruff` `select = ["E","F","I","UP","B","SIM","PLR0915"]` (`max-statements = 40`) + `import-linter` `type = "layers"` (`["app.api","app.services","app.repositories","app.db"]`).
- **Go (`.golangci.yml`):** enable `[depguard, funlen, errcheck, govet, staticcheck]`, `funlen.lines: 40`, `depguard` denying `database/sql` in `**/handler/**/*.go`.
- **Dart (`analysis_options.yaml`):** `strict-casts: true`, `strict-raw-types: true`, `errors.missing_return: error`, rules `[always_declare_return_types, avoid_dynamic_calls, cancel_subscriptions, close_sinks]` + `custom_lint` blocking `presentation/` -> `data/`.

## 3. Required CI Pipeline Stages

Align with [ci-templates.md](../../app-plan/references/ci-templates.md):
1. Frozen install · 2. Typecheck · 3. Lint/guards (no `--fix`) · 4. Format check · 5. Unit & contract tests · 6. Integration tests (pinned DB container, empty + prior-schema migrations) · 7. Build (catch bundle leaks) · 8. E2E (headless + git-ignored artifacts) · 9. Dependency audit (fail high/crit) · 10. Secret scan *(Recommended; pinned CLI or 40-char SHA action)*.

## 4. Proving Every Structural Guard

For each new lint/boundary/CI check: (1) **Allowed fixture** exits `0`; (2) **Rejected fixture** (incl. alias + relative-path bypass) exits non-zero with expected rule; (3) **Clean up** temp fixtures or keep under a rule-test dir, and record the verified command in the Wave 0 PR or `docs/ARCHITECTURE.md` §11.
