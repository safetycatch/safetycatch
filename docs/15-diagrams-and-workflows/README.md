# Diagrams and workflows

All diagrams are Mermaid and render on GitHub. Each states the source files it was checked against; when the code changes, update the diagram in the same commit.

| File | Views |
|---|---|
| [SYSTEM-FLOW.md](SYSTEM-FLOW.md) | Whole suite on one page; inside one engine check; paste guard (flagship); scam text or QR; desktop and developer guards; files, phones and cases; code change to release; verdict levels |
| [C4.md](C4.md) | C4 system context; containers; components of the engine, the browser extension and the AI-agent guard |
| [SEQUENCES-AND-STATES.md](SEQUENCES-AND-STATES.md) | Agent hook decision; scam-checker share; extension warning lifecycle (state machine); data flow; deployment and release; error and recovery; session provenance guard |

Requirements behind these flows: [SRS](../01-software-requirements/SRS.md). Decisions: [ADRs](../16-architecture-decisions/README.md).
