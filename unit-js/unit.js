'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01 - unit behaviour (יעד 22: תועלת, מחיר סביבתי,
   שינוי אקלים ותרשים זרימה - SCIENCE). Started 08.11.26 from character-materials-02's shared
   layer (liquid-uses lineage: the 25.10/04.11 QA defaults) + read-visual-rep-02's character
   choice and carousel (QA'd 05.11). Screens are numbered ONCE across all seven components;
   window.PART_CONFIG (each component's script.js) bounds the range. KICKOFF.md = the map.
   ═══════════════════════════════════════════════════════════════════ */

const TOTAL_SCREENS = 46;   /* NEW DECK 29.11.26: peak B is 5 screens (41-45), was 7 */ //   /* raised as components land (KICKOFF.md screen map) */

/* Two companions, chosen on screen 0 (deck slide 2): the tall YELLOW monster (`גבוהה`, LEFT in
   the deck) and the PURPLE monster (RIGHT; replaced the green one with antennae, Elad 11.11.26). Both cut off their
   white ground (the same producer files as read-visual-rep-02; the yellow's white soles rebuilt).
   Poses the notes ask for and the drop lacks walk POSE_FALLBACK to `standing`. */
const CHARACTER_IDS = ['character-yellow', 'character-purple'];
const DEFAULT_CHARACTER = 'character-yellow';
const CHARACTER_STORAGE_KEY = 'ar_matclimate01_selectedCharacter';

const CHARACTER_ASSETS = {
  'character-yellow': { standing: '../unit-assets/img/character-yellow.png', pencil: '../unit-assets/img/character-yellow-pencil.png',   /* pencil = deck 29's own drawing, cut off its white ground */
    /* Elad 11.11.26 - the producer's yellow clips (~/Downloads/yellow; six already framed in read-visual-rep-02,
       the paint palette framed here with prep_character_clip.py --keep-bg). One clip per transition screen. */
    warmup:       '../unit-assets/video/yellow-warmup.mp4',       /* S6  deck 13 - warm-up / stretching (notes) */
    /* S12 (הידעת?) stays the STILL for both monsters (Elad 11.11) - no `surprised` clip */
    practice:     '../unit-assets/video/yellow-cheese-puff.mp4',  /* S9  deck 17 - 5 practice questions */
    weights:      '../unit-assets/video/yellow-smart.mp4',        /* S18 deck 29 - 4 questions */
    smiling:      '../unit-assets/video/yellow-popcorn.mp4',      /* S23 deck 34 - 2 harder exercises */
    classtask:    '../unit-assets/video/yellow-paint.mp4',        /* S27 deck 39 - the class task, no computer */
    'weights-big':'../unit-assets/video/yellow-smart.mp4',        /* S30 deck 44 - 3 advanced questions */
    climbing:     '../unit-assets/video/yellow-climbing.mp4',     /* S34 + S41 - every peak question (Elad) */
  },
  /* Elad 11.11.26: the PURPLE monster replaces the green one (producer-assets/purple-11.11: Slide2 still cut with
     tools/cut_white_ground.py; clips framed with prep_character_clip.py, the Rubik's cube one whitened). */
  'character-purple': { standing: '../unit-assets/img/character-purple.png',
    warmup:       '../unit-assets/video/purple-jump-rope.mp4',    /* S6  warm-up */
    practice:     '../unit-assets/video/purple-rubik.mp4',        /* S9  5 practice questions */
    weights:      '../unit-assets/video/purple-backflip.mp4',     /* S18 4 questions */
    smiling:      '../unit-assets/video/purple-glow.mp4',         /* S23 2 harder exercises */
    classtask:    '../unit-assets/video/purple-read.mp4',         /* S27 the class task */
    'weights-big':'../unit-assets/video/purple-magic.mp4',        /* S30 advanced questions "ועוד הפתעות" */
    climbing:     '../unit-assets/video/purple-climbing.mp4',     /* S34 + S41 - Character-1-Challenge (Elad) */
  },
};
/* x of the HEAD as a fraction of each still's width - the bubble tail aims there */
const CHARACTER_HEAD_X = {
  'character-yellow': { standing: 0.50, pencil: 0.55 },
  'character-purple': { standing: 0.5 },
};
/* owed by the producer (KICKOFF "Assets"): warm-up / stretching pose (screen 6), launch GIFs */
const POSE_FALLBACK = { warmup: ['standing'], surprised: ['standing'], weights: ['pencil', 'standing'], smiling: ['standing'], thinking: ['standing'], 'weights-big': ['standing'], climbing: ['standing'], practice: ['standing'], classtask: ['standing'] };   /* weights: deck 29, smiling GIF: deck 34 */   /* surprised: deck 20 notes, not supplied */

window.lomdaState = window.lomdaState || { selectedCharacter: null };

function getStoredCharacter() {
  try {
    const v = localStorage.getItem(CHARACTER_STORAGE_KEY);
    return CHARACTER_IDS.includes(v) ? v : null;
  } catch (e) { return null; }
}
window.lomdaState.selectedCharacter = getStoredCharacter();

function mcWho() {
  return CHARACTER_IDS.includes(window.lomdaState.selectedCharacter) ? window.lomdaState.selectedCharacter : DEFAULT_CHARACTER;
}
function characterAsset(pose) {
  const id = mcWho();
  if (!CHARACTER_ASSETS[id][pose]) {
    const alt = (POSE_FALLBACK[pose] || []).find(p => CHARACTER_ASSETS[id][p]);
    pose = alt || 'standing';
  }
  return CHARACTER_ASSETS[id][pose];
}

/* Every companion slot is an <img|video data-char-pose="…">; on entry it takes the chosen
   companion's asset for that pose and is tagged with who is showing (+ its head x). */
/* Elad 11.11.26: a pose can be a CLIP (.mp4) for one companion and a still for the other, so a slot swaps
   between <img> and <video> to match. The slot sizes in styles.css are written for the img, so the video takes
   the img's resolved height/display inline - every slot keeps its size. Runs on a VISIBLE screen only (a hidden
   slot has no resolved size); returns null to skip it for now. */
function mcSwapMedia(el, want) {
  const isVid = /\.mp4(\?|$)/.test(want || '');
  if (isVid === (el.tagName === 'VIDEO')) return el;
  if (!el.offsetParent && getComputedStyle(el).display !== 'contents') {
    if (!el.getClientRects().length) return el.tagName === 'IMG' && isVid ? null : el;
  }
  const n = document.createElement(isVid ? 'video' : 'img');
  for (const a of [...el.attributes]) if (a.name !== 'src' && a.name !== 'style' && a.name !== 'aria-label' && a.name !== 'alt') n.setAttribute(a.name, a.value);
  if (isVid) {
    const cs = getComputedStyle(el);
    n.style.height = cs.height; n.style.width = 'auto'; n.style.display = cs.display === 'inline' ? 'block' : cs.display;
    n.style.background = 'transparent';
    n.muted = true; n.loop = true; n.autoplay = true; n.playsInline = true;
    ['muted', 'loop', 'autoplay', 'playsinline'].forEach(k => n.setAttribute(k, ''));
    n.setAttribute('preload', 'auto');
    n.setAttribute('aria-label', el.getAttribute('alt') || 'الشخصية المرافقة');
    n.dataset.wasAlt = el.getAttribute('alt') || '';
  } else {
    n.setAttribute('alt', el.dataset.wasAlt || el.getAttribute('aria-label') || '');
    n.removeAttribute('data-was-alt');
  }
  el.replaceWith(n);
  return n;
}

function mcPaintCharacters(scope) {
  const who = mcWho();
  (scope || document).querySelectorAll('[data-char-pose]').forEach(el0 => {
    const want = characterAsset(el0.dataset.charPose);
    const el = mcSwapMedia(el0, want);
    if (!el) return;
    if (el.getAttribute('src') !== want) {
      el.setAttribute('src', want);
      if (el.tagName === 'VIDEO') el.load();
    }
    if (el.tagName === 'VIDEO') { el.currentTime = 0; el.play().catch(() => {}); }
    const pose = CHARACTER_ASSETS[who][el.dataset.charPose] ? el.dataset.charPose : 'standing';
    el.dataset.char = who;
    el.dataset.poseShown = pose;
    el.dataset.headX = (CHARACTER_HEAD_X[who] || {})[pose] || 0.5;
  });
}

/* ═══ S0 · deck slide 2 - TwoOptionSelection (library template, read-visual-rep-02 behaviour).
   The pick persists under CHARACTER_STORAGE_KEY; בחרתי opens on a pick. ═══ */
function selectOption(cardEl) {
  document.querySelectorAll('#s0 .option-card').forEach(c => {
    c.classList.remove('selected');
    c.setAttribute('aria-checked', 'false');
  });
  cardEl.classList.add('selected');
  cardEl.setAttribute('aria-checked', 'true');
  window.lomdaState.selectedCharacter = cardEl.dataset.value;
  /* Platform layer: the state document + the mirror (40-resume.js setUnitCharacter, same key); without
     it, the mirror only (intro-func-03) */
  if (typeof setUnitCharacter === 'function') {
    try { setUnitCharacter(cardEl.dataset.value); } catch (e) { console.error('[resume] character', e); }
  } else {
    try { localStorage.setItem(CHARACTER_STORAGE_KEY, cardEl.dataset.value); } catch (e) {}
  }
  const cont = document.getElementById('s0-continue');
  if (cont) cont.disabled = false;
}
function s0Enter() {
  /* the pick restored from the state document (adoptUnitCharacter) is in lomdaState and the mirror alike */
  const saved = CHARACTER_IDS.includes(window.lomdaState.selectedCharacter) ? window.lomdaState.selectedCharacter : getStoredCharacter();
  document.querySelectorAll('#s0 .option-card').forEach(card => {
    const isSel = !!saved && card.dataset.value === saved;
    card.classList.toggle('selected', isSel);
    card.setAttribute('aria-checked', isSel ? 'true' : 'false');
  });
  const cont = document.getElementById('s0-continue');
  if (cont) cont.disabled = !saved;
}
document.addEventListener('keydown', e => {
  const card = e.target.closest && e.target.closest('#s0 .option-card');
  if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectOption(card); }
});

/* ─── per-screen entry ─────────────────────────────────────── */
let mcPrevScreen = null;   /* where we came from: a carousel re-entered from AFTER opens on its last card */
function resetScreenState(n) {
  /* The DEV harness re-sends DEV_GOTO until the component answers - a fresh entry only when the
     screen actually CHANGED (narration must not restart on those repeats). */
  p3Fresh = (p3LastScreen !== n);
  if (p3Fresh) mcPrevScreen = p3LastScreen;
  p3LastScreen = n;
  if (typeof quizResetScreenState === 'function') quizResetScreenState(n);
  if (typeof quizDdClose === 'function') quizDdClose();   /* an open dropdown drawer never survives a screen change */
  mcNarrLeave(n);                                  /* leaving a narrated screen silences it */
  const sec = document.querySelector(`[data-screen="${n}"]`);
  switch (n) {
    /* -- component 01 - deck 2-15 -- */
    case 0: s0Enter(); break;                       /* deck 2: character choice */
    case 1: case 2: case 3: mcComicFit(n); mcNarrEnter(n); break;  /* deck 4-6: the comic, narrated */
    case 4: mcCarEnter('s4'); break;                /* deck 7-11: the 5-card carousel */
    case 7: mcQ7Enter(); break;
    case 11: mcS11Boy(); break;                     /* QA 30.11.26: the pencil boy, bottom-left */                     /* deck 14: companion with the feedback */
    case 8: mcQCompanion(8); break;                 /* deck 15: companion + bubble */
    /* -- component 02 - deck 17-27 -- */
    case 13: mcS13Enter(); break;                   /* deck 21-22: scroll screen, stepper station 3 as a view */
    case 17: mcFlipEnter(); break;                  /* deck 26-27: flip cards */
    /* -- component 04 - deck 39-42 -- */
    case 28: mcScrollHint(28); break;               /* deck 40-41: one scroll run */
    case 29: mcViInput(); break;                    /* deck 42: free text, companion after typing */
    /* -- component 06 - deck 49-55 (peak A) -- */
    case 37: mcScrollHint(37); break;               /* new deck 51: the graphs scroll screen (after part א since 29.11.26) */
    /* -- component 07 - deck 57-63 (peak B) -- */
  }
  if (sec) mcPaintCharacters(sec);
  mcWarmNext(n);                                  /* the next screen's pictures, off the boot path */
  if (sec) requestAnimationFrame(() => { if (typeof decorateBubbles === 'function') decorateBubbles(sec); });
}

/* ─── Speech-bubble frame (Figma 551:12741 / 551:12742), vendored verbatim
   from the approved builds. engine.js calls decorateBubbles(screen) on every
   goTo. ─── */
function bubblePathBottom(w, h, tx) {
  const r = 10, i = 1, td = 15.3, tw = 17;
  const cx = Math.min(w - r - tw - 2, Math.max(r + tw + 2, w * (isFinite(tx) ? tx : 0.5)));
  return `M ${i + r} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i} ${i + r}` +
    ` V ${h - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i}` +
    ` H ${cx + tw} L ${cx} ${h - i + td} L ${cx - tw} ${h - i}` +
    ` H ${i + r} A ${r} ${r} 0 0 1 ${i} ${h - i - r}` +
    ` V ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`;
}

function bubblePathSideLeft(w, h) {
  const r = 8.5, i = 1, cy = h / 2, td = 17.6, th = 11.3;
  return `M ${i + r} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i} ${i + r}` +
    ` V ${h - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i}` +
    ` H ${i + r} A ${r} ${r} 0 0 1 ${i} ${h - i - r}` +
    ` V ${cy + th} L ${i - td} ${cy} L ${i} ${cy - th}` +
    ` V ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`;
}

function bubblePathSideRight(w, h) {
  const r = 8.5, i = 1, cy = h / 2, td = 17.6, th = 11.3;
  return `M ${i + r} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i} ${i + r}` +
    ` V ${cy - th} L ${w - i + td} ${cy} L ${w - i} ${cy + th}` +
    ` V ${h - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i}` +
    ` H ${i + r} A ${r} ${r} 0 0 1 ${i} ${h - i - r}` +
    ` V ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`;
}

/* x of the companion's HEAD in layout px (offsets, so the stage scale never
   skews it). The art is object-fit: contain, centred in its box, so its drawn
   width is the box height times the file's aspect, capped at the box width. */
function mcHeadX(fig) {
  const hx = parseFloat(fig.dataset.headX);
  if (!isFinite(hx) || !fig.naturalWidth) return fig.offsetLeft + fig.offsetWidth / 2;
  const artW = Math.min(fig.offsetWidth, fig.offsetHeight * fig.naturalWidth / fig.naturalHeight);
  return fig.offsetLeft + (fig.offsetWidth - artW) / 2 + hx * artW;
}

function decorateBubbles(scope) {
  (scope || document).querySelectorAll('.speech-bubble').forEach(b => {
    const w = b.offsetWidth, h = b.offsetHeight;
    if (!w || !h) return;
    /* 15.10 (Elad, dslide 11): a companion's bubble points at the MONSTER,
       not at its own middle - the widget pins the figure to one side of a
       wider bubble. Layout px (offsets), so the stage scale never skews it;
       the figure's width is in the key so a late-loading image re-aims it. */
    const fig = b.closest('.character-widget') && !b.dataset.tailAt
      ? b.closest('.character-widget').querySelector(':scope > img') : null;
    const tx = fig && fig.offsetWidth
      ? (mcHeadX(fig) - b.offsetLeft) / w
      : parseFloat(b.dataset.tailAt);
    /* the file's own width joins the key: in a fixed pose box the box width never
       changes, so only the loaded art can re-aim the tail at the head */
    const key = w + 'x' + h + (fig ? 'f' + fig.offsetWidth + 'n' + fig.naturalWidth + 'h' + (fig.dataset.headX || '') : '');
    if (fig && !fig.complete && !fig.dataset.tailWait) {
      fig.dataset.tailWait = '1';
      fig.addEventListener('load', () => decorateBubbles(b.parentElement), { once: true });
    }
    if (b.dataset.bubbleSize === key) return;
    b.dataset.bubbleSize = key;
    const stale = b.querySelector('.bubble-shape');
    if (stale) stale.remove();
    if (!b.dataset.bubbleWatched) {
      b.dataset.bubbleWatched = '1';
      if (window.ResizeObserver) {
        new ResizeObserver(() => decorateBubbles(b.parentElement || b)).observe(b);
      }
    }
    let svg;
    if (b.classList.contains('side-bubble--right')) {
      const td = 18;
      svg = `<svg class="bubble-shape" style="left:0;top:0;width:${w + td}px;height:${h}px" ` +
        `viewBox="0 0 ${w + td} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<path d="${bubblePathSideRight(w, h)}" fill="white" stroke-width="2" stroke-linejoin="round"/></svg>`;
    } else if (b.classList.contains('side-bubble')) {
      const td = 18;
      svg = `<svg class="bubble-shape" style="left:${-td}px;top:0;width:${w + td}px;height:${h}px" ` +
        `viewBox="${-td} 0 ${w + td} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<path d="${bubblePathSideLeft(w, h)}" fill="white" stroke-width="2" stroke-linejoin="round"/></svg>`;
    } else {
      const td = 17;
      svg = `<svg class="bubble-shape" style="left:0;top:0;width:${w}px;height:${h + td}px" ` +
        `viewBox="0 0 ${w} ${h + td}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<path d="${bubblePathBottom(w, h, tx)}" fill="white" stroke-width="2" stroke-linejoin="round"/></svg>`;
    }
    b.insertAdjacentHTML('afterbegin', svg);
  });
}


/* The same hint for any screen whose .quiz-main scrolls - the id is derived
   from the section, so one function serves every scrolling question screen. */
function ifScrollHint(sec) {
  if (!sec) return;
  const box = sec.querySelector('.quiz-main--scroll');
  if (!box || typeof makeClickHint !== 'function') return;
  const id = sec.id + '-hint-scroll';
  const drop = () => { const h = document.getElementById(id); if (h) h.remove(); };
  if (!box.dataset.hintWired) {
    box.dataset.hintWired = '1';
    box.addEventListener('scroll', drop, { once: true });
  }
  if (document.getElementById(id)) return;
  setTimeout(() => {
    if (document.getElementById(id)) return;
    if (box.scrollHeight <= box.clientHeight + 8) return;
    const hint = makeClickHint(id);
    hint.addEventListener('animationend', e => {
      if (e.target === hint && e.animationName === 'hintDrift') drop();
    });
    sec.appendChild(hint);
  }, 320);
}

/* the 2.3 scroll standard (S8): the drifting gesture beside the bar, gone on
   the first scroll or after its three drift cycles (iteration count is CSS). */

function advanceScreen() { goTo(currentScreen + 1); }

/* ── the DRAG-gesture hint (Figma 2915:35185 "Cursor Drag", Math variant) ──
   show over the FIRST draggable element only; hide as soon as the learner
   starts dragging it. */
function makeDragHint(id) {
  const el = document.createElement('div');
  el.className = 'drag-hint';
  el.id = id;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="drag-hint__travel">' +
      '<div class="drag-hint__ripple"><img src="../unit-assets/img/hint/ripple-ring-2.svg" alt=""></div>' +
      '<div class="drag-hint__cursor"><img src="../unit-assets/img/hint/cursor.svg" alt=""></div>' +
    '</div>';
  return el;
}

/* The stage is CSS-scaled: a delta read from getBoundingClientRect() is in
   SCREEN px and has to come back to layout px before it is written as a
   style inside that stage. */
function stageScale() {
  const app = document.getElementById('app');
  if (!app) return 1;
  const m = new DOMMatrixReadOnly(getComputedStyle(app).transform);
  return m.a || 1;
}

/* ── the click-hint sprite (percent-04's `makeClickHint`, verbatim) ── */
const SPARK_DIRS = [
  [0, -80], [56.57, -56.57], [80, 0], [56.57, 56.57],
  [0, 80], [-56.57, 56.57], [-80, 0], [-56.57, -56.57],
];
function makeClickHint(id) {
  const el = document.createElement('div');
  el.className = 'click-hint';
  el.id = id;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="click-hint__ripple1"><img src="../unit-assets/img/hint/ripple-ring-1.svg" alt=""></div>' +
    '<div class="click-hint__ripple2"><img src="../unit-assets/img/hint/ripple-ring-2.svg" alt=""></div>' +
    SPARK_DIRS.map(([dx, dy], i) =>
      `<div class="click-hint__spark" style="--dx:${dx}px; --dy:${dy}px; --d:${i * 3}ms"><img src="../unit-assets/img/hint/spark.svg" alt=""></div>`
    ).join('') +
    '<div class="click-hint__cursor"><img src="../unit-assets/img/hint/cursor.svg" alt=""></div>';
  /* QA 25.10: a tap hint plays twice, then goes (scroll hints end on hintDrift) */
  el.addEventListener('animationend', e => {
    if (e.animationName === 'hintR1Op' && !el.id.endsWith('-hint-scroll')) el.remove();
    /* Elad 19.11 (dslide 28): a scroll hint left frozen on its last frame after the two drifts - it goes too */
    if (e.target === el && e.animationName === 'hintDrift') el.remove();
  });
  return el;
}


/* ── Staged reveal (2.3's p3Stage, kept by name so the CSS hooks match) ──
   Re-armed on every FRESH entry so Back-then-forward replays it. JS adds
   `.is-in` per item on a timer and CSS transitions to it. `gate` holds המשך
   until the last item is in. Entries are added per screen as they are built. */
const P3_STAGE = {};
const P3_FADE_MS = 300;                 /* matches the opacity transition in styles.css */
const p3StageTimers = {};
let p3LastScreen = null;   /* see resetScreenState: repeat-entry guard */
let p3Fresh = true;

/* QA 25.10 (UNIT-WIDE): no gradual reveal anywhere - every screen shows all its
   text (and its companion) at once, and nothing gates המשך on a reveal timer. */
const P3_STAGE_OFF = true;
function p3Stage(id) {
  const el = document.getElementById(id);
  const cfg = P3_STAGE[id];
  if (!el || !cfg) return;
  if (P3_STAGE_OFF) {
    (p3StageTimers[id] || []).forEach(clearTimeout);
    el.classList.remove('is-revealing');
    el.querySelectorAll(cfg.sel).forEach(it => it.classList.add('is-in'));
    return;
  }
  if (!p3Fresh) return;                   /* duplicate DEV_GOTO for this entry */
  (p3StageTimers[id] || []).forEach(clearTimeout);
  p3StageTimers[id] = [];
  const items = [...el.querySelectorAll(cfg.sel)];
  el.classList.add('is-revealing');
  items.forEach(it => it.classList.remove('is-in'));
  void el.offsetWidth;                    /* commit the hidden state first */
  items.forEach((it, i) => {
    p3StageTimers[id].push(setTimeout(() => it.classList.add('is-in'), cfg.first + i * cfg.step));
  });

  if (!cfg.gate || !items.length) return;
  /* Released on a timer rather than `transitionend`: an interrupted
     transition fires no end event, and the button must never stay locked. */
  const btn = el.querySelector('.btn-continue');
  if (!btn) return;
  btn.disabled = true;
  const last = cfg.first + (items.length - 1) * cfg.step + P3_FADE_MS + 60;
  p3StageTimers[id].push(setTimeout(() => { btn.disabled = false; }, last));
}

/* A muted clip plays from the start on every entry and holds on its last frame. */
function mcPlayVideo(id) {
  const v = document.getElementById(id);
  if (!v) return;
  try { v.currentTime = 0; } catch (e) {}
  const p = v.play();
  if (p && p.catch) p.catch(() => {});
}



/* ═══════════════════════════════════════════════════════════════════
   Carousel (Figma Carousel 1118:13364; read-visual-rep-02's QA'd build): ONE screen, N cards.
   Forward chevron on the LEFT (RTL next), back on the RIGHT; dots right->left, the active one
   wide. The first card has only the forward arrow, the last only back (notes). המשך opens once
   the last card has been reached (drawn grey on 7-10, blue on 11).
   ═══════════════════════════════════════════════════════════════════ */
const mcCar = {};
const MC_CHEVRON = '<svg viewBox="0 0 22 40" aria-hidden="true"><path d="M20 2 3 20l17 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function mcCarBuild(id) {
  const sec = document.getElementById(id);
  if (!sec || sec.querySelector('.mc-car-dots')) return;
  const n = sec.querySelectorAll('.mc-car-panel').length;
  sec.insertAdjacentHTML('beforeend',
    `<button type="button" class="mc-car-arrow mc-car-arrow--next" aria-label="التالي" onclick="mcCarGo('${id}', 1)">${MC_CHEVRON}</button>` +
    `<button type="button" class="mc-car-arrow mc-car-arrow--prev" aria-label="السابق" onclick="mcCarGo('${id}', -1)">${MC_CHEVRON}</button>` +
    `<div class="mc-car-dots" role="progressbar" aria-valuemin="1" aria-valuemax="${n}">` +
      Array.from({ length: n }, (_, k) => `<span class="mc-car-dot" data-k="${k}"></span>`).join('') + `</div>`);
}
function mcCarShow(id, k) {
  const sec = document.getElementById(id);
  if (!sec) return;
  const panels = [...sec.querySelectorAll('.mc-car-panel')];
  const st = mcCar[id] || (mcCar[id] = { k: 0, seen: 0 });
  st.k = Math.max(0, Math.min(panels.length - 1, k));
  const mcSeenBefore = st.seen;
  st.seen = Math.max(st.seen, st.k);
  /* resume: the furthest card is the gate - saved at once when the last card is reached */
  if (st.seen > mcSeenBefore && st.seen >= panels.length - 1 && typeof onUnitState === 'function') onUnitState(true);
  panels.forEach((p, i) => { p.hidden = i !== st.k; });
  sec.querySelectorAll('.mc-car-dot').forEach((d, i) => d.classList.toggle('is-on', i === st.k));
  const bar = sec.querySelector('.mc-car-dots');
  if (bar) { bar.setAttribute('aria-valuenow', st.k + 1); bar.setAttribute('aria-label', `المرحلة ${st.k + 1} من ${panels.length}`); }
  sec.querySelector('.mc-car-arrow--next').hidden = st.k === panels.length - 1;
  sec.querySelector('.mc-car-arrow--prev').hidden = st.k === 0;
  const cont = sec.querySelector('.btn-continue');
  if (cont) cont.disabled = st.seen < panels.length - 1;
  mcCarNarrShow(id, st.k);                         /* QA 30.11.26: each card is narrated; it gates the next arrow / המשך */
  sec.querySelectorAll('.term-info.is-open').forEach(b => b.classList.remove('is-open'));
  mcPaintCharacters(panels[st.k]);
  requestAnimationFrame(() => decorateBubbles(panels[st.k]));
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'DEV_SCREEN', screen: Number(sec.dataset.screen), step: st.k + 1 }, '*');
  }
}
function mcCarGo(id, d) {
  if (d > 0 && mcCarNarrLocked(id)) return;        /* QA 30.11.26: forward only after the card's narration ended */
  mcCarHintOff(id); mcCarShow(id, ((mcCar[id] || {}).k || 0) + d);
}
function mcCarEnter(id) {
  mcCarBuild(id);
  const n = document.querySelectorAll(`#${id} .mc-car-panel`).length;
  const back = mcPrevScreen !== null && mcPrevScreen > Number(document.getElementById(id).dataset.screen);
  if (p3Fresh) mcCarNarrK[id] = null;              /* a real entry: an unheard card starts its narration from the top */
  mcCarShow(id, back ? n - 1 : ((mcCar[id] && mcCar[id].k) || 0));
  /* two tap gestures never play at once: the listen hint first (first visit, card 1 only), the arrow hint after it */
  if (!mcCarListenHint(id)) mcCarHint(id);
}
/* QA 30.11.26 (Elad, ds 4): a click hint on the listen button - the unit's tap gesture, twice on the first visit, then
   gone for good (makeClickHint removes itself); a press on the button ends it at once. */
