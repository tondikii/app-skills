# CI Templates (`.github/workflows/ci.yml`)

Wave 0 of `M1` MUST create `.github/workflows/ci.yml` matching the project archetype. Pin action versions; keep steps fast with caching.

Adapt these examples to the architecture's runtime, lockfile, and project commands. Wire each Automated standard to its exact command and supply required configs, services, fixtures, or emulator setup. Use the locked project version of the test runner. Headless projects exercise CLI or API flows without browser setup. Device-only apps run storage and upgrade checks with local fixtures or device storage.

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

## 2. Mobile (React Native / Expo)
- `verify` job: install, typecheck, lint, unit tests, `npm audit --audit-level=high`.
- E2E job: Maestro flows on Android emulator (`ubuntu-latest` with KVM) or note manual iOS gate (macOS required).

## 3. Flutter
- `verify` job: pre-installed Flutter SDK (or an org-approved setup action pinned to a full 40-char commit SHA), `flutter pub get`, `flutter analyze`, `flutter test`.
- Design lint job (if Node tooling is used): `npx @google/design.md@0.5.0 lint DESIGN.md` (with `@google/design.md@0.5.0` installed as a devDep).

## 4. Python / Go / Rust CLI or API
- Replace `verify` commands with the ecosystem equivalents (e.g., `ruff`, `mypy`, `pytest`; `go vet`, `go test ./...`; `cargo clippy`, `cargo test`), plus dependency audit (`pip-audit` / `govulncheck` / `cargo audit`).

## 5. Security Scanning & Release Smoke Checks *(Recommended)*
- **Secret scanning:** add a job using a pinned secret scanner CLI or an org-approved action pinned to a full 40-char commit SHA (with `fetch-depth: 0` on checkout) so committed keys/tokens fail CI.
- **SAST *(if public/sensitive)*:** add GitHub CodeQL or pinned Semgrep rules for the active languages.
- **Migration upgrade check *(if persistent DB)*:** apply migrations on both a fresh database and a seeded prior-schema fixture in CI.
- **Preview deploy smoke test *(when deploying previews)*:** hit `/healthz`, primary deep link, and critical API route against the preview URL after deploy.

## 6. Optional Advanced Verification Hooks
- **Contract / schema drift:** regenerate OpenAPI/JSON Schema or typed RPC clients and run `git diff --exit-code` so API/client drift fails CI.
- **Visual regression:** run Playwright `toHaveScreenshot()` in the pinned CI OS/browser image; never auto-update snapshots in CI.
- **Load smoke *(staging only)*:** run `k6` thresholds manually or post-deploy against an ephemeral/staging URL with test data (see `skills/app-execute/references/advanced-testing.md`).
