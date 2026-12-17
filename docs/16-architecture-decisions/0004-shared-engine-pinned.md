# 0004. One shared engine, linked locally and pinned for releases

Status: Accepted (November 2026, pins added December 2026)

## Context

Four tools need the same detection rules. Copies would drift; a published npm package is not yet approved by the owner.

## Decision

Consumers depend on `link:../safetycatch-engine` and bundle it with esbuild. Every consumer that bundles the engine (browser extension, scam checker, clipboard guard, AI-agent guard) names the engine version and commit in `engine.lock.json`; CI, the release workflows and the scam checker's Pages deploy check out exactly that commit and refuse any other. Release notes name both versions.

## Consequences

- A change to the engine affects every consumer at once: never change the engine while a consumer's tests run.
- Since December 2026 (extension 0.16.0, scam checker 0.10.0) no consumer builds against the engine's default branch.
- An engine release is picked up only when each consumer moves its lock file, so a consumer release states what the new engine changes for it.

## Evidence

- [engine.lock.json in the AI-agent guard](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/engine.lock.json).
