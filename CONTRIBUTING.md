# Contributing to the SafetyCatch suite repository

This repository holds the shared documentation, design tokens, website and scripts. Code changes to a tool go to that tool's repository (each has its own CONTRIBUTING.md); the list is in the [README](README.md#the-tools).

## Setup

Node.js 22.18 or newer and pnpm 11 (`npm install -g pnpm@11.29.0`). The website has its own `site/package.json`: `cd site && pnpm install --frozen-lockfile`.

## Before a pull request

```bash
node scripts/check-links.ts
node scripts/render-traceability.ts && node scripts/check-traceability.ts
node design/check-contrast.ts          # if you touched design/
cd site && node scripts/build.ts && node scripts/check.ts   # if you touched site/ or design/
```

The `Docs` and `Website` workflows run the same checks on GitHub.

## What to update together

- A behaviour change in a tool: its requirement rows in [docs/01-software-requirements/traceability.json](docs/01-software-requirements/traceability.json), the affected diagram in [docs/15-diagrams-and-workflows](docs/15-diagrams-and-workflows/README.md), and an [ADR](docs/16-architecture-decisions/README.md) for a significant design choice.
- A colour: [design/README.md](design/README.md) explains the steps.

Rules for coding agents (and a good checklist for people): [AGENTS.md](AGENTS.md). Engineering conventions: [docs/13-developer-onboarding/CONVENTIONS.md](docs/13-developer-onboarding/CONVENTIONS.md).

By contributing you agree that your contribution is licensed under Apache-2.0 (code) or CC-BY-4.0 (rules and data), as described in the [README](README.md#license).
