# AI and multi-agent systems

**The product contains no language model and no multi-agent runtime.** Verdicts come from declarative, explainable rules. Three things in this area do apply:

## 1. Helper models on the device

| Model | Tool | Purpose | Rule |
|---|---|---|---|
| MediaPipe BlazeFace (Apache-2.0, SHA-pinned) | Photo privacy | Find faces so the person can cover them | Helps prepare a photo; never decides anything about safety |
| Tesseract (via tesseract.js, downloaded on request) | Scam checker | Read text from a screenshot | Its text then goes through the normal rules ([ADR 0011](../16-architecture-decisions/0011-ocr-on-request.md)) |

A second-opinion text model is on hold and transformer models were rejected ([ADR 0016](../16-architecture-decisions/0016-second-opinion-model-on-hold.md), [ADR 0015](../16-architecture-decisions/0015-no-transformer-model.md)).

## 2. Security for AI agents

The [AI-agent guard](https://github.com/safetycatch/safetycatch-mcp-guard) protects people who use AI coding agents (Claude Code, Codex, Cursor/Grok Build, Zed, OpenClaw and others): it checks MCP servers, hooks, settings, skills, plugins and CI files; seals them to detect "rug pulls"; and, as a Claude Code hook, decides each tool call before it runs. Its threat model is in its [THREAT_MODEL.md](https://github.com/safetycatch/safetycatch-mcp-guard/blob/main/THREAT_MODEL.md). The browser extension also warns about hidden page text written to steer AI browser assistants (0.15.0).

## 3. AI-assisted development

Much of SafetyCatch's code was written with an AI coding assistant. Every change is reviewed, covered by automated tests and real-browser checks, and published with its benchmark results. Grant applications must say so ([FUNDING.md](../00-project-overview/FUNDING.md)). Rules for coding agents working in the repositories: [AGENTS.md](../../AGENTS.md).
