# 0003. One repository per tool plus a suite repository

Status: Accepted (November 2026)

## Context

Each tool has its own users, release cadence and version number; store reviewers and security reporters need one repository per product.

## Decision

Every tool is a separate GitHub repository under the `safetycatch` organisation. The suite repository holds only cross-repo documents, the design tokens, the website and scripts; its `.gitignore` excludes the tool folders, which sit next to it locally.

## Consequences

- Links between repositories must be absolute GitHub URLs (`scripts/check-links.ts` enforces this).
- Cross-repo facts (requirements, decisions) live in the suite and are checked against the tool repositories by `scripts/check-traceability.ts`.

## Evidence

- [Repositories](../../README.md#repositories) in the suite README.
