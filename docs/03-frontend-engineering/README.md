# Front-end engineering

SafetyCatch has four user interfaces built with plain TypeScript and DOM APIs (no UI framework): the browser extension's warnings and pages, the scam checker, photo privacy and the takedown kit, plus the static website.

## Rules every interface follows

- **Build DOM with `createElement` and `textContent`**; never `innerHTML` with page or user data. The extension draws its warnings in a closed shadow root.
- **Warnings** say what happened, why it matters and what to do, in plain language; the safe choice is the default button; switching a protection off or continuing past a full-page warning takes a press-and-hold, never one click.
- **Accessibility (WCAG 2.2 AA)**: text contrast 4.5:1, non-text 3:1, visible focus ring, targets at least 24 px, no colour-only signals, a Pause control for moving content, usable at 320 px width and 200 % zoom, right-to-left layouts for Arabic and Urdu with numbers isolated (`<bdi>`).
- **Languages**: one message catalog per app; English source; seven machine translations marked as such; i18n coverage tests fail on missing keys or placeholders.
- **Design tokens**: colours come from [design/safetycatch-tokens.css](../../design/README.md); apps keep a byte-identical copy checked by SHA-256, and `node design/sync-tokens.ts --check` reports drift ([ADR 0013](../16-architecture-decisions/0013-design-tokens.md)).
- **Content security policy**: no remote scripts or CDNs; each app's build or smoke test checks its CSP.

## Where the code is

| Interface | Code | Real-browser test |
|---|---|---|
| Extension warnings, popup, options, welcome | [`src/content/ui.ts`, `src/pages/`](https://github.com/safetycatch/safetycatch-browser-extension/tree/main/src) | `pnpm run smoke -- --only=<group>` |
| Scam checker | [`src/app/`](https://github.com/safetycatch/safetycatch-scam-checker/tree/main/src/app) | `pnpm run smoke` |
| Photo privacy | [`src/app/`](https://github.com/safetycatch/safetycatch-photo-privacy/tree/main/src/app) | `pnpm run smoke` |
| Website | [site/](../../site/README.md) | `node scripts/check.ts` in `site/` (axe-core, contrast, overlap, CSP, drift) |

Screenshots of the running interfaces: [14-demo-screens](../14-demo-screens/README.md).
