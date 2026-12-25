# Next.js App Router Profile

Conditional profile: load only when Next.js App Router is selected. Confirm version/flags against official [data security](https://nextjs.org/docs/app/guides/data-security) and [Cache Components](https://nextjs.org/docs/app/guides/migrating-to-cache-components) docs.

## Contents
- [Boundary Rules](#boundary-rules)
- [Golden Vertical Example](#golden-vertical-example)
- [Drizzle & Better Auth](#drizzle--better-auth)
- [Optional Line Budgets](#optional-line-budgets)

## Boundary Rules

- **Routes & loaders:** Server Components by default; `page.tsx`/`layout.tsx` compose features with `Suspense` + `loading.tsx`/`error.tsx`. Feature loaders await promise `params`, call the server public API, map missing data to `notFound()`, and pass safe DTOs.
- **Route handlers:** `route.ts` for external HTTP, auth, webhooks, and client queries; validate, resolve actor, delegate to service.
- **Client components & state:** smallest `"use client"` boundary; serializable DTO props; `<Name>Props`, `onX` callbacks; deterministic initial state. Prefer local -> URL -> scoped Zustand store (factory/provider for server initial data). Use React Compiler defaults when enabled.
- **Styling & interactive queries:** token-backed Tailwind/shadcn (`cn()`, `cva`), accessible semantic controls. For client-owned remote state, use the feature key factory, request-scoped SSR prefetch, and reset account state on logout.
- **Actions & services:** `"use server"` `<verb>-<noun>.action.ts` with authenticated middleware + `.inputSchema(schema)`. Server API/services guarded with `server-only`; return `Result<T>` for expected failures; no request/session/cache calls inside services.
- **Cache Components & invalidation:** colocate `"use cache"`, `cacheTag`, `cacheLife` with safe non-tenant reads; never cache per-tenant/session data publicly. After commit: `updateTag` inside actions for read-your-own-writes, `revalidateTag(tag, "max")` for SWR, or `revalidatePath`. Refresh matching client query keys on success. ([updateTag](https://nextjs.org/docs/app/api-reference/functions/updateTag) · [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag))

## Golden Vertical Example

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

```ts
// src/features/posts/schemas/post.schema.ts
import { z } from "zod";
export const updatePostSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(3, "Enter at least 3 characters").max(120),
});
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
```

```ts
// src/features/posts/actions/update-post.action.ts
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

```ts
// src/features/posts/services/post.service.ts
import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema/posts";
import type { Result } from "@/lib/result";
import type { UpdatePostInput } from "../schemas/post.schema";

export async function updatePost(input: UpdatePostInput, actorId: string): Promise<Result<{ id: string }>> {
  const [updated] = await db
    .update(posts)
    .set({ title: input.title })
    .where(and(eq(posts.id, input.id), eq(posts.authorId, actorId)))
    .returning({ id: posts.id });
  return updated ? { ok: true, data: updated } : { ok: false, error: { code: "NOT_FOUND" } };
}
```

*(With a separate repository layer, move the scoped query there and keep policy/result mapping in the service. Add tenant predicate where multi-tenant.)*

## Drizzle & Better Auth

- `db/index.ts` client + `db/schema/<plural>.ts` (one table/file, explicit `onDelete`, FK indexes, explicit DTO column selects).
- PostgreSQL UUID v7 / `updatedAt` consistency across all write paths (incl. Better Auth tables). Commit versioned migrations; schema push only for throwaway DBs. Document generated-file policy (shadcn, auth schema, migrations).
- Vitest (`*.test.ts(x)`, `*.int.test.ts`, `tests/factories/`) + Playwright (`e2e/<feature>.spec.ts`, `e2e/pages/`, `e2e/auth.setup.ts`).

## Optional Line Budgets

Measure via ESLint `max-lines` per glob (excluding blanks/comments/generated files); review cohesion even within caps.

| Cap | Roles |
| --- | --- |
| 40–60 | Barrels, cache tags, query keys, routes, loaders, env, factories, auth setup |
| 80–120 | Route handlers, actions, hooks, schemas, stores, utils, DB tables, page objects, adapters |
| 150–200 | Components, services, relations, E2E specs, unit/integration tests |
