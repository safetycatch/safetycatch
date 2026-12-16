// Copyright 2026 The SafetyCatch Authors
// SPDX-License-Identifier: Apache-2.0

// Checks the built site (dist/) in headless Chrome:
// - at five screen widths: no sideways scrolling, fonts and images load, no
//   console errors, no Content Security Policy violations, and no request to
//   any other server;
// - every in-page link has a target, outside links use https;
// - the mobile menu opens, closes with Escape and gives focus back;
// - an accessibility audit with axe-core (WCAG 2.1 A and AA rules plus best
//   practices) finds no violations, in the light and the dark scheme;
// - dark mode turns the page dark, and "less transparency" / "more contrast"
//   give solid surfaces without blur;
// - every colour pair declared in design/safetycatch-tokens.css passes;
// - Pause stops every endless animation, and the focus ring on the dark
//   results band has 3:1 contrast.
// SHOTS=<folder> saves full-page screenshots for review (default: .shots/).
// SITE_URL=<address> checks a published copy instead of dist/.
//   node scripts/build.ts && node scripts/check.ts

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkTokens } from '../../design/check-contrast.ts';
import { Browser, type Page } from './chrome.ts';
import { serve } from './serve.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.resolve(ROOT, process.env['SHOTS'] ?? '.shots');
mkdirSync(SHOTS, { recursive: true });

const results: { name: string; ok: boolean; detail: string }[] = [];
const check = (name: string, ok: boolean, detail = ''): void => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

