# Frontend Code Standard (Web UI)

RFC-2119 rules for Web SPA/MPA/fullstack frameworks (React/Next.js, Vue/Nuxt, Svelte/SvelteKit, Astro). File caps: [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## 1. Route Entry, Loaders & Skeletons
- Route/page entries MUST stay thin: validate params, fetch/initiate data, enforce route auth redirect, compose feature components. `[review]`
- Provide matching loading/skeleton and scoped error boundaries for async routes; layouts MUST NOT block child routes with heavy per-page fetches. `[review]`
- Fetch independent data in parallel (`Promise.all` / loader equivalents). `[review]`

## 2. Server vs Client Boundary
- Default to server/non-interactive components; mark the **smallest leaf** client-side (`'use client'`, island). `[enforced]`
- Cross the boundary with minimal serializable DTOs only (no DB rows, classes, secrets, functions). Compose server children via `children`/slots. `[review]`
- Client-reachable files MUST NOT import server-only modules, DB clients, or env secrets. `[enforced]`

## 3. Component Structure
- One primary exported component per file. **Overrides:** private non-exported subcomponents `< 30` lines; extract hooks/composables when logic `> 30` lines or `> 3` hooks. `[enforced]`/`[review]`
- Move pure formatting/mapping to sibling utils; extract subcomponents before JSX/template nesting exceeds `4` levels. `[review]`

## 4. Props & Callbacks
- Type props as `<ComponentName>Props`; soft cap **~5 props** on leaf components (group into DTO or compose beyond that). `[enforced]`/`[review]`
- Name callbacks `on<Event>`, internal handlers `handle<Event>`. Avoid single-use pass-through wrappers. `[review]`

## 5. Lifecycle & Effects
- MUST NOT fetch initial data or compute derived state in effects (`useEffect`, `watchEffect`, `$effect`); derive in render or use loaders/query hooks. `[review]`
- Every subscription, listener, timer, observer, or `AbortController` MUST return cleanup. Never suppress exhaustive-deps rules. `[enforced]`
- Avoid speculative `useMemo`/`useCallback`/`React.memo`; memoize only for required referential stability or measured hot paths. `[review]`

## 6. State Management
Pick lowest tier: **(1) Local state** (ephemeral UI) -> **(2) URL params** (filters/sort/pagination/tab) -> **(3) Scoped UI store** (sidebar/modals/wizard) -> **(4) Remote query cache** (server data).
- MUST NOT mirror server data in a global UI store; reset account/tenant stores and query caches on logout/switch. `[review]`
- Subscribe to stores via narrow selectors only. `[enforced]`

## 7. Forms & Validation
- Use the shared pure validation schema (§4). Guard submit against double-submit; preserve input on error and map failures to field errors + form banner/toast. `[enforced]`/`[review]`

## 8. Styling & Assets
- Use semantic design-token CSS variables (no raw hex/magic numbers) and one merge/variant helper (e.g., `cn()`). Avoid inline `style` except dynamic values. `[review]`
- Use framework-optimized image/link/font primitives with explicit dimensions/aspect ratio. No leaking global CSS overrides. `[enforced]`/`[review]`

## 9. States & Accessibility
- Data views MUST handle **loading**, **empty** (with next action), **error** (with retry), and **success**. `[review]`
- Semantic HTML (`button`/`a`, `main`/`nav`/`section`, `h1–h3`), associated `<label>`/`aria-label` on controls, a11y lint (e.g., `jsx-a11y`) at **`error`**. `[enforced]`
- Use locked accessible primitives (Radix/Ark/Headless UI) for overlays/comboboxes/date pickers — no raw `<select>`/`<input type="date">` without `ADR-*`. Keyboard reachability, focus rings, Esc-to-close. `[review]`
- SEO/metadata/i18n/RTL: [platform-checklists.md](../../app-execute/references/platform-checklists.md#1-seo--web-platform-public-web).

## 10. Client Data Fetching & SSR Hydration
- Centralize typed **query-key factories** scoped by `tenantId`/actor when private + filters/pagination. Route calls via a typed API client (no scattered raw `fetch()`). `[enforced]`
- SSR prefetch MUST use a **per-request** query client (no shared mutable singleton across requests). Cancel superseded requests via query library/`AbortSignal`. `[enforced]`/`[review]`

```ts
export const orderKeys = {
  all: (tenantId: string) => ['orders', tenantId] as const,
  list: (tenantId: string, filters: { status?: string; page: number }) =>
    [...orderKeys.all(tenantId), 'list', filters] as const,
  detail: (tenantId: string, orderId: string) =>
    [...orderKeys.all(tenantId), 'detail', orderId] as const,
};
```
