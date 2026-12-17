# 0005. Guard the action; no bundled domain reputation feed

Status: Accepted (December 2026)

## Context

Attackers rotate domains in hours. On 3 December 2026 the only two phishing feeds whose licences allow shipping covered 6.5% (Phishing.Database) and 0% (CERT Polska) of one day of OpenPhish hosts, while the engine's own link rules flagged 13%.

## Decision

Detection is driven by rules about the risky action (a page writing a command to the clipboard, a QR code that links a device, a sign-in page reached from a message). Data lists are used only where they are the evidence itself and their licence allows shipping: the OpenSSF malicious-package list in the AI-agent guard and the Echap stalkerware indicators in the stalkerware check.

## Consequences

- No network fetches for reputation; the extension's optional local list was measured and put off.
- Recall on rotating phishing domains depends on rule quality and is published honestly.

## Evidence

- [Extension ROADMAP, "Optional local reputation lists"](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/ROADMAP.md).