const mcCarListenHintDone = {};
function mcCarListenHint(id) {
  const sec = document.getElementById(id), btn = document.getElementById(id + '-narr-btn');
  if (!sec || !btn || mcCarListenHintDone[id] || !p3Fresh || (mcCar[id] && mcCar[id].k)) return false;   /* ONLY on the first card */
  mcCarListenHintDone[id] = true;
  const hint = makeClickHint(id + '-listen-hint');
  hint.classList.add('mc-listen-hint');
  sec.appendChild(hint);
  let handed = false;
  const next = () => { if (handed) return; handed = true; hint.remove(); if (sec.classList.contains('active')) mcCarHint(id); };
  hint.addEventListener('animationend', e => { if (e.animationName === 'hintR1Op') next(); });
  btn.addEventListener('click', next, { once: true });
  sec.querySelectorAll('.mc-car-arrow').forEach(a => a.addEventListener('click', () => { handed = true; hint.remove(); }, { once: true }));
  requestAnimationFrame(() => {
    const k = stageScale(), sr = sec.getBoundingClientRect(), br = btn.getBoundingClientRect();
    if (!br.width) { next(); return; }
    hint.style.left = ((br.left + br.width / 2 - sr.left) / k - 150) + 'px';
    hint.style.top = ((br.top + br.height / 2 - sr.top) / k - 150) + 'px';
  });
  return true;
}
/* ═══ QA 30.11.26 (producer, ds 4) · carousel narration. Each card plays ONE joined track (שלב N + part א + "מחיר
   סביבתי" + part ב -> assets/audio/narration-<id>-<card>.mp3) ON DEMAND ONLY (Elad 30.11, later the same day: no auto-play, nothing locked - the producer's
   end-of-narration gate is cancelled here). Only the play button
   (Elad 30.11: the usual האזנה / עצירה mode button, lifted from materials-uses-01) starts it, and its arrow / המשך stay open. ═══ */
