// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Content checks for the traceability matrix, on top of "the named file exists":
//  1. every code identifier named in `implementedIn` (inside backticks) occurs in one of the
//     row's implementation files (a folder counts as all .ts/.js/.mjs/.json/.html/.css files in it);
//  2. a `file.ts:N` line reference does not point past the end of a named file;
//  3. every named test file mentions the requirement: one of the row's identifiers, a quoted
//     smoke-check name from `verifiedBy`, or one of the row's `testKeywords`;
//  4. (iteration 3) a line reference must point into a file the row lists; an implemented row
//     must list an implementation file; a test file may not live under src/; identifiers match
//     as whole words; testKeywords are at least 8 characters; a test "imports the module" only
//     when its import resolves to the listed file itself (not a file with the same base name);
//     a row whose only implementation files are rule-data files (src/rules/) must name an
//     identifier that is declared in one of them.
// These would have caught rows that named a rule-data file instead of the analyzer, or a
// test file that never exercises the behaviour.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import type { Requirement } from './traceability-lib.ts';

const CODE_EXT = /\.(ts|tsx|js|mjs|cjs|json|html|css|ps1|yml|yaml|md|txt)$/i;
const FILE_LIKE = /\.(ts|tsx|js|mjs|cjs|json|html|css|ps1|yml|yaml|md|txt|webp|png)$/i;

/** Words that may appear in backticks as prose, not as identifiers. */
const PROSE = new Set(['and', 'or', 'the', 'via', 'with', 'from', 'for', 'none', 'n/a', 'not', 'only', 'all', 'catch', 'never', 'own']);

/** A rule ID such as `ioc.stalkerware-cert` or `msg.combo.threat-cta`: lower case, dotted. */
const RULE_ID = /^[a-z][a-z0-9]*(\.[a-z0-9][a-z0-9-]*)+$/;

