# Frontend Code Standard (Web UI)

Reusable RFC-2119 rules for Web SPA, MPA, and fullstack meta-frameworks (React/Next.js, Vue/Nuxt, Svelte/SvelteKit, Astro). Snippets are stack-adaptable TS/JSX illustrations. File-size caps live in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## Contents

- [1. Route/Screen Entry, Loaders & Skeletons](#1-routescreen-entry-loaders--skeletons)
- [2. Server vs Client Boundary](#2-server-vs-client-boundary)
- [3. Component Structure](#3-component-structure)
- [4. Props & Callbacks](#4-props--callbacks)
- [5. Lifecycle & Effects](#5-lifecycle--effects)
- [6. State Management](#6-state-management)
- [7. Forms & Validation](#7-forms--validation)
- [8. Styling & Assets](#8-styling--assets)
- [9. Loading/Empty/Error States & Accessibility](#9-loadingemptyerror-states--accessibility)
- [10. Client Data Fetching & SSR Hydration](#10-client-data-fetching--ssr-hydration)

---

## 1. Route/Screen Entry, Loaders & Skeletons

- Route/page entries MUST stay thin: validate route/search params, fetch or initiate server data, enforce route-level auth redirect, and compose feature components. `[review]`
- Routes with async data SHOULD provide a matching skeleton/loading boundary and a scoped error boundary so failures never crash the full shell. `[review]`
- Layouts MUST NOT perform heavy per-page data fetching that blocks unrelated child routes. `[review]`
- Prefer streaming/parallel fetches (`Promise.all` or framework loader equivalents) over sequential waterfalls. `[review]`

## 2. Server vs Client Boundary

- Default to server-rendered / non-interactive components in fullstack meta-frameworks; mark the **smallest possible leaf** as client-side (`'use client'`, client island, etc.). `[enforced]`
- Props crossing the server-to-client boundary MUST be minimal, serializable DTOs — never DB rows, class instances, secrets, or functions. `[review]`
- Compose server children inside client wrappers via `children` / slots instead of marking the entire subtree client-side. `[review]`
- Client-reachable files MUST NOT import server-only modules, DB clients, or env secrets. `[enforced]`

```tsx
// Server entry (thin): fetches DTO, renders static shell + minimal client leaf
export async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderSummary(id); // server-only service -> DTO
  if (!order) notFound();
  return (
    <section>
      <h1>{order.reference}</h1>
      <OrderStatusBadge status={order.status} />
      <CancelOrderButton orderId={order.id} initialStatus={order.status} />
    </section>
  );
}
```

## 3. Component Structure

- One primary exported component per file. Follow the cap table in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files). `[enforced]`
- **Layer overrides:** private non-exported subcomponents in the same file MUST stay **`< 30` lines**. Extract non-trivial component logic into a custom hook/composable when it exceeds **`30` lines** or uses **`> 3` hooks/composables**. `[review]`
- Separate pure formatting/mapping helpers into a sibling utility file so components focus on structure and interaction. `[review]`
- Avoid deep JSX/template nesting (`> 4` levels); extract cohesive subcomponents early. `[review]`

## 4. Props & Callbacks

- Type props explicitly as `<ComponentName>Props` (e.g., `OrderCardProps`). `[enforced]`
- Keep a **~5-prop soft cap** on leaf components; beyond that, group into a typed DTO object or compose via children/slots. `[review]`
- Name event callbacks with `on<Event>` (e.g., `onSubmit`, `onSelectRow`). Internal handlers use `handle<Event>`. `[review]`
- Do NOT create single-use generic wrapper components that only forward props without adding semantics, layout, or styling. `[review]`

## 5. Lifecycle & Effects

- MUST NOT fetch initial data or compute derived state inside effects (`useEffect`, `watchEffect`, `$effect`). Derive during render or fetch via framework loaders / query hooks. `[review]`
- Every effect that registers a subscription, event listener, timer, observer, or `AbortController` MUST return a deterministic cleanup function. `[enforced]`
- Do NOT add speculative memoization (`useMemo`/`useCallback`/`React.memo`) when the framework compiler handles it or profiling shows no issue; memoize only for referential stability required by effect deps or measured hot paths. `[review]`
- Never suppress exhaustive-dependency warnings (`react-hooks/exhaustive-deps` or equivalent); restructure the state or callback instead. `[enforced]`

## 6. State Management

Enforce this strict precedence order (pick the lowest tier that fits):

1. **Local component state** — ephemeral UI toggles, hover, uncontrolled drafts.
2. **URL search params / route state** — filters, sort, pagination, active tab (shareable and reload-safe).
3. **Scoped client UI store** — cross-component UI state (sidebar open, modal queue, wizard draft).
4. **Remote query cache** — all server-owned data (fetching, dedup, stale-while-revalidate, invalidation).

- MUST NOT mirror server/API data inside a global client UI store. `[review]`
- Consume stores via narrow selectors (never subscribe to the whole store object). `[enforced]`
- Reset all account- or tenant-scoped client stores and query caches on logout or account switch. `[review]`

## 7. Forms & Validation

- Share a single pure validation schema between form validation and server handler — one source of truth for rules and error messages. `[enforced]`
- Guard every submit action against double submission (disable button / ignore re-entrant submit while pending). `[review]`
- Normalize server failures into one predictable channel: field-level errors attached to inputs, and form-level banner/toast for unexpected or conflict errors. `[review]`
- Preserve user input on failed submissions; never reset the form before a confirmed success response. `[review]`

## 8. Styling & Assets

- Style with semantic **design-token CSS variables** (`--color-surface`, `--spacing-md`, etc.) rather than hardcoded hex values or arbitrary magic numbers. `[review]`
- Use one utility merge / variant helper (e.g., `cn()` + variant builder) for conditional classes; avoid raw inline `style` objects except truly dynamic values (coordinates, progress %). `[review]`
- Use the framework's optimized image, link, and font primitives (explicit dimensions / aspect ratio to prevent layout shift). `[enforced]`
- Keep styles co-located or utility-based; do not introduce global CSS overrides that leak across unrelated features. `[review]`

## 9. Loading/Empty/Error States & Accessibility

- Every data-driven view MUST explicitly handle **loading**, **empty** (with helpful next action), **error** (with retry or recovery), and **success** states. `[review]`
- Use semantic HTML (`button` for actions, `a` for navigation, `main`/`nav`/`section`/`h1–h3` hierarchy). `[enforced]`
- Every form control MUST have an associated accessible `<label>` (visible or `aria-label` when icon-only). `[enforced]`
- Use the project's locked accessible primitive library (e.g., Radix/Ark/Headless UI) for dialogs, dropdowns, comboboxes, and date pickers — NO raw unstyled `<select>` or `<input type="date">` without an `ADR-*`. `[review]`
- Ensure keyboard reachability, visible focus rings, and escape-to-close on overlays. Enable accessibility lint rules (e.g., `jsx-a11y`) at **`error`**, not `warn`. `[enforced]`
- For SEO, metadata, i18n, and RTL rules, follow [platform-checklists.md](../../app-execute/references/platform-checklists.md#1-seo--web-platform-public-web).

## 10. Client Data Fetching & SSR Hydration

- Centralize cache/query keys in a typed **key factory** scoped by `tenantId` / actor when data is private, plus filters and pagination. `[enforced]`
- Never scatter ad-hoc raw `fetch()` calls inside UI components; route client reads/writes through a typed API client module. `[enforced]`
- For SSR/hydration, prefetch using a **per-request** query client — never share a mutable singleton cache across server requests (cross-user data leak). `[enforced]`
- Cancel or ignore superseded requests (via query library or `AbortSignal`) when rapid filter/search inputs change. `[review]`

```ts
// Typed query-key factory scoped by tenant and filters
export const orderKeys = {
  all: (tenantId: string) => ['orders', tenantId] as const,
  list: (tenantId: string, filters: { status?: string; page: number }) =>
    [...orderKeys.all(tenantId), 'list', filters] as const,
  detail: (tenantId: string, orderId: string) =>
    [...orderKeys.all(tenantId), 'detail', orderId] as const,
};
```
