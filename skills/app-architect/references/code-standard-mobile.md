# Mobile Code Standard

Reusable RFC-2119 rules for React Native / Expo and Flutter apps (adaptable to native iOS / Android). File-size caps live in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## Contents

- [1. Layering & Role Overrides](#1-layering--role-overrides)
- [2. Navigation & Deep Links](#2-navigation--deep-links)
- [3. App Lifecycle](#3-app-lifecycle)
- [4. Permissions](#4-permissions)
- [5. Offline, Local Storage & Identity Isolation](#5-offline-local-storage--identity-isolation)
- [6. Device UI & Accessibility](#6-device-ui--accessibility)
- [7. Performance & Lists](#7-performance--lists)
- [8. Native Bridge & Platform Modules](#8-native-bridge--platform-modules)

---

## 1. Layering & Role Overrides

Enforce strict unidirectional flow across mobile features:

`presentation/screens` -> `domain/state` -> `data/repositories` -> `platform/native adapters`

- **Screens** stay thin: bind route params, read state/view-model, trigger commands, handle loading/empty/error UI. No direct HTTP, SQLite, or native plugin calls inside screens. `[enforced]`
- **Domain/state** (stores, view-models, controllers, blocs) owns UI workflow state and validation, free of platform widget/view imports. `[enforced]`
- **Repositories** own remote API calls, local DB persistence, caching, and DTO mapping. `[review]`
- **Layer overrides:** private helper widgets/subcomponents inside a screen file stay **`< 30` lines**; extract state/effect logic exceeding **`30` lines** into a dedicated hook/controller. `[review]`

## 2. Navigation & Deep Links

- Use **typed route definitions** (e.g., Expo Router typed routes, GoRouter typed routes); never pass raw unvalidated route strings across modules. `[enforced]`
- Treat every deep-link / universal-link parameter as **untrusted external input**: parse and validate IDs, slugs, and query params with the shared schema before navigation or fetch. `[enforced]`
- Define a deterministic **safe fallback route** for malformed, expired, or unauthorized deep links (redirect to home/login without crashing). `[review]`
- Check auth state before rendering protected routes; guard back-navigation so logged-out users cannot pop back into authenticated screens. `[review]`

```ts
// Stack-adaptable typed deep-link validator
export function parseOrderDeepLink(raw: Record<string, unknown>): { orderId: string } | null {
  const parsed = orderLinkSchema.safeParse(raw);
  if (!parsed.success) return null; // caller routes to safe fallback
  return { orderId: parsed.data.orderId };
}
```

## 3. App Lifecycle

- Handle `foreground`, `background`, `inactive`, and `cold-start` transitions explicitly for sessions, timers, sockets, and location/camera streams. `[review]`
- Dispose/remove every lifecycle listener, stream subscription, and controller in unmount/`dispose()`. `[enforced]`
- Pause expensive polling, animations, and realtime listeners when backgrounded; refresh stale critical data on resume (throttled to avoid request storms). `[review]`
- Preserve in-progress form/screen state across OS background kills where loss would frustrate the user. `[review]`

## 4. Permissions

- Request device permissions **just-in-time** when the user invokes the feature — MUST NOT show a wall of permission prompts on first launch. `[review]`
- Explain *why* a permission is needed with a brief pre-prompt when helpful. `[review]`
- Handle all outcomes: `granted`, `denied` (retryable), and `permanently denied` (clear recovery UI linking to OS app settings). `[review]`
- Degrade gracefully when optional permissions are denied; never block unrelated app functionality. `[review]`

## 5. Offline, Local Storage & Identity Isolation

- Scope every local DB table, cache key, and draft storage bucket by **`accountId` / `tenantId`**. `[enforced]`
- Store tokens, refresh secrets, and encryption keys **only** in the OS secure enclave / keychain (`SecureStore`, `flutter_secure_storage`, Keychain/Keystore) — never in plain `AsyncStorage` / `SharedPreferences` / SQLite. `[enforced]`
- **Wipe on logout / account switch:** atomically clear secure tokens, in-memory stores, query caches, local DB rows (for that account), and pending user-specific upload/mutation queues. `[enforced]`
- Clearly indicate offline state and queued/unsynced changes. For sync conflicts and update UX, follow [domain-edge-cases.md](domain-edge-cases.md#1-pwa-service-worker--offline-update-ux). `[review]`
- For store release requirements (privacy labels, review gates, signing), follow [platform-checklists.md](../../app-execute/references/platform-checklists.md#3-mobile-store-release-readiness-ios--android).

```ts
// Account-scoped wipe contract called on logout or account switch
export interface SessionStorage {
  wipeAccount(accountId: string): Promise<void>;
}

export async function performLogout(accountId: string, storage: SessionStorage): Promise<void> {
  await secureTokenStore.clear();
  queryClient.clear();
  await storage.wipeAccount(accountId);
  authStore.getState().reset();
}
```

## 6. Device UI & Accessibility

- Respect **safe-area insets** (notches, Dynamic Island, home indicator, status/nav bars) on every screen. `[review]`
- Wrap text inputs inside **keyboard-avoidance** containers so inputs and submit actions remain visible above the soft keyboard. `[review]`
- Support **dynamic font scaling** without clipping, overlapping, or truncating critical labels. `[review]`
- Enforce minimum interactive touch targets of **`>= 44×44 pt` (iOS) / `48×48 dp` (Android)**. `[review]`
- Support both light and dark themes (when scoped) via semantic tokens with sufficient color contrast. `[review]`
- Provide screen-reader labels (`accessibilityLabel` / `Semantics`), roles, and logical focus order for icon buttons and custom controls. `[enforced]`

## 7. Performance & Lists

- Render dynamic or unbounded collections with **virtualized lists** (`FlatList`/`FlashList`, `ListView.builder`) and stable unique keys — never `.map()` inside a `ScrollView` for large lists. `[enforced]`
- Memoize heavy list items only when profiling shows re-render churn or the list framework requires stable references. `[review]`
- Size and cache remote images (disk/memory caching, bounded resolution matching rendered slot) to prevent OOM crashes. `[review]`
- Keep JSON parsing, crypto, image manipulation, and heavy sorting off the UI thread (use background isolate / worker thread when non-trivial). `[review]`

## 8. Native Bridge & Platform Modules

- Isolate every native plugin, platform channel, and OS-specific branch behind a **typed repository or service adapter** with a mock/fake implementation for tests. `[enforced]`
- Validate payloads crossing the native bridge before trusting them in domain logic. `[enforced]`
- Guard platform-specific APIs cleanly (`Platform.OS`, `Platform.isIOS`) inside adapters — never scatter platform conditionals across screens. `[review]`