/** Identifiers named in backticks: path segments and file names are dropped, member access split. */
export function identifiersOf(implementedIn: string): string[] {
  const out = new Set<string>();
  for (const m of implementedIn.matchAll(/`([^`]+)`/g)) {
    // A glob or a folder (`bench/*.ts`, `src/`, `check*`, `fraud.*`) names files or a family, not one identifier.
    if (/\*|\/$/.test(m[1].trim())) continue;
    for (const part of m[1].split(/[\s,;()[\]{}<>=!|&+*'"]+/)) {
      if (!part || FILE_LIKE.test(part.replace(/:\d+(-\d+)?$/, '')) || part.includes('/') && FILE_LIKE.test(part.split('/').pop() ?? '')) continue;
      if (RULE_ID.test(part)) continue; // a rule ID, checked through the tests instead
      // `module.member`: the module part names a file or an object, only the member is checked.
      const segs = part.split(/[./]/).filter(Boolean);
      const seg = segs[segs.length - 1] ?? '';
      if (/^[A-Za-z_$][\w$]{2,}$/.test(seg) && !PROSE.has(seg.toLowerCase())) out.add(seg);
    }
  }
  return [...out];
}

/** `file.ext:N` (or `:N-M`) references anywhere in the text. */
export function lineRefsOf(text: string): { file: string; line: number }[] {
  const out: { file: string; line: number }[] = [];
  for (const m of text.matchAll(/([\w.\-/]+\.(?:ts|tsx|js|mjs|json|html|css|ps1|yml|md)):(\d+)(?:-(\d+))?/g)) {
    out.push({ file: m[1], line: Number(m[3] ?? m[2]) });
  }
  return out;
}

/** Rule IDs such as `cmd.known-installer` or `msg.combo.threat-cta` named anywhere in a row. */
export function ruleIdsOf(text: string): string[] {
  const ticked = [...text.matchAll(/`([^`]+)`/g)].flatMap((m) => m[1].split(/[\s,;()]+/)).filter((p) => RULE_ID.test(p) && !FILE_LIKE.test(p) && /[-.].*[-.]|-/.test(p));
  return [...new Set([...ticked, ...[...text.matchAll(/\b(?:url|cmd|msg|page|auth|qr|secret|download|dl|code|mcp|cfg|act|hook|perm|env|task|plugin|ide|app|coin|desktop|clip|aicli|devcontainer|openclaw|engine)\.[a-z0-9][a-z0-9.-]*[a-z0-9]\b/g)].map((m) => m[0])])];
}

/** Quoted check names in `verifiedBy`, e.g. smoke "pasted scam text gives a result". A name
 * shortened with a trailing "…" or "..." matches by its beginning. */
export function quotedOf(text: string): string[] {
  return [...text.matchAll(/["“]([^"”]{6,})["”]/g)]
    .map((m) => m[1].replace(/(…|\.\.\.)\s*$/, '').trim())
    .filter((q) => q.length >= 6);
}

const cache = new Map<string, string>();
function readAll(p: string): string {
  const hit = cache.get(p);
  if (hit !== undefined) return hit;
  let text = '';
  if (existsSync(p)) {
    const st = statSync(p);
    if (st.isDirectory()) {
      const parts: string[] = [];
      for (const name of readdirSync(p)) {
        if (name === 'node_modules' || name.startsWith('.')) continue;
        const full = path.join(p, name);
        if (statSync(full).isDirectory() || CODE_EXT.test(name)) parts.push(readAll(full));
      }
      text = parts.join('\n');
    } else if (st.size < 8_000_000) {
      text = readFileSync(p, 'utf8');
    }
  }
  cache.set(p, text);
  return text;
}

const norm = (s: string): string => s.replace(/\s+/g, ' ').toLowerCase();

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** `id` occurs as a whole identifier (not inside a longer name). */
export function hasWord(text: string, id: string): boolean {
  return new RegExp(`(?<![\\w$])${escapeRe(id)}(?![\\w$])`).test(text);
}
/** `id` is declared in the text (function, const, let, var, class, interface, type, enum, or an object key, or a string literal of that word). */
export function declares(text: string, id: string): boolean {
  const w = escapeRe(id);
  // Also a string literal of exactly that word ('install', 'fill'): an event, message type or style name.
  return new RegExp(`(?:function\\*?|const|let|var|class|interface|type|enum)\\s+${w}(?![\\w$])|(?:^|[\\s{,])${w}\\??\\s*[:(]|['"\`]${w}['"\`]`, 'm').test(text);
}
export const MIN_KEYWORD = 8;

export function checkContent(r: Requirement & { testKeywords?: string[] }, root: string): string[] {
  const errors: string[] = [];
  const idents = identifiersOf(r.implementedIn);
  const implText = r.implementationFiles.map((f) => readAll(path.join(root, f))).join('\n');
  if (r.implementationFiles.length > 0) {
    for (const id of idents) {
      // A plain lower-case word (`known`, `route`) also occurs in comments and prose, so it must be
      // declared in the files (a function, constant, class or object key of that name).
      if (/^[a-z]+$/.test(id)) {
        if (!declares(implText, id)) errors.push(`${r.id}: \`${id}\` (named in implementedIn) is not declared in ${r.implementationFiles.join(', ')}`);
        continue;
      }
      if (!hasWord(implText, id)) errors.push(`${r.id}: \`${id}\` (named in implementedIn) does not occur in ${r.implementationFiles.join(', ')}`);
    }
  }
  for (const ref of lineRefsOf(`${r.implementedIn} ${r.verifiedBy}`)) {
    const base = ref.file.split('/').pop() ?? ref.file;
    const match = [...r.implementationFiles, ...r.testFiles].find((f) => f === ref.file || f.endsWith(`/${ref.file}`) || (f.split('/').pop() === base && !ref.file.includes('/')));
    if (!match) {
      errors.push(`${r.id}: line reference ${ref.file}:${ref.line} points into a file the row does not list`);
      continue;
    }
    const text = readAll(path.join(root, match));
    if (!text) continue;
    const lines = text.split('\n').length;
    if (ref.line > lines) errors.push(`${r.id}: ${ref.file}:${ref.line} is past the end of ${match} (${lines} lines)`);
  }
  // A bare ":123" names no file at all, so it cannot be checked and drifts silently: name an identifier.
  for (const field of ['implementedIn', 'verifiedBy'] as const) {
    const bare = /(?:^|[\s(,;])(:\d+(?:-\d+)?\+?)(?=[\s,;)]|$)/.exec(r[field]);
    if (bare) errors.push(`${r.id}: ${field} has a line number without a file (${bare[1]}); name a function, constant or check instead`);
  }
  if (r.status === 'implemented' && r.implementationFiles.length === 0) errors.push(`${r.id}: marked implemented but lists no implementation file`);
  for (const t of r.testFiles) {
    if (/^src\//.test(t) || t.includes('/src/')) errors.push(`${r.id}: test file ${t} is a source file, not a test`);
  }
  for (const k of r.testKeywords ?? []) {
    if (k.trim().length < MIN_KEYWORD) errors.push(`${r.id}: testKeyword "${k}" is shorter than ${MIN_KEYWORD} characters`);
  }
  if (r.repo === 'safetycatch-engine' && r.implementationFiles.length > 0 && r.implementationFiles.every((f) => f.startsWith('src/rules/'))) {
    if (idents.length === 0) errors.push(`${r.id}: lists only rule-data files (src/rules/) and names no identifier; name the analyzer that applies them`);
    else if (!idents.some((id) => declares(implText, id))) errors.push(`${r.id}: lists only rule-data files (src/rules/) but none of its identifiers is declared there: ${idents.join(', ')}`);
  }
  const quoted = quotedOf(r.verifiedBy).map(norm);
  const keywords = (r.testKeywords ?? []).map(norm);
  // Rule IDs the row names, plus the rules declared (`id: '…'`) in its implementation files:
  // the engine's per-rule tests reach a rule table only through its rule IDs.
  const declared = [...new Set([...implText.matchAll(/['"]([a-z][a-z0-9]*(?:\.[a-z0-9][a-z0-9-]*)+)['"]/g)]
    .map((m) => m[1])
    .filter((id) => !FILE_LIKE.test(id) && (id.includes('-') || id.split('.').length >= 3)))].map((id) => `'${id}'`);
  const rules = [...ruleIdsOf(`${r.requirement} ${r.implementedIn} ${r.verifiedBy} ${r.statusNote ?? ''}`), ...declared];
  const longIdents = idents.filter((i) => i.length >= 4);
  // A test that imports one of the row's implementation modules exercises it.
  const stripExt = (p: string): string => p.replace(/\\/g, '/').replace(/\.(ts|tsx|js|mjs)$/, '');
  const implTargets = r.implementationFiles.map((f) => stripExt(path.posix.normalize(f)));
  const baseOf = (p: string): string => (p.split('/').pop() ?? p).replace(/\.(ts|tsx|js|mjs)$/, '');
  const specsOf = (text: string): string[] => [...text.matchAll(/(?:from|import\()\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  /** Imports of a test file that resolve to one of the row's implementation files (or a file inside a listed folder). */
  const importsImpl = (testRel: string, text: string): boolean => specsOf(text).some((spec) => {
    if (!spec.startsWith('.')) return false;
    const target = stripExt(path.posix.normalize(path.posix.join(path.posix.dirname(testRel), spec)));
    return implTargets.some((t) => target === t || target.startsWith(`${t}/`));
  });
  const importsOf = (text: string): string[] => specsOf(text).map(baseOf);
  const direct = new Map<string, boolean>();
  for (const t of r.testFiles) {
    const text = readAll(path.join(root, t));
    if (!text) { direct.set(t, true); continue; }
    const low = norm(text);
    direct.set(t, longIdents.some((i) => hasWord(text, i)) || rules.some((id) => text.includes(id)) || quoted.some((q) => low.includes(q)) || keywords.some((k) => low.includes(k)) || importsImpl(t, text));
  }
  // A listed test that imports another listed test which passes (rules.test.ts runs rule-cases.ts) passes too.
  const passing = new Set([...direct].filter(([, ok]) => ok).map(([t]) => baseOf(t)));
  for (const t of r.testFiles) {
    if (direct.get(t)) continue;
    if (importsOf(readAll(path.join(root, t))).some((b) => passing.has(b))) continue;
    errors.push(`${r.id}: test file ${t} mentions none of the row's identifiers, rule IDs, quoted check names or testKeywords, and imports none of its implementation modules`);
  }
  return errors;
}