const mcCarHeard = {};
const mcCarNarrK = {};
function mcCarNarrEls(id) { return { a: document.getElementById(id + '-narration'), b: document.getElementById(id + '-narr-btn') }; }
function mcCarNarrLocked(id) {
  const st = mcCar[id] || { k: 0 };
  return false;   /* Elad 30.11 (later): nothing is locked by the narration - listening is the learner's choice */
}
function mcCarNarrBtn(id, state) {                 /* 'idle' | 'playing' | 'ended' - the האזנה / עצירה mode button */
  const { b } = mcCarNarrEls(id);
  if (!b) return;
  const on = state === 'playing';
  b.classList.toggle('is-playing', on);
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? 'إيقاف القراءة' : 'الاستماع إلى النص');
  const l = b.querySelector('.tra-label');
  if (l) l.textContent = on ? l.dataset.pause : l.dataset.play;
}
function mcCarNarrGate(id) {
  const sec = document.getElementById(id), st = mcCar[id];
  if (!sec || !st) return;
  const n = sec.querySelectorAll('.mc-car-panel').length, heard = mcCarHeard[id] || {};
  const next = sec.querySelector('.mc-car-arrow--next');
  if (next) next.disabled = false;
  const cont = sec.querySelector('.btn-continue');
  if (cont) cont.disabled = st.seen < n - 1;       /* as before the narration: open once the last card was reached */
}
function mcCarNarrDone(id, k) {
  (mcCarHeard[id] || (mcCarHeard[id] = {}))[k] = true;
  mcCarNarrGate(id);
}
function mcCarNarrPlay(id) {
  const { a } = mcCarNarrEls(id), k = mcCarNarrK[id];
  if (!a) return;
  a.muted = mcNarrMuted;
  mcCarNarrBtn(id, 'playing');
  const p = a.play();
  /* autoplay blocked / file missing: never trap the learner (an AbortError is only our own pause or card change) */
  if (p && p.catch) p.catch(e => { if ((e && e.name === 'AbortError') || mcCarNarrK[id] !== k) return; mcCarNarrBtn(id, 'idle'); mcCarNarrDone(id, k); });
}
function mcCarNarrShow(id, k) {
  const { a } = mcCarNarrEls(id);
  if (!a) return;
  if (mcCarNarrK[id] === k) { mcCarNarrGate(id); return; }   /* a DEV re-send of the same card */
  mcCarNarrK[id] = k;
  a.pause();
  a.src = `assets/audio/narration-${id}-${k + 1}.mp3?v=2026120304`;
  a.onended = () => { mcCarNarrBtn(id, 'ended'); mcCarNarrDone(id, k); };
  mcCarNarrGate(id);
  mcCarNarrBtn(id, 'idle');                        /* Elad 30.11 (later): NEVER auto-plays - only a press on האזנה starts it */
}
function mcCarNarrToggle(id) {
  const { a } = mcCarNarrEls(id);
  if (!a) return;
  if (!a.paused) { a.pause(); mcCarNarrBtn(id, 'idle'); }
  else { if (a.ended) a.currentTime = 0; mcCarNarrPlay(id); }
}
function mcCarNarrLeave(n) {
  document.querySelectorAll('.screen[data-carousel]').forEach(sec => {
    if (Number(sec.dataset.screen) === n) return;
    const { a } = mcCarNarrEls(sec.id);
    if (a && !a.paused) { a.pause(); mcCarNarrBtn(sec.id, 'idle'); }
  });
}
/* Elad 10.11 (dslide 4): the tap gesture on the NEXT arrow tells the learner to click for the next
   card. It plays until the first card change (arrow, dot or keyboard), then never again. */
