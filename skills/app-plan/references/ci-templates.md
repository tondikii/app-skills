# CI Templates (`.github/workflows/ci.yml`)

Wave 0 of `M1` creates `.github/workflows/ci.yml` matching the archetype. Pin action versions; adapt commands, configs, services, and runners to the approved stack (headless skips browser; device-only runs local storage/upgrade checks). Stage checklist: [code-standard-enforcement.md](../../app-architect/references/code-standard-enforcement.md#3-required-ci-pipeline-stages).

## 1. Web / Fullstack Node (pnpm/npm)
```yaml
name: CI
on:
  push:
    branches: [main, "m*"]
  pull_request:
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm # or pnpm (add pnpm/action-setup@v4 first)
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run format:check # when formatter script is configured
      - run: npm test
      # Persistent DB: add pinned DB service container + run `npm run test:integration`
      - run: npm run build
      - run: npm audit --audit-level=high
  e2e:
    runs-on: ubuntu-latest
    needs: verify
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run test:e2e:install # project script: playwright install --with-deps chromium
      - run: npm run test:e2e # includes @axe-core/playwright assertions
      # Optional: Lighthouse CI + bundle-size check per NFR-*
```

## 2–4. Other Archetype Deltas
- **RN / Expo:** `verify` = install, typecheck, lint, unit, `npm audit --audit-level=high`; E2E = Maestro on Android emulator (`ubuntu-latest` w/ KVM) or manual iOS gate (macOS).
- **Flutter:** pre-installed SDK (or org-approved 40-char SHA setup action), `flutter pub get`, `flutter analyze`, `flutter test`; optional `npx @google/design.md@0.5.0 lint DESIGN.md` (as devDep).
- **Python / Go / Rust:** swap `verify` for `ruff`/`mypy`/`pytest` + `pip-audit`, `go vet`/`go test ./...` + `govulncheck`, or `cargo clippy`/`cargo test` + `cargo audit`.

## 5–6. Security & Optional Hooks
- **Recommended:** pinned secret scanner (or 40-char SHA action, `fetch-depth: 0`), CodeQL/pinned Semgrep (public/sensitive), DB migrations on empty + seeded prior-schema fixtures, preview smoke (`/healthz` + primary link + critical route).
- **Optional:** codegen drift (`git diff --exit-code`), Playwright `toHaveScreenshot()` on pinned CI image (no auto-update), staging-only `k6` load smoke ([advanced-testing.md](../../app-execute/references/advanced-testing.md)).
