# Back-end engineering

**There is no back-end server.** By design, nothing a person checks leaves their device ([ADR 0001](../16-architecture-decisions/0001-on-device-only.md)). This folder covers the parts that play the role a back end usually plays: the engine and the local processes.

| Component | Runs as | Notes |
|---|---|---|
| Detection engine | Library inside each consumer; also a CLI | Pure functions, no I/O, never throws ([engine architecture](https://github.com/safetycatch/safetycatch-engine/blob/main/docs/ARCHITECTURE.md)) |
| Extension service worker | Browser extension background | Routes checks from content scripts, keeps settings, history (no content) and trust ([extension architecture](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/docs/ARCHITECTURE.md)) |
| Scam checker engine worker | Web worker in the PWA | Started after the first paint; one request at a time |
| Clipboard guard service | Node process + PowerShell helper (pinned by SHA-256) | Watches the clipboard every 250 ms; [how it works](https://github.com/safetycatch/safetycatch-clipboard-guard/blob/main/docs/HOW_IT_WORKS.md) |
| AI-agent guard | CLI, a new process per Claude Code hook call, optional `watch` and MCP server mode | Lazy engine load keeps hook latency near a bare Node start ([performance](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/docs/PERFORMANCE.md)) |
| Stalkerware check | CLI over adb | Read-only command allow-list ([collection](https://github.com/safetycatch/safetycatch-stalkerware-check/blob/main/docs/collection.md)) |
