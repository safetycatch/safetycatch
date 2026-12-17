# Architecture decision records

Each file records one decision: context, decision, consequences and evidence. Template: [0000-template.md](0000-template.md). A new decision gets the next number; a changed decision gets a new record that supersedes the old one (the old one stays).

| # | Decision | Status |
|---|---|---|
| [0001](0001-on-device-only.md) | On-device only: no server, no telemetry, no accounts | Accepted (November 2026) |
| [0002](0002-typescript-no-native-binaries.md) | TypeScript on Node and the browser, no native binaries | Accepted (November 2026) |
| [0003](0003-one-repository-per-tool.md) | One repository per tool plus a suite repository | Accepted (November 2026) |
| [0004](0004-shared-engine-pinned.md) | One shared engine, linked locally and pinned for releases | Accepted (November 2026, pins added December 2026) |
| [0005](0005-guard-the-action-no-reputation-feed.md) | Guard the action; no bundled domain reputation feed | Accepted (December 2026) |
| [0006](0006-fail-safe-never-false-safe.md) | Fail safe: "could not check", never a false "safe" | Accepted (November 2026) |
| [0007](0007-licences.md) | Apache-2.0 code, CC-BY-4.0 rules, no non-commercial data | Accepted (November 2026) |
| [0008](0008-pinned-dependencies.md) | pnpm 11, exact versions, no install scripts | Accepted (November 2026) |
| [0009](0009-lazy-rules-bundled-engine.md) | Lazy rule compilation and a single-file engine bundle | Accepted (November 2026) |
| [0010](0010-benchmark-protocol.md) | Benchmark protocol: tune on dev, freeze, run test and held-out once | Accepted (December 2026) |
| [0011](0011-ocr-on-request.md) | Text recognition downloaded on request and isolated | Accepted (December 2026) |
| [0012](0012-managed-policy.md) | Managed browser policy without copying policy into user settings | Accepted (December 2026) |
| [0013](0013-design-tokens.md) | Shared design tokens as checked copies, no runtime fetch | Accepted (December 2026) |
| [0014](0014-open-source-instead-of-obfuscation.md) | Intellectual property: open source, no obfuscation, no server-side secrets | Accepted (17 December 2026) |
| [0015](0015-no-transformer-model.md) | No transformer model as a second opinion (rejected) | Rejected (17 December 2026) |
| [0016](0016-second-opinion-model-on-hold.md) | Pure-TypeScript second-opinion message model: on hold | On hold (17 December 2026) |

More decisions recorded only in the tool repositories (for example the extension's choice of the `clipboardchange` event over DOM hooks, and the AI-agent guard's hand-written parsers and fail-closed hook) are in each repository's `docs/ARCHITECTURE.md` and `docs/PERFORMANCE.md`.
