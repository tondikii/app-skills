# Enforcement and scaffold checks

Use this matrix as a menu. The commands assume pnpm scripts wired to these tools. Transcribe only the exact commands implemented or planned for the project.

| Standard | Automated mechanism and example command | Diff evidence where judgment is needed |
| --- | --- | --- |
| Layer direction / public imports | ESLint `no-restricted-imports` per role for aliases and known import paths, or a dependency graph tool that resolves both alias and relative paths. Run `pnpm lint` or `pnpm check:boundaries`. | Public entry points expose only the intended API, and the client-safe barrel has no server-only dependency. |
| Types and export conventions | `tsc --noEmit` via `pnpm typecheck`; `@typescript-eslint/no-explicit-any` and `import/no-default-export` via `pnpm lint` with router/config exceptions. | Public types represent the domain and serializable DTOs used by consumers. |
| Env access | ESLint `no-restricted-properties` for `process.env` outside the env module, with targeted framework/fixture exceptions. Use `pnpm lint` plus config schema tests. | Client-accessible modules only reference public settings. |
| Size/style/generated content | Per-glob line rules, `pnpm format:check` (e.g. Prettier with Tailwind class sorting), and any deterministic regeneration check chosen for managed files. | A split preserves ownership; regenerate/edit artifacts according to their declared policy. |
| Client and cache API restrictions | Scoped lint for imports or cache APIs restricted by the selected profile. Exercise the server-only guard with an intentional client import and run the production build with representative routes. Use `pnpm lint` and `pnpm build`. | Small client boundary, scoped cache entries, and correct invalidation for the required freshness. |
| Accessibility | `jsx-a11y` at error level where configured; browser or mobile tests for critical control interactions. Use `pnpm lint` and the chosen E2E command. | Keyboard/focus order, labels, recovery, and accessibility of custom controls. |
| Validation, access, migrations, UI behavior | Scripts such as `pnpm test:unit`, `pnpm test:integration`, `pnpm test:e2e` for Vitest and Playwright. Include actual DB/emulator prerequisites and test commands in Wave 0 and CI. | Check resource ownership on every read/write, scoped DTO fields, migration compatibility, and test realism. |

Example lint override for a project with an ESLint flat config and `@/` imports. It enforces the listed alias path; use a resolved-boundary check or additional restrictions if relative paths can bypass it.

```js
{
  files: ["src/app/**/route.ts", "src/features/*/actions/*.action.ts"],
  rules: {
    "no-restricted-imports": ["error", {
      patterns: [{ group: ["@/db", "@/db/**"], message: "Call the feature service." }],
    }],
  },
}
```

Example architecture entries showing how to carry a rule into Wave 0 and review:

| Rule | Scope | Enforcement | Mechanism and command, or diff evidence |
| --- | --- | --- | --- |
| **Route storage boundary.** Route handlers and actions access storage through the feature service. | `src/app/**/route.ts`, `src/features/*/actions/*.action.ts` | Automated | Wave 0 configures resolved import restrictions in the project lint config. Run `pnpm lint`. During setup, a feature-service import passes and both alias and relative DB imports fail. |
| **Post update authorization.** Authorize the actor and resource as part of the write. | Post update service/repository and its entry points | Review | Inspect the scoped predicate or transaction policy. Check an integration case where a different actor is denied and the stored post stays unchanged. Verify the success response exposes only the post ID. |

In Wave 0 use a frozen install, run the chosen typecheck, lint, format, unit, integration, build, and E2E checks, and reproduce their runtime/services in CI. For Next.js profiles, verify the page/loader build with Cache Components, React Compiler configuration, auth ID and schema generation, Drizzle casing and migration behavior, action callback/result types, and lint override scope where selected. If shipping project skills, verify the configured skill discovery path and validator (e.g. `skills-ref validate <skill-directory>`) through the project-kit workflow. Record each deferred compatibility check with the command and expected result.
