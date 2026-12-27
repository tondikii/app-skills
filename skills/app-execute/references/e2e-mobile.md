# Mobile E2E Protocol (Maestro / Simulator)

Commit flows under `.maestro/*.yaml` (or Detox / Flutter `integration_test/`) for CI or repeatable simulator runs.

## Setup
- Check simulator/emulator (`adb devices`, `xcrun simctl list` on macOS, `flutter devices`).
- **iOS limit:** iOS builds/Maestro runs require macOS; on Windows/Linux run Android emulator and record untested iOS risk in Exit Gate report.

```yaml
# .maestro/smoke.yaml
appId: com.example.app
---
- launchApp:
    clearState: true
- assertVisible: "Welcome"
- tapOn: "Get started"
- assertVisible: "Home"
```

## Coverage & Parity
1. Target `FLW-*` journeys, permission allow/deny, deep/universal links, offline + reconnect, force-close/relaunch persistence (`stopApp` -> `launchApp`).
2. Safe areas, keyboard avoidance, bottom sheets/pickers, `>=44px` targets, Dynamic Type, gestures/back nav, haptics, push tap routing, min-version/force-update gate *(as scoped)*.
3. Compare `390x844` simulator shots vs `docs/design/screens/` per [exit-gate-report.md](exit-gate-report.md#visual-qa-rule).
