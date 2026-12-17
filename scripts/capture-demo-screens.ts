// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Real screenshots of the PUBLISHED web apps and website for docs/14-demo-screens.
// Usage: node scripts/capture-demo-screens.ts [outDir]   (default docs/14-demo-screens; uses the site's CDP helper)
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Browser } from '../site/scripts/chrome.ts';

const OUT = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs', '14-demo-screens'));
mkdirSync(OUT, { recursive: true });
const SCAM = 'https://safetycatch.github.io/safetycatch-scam-checker/';
const PHOTO = 'https://safetycatch.github.io/safetycatch-photo-privacy/';
const SITE = 'https://safetycatch.github.io/safetycatch/';
const PARCEL = 'Your parcel is on hold. Pay the customs fee of 2.99 within 24 hours or it will be returned: http://post-delivery-fee.example/pay';
const js = (v: unknown): string => JSON.stringify(v);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const browser = await Browser.launch();
const log: string[] = [];
try {
  const p = await browser.page();
  const shot = async (name: string, full = false): Promise<void> => {
    await sleep(600);
    writeFileSync(path.join(OUT, `${name}.webp`), await p.screenshot('webp', 80, full));
    log.push(name);
    console.log(`wrote ${name}.webp`);
  };
  const scheme = async (v: 'light' | 'dark') => p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: v }] });

  // Scam checker (phone size)
  await p.viewport(390, 844, 2, true);
  await scheme('light');
  await p.goto(SCAM);
  await p.waitFor(`document.querySelector('#view-title')`, 30000);
  await p.evaluate(`location.hash = 'more'`);
  await p.waitFor(`document.querySelector('#about-version')`, 10000);
  const version = await p.evaluate<string>(`document.querySelector('#about-version')?.textContent ?? ''`);
  await p.evaluate(`location.hash = ''`);
  await p.waitFor(`document.querySelector('#view-title')`, 10000);
  console.log('scam checker version on page:', version);
  await shot('scam-checker-home');
  await p.evaluate(`location.hash = 'check'`);
  await p.waitFor(`document.querySelector('#check-input')`, 10000);
  await p.evaluate(`(() => { const i = document.querySelector('#check-input'); i.value = ${js(PARCEL)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await shot('scam-checker-check');
  await p.evaluate(`document.querySelector('#check-submit').click()`);
  const ok = await p.waitFor(`document.querySelector('section.result') && location.hash === '#result'`, 40000);
  if (!ok) throw new Error('scam checker gave no result');
  await p.evaluate(`window.scrollTo(0, 0)`);
  await shot('scam-checker-result');
  await scheme('dark');
  await shot('scam-checker-result-dark');

  // Photo privacy (phone size, start screen)
  await scheme('light');
  await p.goto(PHOTO);
  await p.waitFor(`document.readyState === 'complete' && document.querySelector('main')`, 30000);
  await shot('photo-privacy-home');

  // Website (desktop and phone)
  await p.viewport(1280, 800, 1, false);
  await p.goto(SITE);
  await p.waitFor(`document.readyState === 'complete'`, 30000);
  await shot('website-desktop-light');
  await scheme('dark');
  await shot('website-desktop-dark');
  await p.viewport(390, 844, 2, true);
  await scheme('light');
  await p.goto(SITE);
  await p.waitFor(`document.readyState === 'complete'`, 30000);
  await shot('website-phone-light');
  writeFileSync(path.join(OUT, 'capture-log.json'), JSON.stringify({ date: new Date().toISOString(), scamCheckerVersion: version, shots: log }, null, 1));
} finally {
  await browser.close();
}
