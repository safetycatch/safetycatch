# 0001. On-device only: no server, no telemetry, no accounts

Status: Accepted (November 2026)

## Context

The people SafetyCatch protects share messages, clipboard text, photos and phone data that are often intimate. A server would be a breach target, a cost the project cannot carry, and a reason not to trust it.

## Decision

Every check runs on the person's device. There is no SafetyCatch server, no analytics and no account. A network feature is allowed only when it is opt-in, started by the person and listed under "Network use" in the tool's README (example: the scam checker downloads the Tesseract text reader once, on request).

## Consequences

- Privacy claims can be verified by reading the code and the content security policies.
- No central reputation feed, no server-side model, no crowd data: detection must come from on-device rules (see ADR 0005).
- Improving recall needs public datasets or opt-in donations instead of telemetry (see ADR 0016).

## Evidence

- Suite principle 2 in the [README](../../README.md#principles).
- Constraint C-2 in the [SRS](../01-software-requirements/SRS.md).