const mcCarHintDone = {};
function mcCarHint(id) {
  const sec = document.getElementById(id);
  if (!sec || mcCarHintDone[id] || (mcCar[id] && mcCar[id].k)) return;
  const arrow = sec.querySelector('.mc-car-arrow--next');
  let hint = sec.querySelector('.mc-car-hint');
  if (!hint) {
    hint = makeClickHint(id + '-car-hint');
    hint.classList.add('mc-car-hint');
    /* Elad 19.11: twice, then gone for good (not replayed on a return visit) */
    hint.addEventListener('animationend', e => { if (e.animationName === 'hintR1Op') mcCarHintDone[id] = true; });
    sec.appendChild(hint);
  }
  requestAnimationFrame(() => {
    const k = stageScale(), sr = sec.getBoundingClientRect(), ar = arrow.getBoundingClientRect();
    if (!ar.width) return;
    hint.style.left = ((ar.left + ar.width / 2 - sr.left) / k - 150) + 'px';
    hint.style.top = ((ar.top + ar.height / 2 - sr.top) / k - 150) + 'px';
  });
}
function mcCarHintOff(id) {
  mcCarHintDone[id] = true;
  const h = document.querySelector(`#${id} .mc-car-hint`);
  if (h) h.remove();
}
document.addEventListener('keydown', e => {
  const sec = document.querySelector('.screen.active[data-carousel]');
  if (!sec || e.target.closest('input, textarea, select')) return;
  if (e.key === 'ArrowLeft') mcCarGo(sec.id, 1);
  if (e.key === 'ArrowRight') mcCarGo(sec.id, -1);
});

