# Mobile E2E Protocol (Maestro / Simulator)

**Rule:** commit flows under `.maestro/*.yaml` (or Detox / `integration_test/` for Flutter) so they can run in CI or repeatably on a simulator.

## Setup
- Verify simulator/emulator availability before starting (`adb devices`, `xcrun simctl list` on macOS, or `flutter devices`).
- **iOS limitation:** iOS simulator builds and Maestro iOS runs require macOS. On Windows/Linux, run on Android emulator and record the untested iOS risk explicitly in the Exit Gate report.

## Example Maestro Flow (`.maestro/smoke.yaml`)
```yaml
appId: com.example.app
---
- launchApp:
    clearState: true
- assertVisible: "Welcome"
- tapOn: "Get started"
- assertVisible: "Home"
```

## Minimum Coverage
1. Target `FLW-*` journeys from `docs/FLOWS.md`.
2. Device permissions (deny and allow paths if scoped).
3. Deep links / universal links / app links (if scoped).
4. Offline / airplane mode behavior and reconnect (if scoped).
5. Force-close and relaunch persistence (`stopApp` -> `launchApp`).
6. Safe areas, keyboard avoidance, bottom sheets/pickers open state, touch targets >= 44px, and Dynamic Type / font scaling.
7. Gestures, system back navigation, and subtle haptic feedback alignment (where implemented).
8. Push notification permission, denied fallback, and tap routing (if scoped).
9. Minimum-supported-version / force-update gate (if paired with a versioned backend API).

## Visual Parity
Compare simulator screenshots at phone viewport against the 390x844 HTML prototype references in `docs/design/screens/`. Follow the [visual QA protocol](execution-protocols.md#3-visual-qa-rule) for paired PNGs and linked prototype behavior.
