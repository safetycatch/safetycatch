// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Checks the requirements traceability matrix.
//   node scripts/check-traceability.ts            check every repository that sits next to the suite
//   node scripts/check-traceability.ts --ci       also fail when a PUBLIC repository is not checked out
// Checks: unique IDs; ID prefix matches the repository; valid status; an implemented requirement
// names a test file or another automated check; every named file or folder exists in its
// repository; the identifiers a row names occur in its implementation files, line references
// stay inside the file, and every named test file mentions the requirement
// (scripts/traceability-content.ts); the generated Markdown files are up to date.
// Exit code 1 on any error.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  load, prefixOf, PREFIX_REPO, PRIVATE_REPOS, PUBLIC_REPOS, renderFunctional, renderTraceability,
  repoDir, REQ_DIR, type Requirement,
} from './traceability-lib.ts';
import { checkContent } from './traceability-content.ts';

const ci = process.argv.includes('--ci');
const reqs = load();
const errors: string[] = [];
const notes: string[] = [];

const seen = new Set<string>();
for (const r of reqs) {
  if (seen.has(r.id)) errors.push(`${r.id}: duplicate ID`);
  seen.add(r.id);
  const want = PREFIX_REPO[prefixOf(r.id)];
  if (!want) errors.push(`${r.id}: unknown ID prefix`);
  else if (want !== r.repo) errors.push(`${r.id}: prefix belongs to ${want}, row says ${r.repo}`);
  if (!['implemented', 'partly', 'planned'].includes(r.status)) errors.push(`${r.id}: bad status "${r.status}"`);
  if (!r.requirement || r.requirement.length < 15) errors.push(`${r.id}: requirement text missing`);
  if (r.status === 'implemented') {
    const automated = r.testFiles.length > 0 || r.verification.some((v) => ['test', 'build', 'ci', 'benchmark', 'performance'].includes(v));
    if (!automated) errors.push(`${r.id}: marked implemented but names no test file or automated check`);
  }
}

const present = new Map<string, boolean>();
for (const repo of [...PUBLIC_REPOS, ...PRIVATE_REPOS, 'safetycatch']) {
  const ok = existsSync(path.join(repoDir(repo), 'package.json')) || repo === 'safetycatch';
  present.set(repo, ok);
  if (!ok) {
    if (ci && PUBLIC_REPOS.includes(repo)) errors.push(`${repo}: not checked out next to the suite`);
    else notes.push(`${repo}: not present, its file references were not checked${PRIVATE_REPOS.includes(repo) ? ' (private repository)' : ''}`);
  }
}

let checkedFiles = 0;
const checkFile = (r: Requirement, rel: string, kind: string): void => {
  if (!present.get(r.repo)) return;
  checkedFiles++;
  if (!existsSync(path.join(repoDir(r.repo), rel))) errors.push(`${r.id}: ${kind} ${r.repo}/${rel} does not exist`);
};
for (const r of reqs) {
  for (const f of r.implementationFiles) checkFile(r, f, 'implementation file');
  for (const f of r.testFiles) checkFile(r, f, 'test file');
  if (present.get(r.repo)) errors.push(...checkContent(r, repoDir(r.repo)));
}

const fresh: [string, string][] = [
  ['FUNCTIONAL-REQUIREMENTS.md', renderFunctional(reqs)],
  ['TRACEABILITY.md', renderTraceability(reqs)],
];
for (const [name, want] of fresh) {
  const p = path.join(REQ_DIR, name);
  const got = existsSync(p) ? readFileSync(p, 'utf8') : '';
  if (got.replaceAll('\r\n', '\n') !== want) errors.push(`${name} is out of date: run node scripts/render-traceability.ts`);
}

for (const n of notes) console.log(`note: ${n}`);
console.log(`${reqs.length} requirements, ${checkedFiles} file references checked`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  console.error(`${errors.length} traceability error(s)`);
  process.exit(1);
}
console.log('traceability OK');
