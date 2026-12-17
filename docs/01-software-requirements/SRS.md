# SafetyCatch: Software Requirements Specification

| | |
|---|---|
| Version | 2.0, 17 December 2026 (replaces 1.0 of 15 December 2026) |
| Structure | ISO/IEC/IEEE 29148:2018, adapted to a suite of small on-device tools |
| Owner | SafetyCatch maintainer |
| Companion files | [FUNCTIONAL-REQUIREMENTS.md](FUNCTIONAL-REQUIREMENTS.md) (every functional requirement), [TRACEABILITY.md](TRACEABILITY.md) (requirement → code → test → doc), [traceability.json](traceability.json) (machine-readable source of both) |
| Related | [Architecture](../02-system-architecture/ARCHITECTURE.md) · [Diagrams](../15-diagrams-and-workflows/README.md) · [Decisions](../16-architecture-decisions/README.md) · [Testing](../10-testing-and-quality-assurance/README.md) |

Where this document and a tool's README or tests disagree, the code and its tests are the truth and this document must be corrected. `node scripts/check-traceability.ts` checks that every file this specification points to still exists.

## 1. Introduction

### 1.1 Purpose

This document states what the SafetyCatch suite must do, under which constraints, and how each requirement is verified. It serves contributors, reviewers, funders and partner organisations who need one list to check the tools against.

### 1.2 Scope

SafetyCatch is a set of eight open-source tools that put a private, explainable check in front of the moments that scams and data theft depend on:
- pasting a command;
- typing a login code or approving an app;
- opening a link or QR code from a message;
- copying a wallet address;
- letting an AI agent run tools;
- sharing a photo;
- checking a phone for stalkerware;
- responding to image abuse.

All analysis runs on the person's device.

Out of scope: antivirus scanning of files, network filtering, cloud reputation services, account recovery on behalf of the person, and any collection of user data by the project.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Verdict | The engine's result: analyzer, level, score 0-100, findings, advice keys, meta |
| Level | `safe` (score 0-9), `low` (10-29), `medium` (30-54), `high` (55-79), `critical` (80-100) |
| Finding | One rule that fired, with title, plain-language detail, severity and evidence |
| Silent rule | A rule that only sets tags for combinations and is never shown |
| Combination (combo) | A rule that fires when tags from different rules occur together, and absorbs the findings it explains |
| Incomplete verdict | A verdict the engine could not finish (`meta.incomplete`); shown as "could not check", never as safe |
| ClickFix / FileFix | Pages that make a person paste and run a command themselves |
| Device-code phishing | A real sign-in page used with a code the attacker requested |
| MCP | Model Context Protocol, how AI agents connect to tools |
| Stalkerware | Software installed by another person to watch a phone |
| Dev / test / held-out split | Benchmark data used for tuning, for one run per release, and for data added later |

### 1.4 References

