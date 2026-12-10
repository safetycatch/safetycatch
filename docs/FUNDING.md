# Funding and revenue plan (December 2026)

SafetyCatch's promise is that nothing leaves your device: no server, no account, no tracking. Every path below keeps that promise. Selling data, ads, affiliate links and "phone home" features are ruled out.

Sources are in `research_notes/SafetyCatch growth and design strategy/business_models.md`, next to the suite folder. Figures from third-party listings are marked as such there.

## The five paths, in order of fit

| # | Path | Evidence | What SafetyCatch already has | What is still missing |
|---|---|---|---|---|
| 1 | **Grants** (non-dilutive) | NLnet NGI Zero paid €5k–€50k per project (its last Commons Fund call closed 1 June 2026; watch for the successor). The GitHub Secure Open Source Fund put over $500k into 50 projects in one round. The Open Technology Fund typically gives $50k–$200k (aggregator figure). | Open code (Apache-2.0) and rules (CC BY 4.0); a threat model, security policy and roadmap in every tool repository; published benchmarks with misses and false alarms; this plan | A milestone budget per grant; an independent security review; reproducible, signed builds; a software bill of materials (GitHub can export one per repository) |
| 2 | **Paid help for organisations** (per seat) | Push Security charges $5–6 per user per month for its browser extension. PIXM's MSP programme charged $1 per user per month (Oct 2024). | Extension 0.7.0 settings can be fixed through Chrome and Edge policy (registry, Linux policy file, device management): [MANAGED.md](../safetycatch-browser-extension/docs/MANAGED.md). The site has a "For organisations" section. | Store listings (needed for force-install); an Intune or Group Policy template; optional local export of warnings to a customer's own security tools; a support agreement |
| 3 | **Family plan that stays on the device** | Bitwarden Families costs $3.99 a month for 6 people; Mullvad charges a flat €5 a month without accounts. Caregiver services such as Carefull charge $29.99 a month and read bank data. | Family safety (someone to ask, no "continue anyway") is free in extension 0.7.0. "Ask someone you trust" is the main button on every scam-checker warning. | A paid extra that needs no server, for example end-to-end-encrypted alerts to a helper's phone; licence keys that need no account |
| 4 | **Sponsors and donations** | Objective-See (free macOS security tools) runs on more than 1,900 Patreon backers plus corporate sponsors such as Sophos. | A public site, eight repositories, honest results | GitHub Sponsors or Open Collective for the organisation (needs the owner to set it up); a sponsor page; a yearly transparency note |
| 5 | **Builds for banks, phone companies and charities** | UK reimbursement rules returned £173m to scam victims in their first year. Australia's Scams Prevention Framework allows fines up to A$50m. Banks already hand out free tools (BPI with Whoscall, Metro Bank with Ask Silver). | Rules free to reuse; the engine is one TypeScript library with no network calls | A build pipeline for a partner's name and colours; accessibility statement; an audit; long sales cycles |

## Next steps

1. **Decisions for the owner** (none of these are done without your go-ahead):
   - Switch on GitHub Sponsors or Open Collective for the organisation.
   - Publish the extension to the Chrome Web Store and Edge Add-ons.
   - Choose which grant to apply for first.
2. **Ready to do next in code**: an Intune and Group Policy template for the extension; a "for IT teams" page; reproducible-build notes for the extension's zip files.
3. **Grant application kit**: a two-page project summary built from [STRATEGY.md](STRATEGY.md), the benchmarks and this plan, plus a milestone table with budgets.

## What we will not do

- Sell, share or "anonymise" anything people check. There is nothing to sell: the tools have no server.
- Show ads, insert affiliate links or push a paid antivirus.
- Lock existing free protection behind a paywall. Paid work is help, setup and extras for organisations and families.
