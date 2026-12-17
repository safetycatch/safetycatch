# 0011. Text recognition downloaded on request and isolated

Status: Accepted (December 2026)

## Context

Reading text from screenshots helps scam victims, but Tesseract data is several megabytes and a reader with network access could leak the picture.

## Decision

The scam checker downloads Tesseract (tesseract.js) only when the person asks to read a picture; the files are cached by the service worker; the reader runs in a worker whose network functions are removed (`src/app/ocr-guard.ts`).

## Consequences

- First use needs a network connection; later uses work offline.

## Evidence

- [Scam checker README, network use](https://github.com/safetycatch/safetycatch-scam-checker#readme).
