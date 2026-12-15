# SafetyCatch: Software Requirements Specification (SRS)

Version 1.0, 2026-12-15. Structure after IEEE 830 / ISO/IEC/IEEE 29148. Diagrams of the running system are in [SYSTEM-FLOW.md](SYSTEM-FLOW.md); design rules in [ARCHITECTURE.md](ARCHITECTURE.md). Each tool's README is the detailed specification of that tool; where this document and a README disagree, the README and its tests win, and this document should be corrected.

## 1. Introduction

### 1.1 Purpose

This document states what the SafetyCatch suite must do and under which constraints, so that contributors, reviewers, funders and partner organisations can check the tools against one list of requirements.

### 1.2 Scope

SafetyCatch is a set of eight open-source tools that put a private, explainable check in front of the moments that scams and data theft depend on: pasting a command, typing a login code, approving an app, opening a link or QR code from a message, copying a wallet address, letting an AI agent run tools, sharing a photo, and checking a phone for stalkerware. All analysis runs on the person's device.

Out of scope: antivirus scanning of files, network filtering, cloud reputation services, account recovery on behalf of the person, and any collection of user data by the project.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Verdict | The engine's result: analyzer, level, score 0–100, findings, advice keys, meta |
| Level | `safe`, `low`, `medium`, `high`, `critical`, derived from the score |
| Finding | One rule that fired, with title, plain-language detail, severity, evidence |
| Silent rule | A rule that only sets tags for combinations and is never shown |
| Combination | A rule that fires when tags from different rules occur together |
| ClickFix / FileFix | Pages that make a person paste and run a command themselves |
| Device-code phishing | A real sign-in page used with a code the attacker requested |
| MCP | Model Context Protocol, how AI agents connect to tools |
| Stalkerware | Software installed by another person to watch a phone |
| Dev / test / held-out split | Benchmark data used for tuning, for one run per release, and for data added later |

### 1.4 References

Tool READMEs and CHANGELOGs; `safetycatch-engine/BENCHMARKS.md`; `docs/ARCHITECTURE.md`; `docs/CONVENTIONS.md`; the audit reports in the project's research notes.

## 2. Overall description

### 2.1 Product perspective

```mermaid
flowchart TB
  subgraph Users
    A1["Everyday person<br/>(phone, browser)"]
    A2["Older adult / family helper"]
    A3["Developer using AI agents"]
    A4["Survivor of abuse<br/>+ advocate"]
    A5["IT admin / partner org"]
  end
  subgraph Suite["SafetyCatch (on device)"]
    ENG[["Engine"]]
    T1["Browser extension"]
    T2["Scam checker"]
    T3["Clipboard guard"]
    T4["AI-agent guard"]
    T5["Photo privacy"]
    T6["Stalkerware check"]
    T7["Takedown kit"]
  end
  subgraph External["External systems (no user data sent)"]
    X1["Browser APIs"]
    X2["Windows clipboard + notifications"]
    X3["Android phone via adb"]
    X4["AI agent config files + hooks"]
    X5["GitHub Releases / Pages<br/>(distribution only)"]
    X6["Public indicator lists<br/>(bundled at build time)"]
  end
  A1 --> T1 & T2 & T5
  A2 --> T1 & T2
  A3 --> T4 & T3
  A4 --> T6 & T7 & T5
  A5 --> T1 & T3 & T4
  T1 & T2 & T3 & T4 --> ENG
  T1 --- X1
  T3 --- X2
  T6 --- X3
  T4 --- X4
  X5 -. downloads .-> Suite
  X6 -. data in the release .-> ENG & T4 & T6
```

### 2.2 User classes

| Class | Needs | Main tools |
|---|---|---|
| Everyday person | A clear yes/no-style answer in seconds, no jargon, no account | Scam checker, extension |
| Older adult or family helper | Calm wording, large text, a person to call, family settings | Extension (family safety), scam checker |
| Developer | Fast CLI, exit codes, CI use, low false alarms on real configs | AI-agent guard, clipboard guard, engine CLI |
| Survivor and advocate | Safety first: no alert to the abuser, no "your phone is safe", evidence kept private | Stalkerware check, takedown kit, photo privacy |
| IT admin / partner | Policy deployment, documented behaviour, verifiable builds | Extension (managed policy), clipboard guard |

### 2.3 Operating environment

- Node.js 22.18+ (CLIs, guards); Chrome, Edge (Manifest V3) and Firefox (extension); current mobile browsers for the installable web apps; Windows 10/11 for the clipboard guard; Android 8+ with USB debugging for the stalkerware check.
- Low-end hardware must work: the reference machine is a 2019 laptop CPU (Intel i5-8365U).

