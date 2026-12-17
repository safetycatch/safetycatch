# Project overview

SafetyCatch is a suite of open-source tools that check, on the person's own device, the moments scams and data theft depend on: pasting a command, typing a login code, approving an app, opening a link or QR code, copying a wallet address, letting an AI agent run tools, sharing a photo, checking a phone for stalkerware. Nothing is sent to a server.

## The tools

| Repository | Product name in docs | Command or app | Form |
|---|---|---|---|
| [safetycatch-engine](https://github.com/safetycatch/safetycatch-engine) | Detection engine | `safetycatch` | TypeScript library + CLI |
| [safetycatch-browser-extension](https://github.com/safetycatch/safetycatch-browser-extension) | Browser extension | — | Chrome / Edge extension (Firefox build untested) |
| [safetycatch-scam-checker](https://github.com/safetycatch/safetycatch-scam-checker) | Scam checker | [web app](https://safetycatch.github.io/safetycatch-scam-checker/) | Installable web app |
| [safetycatch-clipboard-guard](https://github.com/safetycatch/safetycatch-clipboard-guard) | Clipboard guard | `safetycatch-desktop` | Windows background guard |
| [safetycatch-mcp-guard](https://github.com/safetycatch/safetycatch-mcp-guard) | AI-agent guard | `safetycatch-agent` | Node CLI + Claude Code hooks |
| [safetycatch-photo-privacy](https://github.com/safetycatch/safetycatch-photo-privacy) | Photo privacy | [web app](https://safetycatch.github.io/safetycatch-photo-privacy/), `safetycatch-photo` | Web app + CLI |
| [safetycatch-stalkerware-check](https://github.com/safetycatch/safetycatch-stalkerware-check) | Stalkerware check | `safetycatch-phone` | Node CLI over adb |
| safetycatch-takedown-kit (private) | Takedown kit | — | Offline web app; private until a lawyer reviews its templates |

Glossary of technical terms: [SRS section 1.3](../01-software-requirements/SRS.md#13-definitions).

## Documents here

- [STRATEGY.md](STRATEGY.md): phases, positioning and design direction.
- [FUNDING.md](FUNDING.md): how the project can be funded without selling data.
- [grants/](grants/otf-concept-note.md): draft grant concept note (placeholders for the owner's details).