// ---- 0. Figures on the page match the engine (only where the engine repository lies beside this one) ----
{
  const html = readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8');
  const shown = /id="engine-version">Engine (\d+\.\d+\.\d+)</.exec(html)?.[1] ?? '';
  check('the page names an engine version', shown !== '', shown);
  const engineDir = path.resolve(ROOT, '..', 'safetycatch-engine');
  if (existsSync(path.join(engineDir, 'package.json'))) {
    const version = (JSON.parse(readFileSync(path.join(engineDir, 'package.json'), 'utf8')) as { version: string }).version;
    check('the engine version on the page is the engine\'s own', shown === version, `page ${shown}, engine ${version}`);
    const bench = readFileSync(path.join(engineDir, 'BENCHMARKS.md'), 'utf8');
    check('the benchmark report covers that version', bench.includes(`## ${shown} `), shown);
    const languages = new Set(readFileSync(path.join(engineDir, 'src', 'rules', 'message.ts'), 'utf8').match(/\bL\('[a-z]{2}'/g) ?? []).size;
    check('"eleven languages" is the number of languages in the message rules', !html.includes('scam phrases in eleven languages') || languages === 11, `${languages} languages`);
  } else {
    console.log('SKIP  engine figures: the engine repository is not beside this one');
  }
}

// ---- 0b. The shared colours: every declared pair has enough contrast, light and dark ----
{
  const pairs = checkTokens(readFileSync(path.resolve(ROOT, '..', 'design', 'safetycatch-tokens.css'), 'utf8'));
  const bad = pairs.filter((r) => !r.ok);
  check('shared colour tokens: every declared pair has enough contrast in light and dark', bad.length === 0, bad.length ? bad.map((r) => `${r.scheme} ${r.fg} on ${r.bg} ${r.ratio}:1`).join(', ') : `${pairs.length} pairs`);
}

const VIEWPORTS: ReadonlyArray<readonly [string, number, number, boolean]> = [
  ['desktop-1440', 1440, 900, false],
  ['laptop-1024', 1024, 768, false],
  ['tablet-768', 768, 1024, true],
  ['phone-390', 390, 844, true],
  ['small-320', 320, 640, true],
];

// SITE_URL=https://safetycatch.github.io/safetycatch/ checks the live site instead of dist/.
const SITE_URL = process.env['SITE_URL'];
const server = SITE_URL ? { url: SITE_URL.endsWith('/') ? SITE_URL : `${SITE_URL}/`, close: async () => undefined } : await serve(path.join(ROOT, 'dist'));
const browser = await Browser.launch();

type Media = ReadonlyArray<{ name: string; value: string }>;
const DARK: Media = [{ name: 'prefers-color-scheme', value: 'dark' }];

async function emulate(p: Page, features: Media): Promise<void> {
  await p.send('Emulation.setEmulatedMedia', { media: '', features: [...features] });
}

async function load(p: Page, url: string): Promise<void> {
  await p.goto(url);
  await p.evaluate(`document.fonts.ready.then(() => true)`);
  // load the lazy images too
  await p.evaluate(`(async () => { for (const img of document.images) img.loading = 'eager'; await Promise.all([...document.images].map((i) => i.decode().catch(() => null))); return true; })()`);
  // let the entrance animations finish before measuring or taking pictures
  await new Promise((r) => setTimeout(r, 1300));
}

try {
  // ---- 1. Every screen width ------------------------------------------------
  for (const [name, width, height, mobile] of VIEWPORTS) {
    const p = await browser.page();
    await p.viewport(width, height, mobile ? 2 : 1, mobile);
    await load(p, server.url);
    const layout = await p.evaluate<{ scroll: number; inner: number; wide: string[] }>(`(() => {
      const inner = document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll('body *')].filter((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.right > inner + 1 && s.position !== 'fixed' && !el.closest('.code, .term, .hero__stage, .card--feature');
      }).slice(0, 5).map((el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''));
      return { scroll: document.documentElement.scrollWidth, inner, wide };
    })()`);
    check(`${name}: no sideways scrolling`, layout.scroll <= layout.inner && layout.wide.length === 0, `page ${layout.scroll}px, screen ${layout.inner}px ${layout.wide.join(' ')}`);
    const headerTop = await p.evaluate<number>(`Math.round(document.querySelector('body > header').getBoundingClientRect().top)`);
    check(`${name}: the header starts at the top of the page`, headerTop === 0, `header at ${headerTop}px`);
    const fontsOk = await p.evaluate<boolean>(`document.fonts.check('600 20px "Geist Variable"') && document.fonts.check('italic 400 20px "Instrument Serif"') && [...document.fonts].some((f) => f.family.includes('Geist') && f.status === 'loaded')`);
    check(`${name}: the site's own fonts are used`, fontsOk);
    const broken = await p.evaluate<string[]>(`[...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src'))`);
    check(`${name}: every image loads`, broken.length === 0, broken.join(', '));
    const shot = await p.screenshot('png', 0, true);
    writeFileSync(path.join(SHOTS, `${name}.png`), shot);
    await p.close();
  }

  // ---- 2. Requests, errors, links, structure ----------------------------------
  const p = await browser.page();
  await p.viewport(1280, 800);
  await load(p, server.url);
  await p.evaluate(`window.scrollTo(0, document.body.scrollHeight)`);
  await new Promise((r) => setTimeout(r, 500));
  const requests = p.events.filter((e) => e.method === 'Network.requestWillBeSent').map((e) => String((e.params['request'] as Record<string, unknown>)['url']));
  const foreign = requests.filter((u) => !u.startsWith(server.url) && !u.startsWith('data:'));
  check('no request to any other server', foreign.length === 0, foreign.slice(0, 3).join(', '));
  const failed = p.events.filter((e) => e.method === 'Network.loadingFailed').map((e) => String(e.params['errorText']));
  check('no failed request', failed.length === 0, failed.join(', '));
  const errors = p.events
    .filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(String((e.params['entry'] as Record<string, unknown>)['level']))) || (e.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(String(e.params['type']))))
    .map((e) => JSON.stringify(e.params).slice(0, 300));
  check('no console errors, warnings or policy violations', errors.length === 0, errors.join(' | '));

  const links = await p.evaluate<{ missing: string[]; insecure: string[]; noRel: string[]; h1: number; skipped: string[]; noAlt: number; total: number }>(`(() => {
    const a = [...document.querySelectorAll('a[href]')];
    const missing = a.map((x) => x.getAttribute('href')).filter((h) => h.startsWith('#') && h.length > 1 && !document.getElementById(h.slice(1)));
    const ext = a.filter((x) => /^[a-z]+:/i.test(x.getAttribute('href')));
    const insecure = ext.map((x) => x.getAttribute('href')).filter((h) => !h.startsWith('https://'));
    const noRel = ext.filter((x) => !x.href.startsWith('https://safetycatch.github.io/') && !(x.rel || '').includes('noopener')).map((x) => x.getAttribute('href'));
    const levels = [...document.querySelectorAll('h1, h2, h3, h4')].map((h) => Number(h.tagName[1]));
    const skipped = [];
    levels.forEach((l, i) => { if (i > 0 && l > levels[i - 1] + 1) skipped.push('h' + levels[i - 1] + '->h' + l); });
    return { missing, insecure, noRel, h1: document.querySelectorAll('h1').length, skipped, noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length, total: a.length };
  })()`);
  check('every in-page link has a target', links.missing.length === 0, links.missing.join(', '));
  check('outside links use https and rel="noopener"', links.insecure.length === 0 && links.noRel.length === 0, [...links.insecure, ...links.noRel].join(', '));
  check('one h1, and headings do not skip a level', links.h1 === 1 && links.skipped.length === 0, links.skipped.join(', '));
  check('every image has alt text', links.noAlt === 0);

  // ---- 3. Mobile menu --------------------------------------------------------------
  const m = await browser.page();
  await m.viewport(390, 844, 2, true);
  await load(m, server.url);
  const closed = await m.evaluate<boolean>(`getComputedStyle(document.getElementById('nav-list')).display === 'none'`);
  await m.evaluate(`document.querySelector('.nav__toggle').click()`);
  const opened = await m.evaluate<boolean>(`getComputedStyle(document.getElementById('nav-list')).display !== 'none' && document.querySelector('.nav__toggle').getAttribute('aria-expanded') === 'true'`);
  await m.evaluate(`document.querySelector('#nav-list a').focus()`);
  await m.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await m.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  const escaped = await m.evaluate<boolean>(`getComputedStyle(document.getElementById('nav-list')).display === 'none' && document.activeElement === document.querySelector('.nav__toggle')`);
  check('mobile menu opens, and Escape closes it and returns focus', closed && opened && escaped, `closed ${closed}, opened ${opened}, escape ${escaped}`);
  await m.close();

  // ---- 3b. Hero on phones: the clipboard card never covers the phone picture ----------
  // (it used to sit over the picture's reasons at phone widths)
  const heroBad: string[] = [];
  for (const width of [320, 375, 414]) {
    for (const [scheme, media] of [['light', []], ['dark', DARK]] as const) {
      const hp = await browser.page();
      await hp.viewport(width, 800, 2, true);
      await emulate(hp, media);
      await load(hp, server.url);
      const r = await hp.evaluate<{ shown: boolean; overlap: number; inside: boolean }>(`(() => {
        const card = document.querySelector('.float--clip').getBoundingClientRect();
        const screen = document.querySelector('.phone--hero .phone__screen').getBoundingClientRect();
        const w = Math.max(0, Math.min(card.right, screen.right) - Math.max(card.left, screen.left));
        const h = Math.max(0, Math.min(card.bottom, screen.bottom) - Math.max(card.top, screen.top));
        return { shown: card.width > 0 && card.height > 0, overlap: Math.round(w * h), inside: card.left >= 0 && card.right <= document.documentElement.clientWidth };
      })()`);
      if (!r.shown || r.overlap > 0 || !r.inside) heroBad.push(`${width}px ${scheme}: shown ${r.shown}, overlap ${r.overlap}px², inside ${r.inside}`);
      await hp.close();
    }
  }
  check('phones 320/375/414 px, light and dark: the hero clipboard card does not cover the phone picture', heroBad.length === 0, heroBad.join('; '));

  // ---- 4. Language picker ----------------------------------------------------------------
  // English by default; the browser's own language when the app has it; a click
  // switches the picture; every picture the buttons point to exists.
  const pressed = `document.querySelector('.langs__btn[aria-pressed="true"]')?.dataset.lang + ' ' + document.getElementById('lang-shot').getAttribute('src')`;
  const en = await browser.page();
  await en.send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (site check)', acceptLanguage: 'en-GB,en' });
  await en.viewport(1280, 800);
  await load(en, server.url);
  const enState = await en.evaluate<string>(pressed);
  await en.evaluate(`document.querySelector('.langs__btn[data-lang="fr"]').click()`);
  const clicked = await en.waitFor(`document.getElementById('lang-shot').getAttribute('src').endsWith('app-lang-fr.webp') && document.getElementById('lang-shot').complete && document.getElementById('lang-shot').naturalWidth > 0 && !document.getElementById('lang-shot').classList.contains('is-swapping')`, 8000);
  const missing = await en.evaluate<string[]>(`Promise.all([...document.querySelectorAll('.langs__btn')].map((b) => new Promise((done) => { const i = new Image(); i.onload = () => done(i.naturalWidth > 0 ? '' : b.dataset.src); i.onerror = () => done(b.dataset.src); i.src = b.dataset.src; }))).then((a) => a.filter(Boolean))`);
  const es = await browser.page();
  await es.send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (site check)', acceptLanguage: 'es-MX,es' });
  await es.viewport(1280, 800);
  await load(es, server.url);
  const esState = await es.evaluate<string>(pressed);
  const de = await browser.page();
  await de.send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (site check)', acceptLanguage: 'de-DE,de' });
  await de.viewport(1280, 800);
  await load(de, server.url);
  const deState = await de.evaluate<string>(pressed);
  check(
    'language picker: English by default, the browser language when the app has it, a click switches the picture',
    enState === 'en ./img/app-lang-en.webp' && esState === 'es ./img/app-lang-es.webp' && deState === 'en ./img/app-lang-en.webp' && clicked && missing.length === 0,
    `en-GB: ${enState}; es-MX: ${esState}; de-DE: ${deState}; click: ${clicked}; missing: ${missing.join(', ')}`,
  );

  // ---- 5. Accessibility audit (axe-core) ----------------------------------------------
  const audits: ReadonlyArray<readonly [string, number, number, boolean, Media]> = [
    [VIEWPORTS[0]![0], VIEWPORTS[0]![1], VIEWPORTS[0]![2], VIEWPORTS[0]![3], []],
    [VIEWPORTS[3]![0], VIEWPORTS[3]![1], VIEWPORTS[3]![2], VIEWPORTS[3]![3], []],
    [`${VIEWPORTS[0]![0]} dark`, VIEWPORTS[0]![1], VIEWPORTS[0]![2], VIEWPORTS[0]![3], DARK],
    [`${VIEWPORTS[3]![0]} dark`, VIEWPORTS[3]![1], VIEWPORTS[3]![2], VIEWPORTS[3]![3], DARK],
    [`${VIEWPORTS[0]![0]} dark, less transparency, more contrast`, VIEWPORTS[0]![1], VIEWPORTS[0]![2], VIEWPORTS[0]![3], [...DARK, { name: 'prefers-reduced-transparency', value: 'reduce' }, { name: 'prefers-contrast', value: 'more' }]],
  ];
  for (const [name, width, height, mobile, media] of audits) {
    const a = await browser.page();
    await a.send('Page.setBypassCSP', { enabled: true });
    await emulate(a, media);
    await a.viewport(width, height, mobile ? 2 : 1, mobile);
    await load(a, server.url);
    await a.evaluate(readFileSync(path.join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8'));
    const report = await a.evaluate<{ violations: { id: string; impact: string; nodes: number; target: string }[]; incomplete: number }>(`axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }).then((r) => ({
      violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, target: String(v.nodes[0]?.target ?? '') })),
      incomplete: r.incomplete.length,
    }))`);
    check(`${name}: accessibility audit (axe-core) finds no violations`, report.violations.length === 0, report.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes}x, e.g. ${v.target})`).join('; ') || `${report.incomplete} rules need a person to check (contrast over glass and images)`);
    await a.close();
  }

  // ---- 6. Dark mode, and solid surfaces for less transparency or more contrast ----------
  const lum = `((c) => { const v = c.match(/[\\d.]+/g).slice(0, 3).map((x) => { const s = Number(x) / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; })`;
  const d = await browser.page();
  await emulate(d, DARK);
  await d.viewport(1280, 800);
  await load(d, server.url);
  const dark = await d.evaluate<{ page: number; text: number; picture: number; scheme: string; shot: boolean }>(`(() => {
    const lum = ${lum};
    return {
      page: lum(getComputedStyle(document.body).backgroundColor),
      text: lum(getComputedStyle(document.getElementById('hero-title')).color),
      picture: lum(getComputedStyle(document.querySelector('.float .float__title')).color),
      scheme: getComputedStyle(document.documentElement).colorScheme,
      shot: true,
    };
  })()`);
  check('dark mode: the page is dark, its text light, and the pictures of the apps keep dark text on light', dark.page < 0.02 && dark.text > 0.6 && dark.picture < 0.05 && dark.scheme.includes('dark'), `page ${dark.page.toFixed(3)}, heading ${dark.text.toFixed(3)}, card title ${dark.picture.toFixed(3)}, color-scheme ${dark.scheme}`);
  writeFileSync(path.join(SHOTS, 'desktop-1440-dark.png'), await d.screenshot('png', 0, true));
  await d.close();
  for (const [label, features] of [
    ['less transparency', [{ name: 'prefers-reduced-transparency', value: 'reduce' }]],
    ['more contrast, dark', [...DARK, { name: 'prefers-contrast', value: 'more' }]],
  ] as const) {
    const s = await browser.page();
    await emulate(s, features);
    await s.viewport(1280, 800);
    await load(s, server.url);
    const solid = await s.evaluate<string[]>(`[...document.querySelectorAll('.glass, .top, .pill, .btn--ghost')].filter((el) => {
      const cs = getComputedStyle(el);
      const blur = (cs.backdropFilter || cs.webkitBackdropFilter || 'none') !== 'none';
      const translucent = /rgba\\([^)]*,\\s*0?\\.\\d+\\)/.test(cs.backgroundColor) || /rgba\\([^)]*,\\s*0?\\.\\d+\\)/.test(cs.backgroundImage);
      return blur || translucent;
    }).slice(0, 5).map((el) => el.className)`);
    check(`${label}: every glass surface is solid and has no blur`, solid.length === 0, solid.join(', '));
    await s.close();
  }

  // ---- 7. Motion can be stopped, and focus is visible on the dark band ----------------
  // WCAG 2.2.2: after Pause nothing on the page loops forever (the hero cards
  // no longer drift; the walk-through's small loops pause with it).
  const mo = await browser.page();
  await mo.viewport(1280, 800);
  await load(mo, server.url);
  await mo.evaluate(`document.getElementById('tools').scrollIntoView({ block: 'start', behavior: 'instant' })`);
  await new Promise((r) => setTimeout(r, 1500));
  const loops = `document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity).length`;
  const playing = await mo.evaluate<boolean>(`document.querySelector('.demo').classList.contains('is-playing')`);
  await mo.evaluate(`document.querySelector('.demo__play').click()`);
  await new Promise((r) => setTimeout(r, 400));
  // open step 2, where most loops live, while paused
  await mo.evaluate(`document.querySelector('.demo__panel:not([hidden]) .step[data-step="2"]').click()`);
  await new Promise((r) => setTimeout(r, 400));
  const afterPause = await mo.evaluate<number>(loops);
  const paused = await mo.evaluate<boolean>(`!document.querySelector('.demo').classList.contains('is-playing')`);
  check('Pause stops every endless animation on the page (WCAG 2.2.2)', playing && paused && afterPause === 0, `was playing ${playing}, paused ${paused}, endless animations still running ${afterPause}`);
  await mo.close();

  // WCAG 1.4.11: the focus ring on the always-dark results band has 3:1 or more
  // against the band, in the light scheme too.
  const fo = await browser.page();
  await fo.viewport(1280, 800);
  await load(fo, server.url);
  const ring = await fo.evaluate<{ ratio: number; width: string }>(`(() => {
    const lum = ${lum};
    const el = document.querySelector('.honest .btn');
    el.focus();
    const cs = getComputedStyle(el);
    const a = lum(cs.outlineColor), b = lum('rgb(10, 18, 25)');
    return { ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), width: cs.outlineWidth };
  })()`);
  check('results band: the focus ring has 3:1 or more against the dark band (light scheme)', ring.ratio >= 3 && ring.width === '3px', `${ring.ratio.toFixed(2)}:1, ${ring.width}`);
  await fo.close();
} finally {
  await browser.close();
  await server.close();
}

const failedCount = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failedCount}/${results.length} site checks passed. Screenshots: ${SHOTS}`);
if (failedCount > 0) process.exitCode = 1;
