# 0013. Shared design tokens as checked copies, no runtime fetch

Status: Accepted (December 2026)

## Context

The website and apps should share colours and contrast guarantees, but apps must not fetch files from another origin at run time.

## Decision

Colours live in `design/safetycatch-tokens.css` with an `@pair` contrast list checked by `design/check-contrast.ts`. Apps keep a byte-identical copy, pinned by SHA-256 in their own tests; `design/sync-tokens.ts --check` reports drift.

## Consequences

- A colour change needs a release of each app.
- The extension maps only colours equal to a token; its own palette stays.

## Evidence

- [design/README.md](../../design/README.md).
