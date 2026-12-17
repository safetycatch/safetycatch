# SafetyCatch website

The home page at https://safetycatch.github.io/safetycatch/. Plain HTML and CSS with one small script (`src/main.js`: the mobile menu, the tools walk-through with its Pause button, and the language picker for the app screenshots), no tracking and no request to any other server. The page shares its web address (safetycatch.github.io) with the scam checker and the photo app; it stores nothing in the browser.

```sh
pnpm install
node scripts/build.ts    # builds dist/
node scripts/check.ts    # checks dist/ in headless Chrome, saves screenshots in .shots/
node scripts/serve.ts    # serves dist/ at http://127.0.0.1:8080/
```

- `src/` holds the page, styles and images. Icons are written as `<use href="#i-solid-shield">`; the build inlines only the Font Awesome Free icons the page uses.
- `scripts/capture.ts` takes the app screenshots from the scam checker (it needs `../safetycatch-scam-checker/dist`).
- `scripts/og.ts` makes `src/img/og.png`, the picture shown when the site is shared.
- The `Website` workflow builds, checks and publishes the site when `site/` changes on `main`.

The check covers five screen widths (no sideways scrolling, fonts, images), the Content Security Policy, links, headings, alt text, the mobile menu and an axe-core accessibility audit.

Fonts: Geist and Geist Mono (Vercel) and Instrument Serif, SIL Open Font License. Icons: Font Awesome Free, CC BY 4.0.