/* ═══════════════════════════════════════════════════════════════════
   Narration with timed reveal (character-materials-02 dslide 1, approved by Elad 08.11):
   the AUDIO CLOCK drives the reveal - a .mc-nl shows once currentTime passes its data-t, so a
   pause or restart never drifts. Controls: ■ stop (shows everything + opens המשך) and, on its
   left, ▶/⏸ (pause keeps the place, ▶ resumes; after ■ or the end ▶ starts over). המשך opens
   when the narration reaches its END (deck 4-6 notes: "המשך זמין אחרי שהקריינות נגמרת"), or
   on ■; latched, a return visit finds it open. A blocked autoplay opens it and shows all.
   Each comic panel's clips are ONE track (intro / merchant / Kanji joined, KICKOFF "Narration").
   ═══════════════════════════════════════════════════════════════════ */
let mcNarrRaf = 0;
const mcNarrHeard = {};
function mcNarrEls(n) {
  const scr = document.getElementById('s' + n);
  return { scr, audio: document.getElementById('s' + n + '-narration'),
           btn: document.getElementById('s' + n + '-narr-btn'),
           lines: scr ? scr.querySelectorAll('.mc-nl') : [] };
}
function mcNarrPaint(n, showAll) {
  const { audio, lines } = mcNarrEls(n);
  const t = audio ? audio.currentTime : 0;
  lines.forEach(l => l.classList.toggle('is-shown', showAll || t >= parseFloat(l.dataset.t || 0)));
}
function mcNarrSetBtn(n, playing) {
  const { btn } = mcNarrEls(n);
  if (!btn) return;
  btn.classList.toggle('is-playing', playing);
  btn.classList.remove('is-ended');
  btn.setAttribute('aria-label', playing ? 'إيقاف القراءة الصوتية مؤقتًا' : 'تشغيل القراءة الصوتية');
}
function mcNarrTick(n) {
  cancelAnimationFrame(mcNarrRaf);
  const step = () => {
    const { audio } = mcNarrEls(n);
    if (!audio || audio.paused) return;
    mcNarrPaint(n, false);
    mcNarrRaf = requestAnimationFrame(step);
  };
  mcNarrRaf = requestAnimationFrame(step);
}
function mcNarrGate(n, open) {
  const b = document.querySelector('#s' + n + ' .btn-continue');
  if (b) b.disabled = !open;
}
function mcNarrOpen(n) {
  const first = !mcNarrHeard[n];
  mcNarrHeard[n] = true; mcNarrGate(n, true);
  /* resume: the narration ends with no click of ours - the opened gate is saved at once */
  if (first && typeof onUnitState === 'function') onUnitState(true);
}
function mcNarrPlay(n, fromTop = true) {
  const { scr, audio } = mcNarrEls(n);
  if (!audio) return;
  mcNarrGate(n, !!mcNarrHeard[n]);
  if (fromTop) audio.currentTime = 0;
  scr.classList.add('mc-narr-on');
  mcNarrPaint(n, false);
  mcNarrSetBtn(n, true);
  audio.muted = mcNarrMuted;
  audio.onended = () => {
    mcNarrOpen(n); mcNarrHalt(n);
    /* Elad 19.11 (Figma Full Video Screens 6640:26719): at the end the button becomes Restart */
    const { btn } = mcNarrEls(n);
    if (btn) { btn.classList.add('is-ended'); btn.setAttribute('aria-label', 'إعادة تشغيل القراءة الصوتية'); }
  };
  const p = audio.play();
  if (p && p.catch) p.catch(() => { mcNarrOpen(n); mcNarrHalt(n); });   /* autoplay blocked */
  mcNarrTick(n);
}
function mcNarrHalt(n) {
  const { scr, audio } = mcNarrEls(n);
  cancelAnimationFrame(mcNarrRaf);
  if (audio) { audio.pause(); try { audio.currentTime = 0; } catch (e) {} }
  if (scr) scr.classList.remove('mc-narr-on', 'mc-narr-paused');
  mcNarrPaint(n, true);
  mcNarrSetBtn(n, false);
}
function mcNarrUserStop(n) { mcNarrHalt(n); mcNarrOpen(n); }
function mcNarrPauseToggle(n) {
  const { scr, audio } = mcNarrEls(n);
  if (!audio) return;
  if (!audio.paused) {
    audio.pause(); cancelAnimationFrame(mcNarrRaf);
    scr.classList.add('mc-narr-paused'); mcNarrSetBtn(n, false);
  } else if (scr.classList.contains('mc-narr-paused')) {
    scr.classList.remove('mc-narr-paused'); mcNarrPlay(n, false);
  } else mcNarrPlay(n, true);
}
/* CLIENT 11.11.26 (accessibility, media over 5 s): play / pause AND mute on every narration. One mute state
   for the whole unit - muting on one comic keeps the next one silent until the learner unmutes. */
