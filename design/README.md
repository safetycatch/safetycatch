# SafetyCatch design tokens

`safetycatch-tokens.css` holds the colours every SafetyCatch app and the website share. It covers text, surfaces, borders, the focus ring, the brand colour and the five severity levels, each in a light and a dark scheme. All names start with `--sc-`, so a copy never clashes with an app's own variables.

## How an app uses it

1. Copy `safetycatch-tokens.css` into the app at build time (the website's `site/scripts/build.ts` copies it to `dist/tokens.css`). Load it before the app's own stylesheet.
2. Map the app's own names onto the shared ones, for example `--focus: var(--sc-focus);` or `--border-strong: var(--sc-border-strong);`. Do not copy the hex values by hand.
3. Copy `check-contrast.ts` too and run it in the app's tests: `node check-contrast.ts path/to/safetycatch-tokens.css`. It needs no packages.

Change a colour here first, run the check, then copy the file into each app in its next release.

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
