# Web, mobile, and UI

| Candidate | Use when | Verify |
| --- | --- | --- |
| Next.js App Router | SaaS, commerce, or fullstack React requiring server rendering or colocated server entry points. | Rendering mode, runtime dependencies, and deployed smoke test. |
| React + Vite | SPA or internal dashboard where browser rendering is sufficient. | Hosting fallback, API origin and auth, and deep links. |
| Astro | Landing pages, blogs, and docs with static content and selected interactive islands. | Dynamic routes, adapter if needed, and deployed output. |
| TanStack Start | Fullstack React with typed routing and server functions. | Server function behavior and deployment adapter for the target. |
| SvelteKit / Nuxt | An existing Svelte or Vue team or codebase needs a web app with route-level rendering choices. | Server/client module boundaries, deployment adapter, auth flow, and required UI libraries. |
| React Native + Expo | iOS and Android with a TypeScript team, optionally sharing contracts or logic with web/backend. | Native modules, permissions, release builds, and browser parity if using Expo Web. |
| Flutter | Mobile-first products with custom rendering, animation, or existing Dart expertise. | Plugin coverage, device performance, and release builds. |
| Tailwind CSS + shadcn/ui | Web UI with local components and token-driven styling. | Required primitives, keyboard behavior, and component update ownership. |
| NativeWind | Class-based styling in Expo or React Native. | Supported styles, bundler setup, and rendering on target devices. |
| Tremor / Recharts | Business dashboards or chart-heavy features. | Accessibility, chart interactions, and representative dataset size. |
| React Hook Form / TanStack Query / Zustand | React forms with validation, client-owned remote data, or shared ephemeral UI state, respectively. Start with platform and framework primitives for flows they already cover. | One schema per input contract, one owner per query cache, SSR hydration where used, and state reset on account changes. |
