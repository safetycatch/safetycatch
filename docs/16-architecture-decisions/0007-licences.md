# 0007. Apache-2.0 code, CC-BY-4.0 rules, no non-commercial data

Status: Accepted (November 2026)

## Context

Partners, schools and companies must be able to re-use the tools; data with non-commercial terms would block that.

## Decision

Code is Apache-2.0 (patent grant, compatible with most licences). Rules and data we author are CC-BY-4.0. Third-party data keeps its own licence, listed in each NOTICE. Datasets or models with non-commercial or no-redistribution terms are not shipped (examples rejected: URLhaus, OpenPhish, PhishTank, Safe Browsing lists).

## Consequences

- Some well-known feeds cannot be used; see ADR 0005.

## Evidence

- [PUBLISHING.md, licence section](../11-deployment-and-infrastructure/PUBLISHING.md).