let mcNarrMuted = false;
function mcNarrMuteApply() {
  document.querySelectorAll('audio[id$="-narration"]').forEach(a => { a.muted = mcNarrMuted; });
  document.querySelectorAll('.mc-narr-mute').forEach(b => {
    b.classList.toggle('is-muted', mcNarrMuted);
    b.setAttribute('aria-pressed', String(mcNarrMuted));
    b.setAttribute('aria-label', mcNarrMuted ? 'إلغاء كتم القراءة الصوتية' : 'كتم القراءة الصوتية');
  });
}
function mcNarrMuteToggle() { mcNarrMuted = !mcNarrMuted; mcNarrMuteApply(); }
const MC_NARRATED = [1, 2, 3];
function mcNarrEnter(n) {
  if (!p3Fresh) {                  /* DEV re-sends of the same screen */
    const a = document.getElementById('s' + n + '-narration');
    if (!a || a.paused) { const scr = document.getElementById('s' + n); if (scr && !scr.classList.contains('mc-narr-paused')) scr.classList.remove('mc-narr-on'); }
    return;
  }
  /* QA 30.11.26 (producer): a screen whose narration already ended never auto-plays again - the whole text shows,
     המשך stays open, and only the play button starts the narration */
  if (mcNarrHeard[n]) { mcNarrHalt(n); mcNarrGate(n, true); return; }
  mcNarrPlay(n);
}
/* the narrated lines start HIDDEN (before the first paint of the screen, not one frame after the
   enter hook) - mcNarrHalt / the end of the track shows them all */
