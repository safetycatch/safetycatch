# Deployment and infrastructure

- [PUBLISHING.md](PUBLISHING.md): names, licences, repository descriptions and topics, visibility. `scripts/publish-github.ps1` reads this file; keep its path.
- Release flow diagram: [SEQUENCES-AND-STATES.md §5](../15-diagrams-and-workflows/SEQUENCES-AND-STATES.md#5-deployment-and-release).

## How each part ships

| Part | Trigger | Output | Roll back |
|---|---|---|---|
| Engine, clipboard guard, AI-agent guard, stalkerware check | push tag `v*` → `release.yml` | `.tgz` on GitHub Releases + attestation; install with `npm install -g <release .tgz URL>` | install the previous release's `.tgz` |
| Browser extension | push tag `v*` → `release.yml` | Chrome and Firefox zips + `SHA256SUMS.txt` | load the previous zip |
| Scam checker, photo privacy | dispatch `deploy-pages.yml` on `main` (the `github-pages` environment only allows `main`) | GitHub Pages | revert on `main`, dispatch again |
| Website | push to `site/**` or `design/**` → `Website` workflow | GitHub Pages | revert the commit |
| Suite docs | push to `docs/**`, `scripts/**`, `README.md`, `AGENTS.md` → `Docs` workflow | link and traceability checks (no deploy) | — |

## CI conventions

Every repository: `.github/workflows/ci.yml` on push and pull request, `permissions: contents: read`, Node 22 and 24, actions pinned by SHA, `pnpm install --frozen-lockfile`, `pnpm run check`, knip. Consumers check the engine out next to them. Details: [CONVENTIONS §9](../13-developer-onboarding/CONVENTIONS.md#9-ci-github-actions).

## Owner-only actions

npm registry publishing, extension store submissions, code signing of Windows builds, organisation settings (for example a `safetycatch.github.io` repository for `security.txt`), and the custom domain.
