# Interfaces (API documentation)

There is no web API. These are the interfaces other code or administrators use.

| Interface | Reference |
|---|---|
| Engine library: `analyzeUrl`, `analyzeCommand`, `analyzePageText`, `analyzeAuthFlow`, `analyzeQrPayload`, `scanSecrets`, `analyzeDownload`, `analyzeMessage`, `readCodeMessage`, `listRules`, `localize` → `Verdict` | [engine README, API reference](https://github.com/safetycatch/safetycatch-engine#readme) |
| Engine CLI (`safetycatch url` (also `cmd`, `page`, `auth`, `qr`, `secrets`, `download`, `message`), `--json`, `--locale`), exit codes | [engine README](https://github.com/safetycatch/safetycatch-engine#readme) |
| AI-agent guard CLI (`scan`, `seal`, `verify`, `watch`, `probe`, `mcp`, `hook`), exit codes 0 / 1 / 2 / 3 / 64 / 70, SARIF output | [AI-agent guard README](https://github.com/safetycatch/safetycatch-mcp-guard#readme), [ARCHITECTURE](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/docs/ARCHITECTURE.md) |
| Claude Code hook protocol (`PreToolUse`, `PostToolUse`, `SessionStart`, `ConfigChange`) | [docs/HOOKS.md](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/docs/HOOKS.md) |
| Browser policy schema (`chrome.storage.managed`) | [docs/MANAGED.md](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/docs/MANAGED.md) |
| Clipboard guard CLI (`safetycatch-desktop`) | [clipboard guard README](https://github.com/safetycatch/safetycatch-clipboard-guard#readme) |
| Stalkerware check CLI (`safetycatch-phone collect`, `scan`, `checklist`, `doctor`, `update-iocs`) | [stalkerware check README](https://github.com/safetycatch/safetycatch-stalkerware-check#readme) |
| Photo privacy CLI (`safetycatch-photo inspect`, `strip`, `verify`) | [photo privacy README](https://github.com/safetycatch/safetycatch-photo-privacy#readme) |

Stability: the engine API is additive within 0.x (new fields and analyzers may appear; existing ones keep their meaning). The `Verdict` shape is `{ analyzer, level, score, findings[], advice[], truncated?, meta? }`; levels are `safe | low | medium | high | critical` with score bands 0-9, 10-29, 30-54, 55-79, 80-100.
