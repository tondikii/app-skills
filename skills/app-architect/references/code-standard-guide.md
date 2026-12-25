# Code Standard Guide

## Turn this guide into project rules

1. **Inventory.** Read scoped repo instructions, existing standards, actual tool configuration, the selected stack, and the folder pattern. Locate a representative read, write, and an external or UI boundary for each applicable application surface. Preserve approved brownfield conventions and surface contradictions between written rules and configured checks for scoped resolution.
2. **Adapt.** For each active file role, define its paths, naming, permitted dependencies, and responsibility. Use the baseline and file-role map below, then apply the relevant [runtime profile](#profiles-by-runtime) or the [Next.js profile](#conditional-profile-for-nextjs). For caching, auth, migrations, sync, and other conditional rules, describe the application's actual data flow and failure behavior.
3. **Specify.** Give each mandatory rule a stable reference within **Code Standards** in `docs/ARCHITECTURE.md` and a path or operation scope. Link existing contracts and repo rules as their source. Mark mechanically verifiable requirements **Automated** with mechanism, exact command, prerequisites and pass condition. Mark behavioral or architectural judgment **Review** with the specific diff and test evidence to inspect. Capture structural and semantic requirements separately when they need different evidence.
4. **Prove.** Put shared enforcement and setup in Wave 0 and CI. Run one allowed and one rejected example for a new structural guard. Add feature-specific behavior tests alongside the dependent feature and wire their suite into CI. The project standard is ready when each active file role and risky flow has a rule, and each mandatory rule has an inspectable check or review criterion.

### Apply the standards to a change

- **Before editing.** Resolve the rules for the files and affected flows. Trace at least the changed entry point and its downstream owners. Check existing consumers, fixtures, and migrated or older data when their behavior could change.
- **Before commit.** Run the applicable commands. Inspect the diff against the linked Review criteria and cover relevant failure paths. Record the exact commands and outcomes, and any existing failure or unavailable prerequisite with its affected rule. A check that cannot run or fails remains unverified. Handle it through the execution workflow's recovery and exit criteria.
- **Change a rule through its source.** If implementation needs a different boundary, convention or tool, resolve the change in the owning architecture or repo rule and update its enforcement in scope. Recheck affected callers. Keep suppressions from silently granting exceptions.

## Baseline for all stacks

| Concern | Project rule and adaptation |
| --- | --- |
| Reproducible toolchain | Declare the runtime and package manager where supported, commit locks, and use frozen installs in CI. Choose pinning and update cadence explicitly for core dependencies. Use Renovate or Dependabot if it fits, prioritize security updates, and use the same runtime locally and in CI. |
| Language and naming | Use the project's documented language for identifiers and developer-facing text. Keep localized messages at the presentation boundary. In TS/JS prefer kebab-case file names, PascalCase components/types, camelCase functions/variables and dot-separated role suffixes such as `create-post.action.ts`. Use named exports subject to framework conventions. Enable strict TS, type boundary contracts explicitly, and narrow `unknown` before use. Apply ecosystem naming conventions elsewhere. |
| File responsibilities | Each source file has one primary responsibility and a clear public surface. Split by a coherent concern or role. If the team adopts line budgets for TS/JS, use per-glob rules and generated-file exclusions. The Next.js profile provides starter thresholds. |
| Entry points and imports | Keep routes, screens, controllers, commands, and IPC handlers thin. Adopt one dependency graph and public module API; restrict private cross-module imports. In TS, use the configured app alias for module boundaries and relative imports inside the module. Keep foundational utilities, config, and DB definitions below features. |
| Trust boundaries | Parse untrusted HTTP, CLI, IPC, file, device, or webhook input at entry. Define allowed fields, sizes and ranges. Map explicit fields to commands, parameterize storage queries, and encode output for the destination. Select or map explicit DTO fields before passing results to clients or writing external output. Keep secrets and storage representations behind their owning boundary. |
| Identity and authorization | Resolve identity and allowed tenant scope from trusted session or token context. Check ownership, role, and tenant scope on the resource in the use case or data policy, for reads and writes. Exercise the same policy through every entry point, including direct calls to actions, handlers or jobs where applicable. |
| Failures | Define one convention for expected errors with stable codes. Map them at the boundary to status, exit code, form feedback or UI state. Preserve deliberate distinctions between malformed input, missing data, conflict and access denial as defined by policy. Report unexpected failures centrally with safe correlation context and expose a generic fallback. Redact tokens and sensitive payloads from logs, traces and test artifacts. |
| Env and infrastructure | Validate configuration at startup or the framework's applicable entry point. Centralize raw env access, distinguish public and secret values, and keep example configuration current. Give infrastructure its own adapters and keep pure utilities free of I/O. Use comments to capture intent and remove commented-out code. |
| Write consistency | Use transactions, conditional writes, constraints, or the store's equivalent to preserve invariants under concurrency. Include actor/tenant scope in the write or protect access and change in the same consistency boundary. If delivery can repeat, persist deduplication state at the side-effect boundary. Use a durable handoff where committed data must eventually cause an external side effect. |
| Read/cache/sync | Define whether each consumer needs fresh data. For cached paths specify key scope, lifetime, invalidation and the observable behavior if refresh fails after commit. Include tenant, actor or permission-sensitive dimensions where needed. For offline sync, persist pending intent and define ordering, conflicts, retries, deletion propagation, and restart recovery. |
| Persistent schema | Choose ID and timestamp conventions, relationship/delete behavior, and indexes for actual queries. Version and review migrations. Exercise fresh installs and upgrades with populated fixtures. For rolling releases, sequence incompatible changes so old and new binaries can coexist and rehearse recovery for destructive changes. Use schema push for disposable databases if adopted. |
| External calls and jobs | Validate incoming events and use bounded timeouts and retry policies for dependencies. Authenticate webhooks before processing and use stable event IDs and deduplication for replay. Define terminal failure handling, safe recovery, and how operators observe stuck or failed work. Test timeouts, redelivery, and partial success where in scope. |
| Public compatibility | Treat emitted API, CLI, event, IPC and persisted formats as contracts. Check independently deployed or older consumers before tightening inputs, removing fields, or changing codes or formats. Define pagination ordering and bounds on list contracts that need them. |

### Public API and data flow

Use the same responsibility split for a UI route, API endpoint, CLI command, or desktop IPC request. Adapt the error shape and layer names to the language and framework.

```text
Entry point -> Parse input and resolve actor -> Use case
Use case -> Enforce business rule and resource access -> Storage adapter
Storage adapter -> Select and map permitted fields -> Typed result
Entry point -> Present result; invalidate affected caches after successful write
```

A TypeScript feature can expose client-safe types, schemas and UI from `features/posts/index.ts` and server services from `features/posts/server.ts`. Keep both public entry files as re-exports. Add a server-only guard where the framework provides one. Inspect the client entry's transitive imports. Use an existing compatible result contract or adopt a typed contract for expected failures:

```ts
export type ErrorCode =
  | "VALIDATION" | "UNAUTHENTICATED" | "FORBIDDEN"
  | "NOT_FOUND" | "CONFLICT";

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ErrorCode } };
```

The boundary maps the code to approved copy, status, or an exit code. Keep any field-level validation details scoped to the boundary's response schema.

## Standards by file role

Paths below use a TypeScript feature slice as an example. Map them to the selected stack, such as FastAPI routers and Pydantic schemas, or Flutter presentation, domain, and data. Add a directory only when the app uses its role.

| File role | Path example | What belongs there |
| --- | --- | --- |
| UI route, screen, layout | `app/**/page.tsx`, Expo screen, Flutter route | Compose feature UI, loading and error states. Move request-dependent reads to a loader/presenter and rules to the use case. |
| HTTP, CLI, IPC entry | `routes/<noun>.ts`, `commands/<verb>.ts` | Parse input, resolve actor, call a use case, map result to protocol. Keep storage queries behind the use case. |
| Loader and skeleton | `features/<d>/components/<noun>-loader.tsx`, `<noun>-skeleton.tsx` | Loader reads through the use case and passes a safe DTO to presentation. Skeleton owns the pending UI. |
| Domain, shared and layout UI | `features/<d>/components/<noun>-form.tsx`, `components/shared/`, `components/layout/` | One primary component per file. Keep shared primitives domain-agnostic and place app shell in layout. Use component composition, semantic controls, labels, and explicit pending, empty, and error states. |
| Mutation entry point | `features/<d>/actions/<verb>-<noun>.action.ts` | Validate input and actor, delegate once, use successful result for invalidation, return the stable result. Map validation errors to fields and other failures to the intended UI state. |
| Service/use case and repository | `features/<d>/services/<noun>.service.ts`, `repositories/<noun>.repository.ts` | Service owns invariants and access, returns typed business failures, and lets the error boundary handle unexpected infrastructure failures. Repository owns DB access when present. In a small app a server-only service can own queries if the graph explicitly allows it. Keep transport objects out of both. |
| Validation schema | `features/<d>/schemas/<noun>.schema.ts` | Pure, reusable schema with messages and inferred/derived input type. Keep storage and server-only code out of client-shared schemas. Apply schema on trusted entry even when the UI has already validated. |
| Cache tags and client query keys | `cache-tags.ts`, `query-keys.ts` | One factory per feature for list/detail keys, including tenant and search/pagination scope where applicable. Use the same factory for read, prefetch, and invalidation. |
| Hook / UI state store | `hooks/use-<name>.ts`, `stores/<name>.store.ts` | One hook or store per file with a deliberate API. Prefer named hook return fields and store selectors. Keep server query state in its data layer and ephemeral UI state close to its consumer. |
| Pure util / infrastructure / env | `lib/utils/<name>.ts`, `lib/<adapter>.ts`, `lib/env.ts` | Utilities handle one topic without I/O. Infrastructure owns clients/side effects and stays independent of features. Env schema centralizes runtime reads and exports typed values for the intended boundary. |
| Schema, relations, migrations | `db/schema/<table>.ts`, `relations.ts`, `migrations/` | Keep table definitions and shared columns independent of features. Name relationship behavior explicitly, manage versioned upgrades, and document ownership of generated files. |
| Test support and suites | `<file>.test.ts`, `*.int.test.ts`, `tests/factories/`, `e2e/` | Use the [testing standards](#testing-standards) to place suites and support files. |

### Testing standards

| Type | Design | Concrete check |
| --- | --- | --- |
| Unit | Co-locate with the source where supported. Cover pure utilities, schemas, and domain branches. Test interactive component behavior through accessible controls. Mock I/O only for isolated logic tests; use fixed time or fake timers where time matters. Organize arrange, act, assert around observable behavior. | Malformed input produces the expected code. A role check denies the disallowed actor. Prefer precise assertions to large snapshots. |
| Integration | Use a real instance of the selected DB/adapter when exercising persistence. Run against a CI service container or equivalent and a local Compose service where applicable. Use factories for valid defaults and isolate each test with a transaction, fresh DB, or deterministic cleanup. | Check applied migrations, round-trip DTOs, tenant denial, and writes under the project's retry/transaction rules. For SQLite, exercise fresh and prior schema fixtures. |
| Factories / fixtures | Provide one builder per entity with explicit override points for tests. Reuse fixtures for integration and E2E where practical. | Two tests can create independent records and run in either order. |
| E2E | Keep specs independent and seed through API or fixtures. Use role/label selectors first, test IDs as fallback, and wait on user-observable conditions. Use page objects for repeated interactions. Reuse auth fixtures/storage state when it keeps tests isolated. Retain traces, screenshots, or recordings on failure in ignored output paths. | Run a critical journey against the built app. Verify cross-user paths with separate sessions and independent test data. For headless work run the actual CLI or HTTP entry instead. |

Select tests by changed behavior. For a write, cover success plus the applicable malformed, denied, duplicate, concurrent, retry and rollback paths. For migrations, use a populated prior-version fixture and assert preservation of business data and constraints. When replacing the workflow's mock persistence adapter, run the same contract cases against mock and real implementations and separately test real storage failure behavior.

## Profiles by runtime

Apply the rows for the app's active surfaces and record the actual paths, tools and commands in the project standard.

| Surface | Rules to instantiate | Evidence |
| --- | --- | --- |
| Static or SPA web | Keep route composition separate from product rules. Validate external content or API responses at ingress. Use a typed client and define one owner for query data where applicable. Keep build-time public config separate from secrets. | Build and open a deep link on the target host. Exercise keyboard use and error/empty states. Check the built browser artifacts for private settings when changing config. |
| Standalone HTTP API | Use router/controller for validation and protocol mapping, a service for policy, and an adapter for I/O. Apply access and body limits consistently. Publish and test the selected API contract for independently shipped consumers. | Exercise the real HTTP entry with valid input, malformed input, denied access and a real storage path. Check version compatibility for breaking changes. |
| Expo, React Native, or Flutter | Use screens to compose, a state layer for interaction, and a repository for device/server access. Validate deep links and permission callbacks. Scope persisted data to the device user/account as applicable and define state reset on identity change. | Exercise permissions, lifecycle restart, offline behavior and data upgrade in a target emulator/device or packaged build. |
| Tauri or Electron | Define typed IPC commands with explicit inputs, outputs and capabilities. Validate at the privileged handler and keep privileged OS or storage calls behind that bridge. | Exercise allowed and rejected requests through the real bridge on the packaged app. Verify behavior across supported OSes when changing platform code. |
| CLI | Keep argument parsing, stdout/stderr formatting and exit-code mapping in the command entry. Use stable machine output when promised. Own filesystem and network effects in adapters. | Run the installed or built command with valid and invalid args in isolated fixtures and assert outputs, exit status and resulting files. |
| Worker, sync or webhook | Define the event envelope, tenant scope, timeout, retry/dedupe key and terminal state. Keep job acknowledgement aligned with durable outcomes. | Replay the same input, interrupt and restart processing, and verify stable state and observable recovery. |
| Model-backed feature | Version prompts and output schemas where behavior depends on them. Treat model output as untrusted. Enforce tool permissions in application code, bound steps/time/cost, and redact evaluation inputs and traces. | Use deterministic provider stubs for contracts, a representative eval set for quality, and a targeted provider smoke test for the selected capability. |

## Conditional profile for Next.js

Use the App Router guidance when selected. Confirm the version, runtime and feature flags. Record the concrete feature paths and choose only integrations used by the project. Read the selected version's [data security guide](https://nextjs.org/docs/app/guides/data-security) and [cache mode guidance](https://nextjs.org/docs/app/guides/migrating-to-cache-components) for framework-specific boundaries and APIs.

### Routes, components, and reads

- **Page and layout.** Use Server Components by default; have `page.tsx` and `layout.tsx` compose features. Implement loading via `loading.tsx` or Suspense with a feature skeleton, and errors via `error.tsx` with the version's required boundary convention. Under Cache Components, test the selected Suspense placement for uses of request-time params, cookies, sessions, and uncached reads.
- **Loader.** Place the async request-dependent read in a feature loader. Await route/search params if the version provides promises. Validate params, call the server public API, map not-found to `notFound()`, and use the applicable access or error boundary for other failures. Pass safe DTOs to presentation.
- **Route handler.** Use `route.ts` for external HTTP endpoints, auth integration, webhooks, and interactive client queries. Validate query/body, resolve actor, call the server service, and map business results to HTTP. Keep DB access behind the service or repository.
- **Components.** Place `"use client"` at the smallest practical interactive boundary. Pass supported serializable DTO props and compose server-rendered slots where appropriate. Define `<Name>Props` near the component, name callbacks `onX`, and extract state logic when it has an independent responsibility. Keep initial state deterministic across server and client to prevent hydration mismatches.
- **UI styling and accessibility.** If using Tailwind/shadcn, use token-backed colors/spacing, the project's `cn()` helper, `cva` variants where needed, and class sorting in the formatter. Use Next image/link/font primitives where they fit the selected target. Prefer approved semantic accessible components; verify labels, keyboard operation and loading/error feedback. Keep the generated-component policy explicit.
- **State.** Prefer local state, then URL state for shareable filters/pagination, then a client store for shared UI state. With Zustand, split state/actions, use selectors and apply changes through handlers/effects. For server-provided initial state, create a scoped store via factory/provider. With React Compiler, prefer compiler-managed memoization and record any manual memoization exceptions with their reason and an enforcing rule if adopted.
- **Interactive queries.** Use a query hook when a flow needs client-owned remote state (e.g. polling or infinite scroll). Use the feature key factory and a typed API client. For server prefetch, call the feature read directly, use a request-scoped query client, and dehydrate only safe data under the same key as the client. Define refetch timing and reset account-scoped query state on logout or account changes. Pass stable, single-read results as props.

Example for an App Router version with promise-shaped params and a request-dependent loader:

```tsx
// src/app/posts/[id]/page.tsx
import { Suspense } from "react";
import { PostDetailSkeleton } from "@/features/posts";
import { PostDetailLoader } from "@/features/posts/server";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PostDetailSkeleton />}>
      <PostDetailLoader params={params} />
    </Suspense>
  );
}
```

The server entry exposes the loader to routes and protects the data layer. The shared barrel exports the skeleton and other browser-safe feature code.

### Actions, services, and cache

- **Schema and form.** Export `<verb><Noun>Schema` and the inferred `<Verb><Noun>Input` from a side-effect-free Zod file. With React Hook Form use `zodResolver` and the same base schema as the server action. Render schema/field errors and disable repeat submission while pending.
- **Server Action.** One named action per `<verb>-<noun>.action.ts`, with `"use server"` and only framework-compatible exports. With next-safe-action, use authenticated middleware and `.inputSchema(...)`. Middleware identifies the actor, the service checks resource access, and the action invalidates after a successful result and returns that typed result. Keep DB imports and domain rules out of actions.
- **Client action failures.** Normalize validation errors, unexpected/auth server errors, and a failed business `Result` in one helper if using next-safe-action. Preserve field-level validation and safe error codes/messages, and let the component decide presentation. Verify action result shapes and hook callback signatures for the installed version.
- **Server service.** Guard the server public API and directly importable services with `server-only`. Prefer named async functions with validated input and explicit actor where required. Return typed results for expected business failures; central error handling captures unexpected exceptions. Keep request objects, session reads, repeated transport parsing, and cache invalidation out of services.
- **Cached server reads.** With Cache Components and compatible APIs, colocate deliberate `"use cache"`, `cacheTag`, and `cacheLife` with the read. Keep request/session and per-tenant reads outside public caches. If the project adopts one cache model, restrict legacy segment flags and APIs where they conflict with it. Use the tag factory and verify existing consumers before changing cache behavior.
- **Invalidation.** After the commit, use the version-verified API for the required semantics. Where supported, choose `updateTag` inside actions for read-your-own-writes, `revalidateTag(tag, "max")` for stale-while-revalidate, or `revalidatePath` for a path-based boundary. Route handlers use compatible APIs. Refresh matching client query keys when they own a copy of the same data. Verify the response distinguishes a failed write from stale data after a successful write where the distinction affects retry behavior. [updateTag](https://nextjs.org/docs/app/api-reference/functions/updateTag) · [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)

Example action for a project that verified next-safe-action and the selected tag API:

```ts
"use server";

import { updateTag } from "next/cache";
import { authClient } from "@/lib/safe-action";
import { postTags } from "../cache-tags";
import { updatePostSchema } from "../schemas/post.schema";
import { updatePost } from "../services/post.service";

export const updatePostAction = authClient
  .inputSchema(updatePostSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await updatePost(parsedInput, ctx.session.user.id);
    if (result.ok) {
      updateTag(postTags.list());
      updateTag(postTags.detail(result.data.id));
    }
    return result;
  });
```

For the same feature, define accepted fields in the schema and enforce ownership in the write itself. The example assumes a personal post with transferable ownership and a policy that treats missing and inaccessible posts alike.

```ts
// schemas/post.schema.ts
import { z } from "zod";

export const updatePostSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(3, "Enter at least 3 characters").max(120),
});
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
```

```ts
// services/post.service.ts
import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema/posts";
import type { Result } from "@/lib/result";
import type { UpdatePostInput } from "../schemas/post.schema";

export async function updatePost(
  input: UpdatePostInput,
  actorId: string,
): Promise<Result<{ id: string }>> {
  const [updated] = await db
    .update(posts)
    .set({ title: input.title })
    .where(and(eq(posts.id, input.id), eq(posts.authorId, actorId)))
    .returning({ id: posts.id });

  return updated
    ? { ok: true, data: updated }
    : { ok: false, error: { code: "NOT_FOUND" } };
}
```

This example uses the direct service-to-DB layout. In a project with repositories, move the scoped query to the repository and keep the resource policy and result mapping at the use-case boundary. If the resource belongs to a tenant, carry trusted tenant context into the predicate or use the project's equivalent isolated data policy.

Example review evidence for the write: the service constrains the update by post ID and actor/tenant or uses an equivalent atomic policy. It whitelists writable fields, returns the minimal `{ id }` DTO, and reports a stable expected failure for denied or absent resources. Integration tests exercise both success and denial with real data. The action and any client cache invalidate only after success.

### Drizzle and Better Auth profile

- Keep `db/index.ts` for the client and `db/schema/<plural-table>.ts` for one table per file, with inferred select/insert types. Use camelCase in TS and snake_case in SQL if the selected migration/runtime casing matches. Keep relations in a dedicated definition when it prevents circular imports; add explicit on-delete behavior and indexes for foreign key access patterns. Select explicit columns for DTOs.
- For PostgreSQL, choose shared ID and time column helpers. If the project selects UUID v7, verify how each write path generates it, including any Better Auth tables and external writers. Document timezone and the mechanism that updates `updatedAt` for all write paths. Keep seed and factories separate from production writes.
- Generate auth schema with the selected Better Auth CLI workflow and document how to regenerate it. Generate and commit Drizzle migrations, review SQL for upgrade behavior, and apply versioned migrations to staging and production. Keep schema push for throwaway DBs. Set an explicit policy for generated shadcn files, auth schema, migration output, and intentional custom migrations or vendored UI edits.
- For Vitest + Playwright, co-locate `<file>.test.ts(x)` and service `*.int.test.ts` as appropriate. Use `tests/factories/` for builders and `e2e/<feature>.spec.ts`, `e2e/pages/`, `e2e/auth.setup.ts` for independent browser journeys. Exercise real PostgreSQL via Compose locally and a service container in CI when selected. Capture traces and other failure artifacts through the Playwright configuration.

### Optional line budgets

These starter thresholds are optional for TS projects. Measure with `max-lines` per active file glob, excluding blank lines/comments and tool-managed files. Review responsibility even when a file fits the cap.

| Cap | File roles |
| --- | --- |
| 40 | Module barrels, cache tags, shared DB columns |
| 50 | Query keys |
| 60 | Route UI, loaders, env, factories, E2E auth setup |
| 80 | Route handlers, Server Actions, hooks |
| 100 | Schemas, stores, pure utils, DB tables, page objects |
| 120 | Infrastructure adapters |
| 150 | Domain/shared/layout components, services, relations, E2E specs |
| 200 | Unit and integration test files |

For a 40-line non-component function budget, use a separate `max-lines-per-function` override and check that it applies to the intended globs.

## Enforcement and scaffold checks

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
