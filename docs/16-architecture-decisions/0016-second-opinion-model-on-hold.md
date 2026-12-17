# 0016. Pure-TypeScript second-opinion message model: on hold

Status: On hold (17 December 2026)

## Context

Message rules catch about a third of real scam texts. A hashed character n-gram logistic-regression model in pure TypeScript was proposed as a second opinion.

## Decision

On hold. The scam datasets with licences that allow use (IMC25, MOZ) are mostly positives, and the honest side is English SMS plus MASSIVE assistant sentences, not SMS. A character model would learn "non-English text = scam", and no honest multilingual SMS set exists to measure that. Restart when at least a few hundred donated honest non-English SMS exist (the opt-in "Was this result wrong?" journal in the scam checker is the route).

## Consequences

- Recall stays at the published rule-only figure for now.

## Evidence

- [09 research and innovation](../09-research-and-innovation/README.md).