MC_NARRATED.forEach(k => { const scr = document.getElementById('s' + k); if (scr) scr.classList.add('mc-narr-on'); });
/* Figma spec (19.11): a click anywhere on the picture plays / pauses, like the button */
MC_NARRATED.forEach(k => { const st = document.querySelector('#s' + k + ' .fio-stage'); if (st) { st.style.cursor = 'pointer'; st.addEventListener('click', () => mcNarrPauseToggle(k)); } });
function mcNarrLeave(n) {
  mcCarNarrLeave(n);
  MC_NARRATED.forEach(k => {
    if (k === n) return;
    const a = document.getElementById('s' + k + '-narration');
    if (a && !a.paused) mcNarrHalt(k);
  });
}

/* ═══ S7 / S8 · deck 14-15 - the warm-up questions with the companion ═══
   15: companion + bubble with the question (as drawn). 14: the notes say "הדמות עולה בשלב
   המשוב" - the companion and its bubble appear with the FIRST feedback (retry or final). */
const MC_Q_CHAR = {
  7: { bubble: 'وتجنّبوا الاستنتاجات غير<br>المبنية على البيانات<br>الواردة في الجدول.', onFeedback: true },
  8: { bubble: 'كم يومًا في السنة؟<br>سيساعدنا ذلك على الحساب' },
};
function mcQCompanion(n) {
  const sec = document.getElementById('q' + n), cfg = MC_Q_CHAR[n];
  if (!sec || !cfg) return null;
  let w = sec.querySelector('.mc-q-char');
  if (!w) {
    sec.insertAdjacentHTML('beforeend',
      `<div class="character-widget mc-q-char mc-q${n}-char" data-no-zoom>` +
      `<img data-char-pose="standing" src="" alt="الشخصية المرافقة" data-no-zoom>` +
      `<div class="speech-bubble side-bubble">${cfg.bubble}</div></div>`);
    w = sec.querySelector('.mc-q-char');
  }
  mcPaintCharacters(w);
  requestAnimationFrame(() => decorateBubbles(w));
  return w;
}
function mcQ7Enter() {
  const w = mcQCompanion(7), st = (typeof quizState !== 'undefined') ? quizState[7] : null;
  if (w) w.hidden = !(st && st.done);
}
if (typeof quizShowFeedback === 'function') {
  const mcOrigShowFeedback = quizShowFeedback;
  quizShowFeedback = function (screen, kind, fb) {
    mcOrigShowFeedback(screen, kind, fb);
    if (MC_Q_CHAR[screen] && MC_Q_CHAR[screen].onFeedback) {
      const w = mcQCompanion(screen);
      /* Elad 10.11 (dslide 7): NOT on the first attempt's "try again" - the companion comes up only
         with the LAST feedback (right answer or final wrong) */
      /* the engine marks the question done AFTER it shows the last feedback - read the state once
         the check has finished */
      const paint = () => { const st = quizState[screen]; if (!w) return; w.hidden = !(st && st.done); if (!w.hidden) decorateBubbles(w); };
      paint(); setTimeout(paint, 0);
    }
  };
}

/* DEV harness: "4.k" = carousel card k (engine.js calls devGoToStep for a packed screen) */
function devGoToStep(n, k) {
  if (n === 4 && k) setTimeout(() => mcCarShow('s4', k - 1), 60);
}


/* ═══ the comic bubbles follow the PHOTO, not the canvas (Elad 10.11, dslides 1-3: "the bubbles seem
   off"). The canvas width changes with the window while the photo is cover-fitted, so a bubble at a
   fixed canvas x drifted away from its speaker. Each bubble names its tail tip inside its own box
   (data-tip, fractions) and the point in the picture the tip aims at (data-at, fractions of the
   image); the tip is mapped through the same cover maths the photo uses. The bubble grows a little
   with the photo (cap 1.2) around its tip and is kept on the stage. ═══ */
function mcComicFit(n) {
  const scr = document.getElementById('s' + n);
  if (!scr) return;
  const stage = scr.querySelector('.fio-stage'), img = scr.querySelector('.fio-img');
  if (!stage || !img) return;
  if (!img.naturalWidth) { img.addEventListener('load', () => mcComicFit(n), { once: true }); return; }
  const sw = stage.offsetWidth, sh = stage.offsetHeight;
  if (!sw || !sh) return;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const k = Math.max(sw / iw, sh / ih), offX = (sw - iw * k) / 2;      /* cover, centre top */
  const grow = Math.min(k / (1280 / iw), 1.2);
  scr.querySelectorAll('.mc-bubble[data-at]').forEach(b => {
    const [fx, fy] = b.dataset.tip.split(',').map(Number), [u, v] = b.dataset.at.split(',').map(Number);
    const w = parseFloat(b.style.width), h = parseFloat(b.style.height);
    let x = offX + u * iw * k, y = v * ih * k;                           /* where the tip lands */
    /* keep the grown box on the stage (8px), moving the whole bubble if it would leave it */
    const l = x - fx * w * grow, t = y - fy * h * grow;
    x += Math.max(0, 8 - l) - Math.max(0, l + w * grow - (sw - 8));
    y += Math.max(0, 8 - t) - Math.max(0, t + h * grow - (sh - 8));
    b.style.left = (x - fx * w) + 'px';
    b.style.top = (y - fy * h) + 'px';
    b.style.transformOrigin = (fx * 100) + '% ' + (fy * 100) + '%';
    b.style.scale = String(grow);
  });
}
window.addEventListener('resize', () => requestAnimationFrame(() => { if ([1, 2, 3].includes(currentScreen)) mcComicFit(currentScreen); }));


/* ═══ S13 · deck 21-22 - TextWithCallout scroll screen: the c02 stepper shown as a VIEW of station 3
   (the question itself is S14), and the scroll gesture beside the bar until the first scroll. ═══ */
function mcS13Enter() {
  const sec = document.getElementById('s13');
  if (!sec) return;
  const slot = sec.querySelector('.mc-s13-bar');
  if (slot && !slot.firstChild && typeof quizStepperHTML === 'function')
    slot.innerHTML = quizStepperHTML({ step: { group: 'c02', index: 3, total: 5 } });
  const bar = sec.querySelector('.qstepper');
  if (bar) quizStepperPaint(bar, 'c02', 3);
  const box = sec.querySelector('.mc-scroll');
  const id = 's13-hint-scroll';
  if (!box || document.getElementById(id)) return;
  box.addEventListener('scroll', () => { const h = document.getElementById(id); if (h) h.remove(); }, { once: true });
  setTimeout(() => {
    if (document.getElementById(id) || box.scrollTop > 0 || box.scrollHeight <= box.clientHeight + 8) return;
    sec.appendChild(makeClickHint(id));
  }, 320);
}

/* ═══ S17 · deck 26-27 - FlipCard-Text, the unit-wide two-way flip (28.10 standard, read-visual-rep-01
   rvFlip): a second click turns a card back; המשך once every card was turned; the tap gesture sits on
   the next card not yet turned. ═══ */
