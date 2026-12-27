# Mobile Code Standard

RFC-2119 rules for React Native / Expo and Flutter (adaptable to native iOS/Android). File caps: [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## 1. Layering & Overrides
Flow: `presentation/screens` -> `domain/state` -> `data/repositories` -> `platform/native adapters`.
- **Screens:** thin (route params, view-model binding, commands, loading/empty/error UI); zero direct HTTP, SQLite, or native plugin calls. `[enforced]`
- **Domain/state:** workflow state & validation, free of widget/view imports. `[enforced]`
- **Repositories:** remote API, local DB, caching, DTO mapping. **Overrides:** private helper widgets `< 30` lines; extract state/effect logic `> 30` lines. `[review]`

## 2. Navigation & Deep Links
- Typed routes only (Expo Router / GoRouter typed routes); never pass raw route strings across modules. `[enforced]`
- Treat deep/universal-link params as **untrusted input**: validate with shared schema (§4) and redirect malformed/expired/unauthorized links to a safe fallback. `[enforced]`/`[review]`
- Guard protected routes and back-navigation so logged-out users cannot pop back into auth screens. `[review]`

## 3. App Lifecycle
- Handle `foreground`, `background`, `inactive`, `cold-start` explicitly; dispose all listeners/streams/controllers on unmount/`dispose()`. `[review]`/`[enforced]`
- Pause heavy polling/animations/realtime when backgrounded; throttle resume refresh; preserve draft state across OS background kills. `[review]`

## 4. Permissions
- Request **just-in-time** (no launch prompt wall), add rationale pre-prompt when helpful, handle `granted` / `denied` (retry) / `permanently denied` (OS settings recovery), and degrade gracefully for optional permissions. `[review]`

## 5. Offline, Local Storage & Identity Isolation
- Scope every local DB table, cache key, and draft bucket by **`accountId` / `tenantId`**. `[enforced]`
- Store tokens/secrets/keys **only** in OS keychain/secure store (`SecureStore`, `flutter_secure_storage`, Keychain/Keystore) — never `AsyncStorage`/`SharedPreferences`/SQLite. `[enforced]`
- **Wipe on logout/switch:** atomically clear secure tokens, memory stores, query caches, account-scoped local DB rows, and pending user queues. `[enforced]`
- Show offline/unsynced status clearly. Sync/conflict UX: [domain-edge-cases.md](domain-edge-cases.md#1-pwa-service-worker--offline-update-ux). Store release: [platform-checklists.md](../../app-execute/references/platform-checklists.md#3-mobile-store-release-readiness-ios--android). `[review]`

```ts
export async function performLogout(accountId: string, storage: { wipeAccount(id: string): Promise<void> }) {
  await secureTokenStore.clear();
  queryClient.clear();
  await storage.wipeAccount(accountId);
  authStore.getState().reset();
}
```

## 6. Device UI & Accessibility
- Respect safe-area insets, keyboard avoidance, dynamic font scaling (no clipping), light/dark semantic tokens, and touch targets **`>= 44×44 pt` (iOS) / `48×48 dp` (Android)**. `[review]`
- Screen-reader labels (`accessibilityLabel` / `Semantics`), roles, and logical focus order for icon buttons and custom controls. `[enforced]`

## 7. Performance & Lists
- Use virtualized lists (`FlatList`/`FlashList`, `ListView.builder`) with stable keys — never `.map()` inside `ScrollView` for large collections. `[enforced]`
- Size/cache remote images; memoize list items only when profiling shows churn; run heavy JSON/crypto/sorting/image work off the UI thread. `[review]`

## 8. Native Bridge & Platform Modules
- Isolate native plugins, platform channels, and `Platform.OS`/`Platform.isIOS` checks behind typed adapters with test fakes; validate payloads crossing the bridge. `[enforced]`/`[review]`
