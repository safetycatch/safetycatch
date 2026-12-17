# 0002. TypeScript on Node and the browser, no native binaries

Status: Accepted (November 2026)

## Context

The flagship surfaces (browser extension, installable web apps) run JavaScript. The development machine enforces Windows Smart App Control, which blocks unsigned native binaries, including Rust and Go build output. Contributors should be able to audit everything in one language.

## Decision

All tools are written in TypeScript and run on Node.js (22.18 or newer) or in the browser. No native add-ons, no WebAssembly built from our own native code. Third-party WebAssembly is allowed only when it is pinned and optional (C2PA reader, Tesseract).

## Consequences

- One engine bundle serves the extension, the web apps and the Node tools.
- Operating-system monitors that need native APIs (for example a browser-secrets file monitor) are deferred to a later, code-signed Rust component.

## Evidence

- [Architecture: why TypeScript](../02-system-architecture/ARCHITECTURE.md#why-typescript-and-where-rust-fits-later).
