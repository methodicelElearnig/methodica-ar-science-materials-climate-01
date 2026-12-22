'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01 - platform glue: xAPI reporting (+ resume seams) on the 720-core engine.

   The platform files (10-identity / 20-xapi / 40-resume / 50-loader / 90-boot) are
   methodica-science-materials-uses-01's (2026-12-03; the same files character-materials-02 and
   temp-volume-01 run). This file is the unit's own glue, written on materials-uses-01's
   70-platform.js - its quiz engine was taken from this unit, so the painters, the end of the
   component and the boot are its code unchanged - with air-uses-01's answer spec (drag and
   dropdown as the catalogue reads them). Re-derived for this unit:
     - every graded question is an ENGINE question (QUESTIONS) on its own screen, reported through
       XAPI_QMAP by its screen number; nothing is embedded, no statement rows, no hotspots;
     - a DROPDOWN question is Kata `matching` (blank i = answers.source[i], its value a target
       text) or, 07 S45, `performance` (the values in step order);
     - a DRAG question is Kata `matching` through XAPI_DND (token index, zone -> target index) or
       `sequencing` (the token index in each slot, slot order: 02 S11, 06 S40);
     - an ANY-ORDER dropdown (q.anyOrder: 02 S10 menus 1-2 and 3-4, 05 S32 menus 1-2) is stored in
       Kata with ONE canonical order (unit owner, 2026-12-03). A CORRECT answer is reported in
       that canonical order whatever order the learner filled the menus in, so it equals Kata's
       pattern; a wrong answer is reported as filled;
     - 04 S29's two text boxes are never checked and have no catalogue question: they report
       nothing (MOE 19.11.26, guide §13). The S0 companion pick is not a learning path: nothing.

   Definition-only. Seams it reads (each component's script.js):
     PART_CONFIG, SCREEN_TO_SUBCONTENT, XAPI_QMAP, XAPI_DND, XAPI_EVAL_ITEMS, PART_PASS,
     XAPI_PART_PASS (05), XAPI_STOP (03), RESUME_LAYOUT (02, 06)
   Seams it provides: partExit, partResult, stopBlocks, endComponentAtStop, stopButton,
     lastScreenButton, capturePartPayload, applyResumeVars, applyResumeDom, restoreScreenUI,
     repaintScreen, applyExecutionState, onQuizAnswered, onQuizCommitted, onQuizHint,
     onUnitState, initQuizFieldSaves, onCustomState, partBoot.
   Design: Documentation/reporting-and-resume/ADDING-REPORTING-AND-RESUME.md; unit notes in
   docs-and-tools/REPORTING-RESUME.md.
   ═══════════════════════════════════════════════════════════════════ */

var PART_FIRST = (window.PART_CONFIG && typeof window.PART_CONFIG.start === 'number') ? window.PART_CONFIG.start : 0;
var PART_LAST  = (window.PART_CONFIG && typeof window.PART_CONFIG.end === 'number') ? window.PART_CONFIG.end : TOTAL_SCREENS - 1;
var PART_PREV  = (window.PART_CONFIG && window.PART_CONFIG.prev) || null;

/* The screen whose forward click ends the component: in this unit always the last one. */
function partEndScreen() { return (typeof PART_END_SCREEN === 'number') ? PART_END_SCREEN : PART_LAST; }

/* No field ids to watch - initQuizFieldSaves() covers picking and typing instead (40-resume.js O-2 hook). */
var RESUME_INPUT_IDS = [];
var RESUME_TEXT_IDS  = [];

function _pq(n) { return QUESTIONS.find(function (x) { return x.screen === n; }) || null; }
/* An ENGINE question: a QUESTIONS entry whose markup was built on its own screen. */
function _eq(n) { var q = _pq(n); return (q && !q.custom && document.getElementById('q' + n)) ? q : null; }
function _inPartQ(q) { return inPart(q.screen); }
function _partQuestions() { return QUESTIONS.filter(function (q) { return _inPartQ(q) && quizState[q.screen]; }); }
function _qmap(n) { return (typeof XAPI_QMAP !== 'undefined' && XAPI_QMAP[n]) || null; }

/* Every '<item>/<qKey>' this component answers; with scoredOnly, only the graded items' questions. */
function _partQKeys(scoredOnly) {
  var out = [];
  var map = (typeof XAPI_QMAP !== 'undefined') ? XAPI_QMAP : {};
  Object.keys(map).forEach(function (s) {
    if (scoredOnly && !_xapiIsEval(map[s][0])) return;
    var key = map[s][0] + '/' + map[s][1];
    if (out.indexOf(key) === -1) out.push(key);
  });
  return out;
}

/* ═══════════════════ Reporting call sites ═══════════════════ */

function _optIndex(q, id) {
  var opts = q.options || [];
  for (var i = 0; i < opts.length; i++) if (opts[i].id === id) return i;
  return -1;
}
function _dnd(n) { return (typeof XAPI_DND !== 'undefined' && XAPI_DND[n]) || null; }

/* The typed spec xapiResponse() takes (20-xapi.js) - never a string joined here (air-uses-01's). A
   choice is an INDEX into the catalogue's answers (the option order is the catalogue's, asserted by
   _test/verify-metadata.js); a drag hands over indexes through XAPI_DND; a dropdown hands over
   both `pairs` (matching: blank i = answers.source[i], its value a target text) and `steps`
   (performance: the values in step order). The catalogue's questionType decides which is read.
   `canon` is given only for a CORRECT any-order dropdown: the catalogue's own correctAnswers,
   whose order is the one canonical order Kata stores. (Never q.blanks[i].correct: quizCheck's
   quizDdAlignKeys swaps the engine's key to follow the learner's order.) */
function quizAnswerSpec(q, st, canon) {
  try {
    if (q.type === 'single') return { choices: st.selected ? [_optIndex(q, st.selected)] : [] };
    if (q.type === 'multi') return { choices: (st.selectedSet || []).map(function (id) { return _optIndex(q, id); }) };
    if (q.type === 'dropdown') {
      var vals = (st.selectedSet || []).slice();
      if (canon) vals = canon.slice();
      return { pairs: vals.map(function (v, i) { return { source: i, target: v }; })
                          .filter(function (p) { return !!p.target; }),
               steps: vals.slice() };
    }
    if (q.type === 'dnd') {
      var d = _dnd(q.screen) || {}, drops = st.drops || {}, pairs = [], order = [];
      q.zones.forEach(function (_, z) {
        var t = drops[z];
        if (t === undefined || t === null) return;
        order.push(Number(t));
        if (!d.zones) return;
        var other = d.zones[z];
        pairs.push(d.tokens === 'source' ? { source: Number(t), target: other } : { source: other, target: Number(t) });
      });
      return { pairs: pairs, order: order };
    }
    return { text: JSON.stringify(st.selectedSet || st.selected || '') };
  } catch (e) { console.error('[xAPI] answer spec', q && q.screen, e); return { text: '' }; }
}

/* quizCheck(), after the verdict and BEFORE any marking, on every submit. isLast = correct ||
   attempts exhausted; the Retry gate makes attempt 2 a real second attempt. A question without
   an XAPI_QMAP entry reports nothing. */
function onQuizAnswered(screen, q, st, correct) {
  var m = _qmap(screen);
  if (!m) return;
  var isLast = correct || st.attempts >= q.maxAttempts;
  xapiAnswered(m[0], m[1], correct, isLast, quizAnswerSpec(q, st, correct ? _canonTargets(q, m) : null));
}
/* An any-order dropdown's canonical answer: the value of each catalogue correctAnswers entry, in
   catalogue order (blank i = step i / answers.source[i]): `response` for a performance question
   ({stepId, response}: 02 S10 and 05 S32 since MOE 21.12.26, Monday 13741410404 / 13741466515),
   `target` for a matching one. null for every other question, or when the catalogue does not
   carry one entry per blank - the answer is then reported as filled. */
function _canonTargets(q, m) {
  if (q.type !== 'dropdown' || !q.anyOrder) return null;
  var ca = xapiQMeta(m[0], m[1]).correctAnswers;
  if (!Array.isArray(ca) || ca.length !== q.blanks.length) return null;
  var out = ca.map(function (c) {
    var v = c ? (c.response != null ? c.response : c.target) : null;
    return (v != null) ? String(v) : null;
  });
  return out.some(function (t) { return t === null; }) ? null : out;
}
/* quizCheck()'s tail, after the last commitment on every path (§8.3, D-13). */
function onQuizCommitted(screen) { flushResumeSave(); }
/* quizOpenHint(), after its done-guard: reported once per question (the hints ledger). */
function onQuizHint(screen) {
  var m = _qmap(screen);
  if (m) xapiRequestedHint(m[0], m[1]);
}

/* An explicit result for every graded item's 'completed' (xapiItemResult, 20-xapi.js), from
   XAPI_Q_RESULTS: success = all its questions right, scaled = right / count - except an item that
   IS its component's whole promised set (06 and 07: one item, PART_PASS "2 of 3"), whose result is
   the gate's, the same as the component's (MOE Monday 13741391147, 21.12.26; proportion-01's rule). */
function _itemIsPartSet(item) {
  var pass = (typeof PART_PASS !== 'undefined') ? PART_PASS : null;
  if (!pass || !pass.sets) return false;
  var setKeys = [].concat.apply([], pass.sets);
  var own = _partQKeys(true).filter(function (k) { return k.split('/')[0] === item; });
  return own.length > 0 && setKeys.length === own.length &&
         setKeys.every(function (k) { return own.indexOf(k) !== -1; });
}
var XAPI_ITEM_RESULT = {};
Object.keys((typeof XAPI_EVAL_ITEMS !== 'undefined') ? XAPI_EVAL_ITEMS : {}).forEach(function (item) {
  XAPI_ITEM_RESULT[item] = function () {
    if (_itemIsPartSet(item)) return partResult();
    var keys = _partQKeys(true).filter(function (k) { return k.split('/')[0] === item; });
    var n = keys.filter(function (k) { return !!XAPI_Q_RESULTS[k]; }).length;
    return { success: keys.length > 0 && n === keys.length, score: { scaled: keys.length ? n / keys.length : 0 } };
  };
});

/* ═══════════════════ The end of the component ═══════════════════ */

/* The button whose click ends this component: the last screen's check button turned המשך / סיימתי
   (01 S8, 03 S26, 05 S33, 06 S40, 07 S45 are engine questions) or its own המשך (02 S17 the flip
   cards, 04 S29 the text boxes). */
function lastScreenButton() {
  var e = partEndScreen();
  if (_eq(e)) return document.getElementById('q' + e + '-check');
  return document.getElementById('s' + e + '-continue') ||
         document.querySelector('.screen[data-screen="' + e + '"] .btn-continue');
}

/* The component result, from XAPI_Q_RESULTS (the same truth the 'answered' statements carried).
   Unanswered questions count as not correct.
   • PART_PASS (the opening screen promises "K of N": 02 = 4 of 5, 03 = 3 of its first 4,
     06 / 07 = 2 of 3 parts): success = passed >= need, scaled = passed / N. A set is one promised
     question.
   • no promise: 05 = success at XAPI_PART_PASS (60 %, MOE 2026-10-08); 01 = success true with its
     score; 04 (no question) = success true, no score. */
function _setsPassed(sets) {
  return sets.filter(function (set) {
    return set.every(function (k) { return XAPI_Q_RESULTS[k] === true; });
  }).length;
}
function partResult() {
  var pass = (typeof PART_PASS !== 'undefined') ? PART_PASS : null;
  if (pass && pass.sets) {
    var passed = _setsPassed(pass.sets);
    return { success: passed >= pass.need, score: { scaled: passed / pass.sets.length } };
  }
  var keys = _partQKeys(true);
  if (!keys.length) return { success: true };
  var n = keys.filter(function (k) { return !!XAPI_Q_RESULTS[k]; }).length;
  var scaled = n / keys.length;
  var share = (typeof XAPI_PART_PASS === 'number') ? XAPI_PART_PASS : null;
  return { success: share === null ? true : scaled >= share, score: { scaled: scaled } };
}

/* ── A mid-component stop (XAPI_STOP; only 03 declares one, at S22) ──
   S18 promises "ענו נכון על 3 שאלות לפחות כדי להתקדם". Below that, the forward click off S22 (its
   check button, now המשך) ends the component there ('completed', success:false) and the two harder
   exercises (S23-S26) are not shown. FAILS OPEN: every question of every set must have a recorded result before the
   verdict counts. */
function _stop() { return (typeof XAPI_STOP !== 'undefined' && XAPI_STOP) ? XAPI_STOP : null; }
function _stopFailed() {
  var s = _stop();
  if (!s || !s.sets) return false;
  var complete = s.sets.every(function (set) {
    return set.every(function (k) { return typeof XAPI_Q_RESULTS[k] === 'boolean'; });
  });
  if (!complete) return false;
  return _setsPassed(s.sets) < s.need;
}
function stopBlocks(n) { var s = _stop(); return !!s && n === s.at && inPart(n) && _stopFailed(); }
function stopButton() {
  var s = _stop();
  if (!s) return null;
  return document.getElementById('q' + s.at + '-check') || document.getElementById('s' + s.at + '-continue');
}

/* End the component HERE, on the stop screen. Idempotent (ledger-guarded); navigates nowhere. */
function endComponentAtStop() {
  var res = partResult();
  try { xapiEndComponent(res, stopButton()); } catch (e) { console.error('[xAPI] end at stop', e); }
  try { setUnitResult(partResultKey(), 'fail'); } catch (e) { console.error('[resume] result', e); }
  flushResumeSave();
}

function partResultKey() { return 'methodica_ar_science_materials_climate_01_c' + currentPartSlug().slice(-2) + '_result'; }

/* engine.js goTo() calls this instead of hopping when n leaves [PART_FIRST, PART_LAST].
   Forward off the end screen = the learner's last click: report the component, disable the button,
   record the verdict, flush - and navigate NOWHERE (the platform owns routing, §8.12). Only a
   DEV_NAV walkthrough (?dev=1 without ?registration) goes on to the next component. */
function partExit(dir, n) {
  if (_restoring) return;
  if (dir < 0) {
    if (DEV_NAV) goToPrevPart();
    return;
  }
  var e = partEndScreen();
  if (currentScreen !== e) return;
  /* an engine question on the end screen must be answered */
  if (_eq(e) && !(quizState[e] && quizState[e].done)) return;
  var res = partResult();
  try { xapiEndComponent(res, lastScreenButton()); } catch (err) { console.error('[xAPI] end component', err); }
  try { setUnitResult(partResultKey(), res.success ? 'pass' : 'fail'); } catch (err) { console.error('[resume] result', err); }
  flushResumeSave();
  if (DEV_NAV && window.PART_CONFIG && window.PART_CONFIG.next) goToNextPart();
}

/* The keyboard is engine.js navArrow (QA 10.11.26): an arrow presses the screen's own forward / back
   control, never past an unanswered question or a locked gate; under DEV_NAV the raw walk. */

/* ═══════════════════ Resume hooks ═══════════════════
   One state document per component (40-resume.js v6): where the learner is, the verdicts, every
   engine question's state (submitted AND pending, §8.8 rule 4), and the hand-built screens' gates
   (`mc`) - in this unit a gate is state (§8.8 rule 11):
     narr  01 S1-S3 - the comic's narration was heard to its end (it opens המשך; unit.js
                      mcNarrHeard). A heard screen comes back with its whole text and המשך open.
     car   01 S4    - the carousel: the card showing and the furthest card reached (המשך opens on
                      the last card; unit.js mcCar)
     flip  02 S17   - which cards were turned (the gate; unit.js mcFlipState)
     vi    04 S29   - the two text boxes (both filled opens המשך)
   Not saved, by design: the narration's position, the mute switch, the click / scroll hints, a
   card's current face on S17 (the gate is what matters; the cards come back face up), the scroll
   positions (no scroll screen gates). */

/* What an engine question needs to come back. lastWrongSig is this unit's Retry gate (it also
   carries the submitted wrong answer, which the pending painter reads back); tgl is the side of the
   answer toggle that shows; dndHintDone keeps the drag gesture from replaying (liquid-uses-01).
   retryOk / retryVals / heldToken are NOT stored: the painters re-derive them through the engine's
   own markers. */
var RESUME_Q_FIELDS = ['attempts', 'done', 'wasCorrect', 'hintUsed', 'selected', 'selectedSet', 'lastWrongSig', 'tgl', 'drops', 'dndHintDone'];
var MC_SCREENS = { narr: [1, 2, 3], car: [4], flip: [17], vi: [29] };
function _mcHere(k) { return MC_SCREENS[k].some(function (n) { return inPart(n); }); }
function _viInputs() { return Array.prototype.slice.call(document.querySelectorAll('#s29 .mc-vi-input')); }

function _copy(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
function _pick(src, fields) {
  var o = {};
  fields.forEach(function (k) {
    if (src[k] === undefined) return;
    o[k] = (src[k] && typeof src[k] === 'object') ? _copy(src[k]) : src[k];
  });
  return o;
}

/* Saved answers are keyed by SCREEN number and a drag board by token INDEX, so moving a screen or
   removing a card would misread what is already saved. A component that did either declares
   RESUME_LAYOUT = { v, upgrade(payload) }: capturePartPayload stamps `lay: v`, and a payload with a
   lower stamp (or none) is upgraded, on a copy, before it is applied. */
function _layout() { return (typeof RESUME_LAYOUT !== 'undefined' && RESUME_LAYOUT) || null; }
function upgradePayload(st) {
  var l = _layout();
  if (!l || !st || (Number(st.lay) || 1) >= l.v) return st;
  var c = _copy(st);
  try { l.upgrade(c); } catch (e) { console.error('[resume] upgrade', e); return st; }
  c.lay = l.v;
  return c;
}

/* This component's payload. */
function capturePartPayload() {
  var qs = {};
  _partQuestions().forEach(function (q) { qs[q.screen] = _pick(quizState[q.screen], RESUME_Q_FIELDS); });
  var p = { currentScreen: currentScreen, qResults: _copy(XAPI_Q_RESULTS), q: qs };
  if (_layout()) p.lay = _layout().v;
  var mc = {};
  if (_mcHere('narr')) mc.narr = _copy(mcNarrHeard);
  if (_mcHere('car') && mcCar.s4) mc.car = { k: mcCar.s4.k || 0, seen: mcCar.s4.seen || 0 };
  if (_mcHere('flip')) mc.flip = _copy(mcFlipState.flipped);
  if (_mcHere('vi')) mc.vi = _viInputs().map(function (i) { return i.value; });
  if (Object.keys(mc).length) p.mc = mc;
  return p;
}

/* Refill an object in place - other files hold the reference. */
function _refill(target, src) {
  Object.keys(target).forEach(function (k) { delete target[k]; });
  Object.keys(src || {}).forEach(function (k) { target[k] = src[k]; });
}
function _bools(src) {
  var o = {};
  Object.keys(src || {}).forEach(function (k) { if (src[k]) o[k] = true; });
  return o;
}

/* Restores the variables. Idempotent - applyExecutionState runs it twice. Runs BEFORE goTo, so the
   entry hooks (mcNarrEnter, mcCarEnter, mcFlipEnter, mcViInput) already find the restored state and
   set their gates from it. */
function applyResumeVars(st) {
  if (!st) return;
  if (st.qResults && typeof st.qResults === 'object') {
    _refill(XAPI_Q_RESULTS, {});
    Object.keys(st.qResults).forEach(function (k) { XAPI_Q_RESULTS[k] = !!st.qResults[k]; });
  }
  var qs = st.q || {};
  Object.keys(qs).forEach(function (key) {
    var n = Number(key), q = _pq(n);
    if (!q || !_inPartQ(q) || !quizState[n]) return;
    var src = qs[key] || {};
    RESUME_Q_FIELDS.forEach(function (k) {
      if (src[k] === undefined) return;
      quizState[n][k] = (src[k] && typeof src[k] === 'object') ? _copy(src[k]) : src[k];
    });
  });
  var mc = (st.mc && typeof st.mc === 'object') ? st.mc : {};
  if (mc.narr && _mcHere('narr')) _refill(mcNarrHeard, _bools(mc.narr));
  if (mc.car && _mcHere('car')) {
    var k = Number(mc.car.k) || 0, seen = Number(mc.car.seen) || 0;
    mcCar.s4 = { k: Math.max(0, k), seen: Math.max(seen, k) };
  }
  if (mc.flip && _mcHere('flip')) _refill(mcFlipState.flipped, _bools(mc.flip));
  if (Array.isArray(mc.vi) && _mcHere('vi')) {
    _viInputs().forEach(function (inp, i) { if (typeof mc.vi[i] === 'string') inp.value = mc.vi[i]; });
  }
}

/* Nothing here lives only in the DOM once the painters have run. */
function applyResumeDom(st) { /* intentionally empty - see restoreScreenUI */ }

/* The dispatch - a branch for every stateful screen type (§8.8 rule 11). Every painter repaints
   from state, never resets it, never reports, is idempotent and safe on a clean screen. The
   hand-built screens are painted by their own entry hooks (goTo -> resetScreenState), which read
   the restored state; S29's gate is re-read here because its values arrive from the document. */
function restoreScreenUI(n) {
  if (!inPart(n)) return;
  if (n === 29) mcViInput();
  var q = _eq(n);
  if (q) paintQuestion(n, q);
}

/* ── engine questions: single, multi, dropdown, dnd (materials-uses-01's painters, the same quiz
   engine; its statement branches stay: the engine still ships that type) ── */
function _hintBtn(n) { return document.getElementById('q' + n + '-hint'); }
function _retryTitle(q, partial) {
  return q.fb ? { title: partial ? (q.fb.retryPartial || FB_PARTIAL_RETRY) : q.fb.retry, body: partial ? '' : (q.fb.retryBody || '') } : null;
}
/* the answer the last wrong check was given: [selected, selectedSet, drops, tailValue] (quizAnswerSig) */
function _lastWrong(st) {
  try { var a = JSON.parse(st.lastWrongSig); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function _ddSelects(n) { return Array.prototype.slice.call(document.querySelectorAll('#q' + n + ' .dd-select')); }
function _ddSync(n) { _ddSelects(n).forEach(function (s) { try { quizDdSync(s); } catch (e) {} }); }

/* Put the learner's own answer back on the screen with no verdict marks: the state every marker
   of the engine starts from. */
function _paintAnswer(n, q, st) {
  var sec = document.getElementById('q' + n);
  sec.classList.remove('is-solved');
  var vals = st.selectedSet || [];
  if (q.type === 'single' || q.type === 'multi') {
    var picked = q.type === 'multi' ? vals : (st.selected ? [st.selected] : []);
    sec.querySelectorAll('.scq-opt').forEach(function (o) {
      o.classList.remove('selected', 'correct', 'wrong', 'locked');
      var on = picked.indexOf(o.dataset.id) !== -1;
      if (on) o.classList.add('selected');
      o.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  } else if (q.type === 'dropdown') {
    _ddSelects(n).forEach(function (s, i) {
      s.value = vals[i] || '';
      if (!vals[i]) s.selectedIndex = 0;
      s.classList.remove('wrong', 'correct');
      s.disabled = false;
    });
    try { quizFitSelects(n); } catch (e) {}
    _ddSync(n);
  } else if (q.type === 'statement') {
    sec.querySelectorAll('.stmt-row').forEach(function (row, i) {
      row.classList.remove('wrong', 'correct');
      row.querySelectorAll('.stmt-pill').forEach(function (p) {
        p.classList.remove('correct', 'wrong');
        p.classList.toggle('selected', p.dataset.val === vals[i]);
        p.disabled = false;
      });
    });
  } else if (q.type === 'dnd') {
    st.heldToken = null;
    q.zones.forEach(function (_, i) {
      var box = document.getElementById('q' + n + '-zone-' + i);
      if (box) box.classList.remove('mark-ok', 'mark-bad');
    });
    quizDndRender(n, q);
  }
}
function _hasAnswer(q, st) {
  if (q.type === 'single') return !!st.selected;
  if (q.type === 'dnd') return Object.keys(st.drops || {}).length > 0;
  return (st.selectedSet || []).some(function (v) { return !!v; });
}
/* what live play requires before צדקתי? opens */
function _answerReady(q, st) {
  var vals = st.selectedSet || [];
  if (q.type === 'single') return !!st.selected;
  if (q.type === 'multi') return vals.length > 0;
  if (q.type === 'dnd') return Object.keys(st.drops || {}).length >= (q.minDrops || q.zones.length);
  if (q.type === 'statement') return vals.length >= q.statements.length && !vals.some(function (v) { return !v; });
  return vals.length >= q.blanks.length && !vals.some(function (v) { return !v; });
}

/* The finished look: exactly what quizCheck's correct / final-wrong branches leave, in their
   order. `partial` is read BEFORE quizMarkOutcome, as quizCheck does. */
function _paintDone(n, q, st) {
  var hb = _hintBtn(n);
  if (hb) hb.style.display = 'none';
  if (st.wasCorrect) {
    quizMarkOutcome(n, q, true);
    quizShowFeedback(n, 'correct', q.fb && q.fb.correct);
  } else {
    var partial = quizIsPartial(q, st);
    quizMarkOutcome(n, q, false);
    var fb = q.fb ? Object.assign({}, q.fb.wrong) : null;
    if (fb && partial) fb.title = q.fb.finalPartial || FB_PARTIAL_FINAL;
    quizShowFeedback(n, 'wrong', fb);
    if (q.type === 'value-input' || q.type === 'dnd' || (q.type === 'dropdown' && q.answerToggle !== false)) quizAnswerToggleAdd(n, q);
    /* §8.10 - the toggle opens on the solution, exactly as live; "my answer" is re-applied by
       pressing it once (st.tgl is kept by initQuizFieldSaves' click listener) */
    var tb = document.querySelector('#q' + n + '-feedbox .fb-answer-toggle');
    if (st.tgl === 'answer' && tb) { tb.click(); st.tgl = 'answer'; }
  }
  quizFinish(n);   // stepper, locked options, the finished button, the scroll's resolved hook
  if (q.type === 'dropdown') _ddSync(n);
}

/* The first-wrong look, or a plain pending answer. Each type keeps what live play keeps: the ✓ on
   what was right and is unchanged, the ✗ and the retry line only while nothing changed. */
function _paintPending(n, q, st) {
  var sec = document.getElementById('q' + n);
  var check = document.getElementById('q' + n + '-check');
  if (check) navLabel(check, 'هل إجابتي صحيحة؟');
  quizHideFeedback(n);
  var untouched = false;
  if (st.attempts > 0) {
    var hb = _hintBtn(n);
    if (hb && q.hintPolicy === 'after-wrong') hb.style.visibility = 'visible';
    if (st.lastWrongSig) {
      var lw = _lastWrong(st), lwSel = lw[0], lwSet = Array.isArray(lw[1]) ? lw[1] : [];
      if (q.type === 'single') {
        /* the retry took the wrong pick off: untouched while nothing is picked */
        if (!st.selected) {
          var w = lwSel ? sec.querySelector('.scq-opt[data-id="' + lwSel + '"]') : null;
          if (w) w.classList.add('wrong');
          quizShowFeedback(n, 'wrong', _retryTitle(q, false));
          untouched = true;
        }
      } else if (q.type === 'multi') {
        var picked = st.selectedSet || [];
        var kept = lwSet.filter(function (id) { return (q.correctSet || []).indexOf(id) !== -1; });
        kept.forEach(function (id) {
          if (picked.indexOf(id) === -1) return;
          var k = sec.querySelector('.scq-opt[data-id="' + id + '"]');
          if (k) k.classList.add('correct');
        });
        untouched = kept.length === picked.length && kept.every(function (id) { return picked.indexOf(id) !== -1; });
        if (untouched) {
          lwSet.forEach(function (id) {
            if (kept.indexOf(id) !== -1) return;
            var o = sec.querySelector('.scq-opt[data-id="' + id + '"]');
            if (o) o.classList.add('wrong');
          });
          quizShowFeedback(n, 'wrong', _retryTitle(q, kept.length > 0));
        }
      } else if (quizAnswerSig(st) === st.lastWrongSig) {
        /* dropdown / dnd still holding the submitted answer: the retry marks and line, through the
           engine's own marker (it also sets retryOk / retryVals for the next edit) */
        var partial = quizIsPartial(q, st);
        quizMarkRetry(n, q);
        quizShowFeedback(n, 'wrong', _retryTitle(q, partial));
        untouched = true;
      } else if (q.type === 'dropdown') {
        st.retryVals = lwSet.slice();
        st.retryOk = lwSet.map(function (v, i) { return !!q.blanks[i] && v === q.blanks[i].correct; });
        _ddSelects(n).forEach(function (s, i) { s.classList.toggle('correct', !!st.retryOk[i] && s.value === st.retryVals[i]); });
      } else if (q.type === 'dnd') {
        /* an edited board: the ✓ stays on a slot that still holds its right card */
        var board = lw[2] || {}, drops = st.drops || {};
        q.zones.forEach(function (z, i) {
          var box = document.getElementById('q' + n + '-zone-' + i);
          if (box && board[i] !== undefined && drops[i] === board[i] && quizDndZoneOk(z, board[i])) box.classList.add('mark-ok');
        });
      }
    }
  }
  if (q.type === 'dropdown') _ddSync(n);
  /* live, the check stays shut after a retry "until a new selection"; quizSetCheck adds the
     Retry gate (the same answer as the last wrong one) */
  quizSetCheck(n, untouched || !_answerReady(q, st));
}

function paintQuestion(n, q) {
  var st = quizState[n];
  if (!st || !document.getElementById('q' + n)) return;
  if (!st.done && !st.attempts && !_hasAnswer(q, st)) return;      // clean screen - leave untouched
  /* an any-order dropdown: the engine's key follows the learner's order (quizCheck does this on
     every check); a repaint from a saved state must mark against the same aligned key */
  if (q.type === 'dropdown' && q.anyOrder && st.attempts) { try { quizDdAlignKeys(q, st); } catch (e) {} }
  _paintAnswer(n, q, st);
  if (st.done) _paintDone(n, q, st);
  else _paintPending(n, q, st);
  try { quizStepperUpdate(n); } catch (e) {}
}

/* The hand-built screens' commitments (unit.js): a gate earned or a verdict given is flushed at once
   (§6.9.3, §8.3); anything else waits for the debounced save. */
function onUnitState(flush) {
  if (flush) flushResumeSave(); else scheduleResumeSave();
}

/* Every navigation repaints the target screen from state (engine.js goTo, after
   resetScreenState). Skipped while restoring - applyExecutionState paints explicitly. */
function repaintScreen(n) {
  if (_restoring) return;
  beginRepaint();
  try {
    restoreScreenUI(n);
    restoreEndedButton();
  } catch (e) { console.error('[resume] repaintScreen', e); }
  finally { endRepaint(); }
}

/* Replay a saved payload onto this component (materials-uses-01's / character-materials-02's). */
function applyExecutionState(st, screenOverride) {
  if (!st) return;
  st = upgradePayload(st);
  _restoring = true;
  var _origSend = window.sendStatement720;
  window.sendStatement720 = function () {};
  var _inRange = function (v) {
    return typeof v === 'number' && v >= PART_FIRST && v <= PART_LAST &&
      !!document.querySelector('.screen[data-screen="' + v + '"]');
  };
  try {
    applyResumeVars(st);
    var _n = _inRange(screenOverride) ? screenOverride
           : (_inRange(st.currentScreen) ? st.currentScreen : PART_FIRST);
    goTo(_n);
    applyResumeVars(st);
    applyResumeDom(st);
    restoreScreenUI(currentScreen);
    restoreEndedButton();
  } catch (e) {
    console.error('[resume] apply', e);
  } finally {
    window.sendStatement720 = _origSend;
    _restoring = false;
  }
  try { xapiSeedAnsweredFromResume(); } catch (e) {}
  xapiCurrentItem = null;
}

/* Pending answers are saved as they are made (O-2): a pick, a drop or a typed value arms the
   debounced save. Bubble phase on document, so the element's own handler has already updated its
   state. */
function initQuizFieldSaves() {
  var arm = function (e) {
    var t = e && e.target;
    if (t && t.closest && t.closest('.quiz-screen, .screen')) scheduleResumeSave();
  };
  document.addEventListener('input', arm);
  document.addEventListener('change', arm);
  document.addEventListener('click', function (e) {
    var t = e && e.target, tg = t && t.closest ? t.closest('.fb-answer-toggle') : null;
    if (tg && !resumeIsPainting()) {
      var sec = tg.closest('.quiz-screen');
      var st = sec ? quizState[Number(sec.dataset.screen)] : null;
      if (st) st.tgl = tg.dataset.mode;
    }
    arm(e);
  });
  document.addEventListener('pointerup', arm);
}
function onCustomState() { scheduleResumeSave(); }

/* The part's own boot, called once from 90-boot.js (was engine.js's DOMContentLoaded block):
   build the question screens, scale, land. */
function partBoot() {
  if (typeof quizBuildScreens === 'function') quizBuildScreens();
  scaleApp();
  /* NOT a hard goTo(0): goTo() treats n < PART_FIRST as leaving the component. */
  goTo(firstScreen());
}
