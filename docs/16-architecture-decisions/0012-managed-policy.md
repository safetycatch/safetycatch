# 0012. Managed browser policy without copying policy into user settings

Status: Accepted (December 2026)

## Context

Families and organisations want to lock protections on. A policy copied into the person's own settings would survive the policy's removal and could be edited.

## Decision

The extension reads `chrome.storage.managed` (schema `managed-schema.json`, generated into the build by `scripts/manifest.ts`), shows locked fields greyed out and never writes policy values into `storage.local`.

## Consequences

- Policy enforcement depends on the browser honouring managed storage; Firefox is not tested yet.

## Evidence

- [docs/MANAGED.md](https://github.com/safetycatch/safetycatch-browser-extension/blob/main/docs/MANAGED.md).
