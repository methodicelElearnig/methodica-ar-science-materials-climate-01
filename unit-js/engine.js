/* =====================================================================
   720-core - screen engine (shared across all units; vendored per unit)
   Per 720-templates references/_global-components.md.

   The unit must define BEFORE this file runs (js/unit.js):
     TOTAL_SCREENS        - number of screens
     resetScreenState(n)  - per-screen restore hook
   Optional: quizBuildScreens() from quiz-engine.js (auto-called if present).
   ===================================================================== */

'use strict';

let currentScreen = 0;
/* The screen this app should open on: its part's first screen, or its LAST when
   the next component sent the learner back. Plain units open on 0. */
function firstScreen() {
  const p = window.PART_CONFIG;
  if (!p) return 0;
  /* ?screen= is for the dev harness and a local walkthrough; a platform launch always lands on the
     component's first screen (a resume then moves it to the saved one - 50-loader.js). Without
     the platform layer (DEV_NAV undefined) the old behaviour stays. (temp-volume-01 / cm-02) */
  if (typeof DEV_NAV !== 'undefined' && !DEV_NAV) return p.start;
  const want = new URLSearchParams(window.location.search).get('screen');
  if (want === 'last') return p.end;
  /* QA/review convenience: ?screen=N opens straight on that screen, clamped to
     the part's own range (index_dev.html already drives the same thing over
     postMessage; this makes a plain URL work too). */
  const n = Number(want);
  if (want && Number.isFinite(n)) return Math.min(Math.max(n, p.start), p.end);
  return p.start;
}

/* ---------- Canvas scaling (1280x710 design grid, both axes fluid) ---------- */
/* Canvas model - matches the APPROVED builds in examples/ (percent-01 and
   ratio-03 are byte-identical here): design grid 1280x710, and BOTH axes are
   fluid. `canvasW/H = inner/scale` makes the canvas exactly fill the viewport,
   so there is no letterbox in either direction and chrome anchored to an edge
   reaches the real screen edge on any aspect ratio. 1280x710 is the FLOOR, not
   a fixed frame; per-screen content stays positioned against the 1280 grid. */
function scaleApp() {
  const app = document.getElementById('app');
  if (!app) return;
  const scale   = Math.min(window.innerWidth / 1280, window.innerHeight / 710);
  const canvasW = window.innerWidth  / scale;
  const canvasH = window.innerHeight / scale;
  app.style.width     = canvasW + 'px';
  app.style.height    = canvasH + 'px';
  app.style.transform = `scale(${scale})`;
  app.style.left      = '0px';
  app.style.top       = '0px';
}
window.addEventListener('resize', scaleApp);


/* ---------- Multi-component boundary hops ----------
   The client's `-main` structure splits a unit into one app per component,
   bounded by window.PART_CONFIG. Walking off either end loads the neighbour and
   carries the query string across. `?screen=` tells the neighbour where to open
   so Back lands on the screen the learner actually left from. 09.09 - goTo()
   already called goToNextPart(), but nothing defined it, so המשך on a
   component's last screen silently did nothing. */
/* `screen` is a per-hop instruction, never forwarded: after one חזרה across a
   boundary the URL holds `?screen=last`, and carrying it on the next forward hop
   opened the following component on its LAST screen (intro-func 21.10,
   liquid-uses 26.10). Every other parameter is still carried across. */
function partQuery(screen) {
  const q = new URLSearchParams(window.location.search);
  q.delete('screen');
  if (screen !== undefined) q.set('screen', screen);
  const s = q.toString();
  return s ? '?' + s : '';
}
/* 26.10 (character-materials-02): a component that is not built yet has no
   index.html - leaving for it showed the browser's missing-page screen ("It may
   have been moved, edited, or deleted"). Check the target first; when it is not
   there, stay on this screen. */
function partHop(url) {
  fetch(url, { method: 'HEAD', cache: 'no-store' })
    .then(r => { if (r.ok) window.location.replace(url); })
    .catch(() => window.location.replace(url));   /* file:// - no fetch; just go */
}
function goToNextPart() {
  const p = window.PART_CONFIG;
  if (!p || !p.next) return;
  partHop(p.next + 'index.html' + partQuery());
}
function goToPrevPart() {
  const p = window.PART_CONFIG;
  if (!p || !p.prev) return;
  partHop(p.prev + 'index.html' + partQuery('last'));
}

