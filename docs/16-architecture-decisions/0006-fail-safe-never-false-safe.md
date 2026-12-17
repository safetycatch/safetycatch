# 0006. Fail safe: "could not check", never a false "safe"

Status: Accepted (November 2026)

## Context

A security tool that says "safe" after an internal error teaches people to trust the wrong thing.

## Decision

Every engine entry point is wrapped in `guarded()`: an exception gives level low, the finding `engine.error` and `meta.incomplete`. Consumers show "could not check" for incomplete verdicts. The AI-agent guard fails closed (exit 2) on shell tools. The stalkerware check never says "your phone is safe", and says "NOT CHECKED" when the app list cannot be read. Photo privacy refuses to call a file clean when its verification is unsure.

## Consequences

- Some honest inputs end as "could not check"; this is preferred to a silent miss.

## Evidence

- Requirement ENG-GEN-01 in the [traceability matrix](../01-software-requirements/TRACEABILITY.md).