### 2.4 Design and implementation constraints

| ID | Constraint |
|---|---|
| C-1 | TypeScript only; no native binaries (the development machine enforces Smart App Control, and users must be able to audit the code) |
| C-2 | No server, no telemetry, no accounts. Any online feature must be opt-in, user-triggered and documented |
| C-3 | No paid APIs; data lists ship inside the release |
| C-4 | Rules are data (CC-BY-4.0), code is Apache-2.0 |
| C-5 | One maintainer: changes must be covered by tests and reproducible checks |
| C-6 | Tests never contain working attack payloads; attack shapes are built from harmless pieces |

### 2.5 Assumptions and dependencies

- Attackers change domains faster than lists can follow, so action-based rules carry the detection; lists only add to them.
- Browser, OS and agent vendors keep the extension, clipboard and hook APIs the tools use; changes are tracked in each CHANGELOG.

## 3. Functional requirements

Priority: **M** must, **S** should, **C** could. Status: ✅ implemented and tested, 🟡 partly, ⬜ planned.

### 3.1 Engine (shared)

| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-E1 | Analyse a URL, pasted command, page text, sign-in flow, QR payload, secret, download and message, and return a Verdict | M | ✅ |
| FR-E2 | Never throw: any internal error yields a verdict with `engine.error` | M | ✅ |
| FR-E3 | Normalise disguises before matching: invisible characters, look-alike letters, dashes and quotes, carets, backticks, split strings, character codes, cmd and PowerShell variables | M | ✅ |
| FR-E4 | Decode embedded payloads (PowerShell `-EncodedCommand`, Base64, `applescript://` scripts) and analyse them, at most 2 layers and 5 payloads | M | ✅ |
| FR-E5 | Distinguish official installer commands (known list), unknown installers (medium) and look-alike installer hosts (high) | M | ✅ |
| FR-E6 | Explain every visible finding in plain language with advice; translate into es, fr, pt, id, hi, ur, ar | M | ✅ |
| FR-E7 | Recognise scam messages that carry no link (reply YES/NO, call-back, QR fines, dial codes, "new number") in 11 languages | S | ✅ |
| FR-E8 | Do not treat government hosts as "unofficial" (registry-restricted suffixes) | M | ✅ |
| FR-E9 | Expose the rule catalogue (`listRules`) for documentation and UIs | S | ✅ |

### 3.2 Browser extension

| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-B1 | Detect text a page writes to the clipboard and block pasting a dangerous command (see decision table in `src/shared/decisions.ts`) | M | ✅ |
| FR-B2 | Warn on device-code and OAuth consent phishing, look-alike login pages, browser-in-the-browser windows, support-scam pages, ConsentFix and fake "click Allow" prompts | M | ✅ |
| FR-B3 | Keep the paste guard working when the page replaces the browser's clipboard functions (tamper detection) | M | ✅ |
| FR-B4 | Family safety settings and managed (admin) policy | S | ✅ |
| FR-B5 | Build warning UI with DOM APIs in a shadow root, never `innerHTML` with page data | M | ✅ |

### 3.3 Scam checker (installable web app)

| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-S1 | Check text shared from any app, pasted text, links and QR codes | M | ✅ |
| FR-S2 | Read text from a screenshot on the device (OCR) | S | ✅ |
| FR-S3 | Work offline after the first visit; send nothing to a server | M | ✅ |
| FR-S4 | After a loss, show recovery steps and where to report, by country, with only verified contacts | S | 🟡 |
| FR-S5 | Interface in 8 languages | S | ✅ |

### 3.4 Clipboard guard (Windows)

| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-C1 | Replace a dangerous command on the clipboard with a warning and notify (default), or only notify | M | ✅ |
| FR-C2 | Detect a copied wallet address swapped for a look-alike within seconds, for the supported chains | M | ✅ |
| FR-C3 | Detect browsers relaunched with remote debugging or an unusual profile (cookie theft) | S | ✅ |
| FR-C4 | Pass only likely commands to the engine (pre-filter) without missing known command families | M | ✅ |

### 3.5 AI-agent guard

| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-A1 | Find MCP, hook, settings, skill and CI files of the supported agents and check them against the rule catalogue (85 rules) | M | ✅ |
| FR-A2 | Pin hashes of configs and tool descriptions ("seal") and alert on change | M | ✅ |
| FR-A3 | Run as a Claude Code hook and deny (or ask about) high and critical tool calls | M | ✅ |
| FR-A4 | Flag packages on the bundled malicious-package list and worm indicators | M | ✅ |

### 3.6 Photo privacy

| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-P1 | Show location, device and time data in JPEG, PNG, WebP, HEIC/AVIF and MP4/MOV | M | ✅ |
| FR-P2 | Remove them by allow-list and verify the result; refuse rather than claim "clean" when unsure | M | ✅ |
| FR-P3 | Blur faces before sharing; show Content Credentials | S | ✅ |

### 3.7 Stalkerware check

| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-K1 | Read the phone over adb with a read-only command allow-list; write nothing to the phone | M | ✅ |
| FR-K2 | Match public indicator lists (package names, signing certificates, hashes) in every user and profile | M | ✅ |
| FR-K3 | Report warning signs (Accessibility, notification access, device admin, Play Protect off, hidden icons) with survivor-safe advice | M | ✅ |
| FR-K4 | Never state that a phone is safe; say what the check cannot see | M | ✅ |

### 3.8 Takedown kit

| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-T1 | Keep evidence in an encrypted local vault with a quick-exit lock | M | ✅ |
| FR-T2 | Hash images locally and prepare notices to platforms; track deadlines | M | ✅ |
| FR-T3 | Country-specific routes reviewed by a qualified advocate or lawyer | S | ⬜ |

## 4. External interface requirements

| Interface | Requirement |
|---|---|
| User interface | Every warning says what happened, why it matters and what to do; the safe choice is the default button; text readable at 200 % zoom; colour is never the only signal |
| Engine API | `analyzeX(input, options?) → Verdict`, pure functions, no I/O; stable within 0.x (additive changes only) |
| CLI | Exit codes reflect the highest level; `--json` output for scripts and CI |
| Agent hook | Claude Code `PreToolUse` JSON in, `permissionDecision` out |
| Phone | adb shell commands from the allow-list only, validated arguments |
| Distribution | GitHub Releases with build attestations; GitHub Pages for web apps |

## 5. Non-functional requirements

| ID | Category | Requirement | How it is checked |
|---|---|---|---|
| NFR-1 | Privacy | No user content leaves the device; no analytics | Code review; strict CSP in web apps and reports; no network code in analyzers |
| NFR-2 | Performance | Average cost of one engine check stays under 2 ms on the reference laptop (measured 0.1–1 ms per check in the 0.1.31 benchmarks); input capped at 100,000 characters | `bench:perf`, cost column in BENCHMARKS.md, perf tests |
| NFR-3 | Robustness | No regular expression with catastrophic backtracking; malformed files never crash a tool | Perf tests on long inputs; robustness tests |
| NFR-4 | Accuracy | False alarms on honest public sets stay at or below the last release; rule changes follow the dev/freeze/test protocol | `bench:public`, BENCHMARKS.md |
| NFR-5 | Security | Hostile input (pages, configs, phone output, files) is never executed or inserted as HTML; guards cannot be told to run commands | Tests; trust boundaries in ARCHITECTURE.md |
| NFR-6 | Supply chain | Pinned dependency versions, dependency install scripts not allowed to run, attested release builds | `pnpm-workspace.yaml`; release workflow (`gh attestation verify`) |
| NFR-7 | Accessibility | WCAG 2.2 AA for web UIs and warnings | Browser smoke tests; manual review |
| NFR-8 | Internationalisation | Engine messages in 8 languages; untranslated keys are reported, not hidden | `i18n` tests |
| NFR-9 | Maintainability | Typecheck, tests, unused-code check (knip) and build pass before every tag | CI on every push |
| NFR-10 | Honesty | Each README lists what the tool does not catch; claims on the website match the repositories | `site/scripts/check.ts` drift checks |

## 6. Use cases

```mermaid
flowchart LR
  P((Person)) --> UC1["Get warned before<br/>pasting a command"]
  P --> UC2["Check a text, link<br/>or QR code"]
  P --> UC3["Remove location<br/>from a photo"]
  P --> UC4["See why a login page<br/>is fake"]
  D((Developer)) --> UC5["Scan AI-agent configs"]
  D --> UC6["Block a risky tool call<br/>(hook)"]
  S((Survivor /<br/>advocate)) --> UC7["Check a phone<br/>for stalkerware"]
  S --> UC8["Prepare takedown notices"]
  ADM((Admin)) --> UC9["Deploy the extension<br/>with a policy"]
```

## 7. Verification

Every requirement marked ✅ has tests in its repository. Each release runs typecheck, the full test suite, knip, the build and (where present) a real-browser smoke test before it is tagged; CI repeats them on GitHub. Engine rule changes are additionally measured on public data (BENCHMARKS.md).

## 8. Open items

- FR-S4 (country routes) and FR-T3 (reviewed legal routes) are planned in the audit reports.
- Real-device runs for the stalkerware check on several makers and Android versions.
- Store publication of the extension and signed Windows builds need the maintainer's accounts.
