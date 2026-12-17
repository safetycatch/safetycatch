# Developer onboarding

1. **Read** [AGENTS.md](../../AGENTS.md) (rules for anyone, human or agent, changing code here) and [CONVENTIONS.md](CONVENTIONS.md) (engineering rules).
2. **Install** Node.js 22.18 or newer and pnpm 11 (`npm install -g pnpm@11.29.0`). Do not use pnpm 12 (unsigned native binary).
3. **Clone side by side**: the suite repository, then each tool repository inside it (the suite's `.gitignore` ignores them):
   ```
   git clone https://github.com/safetycatch/safetycatch.git
   cd safetycatch
   git clone https://github.com/safetycatch/safetycatch-engine.git
   # ... and the other tool repositories you need
   ```
4. **Build and check everything**: `powershell -ExecutionPolicy Bypass -File .\scripts\check-all.ps1 -Install` (Windows), or in each repository `pnpm install --frozen-lockfile && pnpm run check`. Build the engine first; consumers link to it.
5. **Pick an area**: architecture in [02](../02-system-architecture/README.md), requirements in [01](../01-software-requirements/README.md), tests in [10](../10-testing-and-quality-assurance/README.md).
6. **Before a pull request**: tests, typecheck, knip, build, smoke where the repository has one; CHANGELOG entry; update the requirement rows you touched in [traceability.json](../01-software-requirements/traceability.json).

On Windows with Smart App Control, native build tools (Rust, Go, native npm add-ons) are blocked; everything here is TypeScript for that reason.
