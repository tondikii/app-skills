# Enforcement & Scaffold Checks

Transcribe only commands actually wired in the project (examples use `pnpm`).

| Standard | Automated mechanism / command | Review evidence |
| --- | --- | --- |
| Layer / public imports | ESLint `no-restricted-imports` (alias + relative) or dep-graph tool (`pnpm lint` / `pnpm check:boundaries`) | Client-safe barrels free of server-only deps |
| Types & exports | `tsc --noEmit` (`pnpm typecheck`); `@typescript-eslint/no-explicit-any`, `import/no-default-export` | Domain/serializable DTO types at boundaries |
| Env access | ESLint `no-restricted-properties` for `process.env` outside env module + schema test | Client code reads public vars only |
| Size, format & generated | Per-glob `max-lines`, `pnpm format:check`, regeneration check for managed files | Cohesive splits; generated-file policy obeyed |
| Client & cache boundaries | Scoped lint + `server-only` build proof (`pnpm lint`, `pnpm build`) | Small `"use client"` boundary; scoped cache keys/tags |
| Accessibility & behavior | `jsx-a11y`, `pnpm test:unit`, `pnpm test:integration`, `pnpm test:e2e` (real DB/emulator in CI) | Keyboard/focus, authz predicates, migrations, realistic tests |

```js
// ESLint flat-config snippet (also block relative paths if they can bypass alias rules)
{
  files: ["src/app/**/route.ts", "src/features/*/actions/*.action.ts"],
  rules: {
    "no-restricted-imports": ["error", {
      patterns: [{ group: ["@/db", "@/db/**"], message: "Call the feature service." }],
    }],
  },
}
```

Wave 0 runs a frozen install plus typecheck, lint, format, unit, integration, build, and E2E checks mirrored in CI. Record any deferred compatibility proof with its exact command and expected result.