/* ---------- Navigation ---------- */
function goTo(n) {
  /* Part mode (5-component delivery architecture, per approved units):
     window.PART_CONFIG = { start, end, next | (routeByScore + nextPass/nextFail) }.
     Navigating past the part's last screen routes to the next part app. */
  if (window.PART_CONFIG) {
    /* Leaving the component: the platform layer reports and stops (partExit, 70-platform.js) -
       Kata launches each component and routes on its 'completed'. Without the layer the old hop
       is kept. (temp-volume-01 / character-materials-02) */
    const _exit = (typeof partExit === 'function') ? partExit : null;
    if (n > window.PART_CONFIG.end) { if (_exit) _exit(1, n); else goToNextPart(); return; }
    if (n < window.PART_CONFIG.start) { if (_exit) _exit(-1, n); else goToPrevPart(); return; }
  }
  /* A mid-component stop (XAPI_STOP, 70-platform.js): forward off the stop screen with the
     promised questions not passed ends the component there. One hook covers the check button and
     the arrow key alike. Never while a resume replays the saved screen. */
  if (n === currentScreen + 1 && typeof stopBlocks === 'function' &&
      !(typeof _restoring !== 'undefined' && _restoring) && stopBlocks(currentScreen)) {
    endComponentAtStop();
    return;
  }
  if (n < 0 || n >= TOTAL_SCREENS) return;
  /* 07.09 - a retired screen number (43, folded into 42) must not blank the
     canvas. The teardown below used to run BEFORE the lookup, so navigating to
     a number with no section left every screen deactivated. Resolve the target
     first, and skip a gap in the direction of travel so the DEV bar's numeric
     stepper walks straight over it. */
  let target = document.querySelector(`.screen[data-screen="${n}"]`);
  if (!target) {
    const step = n >= currentScreen ? 1 : -1;
    for (let i = n + step; i >= 0 && i < TOTAL_SCREENS; i += step) {
      target = document.querySelector(`.screen[data-screen="${i}"]`);
      if (target) { n = i; break; }
    }
    if (!target) return;
  }
  // Close all feedback popups and hint overlays before the screen swap
  document.querySelectorAll('[id$="-popup"], [id$="-hint-overlay"]')
    .forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.applet-embed.is-zoomed').forEach(el => el.classList.remove('is-zoomed'));
  /* 10.11.26 (air-uses audit, critical 3): the image/table/menu zoom overlay is
     not a -popup id, so it stayed open over the next screen. Close it too. */
  if (typeof quizImageZoomClose === 'function') quizImageZoomClose();
  const prev = document.querySelector('.screen.active');
  if (window.Motion && prev) Motion.cancel(prev);
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  target.classList.add('active');
  /* BOOT-AND-RESUME-HARDENING §2.3 C4 (from materials-uses-01 / temp-volume-01): a hidden <video>
     with an inline src is downloaded at page load. A clip off the landing screen carries data-src
     instead and gets its src here, the first time its screen opens - before resetScreenState(),
     whose enter hooks play it. (This unit's companion clips are already painted on a visible
     screen only, mcSwapMedia; the block serves any clip written in the markup.) */
  target.querySelectorAll('video[data-src]').forEach(v => {
    v.setAttribute('src', v.getAttribute('data-src'));
    v.removeAttribute('data-src');
  });
  /* loading="lazy" keeps every image off the landing screen out of the boot. Once its screen
     opens an image must load at once: a lazy <img> whose width comes only from its own file
     (height set, width auto) is 0 px wide until it loads, and Chrome never starts a 0-px lazy
     image. */
  target.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  if (window.Motion) Motion.reveal(target);
  currentScreen = n;
  resetScreenState(n);
  if (typeof decorateBubbles === 'function') decorateBubbles(target);
  /* Platform layer (70-platform.js / 20-xapi.js / 40-resume.js), in this order (guide §8.4a):
     repaint the screen from state FIRST (a save captures what is on screen), then the item
     statements, then the debounced save. Each guarded and never with an empty catch: a stale
     cached shared file against a fresh engine.js must be visible in the console. */
  if (typeof repaintScreen === 'function') { try { repaintScreen(n); } catch (e) { console.error('[resume] repaint', e); } }
  if (typeof xapiOnScreen === 'function') { try { xapiOnScreen(n); } catch (e) { console.error('[xAPI] onScreen', e); } }
  if (typeof scheduleResumeSave === 'function') { try { scheduleResumeSave(); } catch (e) { console.error('[resume] schedule', e); } }
  // keep the DEV harness in sync when navigation happens INSIDE the lomda
  // (buttons / keyboard), not only via the DEV bar
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'DEV_SCREEN', screen: n }, '*');
  }
}

