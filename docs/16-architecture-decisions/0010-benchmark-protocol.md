# 0010. Benchmark protocol: tune on dev, freeze, run test and held-out once

Status: Accepted (December 2026)

## Context

Rule tuning on the same data that is reported would overstate accuracy.

## Decision

Rules are tuned on the dev split only. Before a release the full dev benchmark runs after the last edit; the commit and the SHA-256 of `src/` are frozen (`node bench/freeze-hash.ts`); the test and held-out splits run once; results, including misses that were not inspected, go into BENCHMARKS.md under the version heading. The website shows the frozen figures and its check fails if the heading is missing.

## Consequences

- Some regressions on the test split are published without being fixed until a newer held-out slice exists.

## Evidence

- [BENCHMARKS.md](https://github.com/safetycatch/safetycatch-engine/blob/main/BENCHMARKS.md).
