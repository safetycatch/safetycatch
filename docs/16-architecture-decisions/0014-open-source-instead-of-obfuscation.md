# 0014. Intellectual property: open source, no obfuscation, no server-side secrets

Status: Accepted (17 December 2026)

## Context

A product-evolution brief asked to protect proprietary algorithms with server-side execution and protection against reverse engineering. SafetyCatch's value proposition is that anyone can verify that nothing leaves the device.

## Decision

Source stays open and readable. The project protects its work through: signed and attested release builds (supply-chain integrity); the SafetyCatch name and brand; the private takedown kit until legal review; licences that require attribution (CC-BY-4.0 rules). No obfuscation, no hidden server logic, no secret prompts (there is no language model in the product).

## Consequences

- Competitors can copy the rules; the moat is the maintained rule set, the benchmark, partnerships and trust.
- Release integrity, not secrecy, is the security control users can check.

## Evidence

- [08 security and IP protection](../08-security-and-ip-protection/README.md).