- Tool READMEs, CHANGELOGs, THREAT_MODELs and `docs/` folders in each repository (links in [docs/README.md](../README.md)).
- Engine benchmark: [BENCHMARKS.md](https://github.com/safetycatch/safetycatch-engine/blob/main/BENCHMARKS.md).
- ISO/IEC/IEEE 29148:2018, *Systems and software engineering — Life cycle processes — Requirements engineering*.
- WCAG 2.2 (W3C Recommendation), <https://www.w3.org/TR/WCAG22/>.

## 2. Stakeholders and users

### 2.1 Stakeholders

| Stakeholder | Interest | How the interest is met |
|---|---|---|
| People at risk of scams (end users) | Clear answer in seconds, no account, nothing uploaded | On-device tools, plain language (NFR-PRIV, NFR-UX) |
| Family helpers | Calm wording, settings a less-confident person cannot switch off by accident | Extension family safety and hold-to-switch-off (EXT requirements) |
| Survivors of abuse and their advocates | No alert to the abuser, no false "your phone is safe", private evidence | Stalkerware check and takedown kit requirements (PHN, TDK) |
| Developers using AI agents | Fast checks, CI exit codes, few false alarms | AI-agent guard and clipboard guard (AGT, CLP) |
| IT administrators and partner organisations | Policy deployment, documented behaviour, verifiable builds | Managed policy (EXT), attested releases (NFR-SUP) |
| Funders and reviewers | Evidence that claims are true | Public benchmark, traceability matrix, this document |
| Maintainer (one person) | Changes that are cheap to verify | Automated tests, generated docs, CI checks (C-5) |

### 2.2 Personas

| Persona | Situation | Main tools |
|---|---|---|
| **Amina, 68**, uses WhatsApp and a tablet | Gets "your parcel is held, pay the fee" texts and calls from "the bank" | Scam checker, extension in family mode |
| **Daniel, 34**, office worker | Sees a "verify you are human, press Win+R and paste" page | Browser extension, clipboard guard |
| **Priya, 29**, developer | Clones repositories and lets Claude Code run tools | AI-agent guard, clipboard guard |
| **Sam, 41**, domestic-violence advocate | Helps a client who thinks her phone is watched | Stalkerware check, photo privacy |
| **Lee, 52**, IT lead at a small charity | Wants the extension on 40 laptops with protections locked on | Extension managed policy |

### 2.3 User stories

| ID | Story | Covered by |
|---|---|---|
| US-1 | As Daniel, I want to be stopped before I paste a command a page put on my clipboard, so that I do not run malware. | EXT paste guard, CLP-001 |
| US-2 | As Amina, I want to share a suspicious text to an app and get a plain answer, so that I know whether to ignore it. | SCM requirements |
| US-3 | As Amina's daughter, I want warnings to show my name and phone number, so that Amina calls me before paying. | EXT family safety |
| US-4 | As Priya, I want a tool call that would read my SSH keys or install a known malicious package to be blocked, so that a poisoned repository cannot steal from me. | AGT hook requirements |
| US-5 | As Priya, I want CI to fail when a project adds a dangerous MCP server or hook, so that I notice before I open it in my editor. | AGT scan, exit codes |
| US-6 | As Sam, I want a phone check that never tells my client "your phone is safe", so that she does not drop her guard. | PHN report requirements |
| US-7 | As anyone sharing a photo, I want location and device data removed and the result verified, so that the photo cannot reveal where I live. | PHO requirements |
| US-8 | As Lee, I want to lock protections on through browser policy, so that staff cannot switch them off. | EXT managed policy |
| US-9 | As a scam victim, I want to see recovery steps and the right reporting line for my country, so that I act quickly. | SCM report routes |

### 2.4 Use cases

```mermaid
flowchart LR
  P((Person)) --> UC1["Get warned before<br/>pasting a command"]
  P --> UC2["Check a text, link<br/>or QR code"]
  P --> UC3["Remove location<br/>from a photo"]
  P --> UC4["See why a login page<br/>is fake"]
  D((Developer)) --> UC5["Scan AI-agent configs"]
  D --> UC6["Block a risky tool call<br/>(hook)"]
  S(("Survivor or advocate")) --> UC7["Check a phone<br/>for stalkerware"]
  S --> UC8["Prepare takedown notices"]
  ADM((Admin)) --> UC9["Deploy the extension<br/>with a policy"]
```

Main flows for UC1, UC2, UC6 and the extension warning lifecycle are drawn as sequence and state diagrams in [15-diagrams-and-workflows](../15-diagrams-and-workflows/README.md).

## 3. Requirements

### 3.1 Functional requirements

The functional requirements, grouped by tool, are listed in [FUNCTIONAL-REQUIREMENTS.md](FUNCTIONAL-REQUIREMENTS.md). Each has:
- an ID with the tool's prefix:

  | Prefix | Tool | Prefix | Tool |
  |---|---|---|---|
  | `ENG-` | engine | `AGT-` | AI-agent guard |
  | `EXT-` | extension | `CLP-` | clipboard guard |
  | `SCM-` | scam checker | `PHN-` | stalkerware check |
  | `PHO-` | photo privacy | `TDK-` | takedown kit |
  | `WEB-` | website | | |

- one "shall" statement;
- a status (implemented, partly or planned);
- the files, tests and documents behind it in [TRACEABILITY.md](TRACEABILITY.md).

IDs are stable: a requirement that is withdrawn keeps its ID with the status note "withdrawn"; a new requirement gets the next free number.

Status counts are given in [FUNCTIONAL-REQUIREMENTS.md](FUNCTIONAL-REQUIREMENTS.md) and are regenerated from `traceability.json`, so they cannot drift from the matrix.

### 3.2 Constraints

| ID | Constraint | Reason |
|---|---|---|
| C-1 | TypeScript on Node.js or the browser; no native binaries | Auditability; the development machine enforces Smart App Control ([ADR 0002](../16-architecture-decisions/0002-typescript-no-native-binaries.md)) |
| C-2 | No server, no telemetry, no accounts; any online feature is opt-in, user-triggered and documented | Privacy promise ([ADR 0001](../16-architecture-decisions/0001-on-device-only.md)) |
| C-3 | No paid APIs; data lists ship inside the release | One maintainer, no budget, works offline |
| C-4 | Rules are data (CC-BY-4.0); code is Apache-2.0; no non-commercial data or models | Re-use by anyone ([ADR 0007](../16-architecture-decisions/0007-licences.md)) |
| C-5 | One maintainer: every change is covered by automated checks | Sustainability |
| C-6 | Tests never contain working attack payloads; attack shapes are built from harmless pieces and reserved domains | Safety of contributors' machines |
| C-7 | Must run on low-end hardware (reference: 2019 laptop CPU, Intel i5-8365U; phones with 2-3 GB RAM) | The people most at risk often have older devices |

### 3.3 Non-functional requirements

| ID | Category | Requirement | Measured value today | Verification |
|---|---|---|---|---|
| NFR-PRIV-1 | Privacy | No user content leaves the device; no analytics. | No network code in analyzers (`ENG-GEN-02`); web apps' CSP blocks outbound requests (smoke) | Typecheck of the engine's lib project; CSP smoke checks; build forbids network calls in page code (`SCM-040`) |
| NFR-PRIV-2 | Privacy | Stored data is minimal and listed per tool. | See [06 on-device data](../06-database-architecture/README.md) | Review per release; unit tests on history caps |
| NFR-PERF-1 | Performance | A typical engine check stays under 2 ms on the reference laptop and crafted worst-case input under 10 ms; input capped at 100,000 characters. | Typical: p95 111-481 µs per check on the public benchmark sets (BENCHMARKS.md, "Cost"); worst crafted case 7.1 ms, 15 of 216 bait cases between 5.1 and 7.1 ms (measured on 0.1.2, engine `docs/PERFORMANCE.md`; not re-measured since) | `pnpm run bench:perf`, robustness tests |
| NFR-PERF-2 | Performance | Engine import and first call fast enough for a hook started on every tool call. | Import 36.8 ms; all eight first calls 51.3 ms (0.1.2 measurement) | engine `docs/PERFORMANCE.md` |
| NFR-PERF-3 | Performance | AI-agent hook latency per tool call close to a bare Node start. | `Read` 83 ms, `Bash git status` 130.5 ms vs bare `node -e 0` 54 ms | mcp-guard `docs/PERFORMANCE.md` |
| NFR-PERF-4 | Performance | Extension content script per sub-frame kept small; budget enforced at build. | 25.7 KB per sub-frame (was 42.7 KB); frame budget 36 KB | extension build budget test |
| NFR-PERF-5 | Performance | Scam checker first screen small; engine loads after the first paint. | First screen 19.1 kB; engine worker 167 kB after first paint | scam-checker smoke ("engine worker starts only after the first paint") |
| NFR-ROB-1 | Robustness | No regular expression with catastrophic backtracking; malformed files never crash a tool. | 100 KB bait inputs inside budget | Robustness tests in each repo |
| NFR-ROB-2 | Robustness | A check that cannot finish says "could not check", never "safe". | `guarded()` gives `engine.error` + `meta.incomplete` | `ENG-GEN-01` tests ([ADR 0006](../16-architecture-decisions/0006-fail-safe-never-false-safe.md)) |
| NFR-ACC-1 | Accuracy | False alarms on honest public sets stay at or below the last release; rule changes follow dev → freeze → test/held-out once. | 54 of 21,102 honest commands; 8 of 887 honest Portuguese SMS (engine 0.1.34/0.1.35 test split) | `bench:public`, BENCHMARKS.md ([ADR 0010](../16-architecture-decisions/0010-benchmark-protocol.md)) |
| NFR-SEC-1 | Security | Hostile input (pages, configs, phone output, files) is never executed or inserted as HTML; guards cannot be told to run commands. | DOM-only UI, no `innerHTML` with page data | Unit and smoke tests; [threat models](../08-security-and-ip-protection/README.md) |
| NFR-SUP-1 | Supply chain | Exact dependency versions; dependency install scripts blocked; GitHub Actions pinned by commit SHA; release builds attested; consumers built with a pinned engine commit. | All release workflows use `actions/attest`; `engine.lock.json` in clipboard and mcp guards | Release workflows, `gh attestation verify` |
| NFR-A11Y-1 | Accessibility | Web interfaces and warnings meet WCAG 2.2 AA: text contrast 4.5:1, non-text 3:1, visible focus, target size 24 px, pause for moving content, no colour-only signals, readable at 200 % zoom and 320 px width. | Contrast checked for 32 colour pairs × 2 schemes; axe-core in the site check | `design/check-contrast.ts`, `site/scripts/check.ts`, app smoke tests |
| NFR-I18N-1 | Internationalisation | Engine messages and app interfaces in 8 languages (en, es, fr, pt, id, hi, ur, ar); untranslated keys reported; machine translations labelled. | Each non-English engine locale translates 120 of 453 rule titles; the rest fall back to English | i18n coverage tests in each repo |
| NFR-MAINT-1 | Maintainability | Typecheck, tests, unused-code check (knip) and build pass before every tag. | CI runs on every push and tag (see each repository's Actions tab) | CI on every push |
| NFR-DOC-1 | Documentation honesty | READMEs list what each tool does not catch; site claims match the repositories; every requirement traces to code and a check. | Every file reference resolves (checked in CI) | `site/scripts/check.ts` drift checks; `scripts/check-traceability.ts` |
| NFR-UX-1 | Plain language | Every warning says what happened, why it matters and what to do, at about a 12-year-old's reading level; the safe choice is the default. | — | Review; smoke checks on warning text |

### 3.4 External interface requirements

| Interface | Requirement | Details |
|---|---|---|
| User interface | Rules of NFR-UX-1 and NFR-A11Y-1 | [03 frontend engineering](../03-frontend-engineering/README.md) |
| Engine API | `analyzeX(input, context?) → Verdict`, pure, synchronous, no I/O; additive changes only within 0.x | [05 API](../05-api-documentation/README.md) |
| Command-line tools | Exit codes reflect the highest level; `--json` output for scripts and CI | [05 API](../05-api-documentation/README.md) |
| Agent hook | Claude Code `PreToolUse` / `SessionStart` / `ConfigChange` JSON in, decision out; fails closed on shell tools | mcp-guard `docs/HOOKS.md` |
| Browser policy | `chrome.storage.managed` schema; policy values never copied into user settings | extension `docs/MANAGED.md` |
| Phone | adb shell commands from a read-only allow-list, validated arguments | stalkerware `docs/collection.md` |
| Distribution | GitHub Releases with build attestations; GitHub Pages for web apps | [11 deployment](../11-deployment-and-infrastructure/README.md) |

### 3.5 Data requirements

What each tool stores, where, for how long and how to delete it is listed in [06 on-device data](../06-database-architecture/README.md). In short: nothing is stored on a server; checked content (messages, clipboard text, page text, photos) is never written to disk by any tool except where the person saves a file or turns on an opt-in feature that says so.

## 4. Verification

| Method | Used for | Where |
|---|---|---|
| Unit tests (`node --test`) | Every functional requirement marked implemented, unless another automated check covers it | each repo's `test/` |
| Rule cases and golden outputs | Every engine rule has a positive and a negative case; the verdicts of 2,327 inputs pinned | engine `test/rule-cases.ts`, `test/golden/` |
| Real-browser smoke tests | Extension, scam checker, photo privacy, takedown kit, website | `scripts/smoke*.ts`, `site/scripts/check.ts` |
| Public benchmark | Engine accuracy and false alarms | engine `bench/`, BENCHMARKS.md |
| Performance tests | NFR-PERF | each repo's `docs/PERFORMANCE.md` |
| Traceability check | Every file named in the matrix exists; generated docs current | `scripts/check-traceability.ts` (CI: `Docs` workflow) |
| Manual tests | Real phones, real clipboard, live agents, Firefox | each repo's `docs/MANUAL_TEST.md`; results recorded in CHANGELOGs |

A requirement is **implemented** only when code exists and an automated check covers it. Code without a check is **partly**. The test strategy is in [10 testing](../10-testing-and-quality-assurance/README.md).

## 5. Acceptance criteria for a release

1. Typecheck, unit tests, knip and build pass; the real-browser smoke test passes where the repo has one.
2. Engine rule changes: full dev benchmark after the last edit, freeze, test and held-out splits run once, results in BENCHMARKS.md.
3. CHANGELOG, README limitations and any affected requirement rows in `traceability.json` are updated; `node scripts/check-traceability.ts` passes.
4. CI and the Release workflow are green on the tag; web apps are deployed and the live bundle shows the new version.

## 6. Risks and assumptions

| ID | Risk or assumption | Mitigation |
|---|---|---|
| R-1 | Message rules catch only about a third of real scam texts (IMC25 test split: 4,338 of 12,307) | Honest figure published; second-opinion model researched and on hold for lack of honest multilingual data ([ADR 0016](../16-architecture-decisions/0016-second-opinion-model-on-hold.md)) |
| R-2 | Nothing has been tested on real phones, Firefox or live agent installs | Stated in each README; manual test plans exist |
| R-3 | Seven interface languages are machine translations | Labelled in the apps; native review wanted |
| R-4 | Browser, OS and agent vendors change the APIs the tools use | Tracked per CHANGELOG; tests pin documented formats |
| R-5 | One maintainer | Automated checks, generated docs, AGENTS.md rules |
| A-1 | Attackers change domains faster than lists follow, so action-based rules carry detection and lists only add to them | [ADR 0005](../16-architecture-decisions/0005-guard-the-action-no-reputation-feed.md) |

## 7. Open items

- Requirements with status *partly* or *planned* are listed with their notes in [FUNCTIONAL-REQUIREMENTS.md](FUNCTIONAL-REQUIREMENTS.md).
- Country-specific takedown routes need a lawyer's review (TDK).
- Store publication of the extension, npm publishing and signed Windows builds need the maintainer's accounts.

## Appendix A. Mapping from SRS 1.0 IDs

| 1.0 ID | Now covered by |
|---|---|
| FR-E1 … FR-E9 | `ENG-` requirements (FR-E2 → ENG-GEN-01, FR-E3 → ENG-GEN-12, FR-E6 → NFR-I18N-1 and the ENG-I18N rows) |
| FR-B1 … FR-B5 | `EXT-` requirements |
| FR-S1 … FR-S5 | `SCM-` requirements |
| FR-C1 … FR-C4 | `CLP-` requirements |
| FR-A1 … FR-A4 | `AGT-` requirements |
| FR-P1 … FR-P3 | `PHO-` requirements |
| FR-K1 … FR-K4 | `PHN-` requirements |
| FR-T1 … FR-T3 | `TDK-` requirements (private repository) |
| NFR-1 … NFR-10 | Section 3.3 (NFR-PRIV, PERF, ROB, ACC, SEC, SUP, A11Y, I18N, MAINT, DOC) |
