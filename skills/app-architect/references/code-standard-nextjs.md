# Conditional profile for Next.js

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
