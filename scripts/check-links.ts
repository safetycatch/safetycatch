// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Checks relative links in the suite's Markdown files.
//   node scripts/check-links.ts [repoDir]
// A relative link must point at a file or folder that exists, and must not leave the
// repository (each tool is its own GitHub repository, so "../safetycatch-engine/" is
// broken on github.com: link https://github.com/safetycatch/<repo> instead).
// Web links (http, https, mailto) are not fetched. Works for any repository folder.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(process.argv[2] ?? here);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.shots', 'release', 'coverage']);
// Tool repositories that sit inside the suite folder locally are separate repositories.
const isToolRepo = (dir: string): boolean => dir !== root && existsSync(path.join(dir, '.git'));

function markdownFiles(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name) || isToolRepo(p)) continue;
      markdownFiles(p, out);
    } else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

const LINK_RE = /!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const errors: string[] = [];
let count = 0;
for (const file of markdownFiles(root)) {
  const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  for (const m of text.matchAll(LINK_RE)) {
    const target = m[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#')) continue;
    count++;
    const clean = decodeURIComponent(target.split('#')[0].split('?')[0]);
    if (!clean) continue;
    const abs = path.resolve(path.dirname(file), clean);
    const rel = path.relative(root, file).replaceAll('\\', '/');
    if (path.relative(root, abs).startsWith('..')) {
      errors.push(`${rel}: "${target}" leaves the repository (use an absolute GitHub URL)`);
      continue;
    }
    if (!existsSync(abs)) errors.push(`${rel}: "${target}" does not exist`);
    else if (isToolRepo(abs) || (statSync(abs).isDirectory() && isToolRepo(abs))) {
      errors.push(`${rel}: "${target}" points into a separate tool repository (use an absolute GitHub URL)`);
    }
  }
}
console.log(`${count} relative links checked in ${path.basename(root)}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  process.exit(1);
}
console.log('links OK');
