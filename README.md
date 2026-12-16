# SafetyCatch

**Open-source, on-device protection for the moments scams and data theft depend on.**

Website: **https://safetycatch.github.io/safetycatch/** (source in [site/](site/), built and checked in headless Chrome by the `Website` workflow).

How it all works: [system flow diagrams](docs/SYSTEM-FLOW.md) · [requirements (SRS)](docs/SRS.md) · [architecture](docs/ARCHITECTURE.md).

AI has made phishing, deepfake fraud and data theft cheaper and more convincing, but almost every attack still needs you (or your AI agent) to *do* something: paste a command, type a login code, scan a QR code, approve an app, share a photo, run a plugin. SafetyCatch checks those actions privately on your own device and explains the risk in plain language.

> SafetyCatch was first developed under the working name "ActionGuard". See `docs/PUBLISHING.md` for the name check, licence and launch plan.

## The tools

| Project | What it protects | Form | Status |
|---|---|---|---|
| [safetycatch-engine](safetycatch-engine/) | Shared detection rules for links, commands, logins, QR codes, secrets, downloads and scam messages | TypeScript library + CLI — **download: https://github.com/safetycatch/safetycatch-engine/releases/latest** | v0.1.35: 2,544 tests; install commands from look-alike project addresses, download addresses rebuilt when the command runs, AppleScript links, more pipe-to-shell forms and wildcard PowerShell calls; accents over letters no longer hide scam words; fewer false alarms on honest installers; every check under 1 ms (p95); honest public benchmark in BENCHMARKS.md |
| [safetycatch-browser-extension](safetycatch-browser-extension/) — **flagship** | Fake "paste this command" pages (ClickFix), device-code and OAuth phishing, look-alike login pages, AI-chat data leaks, risky downloads | Browser extension (Chrome, Edge, Firefox) — **download: https://github.com/safetycatch/safetycatch-browser-extension/releases/latest** | v0.15.0: 382 tests + 100 real-browser checks (Chrome; Edge last run for 0.8.0); the popup says when protections are off and switching one off takes a hold; the page pre-filters can no longer drop a command or secret the engine rates medium or higher (tested against the engine), copy hijacks through clipboardData.items.add are seen, a trusted active tab no longer switches the download check off; Firefox build not yet run |
| [safetycatch-scam-checker](safetycatch-scam-checker/) | Links and messages shared from any app, safe QR scanning (link-device, wallet, payment and login-code QR traps) | Installable web app (Android and iPhone) — **try it: https://safetycatch.github.io/safetycatch-scam-checker/** | v0.9.1: 336 tests + 95 real-browser checks (local build); control borders that low-vision users can see; the right recovery step after a WhatsApp code was passed on (register again with the SMS code) in all eight languages; warns on scam texts without a link; report routes re-checked on official pages; untested on a real phone |
| [safetycatch-clipboard-guard](safetycatch-clipboard-guard/) | Dangerous commands on the clipboard; browsers relaunched to steal cookies | Background guard (Windows first) — **one-command install: https://github.com/safetycatch/safetycatch-clipboard-guard/releases/latest** | v0.7.1: 398 tests (live clipboard checks last run for 0.4.0, Windows 11); text from apps that only ask to be left out of clipboard history is still checked for commands (only the "exclude" mark keeps text private); Solana private keys and swapped wallet addresses inside commands; Windows only |
| [safetycatch-mcp-guard](safetycatch-mcp-guard/) | AI coding agents and MCP tools: config tampering, rug pulls, hidden instructions, misuse by malicious packages | Node CLI + Claude Code hook — **one-command install: https://github.com/safetycatch/safetycatch-mcp-guard/releases/latest** | v0.15.0: 1,125 tests, 101 rules; NODE_OPTIONS-style variables in an MCP server's own env, env names in any letter case, and project config files made unreadable on purpose (deep nesting) are now high or critical; known malicious npm/PyPI packages, release-age gates; untested against live agents |
| [safetycatch-photo-privacy](safetycatch-photo-privacy/) | Hidden location and device data in photos; faces before sharing; Content Credentials | Web app + CLI — **try it: https://safetycatch.github.io/safetycatch-photo-privacy/** | v0.7.1: 219 tests + 48 real-browser checks (local build); severity visible in dark mode; Exif 3.0 UTF-8 text is read, "rotation only" in verify means exactly the smallest Orientation block, oversized Adobe blocks and reserved JPEG markers are cleaned; HEIC, AVIF and videos cleaned with an allow-list; tested on synthetic files |
| [safetycatch-takedown-kit](safetycatch-takedown-kit/) | Victims of leaked intimate images, sextortion or sexual deepfakes: evidence, local hashing, takedown notices, 48-hour tracking | Offline web app | v0.3.0: 147 tests + 22 real-browser checks; video fingerprints (MD5 and SHA-256) computed on the device, a search-results removal helper and reference numbers for requests; legal templates need a lawyer's review before public use |
| [safetycatch-stalkerware-check](safetycatch-stalkerware-check/) | Stalkerware, spyware-like settings and banking-trojan signs on Android | Node CLI over USB (ADB) — **one-command install: https://github.com/safetycatch/safetycatch-stalkerware-check/releases/latest** | v0.9.0: 259 tests on simulated phones; an adb install with a store name set by hand still counts as installed from a computer, an app that adds lines to the package dump is flagged instead of passing as a built-in app; safety caution on every "turn off / remove" advice; untested on a real phone |

