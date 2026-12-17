# Security and intellectual-property protection

## Threat models

| Tool | Threat model | How to report a vulnerability |
|---|---|---|
| Engine | [THREAT_MODEL.md](https://github.com/safetycatch/safetycatch-engine/blob/main/THREAT_MODEL.md) | [SECURITY.md](https://github.com/safetycatch/safetycatch-engine/blob/main/SECURITY.md) |
| Browser extension | [THREAT_MODEL.md](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/THREAT_MODEL.md) | [SECURITY.md](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/SECURITY.md) |
| Scam checker | [THREAT_MODEL.md](https://github.com/safetycatch/safetycatch-scam-checker/blob/main/THREAT_MODEL.md) | [SECURITY.md](https://github.com/safetycatch/safetycatch-scam-checker/blob/main/SECURITY.md) |
| Clipboard guard | [THREAT_MODEL.md](https://github.com/safetycatch/safetycatch-clipboard-guard/blob/main/THREAT_MODEL.md) | [SECURITY.md](https://github.com/safetycatch/safetycatch-clipboard-guard/blob/main/SECURITY.md) |
| AI-agent guard | [THREAT_MODEL.md](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/THREAT_MODEL.md) | [SECURITY.md](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/SECURITY.md) |
| Photo privacy | [THREAT_MODEL.md](https://github.com/safetycatch/safetycatch-photo-privacy/blob/main/THREAT_MODEL.md) | [SECURITY.md](https://github.com/safetycatch/safetycatch-photo-privacy/blob/main/SECURITY.md) |
| Stalkerware check | [THREAT_MODEL.md](https://github.com/safetycatch/safetycatch-stalkerware-check/blob/main/THREAT_MODEL.md) | [SECURITY.md](https://github.com/safetycatch/safetycatch-stalkerware-check/blob/main/SECURITY.md) |

Reports go through GitHub private vulnerability reporting on each repository. Suite-wide trust boundaries are in [ARCHITECTURE.md](../02-system-architecture/ARCHITECTURE.md#trust-boundaries).

## Security rules for our own code

From [CONVENTIONS](../13-developer-onboarding/CONVENTIONS.md) sections 5 and 6: treat every input as hostile; no `eval`, no `innerHTML` with untrusted data; strict CSPs, no CDNs; linear regular expressions and capped input; never log user content; least privilege; fail safe ("could not check", never a false "safe"); no live attack strings or real malicious URLs in tests.

## Supply chain

| Control | Where |
|---|---|
| Exact dependency versions, frozen lockfiles, dependency install scripts blocked (`allowBuilds`) | every `package.json` / `pnpm-workspace.yaml` ([ADR 0008](../16-architecture-decisions/0008-pinned-dependencies.md)) |
| GitHub Actions pinned by full commit SHA | every workflow |
| Build provenance attestations (`actions/attest`) on releases; verify with `gh attestation verify` | release workflows of the engine, extension, clipboard guard, AI-agent guard, stalkerware check |
| Consumers released against a pinned engine commit (`engine.lock.json`) | clipboard guard, AI-agent guard ([ADR 0004](../16-architecture-decisions/0004-shared-engine-pinned.md)) |
| Dependabot alerts and update proposals; updates applied locally after review | every public repository |
| Known-malicious package check for agents | AI-agent guard (OpenSSF list) |

## Intellectual-property position

SafetyCatch is open source on purpose: people must be able to verify that nothing leaves their device. So there is no obfuscation, no server-side "secret sauce", and no hidden prompts (there is no language model). The project's work is protected by:
1. **Licences.** Apache-2.0 for code; CC-BY-4.0 for rules, which requires attribution ([ADR 0007](../16-architecture-decisions/0007-licences.md)).
2. **Name and brand.** "SafetyCatch" is the project's name (a trademark search is an open owner task).
3. **Release integrity.** Users can check that a download was built from the public source (attestations).
4. **Controlled publication.** The takedown kit stays private until a lawyer has reviewed its legal templates.
5. **What is hard to copy.** The maintained rule set, the honest public benchmark, partnerships and trust.

Decision record: [ADR 0014](../16-architecture-decisions/0014-open-source-instead-of-obfuscation.md). Claims that software can be made impossible to reverse engineer are not made.