const mcFlipState = { flipped: {} };
function mcFlip(cardEl) {
  const i = Number(cardEl.dataset.index);
  /* Elad 19.11 (blurry, paler text): the 3D perspective lives only DURING the turn - at rest the card is
     a flat layer, so Chrome draws its text crisp at full colour */
  const inner = cardEl.querySelector('.frc-card-inner');
  cardEl.classList.add('is-turning');
  if (inner) inner.addEventListener('transitionend', () => cardEl.classList.remove('is-turning'), { once: true });
  const open = cardEl.classList.toggle('is-flipped');
  cardEl.setAttribute('aria-expanded', String(open));
  const front = cardEl.querySelector('.frc-card-front'), back = cardEl.querySelector('.frc-card-back');
  if (front) front.toggleAttribute('aria-hidden', open);
  if (back) back.toggleAttribute('aria-hidden', !open);
  const mcFlipWas = !!mcFlipState.flipped[i];
  mcFlipState.flipped[i] = true;
  /* resume: a turned card is the gate - saved at once when the last one turns */
  if (!mcFlipWas && typeof onUnitState === 'function') onUnitState([0, 1, 2].every(k => mcFlipState.flipped[k]));
  const h = document.getElementById('s17-hint-cards');
  if (h) h.remove();                 /* Elad 19.11: the gesture is on the FIRST card only - never re-armed */
  mcFlipGate();
}
function mcFlipGate() {
  const c = document.getElementById('s17-continue');
  if (c) c.disabled = [0, 1, 2].some(i => !mcFlipState.flipped[i]);
  /* S17 ends component 02: once its 'completed' is sent the button stays shut, whatever turns */
  if (typeof restoreEndedButton === 'function' && currentScreen === 17) { try { restoreEndedButton(); } catch (e) {} }
}
function mcFlipEnter() {
  mcFlipGate();
  if (document.getElementById('s17-hint-cards')) return;
  if (![0, 1, 2].some(k => mcFlipState.flipped[k])) mcFlipHint(0);
}
/* the gesture on the card's top-right corner (28.10), measured on entry in stage px */
function mcFlipHint(k) {
  const sec = document.getElementById('s17');
  const card = sec && sec.querySelector(`.frc-card[data-index="${k}"]`);
  if (!card) return;
  const old = document.getElementById('s17-hint-cards');
  if (old) old.remove();
  const hint = makeClickHint('s17-hint-cards');
  sec.appendChild(hint);
  requestAnimationFrame(() => {
    const sc = stageScale(), sr = sec.getBoundingClientRect(), r = card.getBoundingClientRect();
    hint.style.left = ((r.right - sr.left) / sc - 150 - 18) + 'px';
    hint.style.top = ((r.top - sr.top) / sc - 150 + 18) + 'px';
  });
}

/* ═══ S28 · deck 40-41 - one scroll run: the scroll gesture beside the bar until the first scroll ═══ */
function mcScrollHint(n) {
  const sec = document.getElementById('s' + n);
  const box = sec && sec.querySelector('.mc-scroll');
  const id = 's' + n + '-hint-scroll';
  if (!box || document.getElementById(id)) return;
  box.addEventListener('scroll', () => { const h = document.getElementById(id); if (h) h.remove(); }, { once: true });
  setTimeout(() => {
    if (document.getElementById(id) || box.scrollTop > 0 || box.scrollHeight <= box.clientHeight + 8) return;
    sec.appendChild(makeClickHint(id));
  }, 320);
}

/* ═══ S29 · deck 42 - free text (no key): the companion + bubble appear once BOTH fields hold text,
   and only then המשך opens (notes: "הדמות מופיעה רק אחרי ההקלדה, ואז כפתור המשך זמין"). ═══ */
function mcViInput() {
  const sec = document.getElementById('s29');
  if (!sec) return;
  const done = [...sec.querySelectorAll('.mc-vi-input')].every(i => i.value.trim() !== '');
  const fig = sec.querySelector('.mc-vi-char');
  if (fig) {
    const was = !fig.classList.contains('is-hidden');
    fig.classList.toggle('is-hidden', !done);
    if (done && !was && typeof decorateBubbles === 'function') requestAnimationFrame(() => decorateBubbles(sec));
  }
  const c = document.getElementById('s29-continue');
  if (c) c.disabled = !done;
  /* S29 ends component 04: typing after the end click must not re-open the button */
  if (typeof restoreEndedButton === 'function' && currentScreen === 29) { try { restoreEndedButton(); } catch (e) {} }
}

/* QA 22.11.26 (Elad, dslide 25 "images lag"): a picture on a hidden screen is only decoded the first
   time its screen is shown, which can blank a big photo for a frame.
   03.12.26 (optimization, BOOT-AND-RESUME-HARDENING §6 rule 4): the first answer decoded EVERY image
   of the component at page load, which downloaded all of them at boot. The images off the landing
   screen are loading="lazy" now, so the warm-up is one screen ahead instead: once a screen has
   opened (and the page has loaded), the NEXT screen's pictures are fetched and decoded. */
let mcWarmTimer = 0;
function mcWarmNext(n) {
  clearTimeout(mcWarmTimer);
  mcWarmTimer = setTimeout(() => {
    if (document.readyState !== 'complete') { window.addEventListener('load', () => mcWarmNext(n), { once: true }); return; }
    const next = document.querySelector(`.screen[data-screen="${n + 1}"]`);
    if (!next) return;
    next.querySelectorAll('img[src]').forEach(img => {
      if (img.loading === 'lazy') img.loading = 'eager';
      if (img.decode) img.decode().catch(() => {});
    });
  }, 600);
}

/* ═══ QA 30.11.26 (Elad, ds 11) · the boy holding a pencil stands in the free bottom-left corner of the pencil
   flow-chart question, on the bar line (producer picture, white ground cut; comp 02 assets/img/pencil-boy.png). ═══ */
function mcS11Boy() {
  const sec = document.querySelector('.screen[data-screen="11"]');
  if (!sec) return;
  if (!sec.querySelector('.mc-s11-boy')) sec.insertAdjacentHTML('beforeend', '<img loading="lazy" class="mc-s11-boy" src="assets/img/pencil-boy.png?v=2026120120" alt="فتى مبتسم يمسك قلم رصاص أصفر" data-no-zoom data-persist>');
  requestAnimationFrame(mcS11BoyFit);
}
/* he takes the free strip left of the card bank, MEASURED (the strip depends on the window's shape, not only its
   width): 40px page margin + a 20px gap to the cards, 270px at most - so he never covers a card */
function mcS11BoyFit() {
  const sec = document.querySelector('.screen.active[data-screen="11"]');
  const boy = sec && sec.querySelector('.mc-s11-boy'), bank = sec && sec.querySelector('.dnd-bank');
  if (!boy || !bank) return;
  const k = stageScale(), free = (bank.getBoundingClientRect().left - sec.getBoundingClientRect().left) / k - 60;
  boy.style.width = Math.max(0, Math.min(270, Math.floor(free))) + 'px';
  boy.style.visibility = free < 100 ? 'hidden' : '';
}
window.addEventListener('resize', () => requestAnimationFrame(mcS11BoyFit));
