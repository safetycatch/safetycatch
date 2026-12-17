# SafetyCatch documentation

The suite-wide knowledge base. Each tool repository keeps its own README, CHANGELOG, SECURITY, THREAT_MODEL, ROADMAP, CONTRIBUTING, AGENTS.md and `docs/` (architecture, performance, manual tests); this folder holds what spans all of them and links to the rest.

| Folder | What is in it |
|---|---|
| [00-project-overview](00-project-overview/README.md) | What SafetyCatch is, the eight tools and their names, [strategy](00-project-overview/STRATEGY.md), [funding](00-project-overview/FUNDING.md), [grant draft](00-project-overview/grants/otf-concept-note.md) |
| [01-software-requirements](01-software-requirements/README.md) | [SRS](01-software-requirements/SRS.md), [functional requirements](01-software-requirements/FUNCTIONAL-REQUIREMENTS.md), [traceability matrix](01-software-requirements/TRACEABILITY.md) |
| [02-system-architecture](02-system-architecture/README.md) | [Suite architecture](02-system-architecture/ARCHITECTURE.md), contracts, trust boundaries |
| [03-frontend-engineering](03-frontend-engineering/README.md) | Interface rules, accessibility, languages, design tokens |
| [04-backend-engineering](04-backend-engineering/README.md) | No server: the engine and local processes instead |
| [05-api-documentation](05-api-documentation/README.md) | Engine API, CLIs and exit codes, hook protocol, policy schema |
| [06-database-architecture](06-database-architecture/README.md) | No database: what each tool stores on the device |
| [07-ai-and-multi-agent-systems](07-ai-and-multi-agent-systems/README.md) | Helper models, security for AI agents, AI-assisted development |
| [08-security-and-ip-protection](08-security-and-ip-protection/README.md) | Threat models, supply chain, intellectual-property position |
| [09-research-and-innovation](09-research-and-innovation/README.md) | [Original research](09-research-and-innovation/RESEARCH-REPORT.md), [innovation review](09-research-and-innovation/INNOVATION-2026-12.md) |
| [10-testing-and-quality-assurance](10-testing-and-quality-assurance/README.md) | Test layers, commands, known gaps |
| [11-deployment-and-infrastructure](11-deployment-and-infrastructure/README.md) | Releases, Pages, CI, rollback, [publishing plan](11-deployment-and-infrastructure/PUBLISHING.md) |
| [12-user-guides](12-user-guides/README.md) | Which tool for which problem |
| [13-developer-onboarding](13-developer-onboarding/README.md) | Setup steps, [engineering conventions](13-developer-onboarding/CONVENTIONS.md) |
| [14-demo-screens](14-demo-screens/README.md) | Screenshots of the running apps and website |
| [15-diagrams-and-workflows](15-diagrams-and-workflows/README.md) | [System flow](15-diagrams-and-workflows/SYSTEM-FLOW.md), [C4 views](15-diagrams-and-workflows/C4.md), [sequences, states, data flow, deployment, recovery](15-diagrams-and-workflows/SEQUENCES-AND-STATES.md) |
| [16-architecture-decisions](16-architecture-decisions/README.md) | Architecture decision records |
| [17-engineering-reports](17-engineering-reports/README.md) | Summaries of the review rounds |
| [archive](archive/README.md) | Superseded documents kept as history |

Other suite folders: [design/](../design/README.md) (shared colours and contrast check), [site/](../site/README.md) (website source), [scripts/](../scripts/) (whole-suite checks, traceability, links), [AGENTS.md](../AGENTS.md) (rules for coding agents).

## Keeping the docs true

- `node scripts/check-links.ts` fails on a broken relative link or one that leaves the repository.
- `node scripts/check-traceability.ts` fails when a requirement names a file that no longer exists or the generated requirement files are stale.
- Both run in the `Docs` workflow on every push that touches docs or scripts.
- Naming: numbered folders, each with a README; document files keep UPPERCASE names; links between repositories are absolute GitHub URLs.
