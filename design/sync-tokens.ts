// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Keeps the apps' copies of safetycatch-tokens.css identical to this folder's file.
//   node design/sync-tokens.ts --check   (default) list every app copy and whether it matches
//   node design/sync-tokens.ts --write   copy the file (and its lock) into every app
// Each app keeps a byte-identical copy plus `safetycatch-tokens.lock.json`
// ({ source, sha256 }) next to it; the app's own tests compare the two, so a
// copy edited by hand fails in that app's CI even without this repository.
// The apps sit next to this repository's design/ folder (the local layout of
// the SafetyCatch workspace). An app whose copy does not exist yet is reported
// as "not yet", which is not a failure; a copy that differs is.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(HERE, '..');
const SOURCE = path.join(HERE, 'safetycatch-tokens.css');
const LOCK_NAME = 'safetycatch-tokens.lock.json';
const COPY_NAME = 'safetycatch-tokens.css';

/** Apps and where their copy lives. `null` = find it: the folder that holds a
 * `safetycatch-tokens.lock.json` under the repository's src/. The extension
 * keeps no lock file: its own test pins the copy's SHA-256 (test/audit-0.15.test.ts),
 * so for it only the copy itself is compared. */
export const APPS: readonly { repo: string; dir: string | null; noLock?: boolean }[] = [
  { repo: 'safetycatch-scam-checker', dir: 'src/app' },
  { repo: 'safetycatch-photo-privacy', dir: 'src/app' },
  { repo: 'safetycatch-browser-extension', dir: 'src/pages', noLock: true },
];

export const sha256 = (b: Buffer | string): string => createHash('sha256').update(b).digest('hex');

function findLockDir(root: string): string | null {
  const stack = [path.join(root, 'src')];
  while (stack.length > 0) {
    const dir = stack.pop()!;
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const full = path.join(dir, name);
      if (name === LOCK_NAME) return dir;
      if (statSync(full).isDirectory()) stack.push(full);
    }
  }
  return null;
}

export interface AppState {
  repo: string;
  state: 'same' | 'differs' | 'not yet' | 'no repo';
  file?: string;
  detail?: string;
}

export function inspect(workspace = WORKSPACE, source = SOURCE): AppState[] {
  const want = readFileSync(source);
  const wantHash = sha256(want);
  return APPS.map(({ repo, dir, noLock }) => {
    const root = path.join(workspace, repo);
    if (!existsSync(root)) return { repo, state: 'no repo' };
    const where = dir === null ? findLockDir(root) : path.join(root, dir);
    if (where === null) return { repo, state: 'not yet', detail: `no ${LOCK_NAME} under src/` };
    const file = path.join(where, COPY_NAME);
    if (!existsSync(file)) return { repo, state: 'not yet', file };
    const got = readFileSync(file);
    if (sha256(got) !== wantHash) return { repo, state: 'differs', file, detail: 'copy is not byte-identical to design/safetycatch-tokens.css' };
    if (noLock) return { repo, state: 'same', file, detail: 'hash pinned by the app\'s own test' };
    const lockFile = path.join(where, LOCK_NAME);
    const lock = existsSync(lockFile) ? (JSON.parse(readFileSync(lockFile, 'utf8')) as { sha256?: string }) : {};
    if (lock.sha256 !== wantHash) return { repo, state: 'differs', file, detail: `${LOCK_NAME} names another sha256` };
    return { repo, state: 'same', file };
  });
}

export function write(workspace = WORKSPACE, source = SOURCE): string[] {
  const want = readFileSync(source);
  const lock = `${JSON.stringify({ source: 'safetycatch/design/safetycatch-tokens.css', sha256: sha256(want) }, null, 2)}\n`;
  const written: string[] = [];
  for (const { repo, dir, noLock } of APPS) {
    const root = path.join(workspace, repo);
    if (!existsSync(root)) continue;
    const where = dir === null ? findLockDir(root) : path.join(root, dir);
    if (where === null) continue;
    writeFileSync(path.join(where, COPY_NAME), want);
    if (!noLock) writeFileSync(path.join(where, LOCK_NAME), lock);
    written.push(path.relative(workspace, path.join(where, COPY_NAME)));
  }
  return written;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write')) {
    for (const f of write()) console.log(`wrote ${f}`);
  }
  const states = inspect();
  for (const s of states) console.log(`${s.state.padEnd(8)} ${s.repo}${s.file ? `  ${path.relative(WORKSPACE, s.file)}` : ''}${s.detail ? `  (${s.detail})` : ''}`);
  if (states.some((s) => s.state === 'differs')) process.exit(1);
}
