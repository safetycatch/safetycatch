# Software requirements

- [SRS.md](SRS.md): the specification (ISO/IEC/IEEE 29148 structure): stakeholders, personas, user stories, use cases, constraints, non-functional requirements with measured values, verification, acceptance criteria, risks.
- [FUNCTIONAL-REQUIREMENTS.md](FUNCTIONAL-REQUIREMENTS.md): every functional requirement with its ID and status (generated).
- [TRACEABILITY.md](TRACEABILITY.md): requirement → implementing files → tests → documents (generated).
- [traceability.json](traceability.json): the source of both generated files. Edit this file, then run `node scripts/render-traceability.ts` and `node scripts/check-traceability.ts` from the suite root.
