# Concept note draft: OTF Internet Freedom Fund

Status: **draft for the owner to review and submit** at https://www.opentech.fund/funds/internet-freedom-fund/ (stage 1, online concept-note form; rolling, reply in about 6–8 weeks). Fill in the bracketed fields. The figures in the budget are a proposal to adjust.

## Notes for the owner before submitting

- **Why OTF first:** applications are rolling, individuals of any nationality may apply (except from US-sanctioned countries), and awards of $50k–$200k over 6–12 months are typical. OTF funds tools for people at risk of surveillance and abuse, which fits the stalkerware check, the takedown kit and photo privacy best. Its own funding has been unstable since 2025, so expect several months before any money arrives.
- **Why not NLnet first:** its open call (NLnet Restack, deadline 3 January 2027, 12:00 CET) excludes AI-related projects and says work written mostly by language models is not eligible, and any use of one must be disclosed. Much of SafetyCatch was written with an AI coding assistant, so read its rules before applying.
- **Be open about AI assistance** in any application. A suggested sentence: "The code was written by the maintainer with extensive help from an AI coding assistant; every change is reviewed, covered by automated tests and real-browser checks, and published with its benchmark results."
- **Do not overstate reach.** There are no install or user numbers yet (the extension is not in the stores); the note below says so.
- Sources: `research_notes/SafetyCatch growth and design strategy/open_grants.md`.

---

## Project title

SafetyCatch: on-device protection against stalkerware, intimate-image abuse and scams, for people who cannot trust a cloud service

## Applicant

[Your name], independent developer, [country]. Contact: [email]. Code: https://github.com/safetycatch

## The problem

People facing an abusive partner, a stalker or a sextortion scam are told to "check your phone", "remove location from photos" and "report the image". The tools that help are usually cloud services: you upload the photo, the message or the list of apps to someone else's server. For a person at risk that is a second exposure. It is also out of reach for many people: most of these tools exist only in English, and the paid ones cost $10–$30 a month.

At the same time the attacks have moved to the moment a person acts: a code read out to a fake support agent, a "verify you are human" page that tells them to paste a command, a QR code that links their messaging account to someone else's device. Filters that judge the sender miss these.

## What SafetyCatch is

A suite of free, open-source tools (Apache-2.0 code, CC BY 4.0 detection rules) that run entirely on the user's own device. There is no server, no account and no analytics; the web app's security policy forbids it from contacting any address. The tools available today:

- **Stalkerware check (Android):** looks for known stalkerware and risky settings over a USB cable from a computer, without installing anything on the phone, and explains each finding in plain words.
- **Takedown kit:** helps a person who is the target of intimate-image abuse prepare removal requests to platforms, keeping the evidence on their own device. In private testing.
- **Photo privacy:** removes location and other metadata from photos and videos and blurs faces, in the browser, offline.
- **Scam checker (web app, 8 languages including Arabic, Urdu, Hindi and Indonesian):** checks a message, link, QR code, screenshot or phone number, says what a security code would really do, and offers "Ask someone you trust" on every warning.
- **Browser extension (Chrome, Edge, Firefox build):** stops "paste this to verify" pages, fake sign-in pages, device-code phishing and pages that ask for a code meant for someone else. Its "family safety" mode lets a trusted person put their name on every warning.

Detection quality is published, including the misses: for example, the rules flag 89% of real ClickFix attack commands seen in the wild, and 0.25% of ordinary commands by mistake. The benchmark reports are in the repositories.

## What the funding would do (9 months)

1. **Stalkerware check for current Android versions,** with a report written for the person and for a support worker, and a guide for when a cable check is not safe to do. Tested with [1–2 partner organisations that support survivors of tech abuse, to be identified].
2. **Release the takedown kit publicly,** with platform reporting guides in all eight languages.
3. **Native-speaker review** of all eight languages, starting with the safety-critical wording (warnings and "what to do now" steps).
4. **Independent security review** of the tools (through OTF's Security Lab, if possible), with the findings published.
5. **Publish** the browser extension in the Chrome and Edge stores, and the photo and scam tools as installable apps, so people can get them without technical steps.

## Who benefits

People at risk of partner surveillance and image-based abuse, and the support workers who help them; speakers of Arabic, Urdu, Hindi, Indonesian, Spanish, Portuguese and French who are targeted by scams in their own language; families protecting an older relative.

## Why this approach

Everything stays on the device, so using the tool never creates a new record anywhere. The code and the rules are open, so anyone can check them. The tools work offline after the first visit, which matters where connections are watched or unreliable. And the results are published honestly, so support organisations can judge what the tools catch and what they miss.

## Proposed budget (USD, to adjust)

| Item | Amount |
|---|---|
| Stalkerware check: current Android versions, reports, safety guide, testing with partners | 22,000 |
| Takedown kit: public release and guides in eight languages | 14,000 |
| Native-speaker review of eight languages | 9,000 |
| Photo privacy and scam checker: installable apps, offline hardening | 8,000 |
| Store publishing, signing and maintenance during the project | 5,000 |
| User testing with partner organisations | 8,000 |
| **Total** | **66,000** |

## Sustainability

The tools need no servers, so running costs stay near zero after the project. Ongoing work is planned to be paid for by sponsors, paid setup and support for organisations that roll the tools out, and further grants. User data is never sold: there is none to sell.
