# 0008. pnpm 11, exact versions, no install scripts

Status: Accepted (November 2026)

## Context

npm supply-chain worms in 2025-2026 spread through install scripts and loose version ranges.

## Decision

Every repository uses pnpm 11.29.0 with exact versions, a frozen lockfile in CI, and dependency build scripts not allowed to run. GitHub Actions are pinned by commit SHA; Dependabot proposes updates, which are applied locally after review.

## Consequences

- Updates are slower and manual.
- pnpm 12 is not used while its distribution is an unsigned native binary (blocked on the development machine).

## Evidence

- [CONVENTIONS](../13-developer-onboarding/CONVENTIONS.md).
