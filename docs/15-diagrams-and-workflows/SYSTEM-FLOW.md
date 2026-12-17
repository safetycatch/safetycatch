# How SafetyCatch works: system flow

This page shows, in diagrams, how the eight SafetyCatch tools fit together and what happens from the moment a person is about to do something risky to the moment they see a warning. The diagrams are written in [Mermaid](https://mermaid.js.org/) and render on GitHub. The requirements behind them are in [SRS.md](../01-software-requirements/SRS.md); the design rules are in [ARCHITECTURE.md](../02-system-architecture/ARCHITECTURE.md). C4, sequence, state, data-flow, deployment and recovery views are in the other files of [this folder](README.md).

## 1. The whole suite on one page

Everything runs on the person's own device. No tool sends what it checks to a server.

```mermaid
flowchart LR
  subgraph People["People and the moment of action"]
    P1["Pastes a command<br/>(ClickFix, FileFix)"]
    P2["Types a login code /<br/>approves an app"]
    P3["Gets a text, link or QR code"]
    P4["Copies a wallet address"]
    P5["Lets an AI agent<br/>run tools"]
    P6["Shares a photo or video"]
    P7["Fears a phone is watched"]
    P8["Image abuse, sextortion"]
  end

  subgraph Device["The person's device (no server, no telemetry)"]
    direction TB
    ENG[["safetycatch-engine<br/>rules · scoring · 8 languages<br/>url · command · page · auth · qr<br/>secrets · download · message"]]
    EXT["Browser extension<br/>Chrome · Edge · Firefox"]
    SCAM["Scam checker<br/>installable web app"]
    CLIP["Clipboard guard<br/>Windows background guard"]
    MCP["AI-agent guard<br/>CLI + Claude Code hook"]
    PHOTO["Photo privacy<br/>web app + CLI"]
    STALK["Stalkerware check<br/>CLI over USB (adb)"]
    TAKE["Takedown kit<br/>offline web app"]
    EXT --> ENG
    SCAM --> ENG
    CLIP --> ENG
    MCP --> ENG
  end

  P1 --> EXT
  P1 --> CLIP
  P2 --> EXT
  P3 --> SCAM
  P3 --> EXT
  P4 --> CLIP
  P5 --> MCP
  P6 --> PHOTO
  P7 --> STALK
  P8 --> TAKE

  ENG --> V{{"Verdict<br/>safe · low · medium · high · critical<br/>+ findings + advice"}}
  V --> UI["Plain-language warning<br/>what happened · why it matters · what to do"]
```

Four tools share the engine (linked as `link:../safetycatch-engine` and bundled at build time). Photo privacy, the stalkerware check and the takedown kit have their own logic because their input is a file, a phone or a case, not a piece of text.

## 2. One check, step by step (inside the engine)

```mermaid
flowchart TD
  IN["Input text<br/>(command, message, link, page text, QR payload)"] --> CAP["Cap at 100,000 characters<br/>mark verdict 'truncated' if cut"]
  CAP --> NORM["Normalise<br/>strip invisible characters · NFKC look-alikes<br/>dashes and curly quotes · accent-tolerant phrases"]
  NORM --> DEOB["Undo disguises (commands)<br/>backticks · carets · split strings · char codes<br/>cmd and PowerShell variables"]
  DEOB --> PRE["Pre-filters (generated)<br/>skip rules whose words are absent"]
  PRE --> RULES["Pattern rules<br/>(visible rules and silent signal rules set tags)"]
  RULES --> DEC{"Encoded payload?<br/>-EncodedCommand · Base64 ·<br/>applescript:// script="}
  DEC -- yes --> REC["Decode and analyse again<br/>(max 2 layers, 5 payloads)"]
  REC --> MERGE
  DEC -- no --> MERGE["Merge findings"]
  MERGE --> URLS["Links inside the text<br/>known installer? look-alike installer host?<br/>paste site? URL analyzer"]
  URLS --> COMBO["Combinations<br/>(tags: lure + download → critical, …)"]
  COMBO --> SCORE["Score 0-100<br/>100·(1 − Π(1 − w/100))"]
  SCORE --> LEVEL["Level band + advice keys"]
  LEVEL --> I18N["Localise (en + 7 locales)"]
  I18N --> OUT["Verdict object"]
  RULES -.->|any exception| GUARD["guarded(): verdict with<br/>engine.error, never a crash"]
```

## 3. The flagship flow: a fake "verify you are human" page (browser extension)

```mermaid
sequenceDiagram
  autonumber
  actor U as Person
  participant Page as Web page (hostile)
  participant MW as Content script<br/>(main world hooks)
  participant ISO as Content script<br/>(isolated world)
  participant SW as Service worker
  participant E as Engine (bundled)
  participant UI as Warning UI (shadow DOM)

  Page->>MW: writes a command to the clipboard<br/>(copy event / navigator.clipboard)
  MW->>ISO: hands over the text (private channel)
  ISO->>ISO: pre-filter: could this be runnable?
  alt looks like ordinary text
    ISO-->>Page: nothing happens
  else could be a command
    ISO->>SW: check(text, page address)
    SW->>E: analyzeCommand(text)
    E-->>SW: verdict (level, findings, advice)
    SW-->>ISO: verdict for the command + level of the page
    alt command high or critical, or medium on a page that shows a lure
      ISO->>UI: replace the clipboard with a harmless note,<br/>show "{site} put a command on your clipboard" with the reasons
      UI-->>U: plain-language warning
      U->>UI: "Keep it removed (recommended)" (default)<br/>or press and hold "Hold to put the command back"
    else command medium on an ordinary page
      ISO->>UI: small notice ("Careful: you copied a command"), clipboard unchanged
    else low or safe
      ISO-->>U: no interruption
    end
  end
```

Text the person selected and copied themselves is treated more gently (only critical, or high on a page with a lure, is blocked); text a page wrote to the clipboard is treated strictly. The rules are in `safetycatch-browser-extension/src/shared/decisions.ts`.

The same engine verdict drives the device-code, OAuth consent, look-alike login, browser-in-the-browser and support-scam checks; only the input differs (a URL, a page's text, a sign-in address).

## 4. A scam text or QR code (scam checker web app)

```mermaid
sequenceDiagram
  autonumber
  actor U as Person
  participant OS as Phone share sheet / camera
  participant APP as Scam checker (PWA, offline)
  participant W as Web worker
  participant E as Engine (bundled)

  U->>OS: Share → SafetyCatch, or scan a QR code,<br/>or paste a screenshot
  OS->>APP: text / image / QR payload
  opt screenshot
    APP->>W: on-device OCR
    W-->>APP: text
  end
  APP->>W: analyzeMessage / analyzeQrPayload / analyzeUrl
  W->>E: run rules
  E-->>W: verdict
  W-->>APP: verdict
  APP-->>U: result card: level, reasons, what to do next
  opt already paid or shared a code
    APP-->>U: recovery steps and where to report (by country)
  end
```

## 5. The desktop and developer guards

```mermaid
flowchart LR
  subgraph Windows["Windows PC"]
    CB["Clipboard changes"] --> CG["Clipboard guard service"]
    CG --> PF{"Pre-filter:<br/>command words? wallet address?"}
    PF -- command --> E1["Engine: analyzeCommand"]
    PF -- wallet address --> SWAP{"Same address as<br/>the one just copied?<br/>(look-alike ends)"}
    E1 -- "high/critical" --> NOTE["Replace the clipboard with a warning<br/>(default 'neutralize'; 'warn' only notifies)<br/>+ notification + alert log"]
    SWAP -- "swapped" --> NOTE
    BW["Browser launched with<br/>remote debugging / odd profile"] --> CG
  end

  subgraph Dev["Developer machine"]
    CFG["Agent configs: MCP servers,<br/>hooks, settings, skills,<br/>CI files, package scripts"] --> MG["AI-agent guard scan"]
    MG --> R["Rule catalogue (docs/RULES.md)<br/>+ engine command check<br/>+ malicious-package list"]
    R --> SEAL["Seal: pin hashes,<br/>alert on change (rug pull)"]
    HOOK["Claude Code hook<br/>(before a tool runs)"] --> R
    R --> REP["Report / exit code /<br/>block the tool call"]
  end
```

## 6. Files, phones and cases (standalone tools)

```mermaid
flowchart TD
  subgraph Photo["Photo privacy (web app + CLI)"]
    F["Photo or video"] --> PARSE["Parse JPEG / PNG / WebP / HEIC / AVIF / MP4-MOV boxes"]
    PARSE --> FIND["List location, device, time, hidden boxes,<br/>text tracks, Content Credentials"]
    FIND --> STRIP["Remove by allow-list · re-check the result"]
    STRIP --> SAFE{"Verified clean?"}
    SAFE -- no --> REFUSE["Refuse and explain<br/>(never claim 'clean' when unsure)"]
    SAFE -- yes --> SAVE["Save the cleaned copy"]
  end

  subgraph Phone["Stalkerware check (CLI over USB)"]
    ADB["adb, read-only allow-list"] --> SNAP["Snapshot: packages, permissions,<br/>accessibility, device admin, settings"]
    SNAP --> MODEL["Model: app facts + device facts"]
    MODEL --> RULES2["Rules + public indicator lists<br/>(names, certificates, hashes)"]
    RULES2 --> REPORT["Survivor-safe report<br/>(terminal + self-contained HTML)<br/>never 'your phone is safe'"]
  end

  subgraph Case["Takedown kit (offline web app)"]
    EVID["Evidence items"] --> VAULT["Encrypted local vault<br/>(passphrase · AES-GCM · quick exit)"]
    VAULT --> HASH["Local image hashing"]
    VAULT --> NOTICE["Notices to platforms<br/>+ deadline tracker"]
  end
```

## 7. From a code change to a release

```mermaid
flowchart LR
  DEV["Change in one repository"] --> LOCAL["Local checks<br/>typecheck · tests · knip · build · smoke"]
  LOCAL --> BENCH{"Engine rule change?"}
  BENCH -- yes --> TUNE["Tune on the dev split only →<br/>freeze (commit + src hash) →<br/>run test and held-out splits once →<br/>BENCHMARKS.md"]
  BENCH -- no --> PUSH
  TUNE --> PUSH["Commit · version tag · push"]
  PUSH --> CI["GitHub Actions CI<br/>(consumers check out the engine next to them)"]
  CI --> REL["Release workflow on tag<br/>package + build attestation"]
  CI --> PAGES["GitHub Pages deploy<br/>(scam checker, photo privacy, website)"]
  REL --> USERS["Download from Releases<br/>(verify with gh attestation verify)"]
  PAGES --> USERS2["Installable web apps"]
```

## 8. Verdict levels and what each tool does with them

```mermaid
stateDiagram-v2
  direction LR
  [*] --> safe
  safe --> low: score ≥ low threshold
  low --> medium
  medium --> high
  high --> critical
  note right of safe: no message
  note right of low: shown on request (details view)
  note right of medium: shown in the result; the extension shows a notice or banner, and blocks a paste only together with a lure on the page
  note right of high: interrupts: paste guard block, login intercept, clipboard guard, agent hook deny (or ask)
  note right of critical: interrupts with the strongest wording
```
