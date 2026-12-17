# AGENTS.md

Rules for anyone changing the SafetyCatch suite repository, including AI coding agents. A change is finished only when its code, tests, documentation and evidence agree. Each tool repository has its own AGENTS.md with repository-specific commands; this file covers the suite and the rules shared by all.

## What this repository is

- The suite holds `docs/`, `design/`, `site/` and `scripts/`. The eight tools are **separate git repositories** that sit next to it locally and are ignored here (`.gitignore`). Never commit a tool's files from the suite.
- **The takedown kit is private.** Never quote its contents in web searches, issues, public docs or commit messages beyond what [README.md](README.md) already says.
- Links between repositories are absolute GitHub URLs (`https://github.com/safetycatch/<repo>`); `scripts/check-links.ts` fails on a relative link that leaves the repository.

## Understand first

- Read [docs/README.md](docs/README.md), the [SRS](docs/01-software-requirements/SRS.md) and the [architecture decisions](docs/16-architecture-decisions/README.md) before a larger change. A change that contradicts an ADR needs a new ADR.
- Paths other code depends on: `docs/11-deployment-and-infrastructure/PUBLISHING.md` (read by `scripts/publish-github.ps1`), `design/safetycatch-tokens.css` and `design/check-contrast.ts` (site build and check; tool repositories' token tests), `design/sync-tokens.ts` (writes into the apps). Do not move them without updating every reader in the same commit.

## Commands

```bash
node scripts/check-links.ts             # relative links exist and stay inside the repository
node scripts/render-traceability.ts     # regenerate FUNCTIONAL-REQUIREMENTS.md and TRACEABILITY.md from traceability.json
node scripts/check-traceability.ts      # files exist, named identifiers are in them, tests mention the requirement
node scripts/check-counts.ts            # numbers the suite states about a tool (AI-agent guard rule count) match the tool
node scripts/capture-demo-screens.ts    # real screenshots of the published apps into docs/14-demo-screens (one browser at a time)
node design/check-contrast.ts           # every @pair in the tokens file meets its contrast target, light and dark
node design/sync-tokens.ts --check      # the apps' token copies equal the source
cd site && node scripts/build.ts && node scripts/check.ts   # website build + headless Chrome checks (axe, CSP, contrast, overlap, drift)
powershell -ExecutionPolicy Bypass -File .\scripts\check-all.ps1   # build and check every tool (Windows)
```

## Shared rules for every SafetyCatch repository

1. **Toolchain.** TypeScript only; Node.js 22.18 or newer; pnpm 11.29.0 (not 12); exact dependency versions; dependency install scripts blocked; no native add-ons ([ADR 0002](docs/16-architecture-decisions/0002-typescript-no-native-binaries.md), [ADR 0008](docs/16-architecture-decisions/0008-pinned-dependencies.md)).
2. **Tests.** Run `node --test --test-concurrency=2 "test/**/*.test.ts"`: always pass the glob (in the engine a bare `node --test` can rewrite the golden file). Use `node --run knip`, never `npx knip`. Never weaken, skip or delete a test to make a change pass.
3. **No attack payloads on disk or on command lines.** Antivirus quarantines files and refuses processes that contain realistic attack strings. Build attack shapes from harmless fragments at run time; use reserved domains (`example.test`, `.invalid`). Never try to bypass the protection.
4. **Privacy.** No telemetry, no uploads, no new network request without it being opt-in, started by the person and listed under "Network use" ([ADR 0001](docs/16-architecture-decisions/0001-on-device-only.md)). Never log checked content.
5. **Fail safe.** An error or an unfinished check shows "could not check", never "safe" ([ADR 0006](docs/16-architecture-decisions/0006-fail-safe-never-false-safe.md)).
6. **UI.** DOM built with `createElement`/`textContent`, never `innerHTML` with untrusted data; WCAG 2.2 AA; plain language at about a 12-year-old's reading level; the safe choice is the default; colours only from the shared tokens ([03 frontend](docs/03-frontend-engineering/README.md)).
7. **Languages.** Strings live in one catalog per app; all 8 languages carry every key with the same placeholders; machine translations stay labelled until a native speaker reviews them.
8. **Engine changes** follow the benchmark protocol: tune on the dev split; run the full dev benchmark after the last edit; freeze (commit + `node bench/freeze-hash.ts`); run test and held-out once; record results in BENCHMARKS.md ([ADR 0010](docs/16-architecture-decisions/0010-benchmark-protocol.md)). Never change the engine while a consumer's tests run: consumers link to it live.
9. **Design tokens.** Change colours only in `design/safetycatch-tokens.css`, add an `@pair` line for each new colour, run the contrast check, then `node design/sync-tokens.ts --write`, then release each app.
10. **Low-memory machine.** One browser smoke test at a time; rerun a failed smoke test alone before believing it.
11. **Browser for smoke tests.** The smoke scripts find Chrome or Edge themselves. To choose one, set `BROWSER`. A full path, for example `BROWSER="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"`, works in every repository with a browser smoke run. The names `edge` and `chrome` work in the browser extension (0.16.2 and later) and in this suite's site scripts (`site/scripts/chrome.ts`, also used by `scripts/capture-demo-screens.ts`), where `CHROME_PATH` is the fallback when `BROWSER` is unset. The scam checker, photo app and takedown kit read `CHROME_PATH` first and `BROWSER` second, so unset `CHROME_PATH` there when you set `BROWSER`.

## When you change behaviour

- Update the tool's CHANGELOG, README (including Limitations), THREAT_MODEL and docs where the behaviour is described.
- Update the requirement rows in [traceability.json](docs/01-software-requirements/traceability.json) (statement, status, implementing files, tests), then run `render-traceability.ts` and `check-traceability.ts`. Name the files where the code really is (an engine analyzer is in `src/analyzers/`, its rule data in `src/rules/`). A named test file must mention the requirement; when its wording does not name an identifier or rule ID of the row, add the test's own words to `testKeywords`. Never list a test that does not exercise the requirement: mark the row Partly instead. New requirements get the next free ID with the tool's prefix.
- Update the affected diagram in [docs/15-diagrams-and-workflows](docs/15-diagrams-and-workflows/README.md) in the same change.
- Record a significant design choice as an ADR.
- Say what was verified and what was not (real phone, Firefox, live agents).

## Commits, releases and owner decisions

- Commit and push only when the owner asks. Use the owner's chosen author name and GitHub no-reply address; never add AI co-author trailers to the owner's repositories.
- Version tags `v*` trigger releases; never move or delete a tag.
- Only the owner decides: npm publishing, extension store submissions, code signing, organisation settings, custom domains, spending money, and making the takedown kit public.

## Per-repository rules

[engine](https://github.com/safetycatch/safetycatch-engine/blob/main/AGENTS.md) · [browser extension](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/AGENTS.md) · [scam checker](https://github.com/safetycatch/safetycatch-scam-checker/blob/main/AGENTS.md) · [clipboard guard](https://github.com/safetycatch/safetycatch-clipboard-guard/blob/main/AGENTS.md) · [AI-agent guard](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/AGENTS.md) · [photo privacy](https://github.com/safetycatch/safetycatch-photo-privacy/blob/main/AGENTS.md) · [stalkerware check](https://github.com/safetycatch/safetycatch-stalkerware-check/blob/main/AGENTS.md)