/* 10.11.26 (air-uses audit, critical 1): ArrowLeft called goTo(+1) directly,
   so it skipped every completion gate (unanswered questions, locked המשך) and
   even hopped into the next component. The arrows now press the screen's own
   forward / back button, and only when the learner could press it: a disabled
   or hidden button does nothing, and a quiz's צדקתי? only moves on once the
   question is done (pressing it earlier would CHECK, not navigate). Arrows
   typed inside a field move the caret, never the screen. */
function navVisibleButton(scr, sel) {
  return [...scr.querySelectorAll(sel)].find(b => {
    if (b.closest('.hidden')) return false;
    const cs = getComputedStyle(b);
    return b.getClientRects().length && cs.visibility !== 'hidden' && cs.display !== 'none';
  });
}
function navArrow(forward) {
  /* A local walkthrough (?dev=1 without ?registration, 10-identity.js DEV_NAV) keeps the raw walk. */
  if (typeof DEV_NAV !== 'undefined' && DEV_NAV) { goTo(currentScreen + (forward ? 1 : -1)); return; }
  const scr = document.querySelector('.screen.active');
  if (!scr) return;
  const btn = navVisibleButton(scr, forward ? '.btn-continue, .quiz-check' : '.btn-back, .quiz-back');
  if (!btn || btn.disabled) return;
  if (btn.classList.contains('quiz-check')) {
    const st = typeof quizState !== 'undefined' ? quizState[currentScreen] : null;
    if (!st || !st.done) return;
  }
  btn.click();
}

document.addEventListener('keydown', (e) => {
  const t = e.target;
  const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if (e.key === 'ArrowLeft' && !typing) navArrow(true);    // RTL: left = forward
  if (e.key === 'ArrowRight' && !typing) navArrow(false);
  if (e.key === 'Escape' && typeof quizCloseHint === 'function') quizCloseHint();
});

/* Dev bridge for index_dev.html - shared 720 protocol (DEV_GOTO / DEV_READY /
   DEV_SCREEN); 'goto' is kept so any older harness still works. */
window.addEventListener('message', (e) => {
  if (!e.data) return;
  if (e.data.type === 'DEV_GOTO' || e.data.type === 'goto') {
    const n = parseInt(e.data.screen, 10);
    if (!isNaN(n)) goTo(n);
    /* a screen that packs several deck slides into one also takes a STEP, so
       a reviewer can land on the slide rather than the screen */
    if (e.data.step !== undefined) {
      const k = parseInt(e.data.step, 10);
      /* character-materials-02 26.10: the generic hook - a unit that packs a
         run of slides into one screen answers for its own screen numbers */
      if (typeof devGoToStep === 'function') devGoToStep(n, k);
    }
  }
});
if (window.parent !== window) {
  // screens are generated at runtime, so count them once the DOM is built
  const announce = () => {
    const built = document.querySelectorAll('.screen[data-screen]').length;
    window.parent.postMessage({
      type: 'DEV_READY',
      total: Math.max(built, typeof TOTAL_SCREENS === 'number' ? TOTAL_SCREENS : 0),
      part: window.PART_CONFIG || null,
    }, '*');
  };
  if (document.readyState === 'complete') announce();
  else window.addEventListener('load', announce, { once: true });
}

/* ---------- Applet fullscreen zoom (in place - state persists) ---------- */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-applet-toggle]');
  if (!btn) return;
  btn.closest('.applet-embed').classList.toggle('is-zoomed', btn.dataset.appletToggle === 'open');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.applet-embed.is-zoomed').forEach(el => el.classList.remove('is-zoomed'));
  }
});

/* ---------- Init ---------- */
/* With the platform layer the boot is partBoot() (70-platform.js), called from 90-boot.js so the
   resume restore replays onto built screens; this block then stands down. */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof partBoot === 'function') return;
  if (typeof quizBuildScreens === 'function') quizBuildScreens();
  scaleApp();
  /* 09.09 - this used to be a hard goTo(0). Once goTo() started hopping to the
     PREVIOUS component for n < PART_CONFIG.start, that boot call walked every
     component backwards to component 01 the moment it loaded. Open on this
     part's own first screen. */
  goTo(firstScreen());
});

/* 07.10.26 - Figma nav-label sizer on the static pills (generated screens get
   it from their templates). Only text-only buttons are wrapped. */
document.querySelectorAll('.btn-continue, .btn-back, .quiz-check, .quiz-back, .teach-check').forEach(b => {
  if (b.childElementCount === 0 && b.textContent.trim()) navLabel(b, b.textContent.trim());
});
