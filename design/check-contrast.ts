// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Checks the colour pairs declared in a tokens file ("@pair text|ui --a on --b")
// in the light scheme and the dark scheme. Text pairs need 4.5:1, ui pairs
// (borders, focus rings, severity edges, fills against the page) need 3:1.
// No dependencies, so any SafetyCatch repository can copy it next to its own
// copy of the tokens file.
//   node design/check-contrast.ts [path/to/safetycatch-tokens.css]

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface PairResult {
  scheme: 'light' | 'dark';
  kind: 'text' | 'ui';
  fg: string;
  bg: string;
  ratio: number;
  needed: number;
  ok: boolean;
}

const DARK_RE = /@media\s*\(prefers-color-scheme:\s*dark\)/;

function tokens(css: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of css.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-f]{3,8})\s*;/gi)) out.set(m[1]!, m[2]!.toLowerCase());
  return out;
}

function rgb(hex: string): [number, number, number] {
  let h = hex.slice(1);
  if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join('');
  if (h.length !== 6 && h.length !== 8) throw new Error(`Not a colour: ${hex}`);
  if (h.length === 8 && h.slice(6) !== 'ff') throw new Error(`Translucent colours cannot be checked here: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

export function checkTokens(css: string): PairResult[] {
  const split = css.search(DARK_RE);
  if (split < 0) throw new Error('The tokens file has no dark scheme block');
  const light = tokens(css.slice(0, split));
  const dark = new Map([...light, ...tokens(css.slice(split))]);
  const pairs = [...css.matchAll(/@pair\s+(text|ui)\s+(--[a-z0-9-]+)\s+on\s+(--[a-z0-9-]+)/g)];
  if (pairs.length === 0) throw new Error('The tokens file declares no @pair lines');
  const results: PairResult[] = [];
  for (const [scheme, map] of [['light', light], ['dark', dark]] as const) {
    for (const [, kind, fg, bg] of pairs) {
      const a = map.get(fg!);
      const b = map.get(bg!);
      if (!a || !b) throw new Error(`@pair names an unknown token: ${!a ? fg : bg}`);
      const needed = kind === 'text' ? 4.5 : 3;
      const ratio = Math.round(contrast(a, b) * 100) / 100;
      results.push({ scheme, kind: kind as 'text' | 'ui', fg: fg!, bg: bg!, ratio, needed, ok: ratio >= needed });
    }
  }
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), 'safetycatch-tokens.css');
  const results = checkTokens(readFileSync(file, 'utf8'));
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.scheme.padEnd(5)} ${r.kind.padEnd(4)} ${r.fg} on ${r.bg}: ${r.ratio.toFixed(2)}:1 (needs ${r.needed}:1)`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} colour pairs pass.`);
  if (failed > 0) process.exitCode = 1;
}
