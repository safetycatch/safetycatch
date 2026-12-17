# Demo screens

Real screenshots of the running software, never mockups. Each says when and from which version it was taken.

## Browser extension

The store screenshots in the extension repository were taken from the real extension in headless Chrome by its smoke test (`pnpm run smoke -- --shots=<dir>`) on 11 December 2026, extension 0.7.0. The warning layout has changed since (0.12-0.15: honest popup status, hold to switch off, folded reasons), so treat them as illustrations of the flows, not of today's exact look.

| Flow | Screenshot |
|---|---|
| A page put a command on the clipboard (paste guard) | [screenshot-1-paste.png](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/store/screenshot-1-paste.png) |
| A page asks for a one-time code (code relay) | [screenshot-2-code.png](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/store/screenshot-2-code.png) |
| Family safety: helper name on the warning | [screenshot-3-family.png](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/store/screenshot-3-family.png) |
| Options page | [screenshot-4-options.png](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/store/screenshot-4-options.png) |

## Web apps and website

Captured on 17 December 2026 from the **published** copies on GitHub Pages, in headless Chrome 158 through the website's own Chrome helper (`site/scripts/chrome.ts`). The scam checker's "More" page read "Version 0.10.1, rules 0.1.36". The photo app's and the website's versions were not read from the page; they were the copies deployed from the current `main` branches (photo privacy 0.8.0). Phone shots: 390 x 844 CSS pixels at 2x; desktop: 1280 x 800.

### Scam checker: check a message

![Scam checker start screen](scam-checker-home.webp)

- **Steps:** open https://safetycatch.github.io/safetycatch-scam-checker/ on a phone.
- **Expected:** the Check screen with a text box, Paste and Clear, the main "Check it" button, and the "Already clicked, paid or gave a code?" help below. Bottom tabs: Check, Scan QR, More.

![Scam checker with a parcel-fee text pasted](scam-checker-check.webp)

- **Steps:** paste a parcel-fee text with a link (here a made-up message with a `.example` address).
- **Expected:** the text in the box; nothing is checked or stored until "Check it" is pressed.

![Scam checker result: high risk](scam-checker-result.webp)

- **Steps:** press "Check it".
- **Expected:** a "High risk" banner with icon and words (not colour alone), the message as checked, and the reasons: "Classic scam text: fee or prize plus a link", "Parcel problem or delivery fee", "Pressure to act fast", each with what was seen; "What to do" follows below. The check ran on the device.

![Scam checker result in dark mode](scam-checker-result-dark.webp)

- **Steps:** the same result with the phone set to dark mode.
- **Expected:** the same result in the dark colour scheme, with severity still readable.

### Photo privacy app

![Photo privacy start screen](photo-privacy-home.webp)

- **Steps:** open https://safetycatch.github.io/safetycatch-photo-privacy/ on a phone.
- **Expected:** "Choose photos" (or drop photos), the line "Your photos stay on this device. Nothing is uploaded.", a language choice, and a plain list of what the app cannot do.

### Website

![Website on a desktop, light](website-desktop-light.webp)
![Website on a desktop, dark](website-desktop-dark.webp)
![Website on a phone](website-phone-light.webp)

- **Steps:** open https://safetycatch.github.io/safetycatch/ on a desktop (light and dark) and on a phone.
- **Expected:** the hero "Scams still need you to do one thing. SafetyCatch checks it first.", "Check a message now" and "Read the code". The phone and cards in the hero are the site's illustration of the tools; the scam-checker card mirrors the real result screen above.

## How to take them again

Run a capture script that uses `site/scripts/chrome.ts` (`Browser.launch`, `page.viewport`, `goto`, `waitFor`, `screenshot('webp', 80)`) against the published addresses, one browser at a time, and update the date and versions above. Never replace a screenshot with a drawing or mockup.
