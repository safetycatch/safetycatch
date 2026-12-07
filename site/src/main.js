// SafetyCatch website: the mobile menu, the tool walk-through and the language picker. Apache-2.0.
'use strict';

// ---- mobile menu ------------------------------------------------------------
const toggle = document.querySelector('.nav__toggle');
const list = document.getElementById('nav-list');

if (toggle && list) {
  const set = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    list.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  list.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      set(false);
      toggle.focus();
    }
  });
}

// ---- tool walk-through --------------------------------------------------------
// One tab per tool. Each tool has a small scene with four steps; the scene's
// data-step attribute says which step is shown, and the stylesheet does the rest.
// The steps play by themselves only while the walk-through is on screen, never
// when the visitor asked their device for less motion, and "Pause" stops them.
const demo = document.querySelector('[data-demo]');

if (demo) {
  const STEP_MS = 3400; // the same as --step-ms in the stylesheet
  const LAST_STEP = 4;
  const tabs = [...demo.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls') || ''));
  const playButton = demo.querySelector('.demo__play');
  const playLabel = demo.querySelector('.demo__play-label');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let active = 0;
  let step = LAST_STEP;
  let wantsPlay = !calm.matches; // what the visitor chose (or the default)
  let onScreen = false;
  let timer = 0;

  const showStep = (n) => {
    step = n;
    const panel = panels[active];
    if (!panel) return;
    const scene = panel.querySelector('.scene');
    if (scene) scene.setAttribute('data-step', String(n));
    for (const b of panel.querySelectorAll('.step')) {
      if (b.dataset.step === String(n)) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    }
  };

  const schedule = () => {
    window.clearTimeout(timer);
    const playing = wantsPlay && onScreen && !document.hidden;
    demo.classList.toggle('is-playing', playing);
    if (!playing) return;
    timer = window.setTimeout(
      () => {
        showStep(step >= LAST_STEP ? 1 : step + 1);
        schedule();
      },
      step >= LAST_STEP ? STEP_MS * 1.6 : STEP_MS,
    );
  };

  const select = (index, focus) => {
    active = index;
    tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', String(i === index));
      t.tabIndex = i === index ? 0 : -1;
      const panel = panels[i];
      if (panel) panel.hidden = i !== index;
    });
    if (focus) tabs[index].focus();
    showStep(wantsPlay ? 1 : LAST_STEP);
    schedule();
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i, false));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select((to + tabs.length) % tabs.length, true);
    });
  });

  // A step can be opened by hand; the playback then goes on from there.
  demo.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('.step') : null;
    if (!b || !b.dataset.step) return;
    showStep(Number(b.dataset.step));
    schedule();
  });

  const label = () => {
    if (playLabel) playLabel.textContent = wantsPlay ? 'Pause' : 'Play';
  };
  if (playButton) {
    playButton.addEventListener('click', () => {
      wantsPlay = !wantsPlay;
      label();
      if (wantsPlay && step >= LAST_STEP) showStep(1);
      schedule();
    });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        const seen = entries[entries.length - 1].isIntersecting;
        if (seen && !onScreen && wantsPlay) showStep(1); // start each visit from the first step
        onScreen = seen;
        schedule();
      },
      { threshold: 0.15 },
    ).observe(demo);
  } else {
    onScreen = true;
  }
  document.addEventListener('visibilitychange', schedule);

  label();
  select(0, false);
  showStep(LAST_STEP); // the complete picture until the walk-through scrolls into view
}

// ---- language picker ----------------------------------------------------------
// Shows the scam checker in the language the visitor's browser asks for (the
// app itself does the same), English otherwise. Nothing is stored or sent:
// the choice comes from navigator.languages and lives only on this page.
const shot = document.getElementById('lang-shot');
const buttons = [...document.querySelectorAll('.langs__btn')];

if (shot instanceof HTMLImageElement && buttons.length > 0) {
  const byLang = new Map(buttons.map((b) => [b.dataset.lang, b]));
  let wanted = '';

  const show = (button, animate) => {
    const src = button.dataset.src;
    const alt = button.dataset.alt;
    if (!src || !alt) return;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
    if (shot.getAttribute('src') === src) return;
    wanted = src;
    if (!animate) {
      shot.src = src;
      shot.alt = alt;
      return;
    }
    // Load the new picture first, then swap, so the phone never shows a blank screen.
    shot.classList.add('is-swapping');
    const next = new Image();
    next.src = src;
    const swap = () => {
      if (wanted !== src) return; // a later click won
      shot.src = src;
      shot.alt = alt;
      shot.classList.remove('is-swapping');
    };
    next.decode().then(swap, swap);
  };

  const preferred = (navigator.languages && navigator.languages.length > 0 ? navigator.languages : [navigator.language || 'en'])
    .map((tag) => String(tag).toLowerCase().split('-')[0])
    .find((code) => byLang.has(code));
  const first = (preferred && byLang.get(preferred)) || byLang.get('en') || buttons[0];
  show(first, false);

  for (const b of buttons) b.addEventListener('click', () => show(b, true));
}
