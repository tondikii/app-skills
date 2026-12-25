# Visual reference discovery

From the project batch read, select one domain need, relevant surfaces, one platform group and the region from SPEC. Use the IDs in [source-catalog.json](source-catalog.json). For hybrid projects query each app as needed and share the approved brand tokens. Use the platform group alone when no domain matches.

```sh
node <skill-dir>/scripts/fetch-references.mjs catalog --need=pos-retail --surfaces=forms-complex-controls --platform=mobile-general
```

Start with primary. Query again with `--stage=secondary` if fewer than six usable candidates were found, then `--stage=general` for extra platform sources. Each stage lists up to eight sources. Count usable screenshots, since a single source can yield several candidates. Legacy `--archetype` remains available.

- `auto`: `itunes --term="<localized query>" --country=<two-letter SPEC region> --device=iphone --max-images=2`. Use iPad when applicable. If SPEC supplies no region, prioritize other sources and leave iTunes pending.
- `public-browse`: `capture --source-id=<id> --url=<public example> --name="<product and screen>"`. Use Playwright from the project with an optional `--selector=<actual UI region>`. Use `--viewport=mobile` for phone examples. Capture the specific UI region, documented screenshot or live demo. Avoid full documentation pages and gallery chrome on the contact sheet.
- `limited-preview`: inspect freely visible examples manually. For gated content or `user-upload` sources, use `register --file=<local PNG/JPEG/WebP> --source-id=<id> --name="<product and screen>"` with an image the user provided. Stop at login, paywall, CAPTCHA, or anti-bot interstitial. Capture can run with project-local Playwright and installed Chromium.

Generate PNG contact sheets with `contact-sheet --ids=<comma-separated manifest IDs>` (five per sheet). Open each sheet and enlarge unclear details only. Reject promo artwork, illegible or irrelevant screenshots, dead/gated pages and repeated layouts. Record candidate and rejection counts, every candidate link and each rejection reason in `docs/design/references/shortlist.md`. Keep source URLs and local candidate paths in its manifest.

Show the counts, candidate links and rejection reasons. Present 3–5 references using this table, scoped to the product:

| Ref / image | Score / 100 | Adopt | Avoid | Related SCR |
|---|---|---|---|---|
| R1 / candidate link | Domain/platform 25 + UI signal 20 + component/flow coverage 20 + visual craft/anti-slop 20 + feasibility 15 | Concrete pattern | Concrete mismatch | SCR IDs |

Give one recommendation. Ask the user to select, mix, request more, or supply references. Stop here. A user-supplied selection in the current project can serve as explicit approval. Record that choice and promote the selected images via `promote --id=<id> --slot=R1`. Keep the evidence in the shortlist and manifest. Put design decisions and prototype links in root `DESIGN.md`. Existing projects may cite an existing `direction.md`.
