# 0009. Lazy rule compilation and a single-file engine bundle

Status: Accepted (November 2026)

## Context

The AI-agent guard starts a new process for every tool call, and the scam checker runs on low-end phones. Engine 0.1.0 needed about 0.4 s to import.

## Decision

Phrase patterns are compiled the first time their analyzer runs; a generated literal pre-filter skips patterns that cannot match; consumers load the engine lazily (the mcp hook only when a command or link needs it).

## Consequences

- Import fell from about 400 ms to 36.8 ms; the first `analyzeMessage` call from about 700 ms to about 50 ms.
- The pre-filter must be regenerated after a pattern change (`pnpm run prefilters:update`).

## Evidence

- [Engine PERFORMANCE.md](https://github.com/safetycatch/safetycatch-engine/blob/main/docs/PERFORMANCE.md).
