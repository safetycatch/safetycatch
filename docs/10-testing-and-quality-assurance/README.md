# Testing and quality assurance

## Layers

| Layer | What it proves | Command (in the repository) |
|---|---|---|
| Typecheck | Types and strict options hold; the engine library builds without Node or DOM types | `pnpm run typecheck` |
| Unit tests | Requirements behave as specified, including attack shapes built from harmless fragments | `node --test --test-concurrency=2 "test/**/*.test.ts"` (always pass the glob) |
| Rule cases | Every engine rule fires on its positive case and not on its negative case | part of the engine tests (`test/rule-cases.ts`) |
| Golden outputs | The verdicts of 2,327 inputs (one string per analyzer: level, score, sorted rule IDs) stay identical unless deliberately updated | engine `test/golden/`; update only with `golden:update` and review the diff |
| Unused code | No dead files, exports or dependencies | `node --run knip` |
| Build | Bundles build, size budgets hold, forbidden calls absent | `pnpm run build` |
| Real-browser smoke | User journeys in headless Chrome (extension, scam checker, photo privacy, takedown kit, website) | `pnpm run smoke` (extension: `-- --only=<group>`); website: `node scripts/check.ts` in `site/` |
| Accessibility | axe-core, contrast pairs, focus, target size, overlap at phone widths | site check; `node design/check-contrast.ts`; app smoke tests |
| Benchmarks | Accuracy and false alarms on public data; dev → freeze → test/held-out once | engine `pnpm run bench:public` ([ADR 0010](../16-architecture-decisions/0010-benchmark-protocol.md)) |
| Performance | Costs per check, start-up, bundle sizes | `pnpm run perf` / `bench:perf`; results in each `docs/PERFORMANCE.md` |
| Traceability | Every requirement names existing files; every identifier it names occurs in its implementing files; line references stay inside the file; every named test file mentions the requirement (an identifier, a rule ID, a quoted check name or a declared keyword) or imports its module. This shows a test is about the requirement, not that the test is complete | `node scripts/check-traceability.ts` (suite) |
| Links | No broken or repository-leaving relative links | `node scripts/check-links.ts` (suite) |
| Manual | Real phones, the real Windows clipboard, live agents, Firefox | each repository's `docs/MANUAL_TEST.md` |

## Known gaps (December 2026)

- No run on real phones, in Firefox or against live agent installs.
- The extension's full smoke suite times out on the maintainer's low-RAM PC when run in one go; it is run group by group.
- Translations are machine-made and not reviewed by native speakers.

## Rules

- Never weaken or delete a test to make a change pass; fix the code or record the test as a known failure with a reason.
- Rerun a failed browser smoke test alone before believing it (they are flaky under load).
- Report real counts (tests, smoke checks) in CHANGELOGs.
