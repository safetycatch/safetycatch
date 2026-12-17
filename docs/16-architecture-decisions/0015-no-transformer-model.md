# 0015. No transformer model as a second opinion (rejected)

Status: Rejected (17 December 2026)

## Context

Round-5 research looked at running a small transformer classifier on the device (transformers.js, ONNX Runtime Web) next to the rules.

## Decision

Not adopted. The onnxruntime-web 1.31.1 WebAssembly files alone are 14.8-29.5 MB each (jsDelivr package listing, checked 17 December 2026), larger than the whole 9.7 MB extension build, before any model weights.

## Consequences

- Any future model must be a small pure-TypeScript model (see ADR 0016).

## Evidence

- Round-5 research notes, summarised in [09 research and innovation](../09-research-and-innovation/README.md).
