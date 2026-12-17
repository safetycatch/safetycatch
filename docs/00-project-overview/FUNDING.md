# Funding and revenue plan (December 2026)

SafetyCatch's promise is that nothing leaves your device: no server, no account, no tracking. Every path below keeps that promise. Selling data, ads, affiliate links and "phone home" features are ruled out.

Sources are kept in the maintainer's private research notes (not published). Figures from third-party listings are marked as such there; ask the maintainer for a copy.

## The five paths, in order of fit

| # | Path | Evidence | What SafetyCatch already has | What is still missing |
|---|---|---|---|---|
| 1 | **Grants** (non-dilutive) | NLnet NGI Zero paid €5k–€50k per project (its last Commons Fund call closed 1 June 2026; watch for the successor). The GitHub Secure Open Source Fund put over $500k into 50 projects in one round. The Open Technology Fund typically gives $50k–$200k (aggregator figure). | Open code (Apache-2.0) and rules (CC BY 4.0); a threat model, security policy and roadmap in every tool repository; published benchmarks with misses and false alarms; this plan | A milestone budget per grant; an independent security review; reproducible, signed builds; a software bill of materials (GitHub can export one per repository) |
| 2 | **Paid help for organisations** (per seat) | Push Security charges $5–6 per user per month for its browser extension. PIXM's MSP programme charged $1 per user per month (Oct 2024). | Since extension 0.7.0, settings can be fixed through Chrome and Edge policy (registry, Linux policy file, device management): [MANAGED.md](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/docs/MANAGED.md). The site has a "For organisations" section. | Store listings (needed for force-install); an Intune or Group Policy template; optional local export of warnings to a customer's own security tools; a support agreement |
| 3 | **Family plan that stays on the device** | Bitwarden Families costs $3.99 a month for 6 people; Mullvad charges a flat €5 a month without accounts. Caregiver services such as Carefull charge $29.99 a month and read bank data. | Family safety (someone to ask, no "continue anyway") is free in extension 0.7.0. "Ask someone you trust" is the main button on every scam-checker warning. | A paid extra that needs no server, for example end-to-end-encrypted alerts to a helper's phone; licence keys that need no account |
| 4 | **Sponsors and donations** | Objective-See (free macOS security tools) runs on more than 1,900 Patreon backers plus corporate sponsors such as Sophos. | A public site, eight repositories, honest results | GitHub Sponsors or Open Collective for the organisation (needs the owner to set it up); a sponsor page; a yearly transparency note |
| 5 | **Builds for banks, phone companies and charities** | UK reimbursement rules returned £173m to scam victims in their first year. Australia's Scams Prevention Framework allows fines up to A$50m. Banks already hand out free tools (BPI with Whoscall, Metro Bank with Ask Silver). | Rules free to reuse; the engine is one TypeScript library with no network calls | A build pipeline for a partner's name and colours; accessibility statement; an audit; long sales cycles |

## Next steps

1. **Decisions for the owner** (none of these are done without your go-ahead):
   - Switch on GitHub Sponsors or Open Collective for the organisation.
   - Publish the extension to the Chrome Web Store and Edge Add-ons.
   - Submit the first grant application (draft below).
2. **Ready to do next in code**: an Intune and Group Policy template for the extension; a "for IT teams" page; reproducible-build notes for the extension's zip files.

## Grants open now (checked 11 December 2026)

| Grant | Amount | Deadline | Fit | Catch |
|---|---|---|---|---|
| **OTF Internet Freedom Fund** (recommended first) | $10k–$900k; $50k–$200k over 6–12 months is typical | Rolling; reply in about 6–8 weeks | Tools for people at risk of surveillance and abuse: the stalkerware check, takedown kit and photo privacy | OTF's own funding has been unstable since 2025, so money may be slow. Applicants in US-sanctioned countries are not eligible. |
| **NLnet Restack** | €5k–€50k | 3 January 2027, 12:00 CET | Open, privacy-respecting software | It excludes AI-related projects and work written mostly by language models, and any language-model use must be disclosed. Much of SafetyCatch was written with an AI coding assistant, so read its rules before applying. |
| **GitHub Secure Open Source Fund** | $10k, with a 3-week security programme (about 15 hours) | Rolling cohorts | Open-source maintainers | Needs a region where GitHub Sponsors works, and in practice some usage (stars, installs); apply after the store listings. |
| **FLOSS/fund** (Zerodha) | $10k–$100k a year | Rolling | Any widely used free software | Needs a `funding.json` file with the owner's entity and payment details, and favours projects with many users. |

The draft concept note for OTF is in [grants/otf-concept-note.md](grants/otf-concept-note.md). It has placeholders for your name, country and contact, and an honest note about AI-assisted development. Sources are in the maintainer's private research notes (not published).

## Switching on sponsorship (needs the owner)

These steps need your own identity, bank and tax details, so only you can do them.

**GitHub Sponsors for the `safetycatch` organisation**

1. Signed in as an owner of the organisation, open https://github.com/sponsors/accounts and choose **Get sponsored** next to `safetycatch`.
2. Fill in the profile using the text below, pick the tiers below, and connect a payout account (Stripe Connect or a bank account, depending on your country). GitHub asks for a tax form; outside the US this is usually the W-8BEN.
3. Submit. GitHub reviews new sponsored accounts before they go live. GitHub Sponsors is not available in every country; if yours is missing, use Open Collective instead.

**Open Collective (works in more countries, also takes company invoices)**

1. Create a collective at https://opencollective.com/create and apply to a fiscal host for open-source projects (for example Open Source Collective). The host holds the money, pays expenses and takes a fee.
2. Use the same profile text and tiers.

**Once either is live**, tell Claude: it is a one-file change (`.github/FUNDING.yml` in the organisation's `.github` repository, with `github: [safetycatch]` or `open_collective: safetycatch`) plus a "Support the project" link on the site.

**Profile text (ready to paste)**

> SafetyCatch is free, open-source protection for the moment a scam needs you to act: the fake "paste this to verify" page, the look-alike sign-in, the code someone asks you to read out. Everything runs on your own device. There is no server, no account and nothing to sell, which is exactly why it needs sponsors. Your support pays for new detection rules, native-speaker reviews of the eight languages, an independent security review, and store publishing.

**Suggested tiers** (change freely; they promise recognition, not work)

| Tier | Monthly | Recognition | Helps pay for |
|---|---|---|---|
| Supporter | $5 | Thanks in the yearly note | Keeping the rules up to date with new scam wording |
| Family | $15 | Thanks in the yearly note | Native-speaker reviews of the eight languages |
| Community partner (libraries, charities, clubs) | $100 | Name on the site's sponsor list | Plain-language guides for volunteers |
| Organisation | $500 | Logo on the site's sponsor list | An independent security review and store publishing |

## What we will not do

- Sell, share or "anonymise" anything people check. There is nothing to sell: the tools have no server.
- Show ads, insert affiliate links or push a paid antivirus.
- Lock existing free protection behind a paywall. Paid work is help, setup and extras for organisations and families.
