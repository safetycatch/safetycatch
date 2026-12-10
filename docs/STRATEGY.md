# SafetyCatch strategy (December 2026)

This is the plan for turning SafetyCatch from a set of good tools into a product people trust, recommend and pay for, without giving up the core promise: **on your device, no account, no tracking**.

## Where we stand

What the market looks like (research notes, December 2026):

- **The free "is this a scam?" checker is now bait for paid bundles.** Norton Genie, Bitdefender Scamio, McAfee, Trend Micro ScamCheck and Malwarebytes all give one away. The money comes from antivirus or identity bundles ($40–$200+ a year) and insurance tiers.
- **Google, Apple and Microsoft give the basic layer away free.** Examples: Edge's scareware blocker, Chrome's Gemini Nano check, iOS call screening. Some of it sends messages to their cloud; some of it works only on flagship phones.
- **Paid rivals lose trust over money and data, not detection.** Users complain about billing and cancellation traps, accounts that are required, contact-list uploads and browsing-history collection.
  - Trust killers users name most: Avast selling browsing data (FTC fine), Honey, extensions that were sold or hijacked, upsell pop-ups, and false alarms with no "allow" button.
- **No other private, open-source, no-account consumer tool covers the new attacks.** These are ClickFix, device-code phishing, relayed one-time codes and AI-agent setups.
- **Losses keep rising.** The FTC reports $15.9B lost in 2025 (+25%), and the FBI says tech-support scams alone cost $2.1B.

What people ask for (Hacker News, store reviews, AARP, Which?, ITRC):

1. "Check with someone first": a family member, a safe word, or calling back on a known number.
2. Never hand over a code.
3. Protection that is simple and needs no upkeep.
4. A clear yes or no, not "likely suspicious".
5. A way to stop tech-support pop-ups and remote-access takeovers.
6. After-scam help that does not blame the victim and warns about recovery scams.
7. A family or caregiver mode that is not $30 a month.

## Positioning

> **SafetyCatch — the scam guard that never phones home.**
> Free and open source. It catches the scams the big brands miss, such as fake "paste this to verify" pages, stolen sign-in codes and fake support pop-ups. It explains *why* in plain words and lets you ask a family member before you act.

We win on three things competitors can't copy cheaply:

1. **Privacy you can check.** The code is open, and there is no server, no account and nothing to sell.
2. **Coverage of new attacks.** ClickFix, device codes, code relay, browser-in-the-browser and AI-agent configs.
3. **Explanations and family-first design.** Specific reasons from the user's own message, plus "ask someone you trust".

## Phases

Each phase ends with tests, smoke runs, release tags, a green CI and deployment checks before the next starts.

### Phase 0 — Lean and measured (now)

- Measure what the extension costs on a busy page, using the extension's own CPU from a sampled profile, not just page totals.
- Remove work that the measurements show is wasted. Keep only changes that measure faster.

### Phase 1 — Warnings that people heed

These changes are research-backed (Felt et al. 2015; Petelka et al. 2019; PhishXplain 2025; Cau et al. 2025; Vance et al. 2018; GOV.UK Design System):

- The safe choice is the big default button; continuing is a quiet link.
- Lead with the concrete harm in plain words, then 2–4 specific clues taken from the user's own page or message.
- Add one line on what the real thing looks like ("Your bank will never ask you to read out this code").
- Add an **"Ask someone first"** action that copies a short, private summary to send to a family member. No server is involved.
- Add an **"Already shared or paid?"** path that leads straight to the recovery steps.
- Readability: 16 px minimum (about 19 px in warnings), 4.5:1 contrast, targets of 24 px or more, and never colour alone.

This phase covers the scam checker's verdict card, the extension's warning page and banners, and the extension popup.

### Phase 2 — A site that earns trust

- Landing page:
  - One-line promise and a live demo (paste a message right on the page).
  - "How it works without a server".
  - An honest comparison with the paid tools.
  - Install buttons per platform.
- A "For families" page: safe word, call-back rule, setting up a parent's browser.
- A "For organisations" page covering banks, charities, IT providers and schools.

### Phase 3 — Family and organisations

- Family mode in the extension: a stricter preset (block rather than warn, no "continue anyway" on the worst pages) and a trusted-contact name shown on warnings.
- Managed deployment: Chrome and Edge enterprise policy support (managed storage), so IT providers and families can preset options and lock them.

### Phase 4 — Sustainability

- Funding: GitHub Sponsors, grant-ready documents (threat model, roadmap, security policy, software bill of materials), and listing with the Open Technology Fund, the GitHub Secure Open Source Fund and NLnet successor calls.
- Paid offers that keep the privacy promise:
  - Per-seat support and managed policies for organisations, benchmarked at $1–6 per user per month.
  - White-label builds for banks, telcos and charities. Regulation is creating demand: UK reimbursement rules, Australia's Scams Prevention Framework, Singapore's shared responsibility framework.
- Never: selling data, ads, affiliate links, or features that phone home.

## Measures of success

- Detection: benchmark recall and the honest-page false-alarm rate (the engine already publishes both).
- Cost: the extension's own CPU on a busy page, and page-load overhead.
- Usability: warnings at a reading age of about 9, contrast checks, and every warning offering a safe default plus "ask someone".
- Reach: store installs, PWA installs, GitHub stars and sponsors.

## Research notes

The notes behind this plan are in the research folder next to the suite:
- `research_notes/SafetyCatch growth and design strategy/` — competitors and market, user voice, design and UX, business models.
- Limits: Reddit could not be read directly by our tools, so user-voice findings come from Hacker News, store reviews and consumer bodies. Market-size figures vary widely and are not used for decisions.
