# SafetyCatch

**Open-source, on-device protection for the moments scams and data theft depend on.**

Website: **https://safetycatch.github.io/safetycatch/** (source in [site/](site/), built and checked in headless Chrome by the `Website` workflow).

AI has made phishing, deepfake fraud and data theft cheaper and more convincing, but almost every attack still needs you (or your AI agent) to *do* something: paste a command, type a login code, scan a QR code, approve an app, share a photo, run a plugin. SafetyCatch checks those actions privately on your own device and explains the risk in plain language.

> SafetyCatch was first developed under the working name "ActionGuard". See `docs/PUBLISHING.md` for the name check, licence and launch plan.

## The tools

| Project | What it protects | Form | Status |
|---|---|---|---|
| [safetycatch-engine](safetycatch-engine/) | Shared detection rules for links, commands, logins, QR codes, secrets, downloads and scam messages | TypeScript library + CLI — **download: https://github.com/safetycatch/safetycatch-engine/releases/latest** | v0.1.26: 2,328 tests, says what a security code in a text message is really for (wallet, new device, SIM change, sign-in) and spots pages that ask for a code meant for someone else (tested on 86,000 honest web pages); every check under 1 ms (p95); honest public benchmark in BENCHMARKS.md |
| [safetycatch-browser-extension](safetycatch-browser-extension/) — **flagship** | Fake "paste this command" pages (ClickFix), device-code and OAuth phishing, look-alike login pages, AI-chat data leaks, risky downloads | Browser extension (Chrome, Edge, Firefox) — **download: https://github.com/safetycatch/safetycatch-browser-extension/releases/latest** | v0.7.0: 295 tests + 53 real-browser checks (Chrome and Edge); family safety (a name to ask on every warning, no "continue anyway") and settings fixed through browser policy; long warnings fold their details. Also warns when a page asks for a code meant for someone else (a code to type into WhatsApp, the code your bank sent, a code "to close the case"); Firefox build not yet run |
| [safetycatch-scam-checker](safetycatch-scam-checker/) | Links and messages shared from any app, safe QR scanning (link-device, wallet, payment and login-code QR traps) | Installable web app (Android and iPhone) — **try it: https://safetycatch.github.io/safetycatch-scam-checker/** | v0.5.0: 288 tests + 87 real-browser checks (local build); on a warning the first button is "Ask someone you trust", and each reason shows the words that raised it. Also "what this code does": paste a code text and see what the code will do, and check it against what you were doing; untested on a real phone |
| [safetycatch-clipboard-guard](safetycatch-clipboard-guard/) | Dangerous commands on the clipboard; browsers relaunched to steal cookies | Background guard (Windows first) — **one-command install: https://github.com/safetycatch/safetycatch-clipboard-guard/releases/latest** | v0.4.0: 339 tests + 39 live clipboard checks (Windows 11), now also swapped and look-alike wallet addresses and recovery phrases on the clipboard; Windows only |
| [safetycatch-mcp-guard](safetycatch-mcp-guard/) | AI coding agents and MCP tools: config tampering, rug pulls, hidden instructions, misuse by malicious packages | Node CLI + Claude Code hook — **one-command install: https://github.com/safetycatch/safetycatch-mcp-guard/releases/latest** | v0.8: 841 tests (blocks installs of known malicious npm/PyPI packages from the OpenSSF list, checks lock files; ignore file with reasons and expiry for CI; session-start report and settings-change guard hooks); hooks verified on sample inputs from the Claude Code reference; untested against live agents |
| [safetycatch-photo-privacy](safetycatch-photo-privacy/) | Hidden location and device data in photos; faces before sharing; Content Credentials | Web app + CLI — **try it: https://safetycatch.github.io/safetycatch-photo-privacy/** | v0.2.0: 131 tests + 36 real-browser checks (local build), now also removes the location from MOV and MP4 videos (tested on sample files); first visit 53 KB (face finder downloads on first use) |
| [safetycatch-takedown-kit](safetycatch-takedown-kit/) | Victims of leaked intimate images, sextortion or sexual deepfakes: evidence, local hashing, takedown notices, 48-hour tracking | Offline web app | v0.2: 138 tests + 21 real-browser checks, now also a search-results removal helper and reference numbers for requests; legal templates need a lawyer's review before public use |
| [safetycatch-stalkerware-check](safetycatch-stalkerware-check/) | Stalkerware, spyware-like settings and banking-trojan signs on Android | Node CLI over USB (ADB) — **one-command install: https://github.com/safetycatch/safetycatch-stalkerware-check/releases/latest** | v0.4: 193 tests on simulated phones, now also a checklist for what a USB check cannot see (linked devices, shared location, trackers; works for iPhone users too); untested on a real phone |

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
- [docs/OPEN-SOURCE-PLAYBOOK.md](docs/OPEN-SOURCE-PLAYBOOK.md) — how to launch, govern, secure and fund the project
- [docs/PUBLISHING.md](docs/PUBLISHING.md) — proposed name, licence, GitHub descriptions and topics, and public/private plan for every repository (`scripts/publish-github.ps1` applies it)
- [docs/RESEARCH-REPORT.md](docs/RESEARCH-REPORT.md) — the research behind these choices

## License

Code: Apache-2.0. Detection rules and data we author: CC-BY-4.0. Third-party data keeps its own license (see each project's NOTICE).
