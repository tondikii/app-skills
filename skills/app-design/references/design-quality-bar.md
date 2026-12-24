# Design Quality Bar (10 points, harness-neutral)

Score each against the screenshots (light and dark). Any FAIL goes back to the critique loop.

1. **Type hierarchy**: at least 3 clearly distinct levels (display/heading/body/caption); no more than 2 families.
2. **Accent budget**: one accent color covering <= 10% of any screen; everything else neutral/tonal.
3. **No AI-slop defaults**: no default purple/indigo gradient hero, no Inter-everywhere unless justified in `DESIGN.md`, no emoji as icons, no glassmorphism by default.
4. **Spacing rhythm**: all gaps from the 4/8 scale; consistent section padding; no cramped or floating elements.
5. **No card-in-card**: avoid nested bordered boxes; separate with tone, whitespace, or hairlines.
6. **Contrast AA**: text >= 4.5:1 (3:1 large); muted text and disabled states included; both themes.
7. **Touch/click targets**: interactive controls >= 44px on mobile, >= 32px dense desktop; visible focus ring.
8. **Empty states are actionable**: say what is missing and offer the next action; loading and error states exist.
9. **Numbers and data**: `tabular-nums` for figures; consistent currency/date format; truncation rules defined.
10. **Open states fit**: menus, pickers, dialogs, drawers are fully visible (not clipped) at 390px and 1440px, and layered above content.

Also reject: lorem ipsum, placeholder logos, inconsistent radii, shadows on everything, borders on everything.
