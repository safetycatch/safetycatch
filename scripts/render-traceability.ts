// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Writes FUNCTIONAL-REQUIREMENTS.md and TRACEABILITY.md from traceability.json.
//   node scripts/render-traceability.ts

import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { load, renderFunctional, renderTraceability, REQ_DIR } from './traceability-lib.ts';

const reqs = load();
writeFileSync(path.join(REQ_DIR, 'FUNCTIONAL-REQUIREMENTS.md'), renderFunctional(reqs));
writeFileSync(path.join(REQ_DIR, 'TRACEABILITY.md'), renderTraceability(reqs));
console.log(`rendered ${reqs.length} requirements`);
