# Innovation review, December 2026 (round 5)

A research agent compared candidate capabilities against SafetyCatch's constraints: TypeScript only, no native binaries, low-RAM devices, no server, no paid APIs, privacy first, one maintainer. An independent reviewer then re-checked each source and gave each proposal PASS (build now), HOLD (later or blocked) or FAIL (reject). Only sources the agents actually opened are listed. Search-snippet-only facts are marked.

## Decisions

| # | Proposal | Decision | Why |
|---|---|---|---|
| 1 | **Session provenance guard** in the AI-agent guard: remember, per agent session, that a private file was read and what secrets it held (as salted digests, never the values); block a later tool call that would send one of those secrets out | **PASS: build now** | Claude Code's hook documentation confirms `PostToolUse` receives `session_id`, `tool_input` and the tool response, and that decisions combine as deny > ask > allow. Data-flow separation is the idea behind CaMeL (solves 77% of AgentDojo tasks with provable security, against 84% undefended). Risk noted by the reviewer: an "ask" on every session that merely mixes private reads and web input would fire too often, and verbatim matching misses encoded secrets. |
| 2 | **"Was this result wrong?" journal** in the scam checker: kept on the device, exported only by the person after a full preview, with numbers, link paths and secrets redacted | **PASS: build now** | The only telemetry-free route to the honest non-English SMS that every recall improvement needs. No automatic threshold tuning, because a scammer could coach a victim to press "not a scam". Reviewer caution: redaction cannot remove names and addresses, so the preview must be shown in full. |
| 3 | Pure-TypeScript second-opinion message model (hashed character n-grams + logistic regression) | **HOLD** | The licensed scam sets are mostly positives; the honest side is English SMS plus assistant sentences, so a character model would learn "non-English = scam" and nothing can measure that yet ([ADR 0016](../16-architecture-decisions/0016-second-opinion-model-on-hold.md)). |
| 4 | Calibrated scores and counterfactual explanations | HOLD | Counterfactual explanations help users mainly for genuine phishing (Cau et al., N = 750), but calibration depends on item 3, and the benefit needs a user study. |
| 5 | Conversation-level scam progression (whole chat, not one message) | HOLD | Datasets exist (PreScam: 11,573 conversational scam instances) but have no stated licence, and no licensed honest-conversation set exists. |
| 6 | Static multilingual embeddings (Model2Vec-style) with a linear head | HOLD | MIT and small, but training is Python-only and it depends on item 3 and honest multilingual data. |
| 7 | Transformer classifier via transformers.js / ONNX Runtime Web | **FAIL** | onnxruntime-web 1.31.1 WebAssembly files are 14.8-29.5 MB each, more than the whole 9.7 MB extension build before any model ([ADR 0015](../16-architecture-decisions/0015-no-transformer-model.md)). |
| 8 | Signed rule packs with a transparency log | HOLD | Already business-plan revenue line 5; needs a data-only rule format, a regex-safety linter and a decision on network fetches first. |

## Sources (opened)

- Claude Code hooks reference: <https://code.claude.com/docs/en/hooks>
- Debenedetti et al., *Defeating Prompt Injections by Design* (CaMeL), arXiv 2503.18813: <https://arxiv.org/abs/2503.18813>
- Beurer-Kellner et al., *Design Patterns for Securing LLM Agents against Prompt Injections*, arXiv 2506.08837: <https://arxiv.org/abs/2506.08837>
- MCP blog, *Tool annotations* (16 March 2026): <https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/>
- AgentDojo (MIT), scenario categories only: <https://github.com/ethz-spylab/agentdojo>
- Şahin, Şahin & Salah, *Revisiting SMS Spam Detection*, Electronics 15(4):894 (2026): <https://www.mdpi.com/2079-9292/15/4/894> (reviewer: English UCI data only, in-distribution)
- Salman et al., *Johnny Still Receives Spam SMS*, arXiv 2609.01171: <https://arxiv.org/abs/2609.01171> (about robustness, not recall)
- Cau et al., arXiv 2507.07916: <https://arxiv.org/abs/2507.07916>
- PreScam, arXiv 2605.12243: <https://arxiv.org/abs/2605.12243>
- Model2Vec (MIT): <https://github.com/MinishLab/model2vec>
- onnxruntime-web 1.31.1 file sizes from the jsDelivr package API: <https://data.jsdelivr.com/v1/packages/npm/onnxruntime-web@1.31.1?structure=flat>
- Transformers.js v4 announcement: <https://huggingface.co/blog/transformersjs-v4>

Not opened (search summaries only, not relied on): the TUF specification text, caniuse data for Ed25519 in WebCrypto, an MDPI BDCC 2026 cross-dataset study.

## What was built

Both PASS items were built and released on 17 December 2026:

- **Session provenance guard** in the AI-agent guard 0.16.0 (`src/hook/provenance.ts`, rule `act.secret.session-egress`, requirements AGT-036 and AGT-037). On the synthetic session set in `scripts/bench-provenance.ts` (12 families x 40 sessions): 0 of 280 benign sessions denied, all 120 sessions that send the token unchanged denied, 6 of 40 DNS-name sessions denied (only tokens DNS can carry unchanged). An "ask on every outgoing call" policy was measured first and replaced by a one-time note to the agent. See the [AI-agent guard CHANGELOG](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/CHANGELOG.md).
- **"Was this result wrong?" notes** in the scam checker 0.10.0 (`src/lib/journal.ts`, requirement SCM-046): a private note under each result, stored only after a button press, cleaned of secrets in the background worker (dropped if the scanner fails), with export and delete. See the [scam checker CHANGELOG](https://github.com/safetycatch/safetycatch-scam-checker/blob/main/CHANGELOG.md).