## Principles

1. **Guard the action, not only the domain.** Rules that watch the risky step keep working when attackers rotate domains.
2. **Private by default.** Everything runs on your device. No telemetry, no accounts, no uploads.
3. **Plain language.** Every warning says what happened, why it matters and what to do.
4. **Honest limits.** Each README lists what the tool does not catch.

## Build everything

Requires Node.js 22.18 or newer and pnpm 11 (`npm install -g pnpm@11.29.0`). pnpm stores one shared copy of each package, so all eight projects together use about 89 MB of disk for dependencies.

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\check-all.ps1 -Install
```

The script builds the engine first, then type-checks, tests and builds every other project.

## Repositories

Every tool is a **separate Git repository** in its own folder, so each one can have its own issues, releases, contributors and version number. This top folder is a small "suite" repository that holds only the shared documents and scripts; its `.gitignore` leaves the tool folders to their own repositories.

```
safetycatch/                  suite repository: README, LICENSE, docs/, scripts/
├─ safetycatch-engine/        own repository — shared detection library
├─ safetycatch-browser-extension/       own repository — browser extension (flagship)
├─ safetycatch-scam-checker/        own repository — phone web app
├─ safetycatch-clipboard-guard/       own repository — desktop guard
├─ safetycatch-mcp-guard/         own repository — AI-agent guard
├─ safetycatch-photo-privacy/         own repository — photo privacy tool
├─ safetycatch-takedown-kit/      own repository — image-abuse takedown kit
└─ safetycatch-stalkerware-check/         own repository — Android phone checker
```

Run one Git command in all of them at once:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\git-all.ps1                    # short status of every repository
powershell -ExecutionPolicy Bypass -File .\scripts\git-all.ps1 log --oneline -3   # last 3 commits of every repository
```

When publishing, create one GitHub repository per folder under a single GitHub organization (see the playbook).

## Documents

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how the projects fit together and why TypeScript
- [docs/CONVENTIONS.md](docs/CONVENTIONS.md) — engineering rules every project follows
- [design/](design/README.md) — the shared colours (`safetycatch-tokens.css`, light and dark) and a no-dependency contrast check every app can copy
- [docs/OPEN-SOURCE-PLAYBOOK.md](docs/OPEN-SOURCE-PLAYBOOK.md) — how to launch, govern, secure and fund the project
- [docs/PUBLISHING.md](docs/PUBLISHING.md) — proposed name, licence, GitHub descriptions and topics, and public/private plan for every repository (`scripts/publish-github.ps1` applies it)
- [docs/RESEARCH-REPORT.md](docs/RESEARCH-REPORT.md) — the research behind these choices

## License

Code: Apache-2.0. Detection rules and data we author: CC-BY-4.0. Third-party data keeps its own license (see each project's NOTICE).
