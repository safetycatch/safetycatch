// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Fails when a number the suite states about a tool has drifted from the tool itself.
//   node scripts/check-counts.ts        (CI runs it after checking out the public tool repositories)
// Today: the AI-agent guard's rule count. The suite README row says "N rules"; the guard's
// docs/RULES.md is generated from src/rules/catalog.ts and its own tests fail when it is stale,
// so RULES.md is the source. A missing tool repository is skipped with a note.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SUITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors: string[] = [];

const rulesDoc = path.join(SUITE, 'safetycatch-mcp-guard', 'docs', 'RULES.md');
if (!existsSync(rulesDoc)) {
  console.log('note: safetycatch-mcp-guard is not checked out next to the suite; rule count not checked');
} else {
  const actual = Number(/has (\d+) rules/.exec(readFileSync(rulesDoc, 'utf8'))?.[1] ?? NaN);
  if (!Number.isFinite(actual)) errors.push('safetycatch-mcp-guard docs/RULES.md: no "has N rules" sentence found');
  const readme = readFileSync(path.join(SUITE, 'README.md'), 'utf8');
  const row = readme.split('\n').find((l) => l.startsWith('| [safetycatch-mcp-guard]'));
  const stated = Number(/(\d+) rules/.exec(row ?? '')?.[1] ?? NaN);
  if (!row || !Number.isFinite(stated)) errors.push('README.md: the safetycatch-mcp-guard row states no rule count');
  else if (stated !== actual) errors.push(`README.md says the AI-agent guard has ${stated} rules; its catalog has ${actual}`);
  else console.log(`AI-agent guard rule count: ${actual} (README agrees)`);
}

if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  process.exit(1);
}
console.log('counts OK');
