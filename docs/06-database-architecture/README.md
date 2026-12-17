# On-device data and storage

**There is no database server and no cloud storage.** This page is the single place to see what each tool keeps on the device, for how long, and how to remove it.

| Tool | What is stored | Where | Content of checks stored? | How to remove |
|---|---|---|---|---|
| Browser extension | Settings (protections, trusted sites, language, family helper); the last 50 warnings: site, protection, level, up to 8 rule IDs, action, time | `chrome.storage.local` | No | Options → clear history; uninstall |
| Browser extension | Last few addresses per tab, "I chose to continue" marks, downloads waiting for a decision | `chrome.storage.session` (memory only) | No | Closing the browser |
| Scam checker | Language, history on/off, report country; optional history (off by default): time, kind of check, verdict, website name | Browser storage | No message, full link or code (number checks: see its README) | "Clear the history"; turning history off deletes it |
| Scam checker | App files; Tesseract data after a request to read a picture | Service-worker cache | No | Browser site data |
| Photo privacy | App files; optional add-ons (face model, C2PA reader) after first use | Service-worker cache | No (photos stay in memory unless you save a copy) | Browser site data |
| Clipboard guard | `config.json`; `alerts.log` (time, kind, level, rule names, action; about 1 MB max) | `%APPDATA%\SafetyCatch\desktop\` | No: the log format has no field for text | Delete the folder |
| AI-agent guard | Seal (`agent-seal.json`: hashes and server fingerprints); ignore file; optional session baseline and blocked-reload list; session provenance records (digests, not secret values) | `~/.safetycatch/` or `<project>/.safetycatch/` | No | Delete the files |
| Stalkerware check | Snapshots and reports only where the person saves them (`collect --out`) | Chosen folder | Phone facts (app list, settings); other users' names are not kept | Delete the folder |
| Takedown kit (private) | Evidence vault | IndexedDB, encrypted (AES-256-GCM, key from a passphrase with PBKDF2) | Yes, encrypted | Quick-exit lock; delete in the app |

Bundled data sets (inside releases, not user data): the Public Suffix List (via tldts) in the engine; the OpenSSF malicious-packages list in the AI-agent guard; the Echap stalkerware indicators in the stalkerware check. Licences are in each repository's NOTICE.
