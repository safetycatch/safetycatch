# SafetyCatch design tokens

`safetycatch-tokens.css` holds the colours every SafetyCatch app and the website share. It covers text, surfaces, borders, the focus ring, the brand colour and the five severity levels, each in a light and a dark scheme. All names start with `--sc-`, so a copy never clashes with an app's own variables.

## How an app uses it

1. Keep a byte-identical copy of `safetycatch-tokens.css` in the app, with `safetycatch-tokens.lock.json` (`{ source, sha256 }`) next to it. `node design/sync-tokens.ts --write` writes both into every app; `node design/sync-tokens.ts` (or `--check`) lists each app's copy as `same`, `differs`, `not yet` (no copy) or `no repo` and exits with an error when one differs. The browser extension keeps its copy in `src/pages/` without a lock file; its own test pins the SHA-256.
2. Load the copy before the app's own rules: an `@import "./safetycatch-tokens.css";` at the top of the app's style sheet, bundled into one file by the build, so no extra request is made and the page's CSP does not change. The website copies the file to `dist/tokens.css` instead (`site/scripts/build.ts`).
3. Map the app's own names onto the shared ones, for example `--focus: var(--sc-focus);`. Map a name only when its value equals the shared one in both schemes; colours that are the app's own keep their values.
4. In the app's tests, compare the copy with the SHA-256 in its lock file (this runs in the app's own CI, where the suite is not checked out) and, when the suite sits next to the app, with this file.

| App | Copy | Mapped |
|---|---|---|
| Scam checker (since 0.9.0) | `src/app/safetycatch-tokens.css` | every colour (its values were the source of this file) |
| Photo privacy (since 0.7.1) | `src/app/safetycatch-tokens.css` | strong border, focus ring, the four severity edges; its page, text and brand colours are its own |
| Browser extension (since 0.15.0) | `src/pages/safetycatch-tokens.css` (no lock file; its test pins the SHA-256) | the light-mode focus ring only; its other colours are its own palette |

Change a colour here first, run the check, then run `sync-tokens.ts --write` and release each app.

## Which pairs must pass

The pairs are declared in the file's top comment with `@pair`, and `check-contrast.ts` tests every one in both schemes (64 checks today):

| Kind | Needs | Pairs |
|---|---|---|
| `text` | 4.5:1 (WCAG 1.4.3) | the three text colours and the link colour on the page and on cards; text on the brand colour and on the danger colour; each severity badge's text on its own tint |
| `ui` | 3:1 (WCAG 1.4.11) | the strong border, the focus ring, the brand fill and the five severity edges, each on the page and on cards |

`--sc-border` is for dividers only. Anything a person has to find, such as a text box or a quiet button, uses `--sc-border-strong`.

To add a colour, add the variable in both schemes and an `@pair` line for every background it is used on. The check fails if a pair names a variable that does not exist.

## Where the values come from

- Text, surfaces, severity badges and `--sc-border-strong`: scam checker 0.6.1.
- Severity edges in dark mode: photo privacy 0.5.1.
- Focus ring `#0b57d0` (light) and `#8ab4f8` (dark): extension 0.12.0 and the other apps.

The website (`site/`) loads the file and takes its focus ring and the dark-mode link colour from it. Its glass surfaces stay its own, because they are translucent and a hex pair cannot describe them. The site check runs axe-core on the real page in both schemes instead.
