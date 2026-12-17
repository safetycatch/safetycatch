# SafetyCatch

**Open-source, on-device protection for the moments scams and data theft depend on.**

Website: **https://safetycatch.github.io/safetycatch/** (source in [site/](site/), built and checked in headless Chrome by the `Website` workflow).

Documentation: [index](docs/README.md) · [system flow](docs/15-diagrams-and-workflows/SYSTEM-FLOW.md) · [requirements (SRS)](docs/01-software-requirements/SRS.md) with a [traceability matrix](docs/01-software-requirements/TRACEABILITY.md) · [architecture](docs/02-system-architecture/ARCHITECTURE.md) · [decisions](docs/16-architecture-decisions/README.md) · [rules for coding agents](AGENTS.md).

AI has made phishing, deepfake fraud and data theft cheaper and more convincing, but almost every attack still needs you (or your AI agent) to *do* something: paste a command, type a login code, scan a QR code, approve an app, share a photo, run a plugin. SafetyCatch checks those actions privately on your own device and explains the risk in plain language.

> SafetyCatch was first developed under the working name "ActionGuard". See [PUBLISHING.md](docs/11-deployment-and-infrastructure/PUBLISHING.md) for the name check, licence and launch plan.

## The tools

| Project | What it protects | Form | Status |
|---|---|---|---|
| [safetycatch-engine](https://github.com/safetycatch/safetycatch-engine) | Shared detection rules for links, commands, logins, QR codes, secrets, downloads and scam messages | TypeScript library + CLI — **download: https://github.com/safetycatch/safetycatch-engine/releases/latest** | v0.1.37: 2,615 tests; fixes from the round-5 review of 0.1.36: every link in a message (up to 200; more is "incomplete", never "safe") gets the device-code and consent check, every command line of a page is analysed in chunks, a sixth encoded payload behind five decoys is decoded (budget 12), code-relay lures on pages anyone can post to under a brand's host keep their warning, "official" downloads judged by the file's own address or the maker's GitHub repository, every downloading part of a command must name a listed installer; benchmark results in BENCHMARKS.md |
| [safetycatch-browser-extension](https://github.com/safetycatch/safetycatch-browser-extension) — **flagship** | Fake "paste this command" pages (ClickFix), device-code and OAuth phishing, look-alike login pages, AI-chat data leaks, risky downloads | Browser extension (Chrome, Edge, Firefox) — **download: https://github.com/safetycatch/safetycatch-browser-extension/releases/latest** | v0.16.3: 402 tests + 143 real-browser checks in Chrome (70 of them, seven groups, run again for 0.16.3; Edge last run for 0.8.0); engine 0.1.37 pinned by commit in `engine.lock.json`; a copy already on the clipboard when the check budget is spent is taken off again (0.16.2); browser policy and family strict mode hold in the page script; the shipped bundles are checked for eval, innerHTML and network calls; Firefox build not yet run |
| [safetycatch-scam-checker](https://github.com/safetycatch/safetycatch-scam-checker) | Links and messages shared from any app, safe QR scanning (link-device, wallet, payment and login-code QR traps) | Installable web app (Android and iPhone) — **try it: https://safetycatch.github.io/safetycatch-scam-checker/** | v0.10.3: 356 tests + 102 real-browser checks (local build); private "was this result wrong?" notes now remove whole names, payment handles, split numbers and addresses, with an editable preview (a lower-case name is not found); stored app files served only when their build-time hash matches; a stuck check ends with "could not check"; engine 0.1.37 pinned by commit; untested on a real phone |
| [safetycatch-clipboard-guard](https://github.com/safetycatch/safetycatch-clipboard-guard) | Dangerous commands on the clipboard; browsers relaunched to steal cookies | Background guard (Windows first) — **one-command install: https://github.com/safetycatch/safetycatch-clipboard-guard/releases/latest** | v0.7.5: 401 tests (live clipboard checks last run for 0.4.0, Windows 11; the 0.7.5 desktop smoke run was not possible because another program held the clipboard); engine 0.1.37 pinned: an official installer next to a download from an unlisted host is no longer "official", up to 12 encoded payloads decoded; Windows only |
| [safetycatch-mcp-guard](https://github.com/safetycatch/safetycatch-mcp-guard) | AI coding agents and MCP tools: config tampering, rug pulls, hidden instructions, misuse by malicious packages | Node CLI + Claude Code hook — **one-command install: https://github.com/safetycatch/safetycatch-mcp-guard/releases/latest** | v0.16.3: 1,142 tests, 102 rules; session provenance guard: a secret the agent read earlier is blocked from leaving in a web address, network command or MCP argument (0 of 280 benign test sessions denied), and since 0.16.2 its state survives hooks run in parallel (lock file); a keyed seal can no longer be downgraded; engine 0.1.37; untested against live agents |
| [safetycatch-photo-privacy](https://github.com/safetycatch/safetycatch-photo-privacy) | Hidden location and device data in photos; faces before sharing; Content Credentials | Web app + CLI — **try it: https://safetycatch.github.io/safetycatch-photo-privacy/** | v0.8.1: 225 tests + 54 real-browser checks (all 54 passed for 0.8.1, on the local build and on the live site); a copy that fails its own check needs a ticked box before Save or Share, now tested as pure logic; stored app files served only when their build-time hash matches; found faces always covered with a solid box; tested on synthetic files |
| safetycatch-takedown-kit (private repository) | Victims of leaked intimate images, sextortion or sexual deepfakes: evidence, local hashing, takedown notices, 48-hour tracking | Offline web app | v0.3.0: 147 tests + 22 real-browser checks; video fingerprints (MD5 and SHA-256) computed on the device, a search-results removal helper and reference numbers for requests; legal templates need a lawyer's review before public use |
| [safetycatch-stalkerware-check](https://github.com/safetycatch/safetycatch-stalkerware-check) | Stalkerware, spyware-like settings and banking-trojan signs on Android | Node CLI over USB (ADB) — **one-command install: https://github.com/safetycatch/safetycatch-stalkerware-check/releases/latest** | v0.9.1: 261 tests on simulated phones; an error file added to a snapshot after collection is no longer read as evidence; safety caution on every "turn off / remove" advice; untested on a real phone |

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
safetycatch/                  suite repository: README, AGENTS.md, CONTRIBUTING.md, LICENSE,
│                             docs/ (numbered knowledge base), design/ (shared tokens),
│                             site/ (website), scripts/, .github/workflows/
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

Every tool repository is published under the GitHub organisation [safetycatch](https://github.com/safetycatch) (the takedown kit is private).

## Documents

The full index is [docs/README.md](docs/README.md). Most used:

- [Project overview](docs/00-project-overview/README.md), [strategy](docs/00-project-overview/STRATEGY.md) and [funding](docs/00-project-overview/FUNDING.md)
- [Software requirements (SRS)](docs/01-software-requirements/SRS.md) and the [traceability matrix](docs/01-software-requirements/TRACEABILITY.md)
- [Architecture](docs/02-system-architecture/ARCHITECTURE.md), [diagrams](docs/15-diagrams-and-workflows/README.md) and [decisions](docs/16-architecture-decisions/README.md)
- [Security and IP protection](docs/08-security-and-ip-protection/README.md), [testing](docs/10-testing-and-quality-assurance/README.md), [deployment](docs/11-deployment-and-infrastructure/README.md)
- [Developer onboarding](docs/13-developer-onboarding/README.md) and [engineering conventions](docs/13-developer-onboarding/CONVENTIONS.md)
- [design/](design/README.md): the shared colours and contrast check
- [Research](docs/09-research-and-innovation/README.md)

## License

Code: Apache-2.0. Detection rules and data we author: CC-BY-4.0. Third-party data keeps its own license (see each project's NOTICE).
