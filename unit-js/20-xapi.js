'use strict';
/* ═══════════════════ xAPI (720) — item scope + question ids ═══════════════════
   Shared by all seven components of methodica-ar-science-materials-climate-01. Definition-only; 90-boot.js drives
   startup via bootXAPI(). Ported unchanged from methodica-math-percent-07 (2026-11-11), which took the
   item scope, B-1, O-1 and the ledgers from methodica-math-percent-08, the result.response layer from
   methodica-math-percent-05 and the numeric rule from methodica-math-percent-03 a9d9900. Design:
   Documentation/reporting-and-resume/ADDING-REPORTING-AND-RESUME.md (§6 reporting, §8.2 the
   'completed' ledger).

   Per-part seams read at CALL time (each component's own script.js declares them):
     SCREEN_TO_SUBCONTENT   screen -> [item suffix, page-in-item]; null = no catalog item
     XAPI_COMP_SLUG         e.g. 'methodica-ar-science-materials-climate-01-02'
     XAPI_COMP_ID           XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/'
     XAPI_EVAL_ITEMS        items that carry a graded question IN CODE
     XAPI_ITEM_RESULT       optional; item suffix -> function returning an explicit result
     XAPI_HUB_SCREENS       optional; screens that are a HUB the learner returns to (see O-1)
   Every read is guarded with typeof, so a component that omits an optional one degrades to the
   neutral value instead of throwing inside a statement path — where the surrounding try/catch
   would swallow it and the statement would vanish silently. */

function xapiItemId(suffix){ return XAPI_COMP_ID + XAPI_COMP_SLUG + '-' + suffix + '/'; }
function _xapiTrim(u){ return String(u == null ? '' : u).replace(/\/+$/, ''); }

/* Question context. metadata/<component>.json is the single source of truth for question ids:
   look up subContent[<suffix>].questions[<qKey>] and return that questionId as-is when it is
   already absolute. Item matching is by '-NNN' suffix with trailing slashes normalised away, so
   re-syncing metadata from Kata can change the URL prefix without touching code. */
function xapiQ(suffix, qKey){
  var itemId = xapiItemId(suffix);
  var qid = null;
  try {
    var sc = (window.METADATA && window.METADATA.subContent) || [];
    for (var i = 0; i < sc.length; i++) {
      if (_xapiTrim(sc[i].id).slice(-(suffix.length + 1)) !== '-' + suffix) continue;
      var qs = sc[i].questions || [];
      for (var j = 0; j < qs.length; j++) {            // match the key, bare or in URL form
        var v = _xapiTrim(qs[j].questionId);
        if (v === qKey || v.slice(-(qKey.length + 1)) === '/' + qKey) { qid = qs[j].questionId; break; }
      }
      if (qid == null) {                               // fallback: positional, 'q3' -> index 2
        var n = parseInt(String(qKey).replace(/\D/g, ''), 10);
        if (n >= 1 && n <= qs.length) qid = qs[n - 1].questionId;
      }
      break;
    }
  } catch (e) {}
  if (qid == null) { console.warn('[xAPI] no metadata question', suffix, qKey); qid = qKey; }
  return { questionId: /^https?:\/\//.test(qid) ? qid : itemId + qid, parentId: itemId };
}

/* Per-question outcome, keyed '<item>/<q>'. Written by every answered site (outside its
   try/catch, so a reporting failure cannot corrupt the score) and read when the component
   'completed' is assembled. The library's own aggregate is an all-correct AND, which would
   report success:false for any partial pass, so a component that needs a partial score supplies
   its result explicitly. The two open questions of component 01 ('001/q1' the hook, '005/q1' the
   planning stage) are written too, and never read by a score (XAPI_OPEN, 70-platform.js). */
var XAPI_Q_RESULTS = {};
function xapiCorrectCount(){ return Object.keys(XAPI_Q_RESULTS).filter(function(k){ return XAPI_Q_RESULTS[k]; }).length; }

var xapiCurrentItem = null;

/* An explicit result for an item's 'completed', when the library's all-correct AND is wrong for
   it. Every component here builds XAPI_ITEM_RESULT from its own XAPI_EVAL_ITEMS, so every graded
   item supplies one; an item with no graded question returns null. */
function xapiItemResult(item){
  var map = (typeof XAPI_ITEM_RESULT !== 'undefined') ? XAPI_ITEM_RESULT : null;
  var f = map && map[item];
  return f ? f() : null;
}

function _xapiIsEval(item){
  return (typeof XAPI_EVAL_ITEMS !== 'undefined') && !!XAPI_EVAL_ITEMS[item];
}

/* ── Re-arm the library's per-page-load 'answered' memory after a restore ──────────────
   xapi-720-k.js gates an item's 'completed' on xapiItemAnswered[itemId], a map it fills ONLY
   from an 'answered' passing through in the SAME page load:

       if (sttmContext?.expectsAnswer && !xapiItemAnswered[_cid]) {
           console.log("[XAPI] item left unanswered — deferring 'completed': " + _cid);
           return;          // "deferring" is a DROP — there is no queue, flush or retry

   That guard is right within a session: it stops a learner who leaves a question backwards
   through goBack() from emitting a resultless 'completed' that would then block the real,
   scored one. But a resume deliberately does NOT re-send the answers it restores, so without
   the seeding below the library treats every previously answered item as unanswered and drops
   its 'completed' — while sendStatementOnce, having called the sender, marks the ledger sent.
   The lomda then never asks again, the library never retries, and the statement is lost for
   good. Verified live against Kata on 07.09.26: the ledger said sent while the library's own
   xapiCompletedObjects was still empty.

   Seeding puts the library back where it would have been had the learner never left. It emits
   nothing itself — it only unblocks the guard, and the 'completed' that follows carries the
   explicit result xapiItemResult() supplies, so nothing rides on the library's own scoring.

   Only items with a RECORDED ANSWER are seeded, so an item the learner never answered is still
   deferred and the goBack protection above is preserved.

   ⚠️ Must run after applyResumeVars (which repopulates XAPI_Q_RESULTS) and before any item
   boundary can be crossed. applyExecutionState calls it as its last act. */
function xapiSeedAnsweredFromResume(){
  if (!window.XAPI_USING_G) return;
  /* A silent no-op here would reintroduce the bug invisibly, so say so: the map is a plain
     global today, and would stop being reachable if the library moved it to const/let. */
  if (!window.xapiItemAnswered) {
    console.warn('[xAPI] xapiItemAnswered unreachable — item "completed" will be dropped after a resume');
    return;
  }
  Object.keys(XAPI_Q_RESULTS).forEach(function(k){
    var item = k.split('/')[0];
    if (item) window.xapiItemAnswered[xapiItemId(item)] = true;
  });
}

/* ── B-1 (live Kata run 2026-09-27, QA/2026-09-27/REPORT.md) ──
   The library DROPS an evaluated item's 'completed' when that item has no 'answered' in this page
   load (the "deferring" return quoted above — no queue, no retry). sendStatementOnce cannot see
   that: it marks the ledger anyway, and the real, scored 'completed' — after the learner comes
   back and answers — is then suppressed forever. Found live on the Arabic sibling
   methodica-ar-math-ratio-01, component 02: a reload onto s17 (item 003) then Back to s16 before
   answering; Kata never received 003's 'completed'. This unit shares that code path unchanged.
   So the close asks the library's own question first and, when the library would drop the
   statement, sends nothing and leaves the ledger untouched. Fallback when the map is unreachable:
   an answer recorded in XAPI_Q_RESULTS (restored by resume, same predicate as the seed above).
   Port of methodica-science-mass-weight-01 5ad764d. */
function _xapiLibWouldDrop(item) {
  if (!_xapiIsEval(item)) return false;
  var m = window.xapiItemAnswered;
  if (m) return !m[xapiItemId(item)];
  return !Object.keys(XAPI_Q_RESULTS).some(function (k) { return k.split('/')[0] === item; });
}
function _xapiCloseItem(item) {
  if (_xapiLibWouldDrop(item)) return;
  try { sendCompletedOnce('doneItems', itemLedgerKey(item), 'question', xapiItemResult(item), { objectId: xapiItemId(item), expectsAnswer: _xapiIsEval(item) }); } catch (e) {}
}

/* ── O-1 (live Kata run 2026-09-27, QA/2026-09-27/REPORT.md) ──
   An item is completed when the learner leaves it FORWARD, into a later item — or at the
   component's end (xapiFinishItems). Going Back into an earlier item re-opens that one
   ('initialized', as v2.4 requires on re-entry) but closes nothing: live, Back from s5 to s4 in
   component 01 reported item 003 completed after one of its seven screens. The item stepped
   back from stays open and closes when the learner passes it forward again; screens are gated in
   order, so every item is passed forward before the component can finish. Items are numbered
   '001', '002', … in screen order, so "earlier" is a numeric comparison.

   ── The hub exception ──
   A unit with a section menu its sections route BACK to lists that screen in XAPI_HUB_SCREENS, and
   entering it is then never backward. This unit is linear and declares none; the seam is kept so
   the file stays the family's.

   ── B-2 (QA 2026-10-02): direction is the SCREEN's ──
   Comparing items left Back onto a screen with NO item (null in SCREEN_TO_SUBCONTENT) counted as
   forward: live, 04 Back s41 → s40 closed item 001 after one of its eight questions (0.125), and
   the real close after 8/8 was then swallowed by the ledger. A move is backward when the target
   screen is lower than the screen being left; the item comparison is kept only as the fallback
   for the first call, before any screen was seen. */
var _xapiLastScreen = null;
function _xapiIsBackward(fromItem, toItem, toScreen, fromScreen) {
  if (typeof XAPI_HUB_SCREENS !== 'undefined' && XAPI_HUB_SCREENS && XAPI_HUB_SCREENS[toScreen]) return false;
  if (fromScreen != null && toScreen != null) return Number(toScreen) < Number(fromScreen);
  return !!(fromItem && toItem && Number(toItem) < Number(fromItem));
}

/* Item-level initialized/completed pairs, driven from goTo(). Paging inside one item emits
   nothing; the item closes when the learner moves forward into a screen of a later item. */
function xapiOnScreen(screen){
  /* Tracked before every early return, so the direction is right even across silenced calls. */
  var fromScreen = _xapiLastScreen;
  _xapiLastScreen = screen;
  if (!window.XAPI_USING_G || typeof sendStatement720 !== 'function') return;
  var map = (typeof SCREEN_TO_SUBCONTENT !== 'undefined') ? SCREEN_TO_SUBCONTENT[screen] : null;
  var item = map ? map[0] : null;
  if (item === xapiCurrentItem) return;
  if (xapiCurrentItem && !_xapiIsBackward(xapiCurrentItem, item, screen, fromScreen)) _xapiCloseItem(xapiCurrentItem);
  xapiCurrentItem = item;
  if (item) {
    try { sendStatement720('initialized', 'question', null, { objectId: xapiItemId(item), isEvaluationItem: _xapiIsEval(item) }); } catch (e) {}
  }
}

/* Close the last open item — called immediately before every component 'completed'. */
function xapiFinishItems(){
  if (!window.XAPI_USING_G || typeof sendStatement720 !== 'function') return;
  if (xapiCurrentItem) {
    _xapiCloseItem(xapiCurrentItem);
    /* Cleared whether or not the statement was suppressed: a latch left set would make the next
       xapiOnScreen try to close the same item all over again. */
    xapiCurrentItem = null;
  }
}

/* ═══════════════════ result.response — per the xAPI interaction-type formats ═══════════════════
   methodica-science-body-matter-01 (2026-10-19), first unit with this layer; this copy is
   methodica-math-percent-05's (mass-liquid-02's of 2026-10-26, with the MOE matching fix of 25.10).
   MOE (mail 19.10.26,
   Documentation/MOE/דיוק ביישום תקן XAPI.docx) found that the family's `response` strings did not
   match the metadata ("s18-input-1=34 | s18-input-2=34", "1:2:3", "12 | 23" — DOM ids and ad-hoc
   joins) and asked for xAPI-Data.md §4.1.6.1 / Appendix C formats. Kata's QuestionType enum IS the
   xAPI interactionType vocabulary and Kata compares `response` to the metadata's answers /
   correctAnswers, so:

     • the METADATA TEXT is the identifier. Every builder resolves what the call site hands it to
       the metadata entry and emits the metadata string byte-for-byte, in metadata order, with the
       xAPI delimiters. Never a DOM id, never click order. In this unit every call site hands an
       INDEX into answers[] / answers.source / answers.target (70-platform.js quizAnswerSpec,
       unit.js answerSpec): the option, chip and slot orders are the catalogue's, asserted by
       _test/verify-metadata.js, so no on-screen text is ever compared.
     • choice      → 'A' or 'A[,]B'           pieces from answers[], in answers order
       matching    → 'S1[.]T1[,]S2[.]T2'       the pairs the learner placed, correct ones first
       performance → 'step1[.]v1[,]step2[.]v2' one per step, in correctAnswers order (learner text)
       numeric     → '75'                      the value, normalised (xapiNumericResponse)
       fill-in / true-false / sequencing / other → plain / 'true' / 'A[,]B' / free text
     • '[,]' '[.]' '[:]' are reserved: metadata strings never contain them (the catalogue contract
       checks); learner-typed free text has them blanked; metadata-sourced pieces are never altered.
     • lookup normalisation only: NFC, collapsed whitespace, ׳ ’ ʼ → ' . An unresolvable UI text is
       warned about and emitted normalised — the statement still carries information, and
       _test/verify-report.js turns the warning into a failure.

   The library (xapi-720-l.js, answered block) passes sttmResult.response through verbatim, so the
   whole layer is unit-side. object.definition stays {id}-only (MOE examples, v2.7 p.22; the
   library drops it). The retired xapiZoneAnswer / xapiFieldsAnswer / xapiMultiAnswer (the
   'id=value | …' producers) and DOM-text builders must not come back — the harness greps for them. */

/* The metadata question object for (item suffix, qKey) — or null. Same matching as xapiQ. */
function _xapiFindQuestion(suffix, qKey) {
  try {
    var sc = (window.METADATA && window.METADATA.subContent) || [];
    for (var i = 0; i < sc.length; i++) {
      if (_xapiTrim(sc[i].id).slice(-(suffix.length + 1)) !== '-' + suffix) continue;
      var qs = sc[i].questions || [];
      for (var j = 0; j < qs.length; j++) {
        var v = _xapiTrim(qs[j].questionId);
        if (v === qKey || v.slice(-(qKey.length + 1)) === '/' + qKey) return qs[j];
      }
      var n = parseInt(String(qKey).replace(/\D/g, ''), 10);
      return (n >= 1 && n <= qs.length) ? qs[n - 1] : null;
    }
  } catch (e) {}
  return null;
}

/* performance steps as [{name, correctAnswer}]. Two metadata shapes: an explicit steps[], or the
   Kata shape (the one this unit's catalogue uses): answers null, correctAnswers
   [{stepId, response}] — the stepId is the step name, in correctAnswers order. */
function _xapiSteps(q) {
  if (q.steps) return q.steps;
  var ca = q.correctAnswers || [];
  if (!ca.length || !ca.every(function (c) { return c && c.stepId != null; })) return null;
  return ca.map(function (c) { return { name: c.stepId, correctAnswer: c.response }; });
}

/* {questionId, parentId, questionType, answers, correctAnswers, steps} — one lookup. */
function xapiQMeta(suffix, qKey) {
  var ids = xapiQ(suffix, qKey), q = _xapiFindQuestion(suffix, qKey) || {};
  return { questionId: ids.questionId, parentId: ids.parentId,
           questionType: q.questionType || null,
           answers: q.answers == null ? null : q.answers,
           correctAnswers: q.correctAnswers || null,
           steps: _xapiSteps(q) };
}

var XAPI_SEP_LIST = '[,]', XAPI_SEP_PAIR = '[.]';
var _XAPI_DELIMS = /\[,\]|\[\.\]|\[:\]/g;

/* Arabic twin: the invisible bidi marks (ALM, ZWSP..RLM, embeddings, isolates, BOM) never reach a
   response (guide 6.3c rule 5, as methodica-ar-science-gas-uses-01). The apostrophe class is
   written as \u escapes: no Hebrew characters in the Arabic package. */
var _XAPI_BIDI = /[\u061C\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
function _xapiNorm(s) {
  s = String(s == null ? '' : s);
  if (s.normalize) s = s.normalize('NFC');
  return s.replace(_XAPI_BIDI, '').replace(/[\u05F3\u2019\u02BC]/g, "'").replace(/\s+/g, ' ').trim();
}
/* learner-typed text: the delimiters cannot be escaped in xAPI, so they are blanked */
function _xapiFree(s) { return _xapiNorm(s).replace(_XAPI_DELIMS, ' ').replace(/\s+/g, ' ').trim(); }

/* Resolve one UI value to the metadata entry it names. pool = array of metadata strings.
   value: a string (matched by _xapiNorm) or a number (index into the pool).
   Returns {text, idx} — text is the METADATA string, byte for byte, when found. */
function _xapiPick(value, pool, item, qKey, where) {
  pool = pool || [];
  if (typeof value === 'number') {
    if (pool[value] != null) return { text: String(pool[value]), idx: value };
    console.warn('[xAPI] response: index ' + value + ' outside metadata ' + where, item, qKey);
    return { text: '', idx: 1e9 };
  }
  var n = _xapiNorm(value);
  for (var i = 0; i < pool.length; i++) if (_xapiNorm(pool[i]) === n) return { text: String(pool[i]), idx: i };
  if (n !== '') console.warn('[xAPI] response: "' + n + '" not in metadata ' + where, item, qKey);
  return { text: n, idx: 1e9 };
}

/* choice: selected → [text | index]; emitted in answers order, whatever the click order */
function xapiChoiceResponse(item, qKey, selected) {
  var m = xapiQMeta(item, qKey), pool = Array.isArray(m.answers) ? m.answers : [];
  var picks = (selected || []).map(function (v) { return _xapiPick(v, pool, item, qKey, 'answers'); });
  picks.sort(function (a, b) { return a.idx - b.idx; });
  var texts = picks.map(function (p) { return p.text; }).filter(function (t) { return t !== ''; });
  return { response: texts.join(XAPI_SEP_LIST), readable: texts.join(', ') };
}

/* matching: pairs → [{source, target}] (strings or indexes). Only the pairs the learner PLACED are
   emitted — a source left unmatched is not reported at all (MOE QA 2026-10-25). Order: the pairs
   that are in correctAnswers first, in correctAnswers order — the order Kata builds
   correctXapiResponsesPattern in, so a right answer is byte-identical to it — then the wrong
   pairs in answers.source, answers.target order. One entry per placed pair (a source may be right
   for two targets). */
function xapiMatchingResponse(item, qKey, pairs) {
  var m = xapiQMeta(item, qKey);
  var src = (m.answers && m.answers.source) || [], tgt = (m.answers && m.answers.target) || [];
  var placed = [];   // [{s: {text, idx}, t: {text, idx}}]
  (pairs || []).forEach(function (p) {
    var s = _xapiPick(p.source, src, item, qKey, 'answers.source');
    var t = _xapiPick(p.target, tgt, item, qKey, 'answers.target');
    /* direction guard: the call site handed us the pair target-first */
    if (s.idx === 1e9 && t.idx === 1e9) {
      var s2 = _xapiPick(p.target, src, item, qKey, 'answers.source'), t2 = _xapiPick(p.source, tgt, item, qKey, 'answers.target');
      if (s2.idx !== 1e9 && t2.idx !== 1e9) { console.warn('[xAPI] matching pair reversed — swapped', item, qKey); s = s2; t = t2; }
    }
    if (s.text !== '') placed.push({ s: s, t: t });   // an empty slot / an unplaced card is not a pair
  });
  /* rank = position in correctAnswers (each entry claimed once); wrong pairs rank after every right one */
  var ca = Array.isArray(m.correctAnswers) ? m.correctAnswers : [], claimed = {};
  placed.forEach(function (p) {
    p.rank = 1e9;
    for (var j = 0; j < ca.length; j++) {
      if (claimed[j] || !ca[j] || String(ca[j].source) !== p.s.text || String(ca[j].target) !== p.t.text) continue;
      claimed[j] = true; p.rank = j; break;
    }
  });
  placed.sort(function (a, b) { return (a.rank - b.rank) || (a.s.idx - b.s.idx) || (a.t.idx - b.t.idx); });
  var out = [], readable = [];
  placed.forEach(function (p) { out.push(p.s.text + XAPI_SEP_PAIR + p.t.text); readable.push((p.s.text || '—') + ' → ' + (p.t.text || '—')); });
  return { response: out.join(XAPI_SEP_LIST), readable: readable.join(' | ') };
}

/* performance: values → { <step name>: text } or [text, …] in steps order */
function xapiPerformanceResponse(item, qKey, values) {
  var m = xapiQMeta(item, qKey), steps = m.steps || [];
  if (!steps.length) console.warn('[xAPI] performance: no steps[] / correctAnswers[].stepId in metadata', item, qKey);
  var out = [], readable = [];
  steps.forEach(function (st, i) {
    var name = String(st.name == null ? i + 1 : st.name);
    var v = values == null ? '' : (Array.isArray(values) ? values[i] : (values[name] != null ? values[name] : values[i]));
    out.push(name + XAPI_SEP_PAIR + _xapiFree(v)); readable.push(name + ': ' + (_xapiFree(v) || '—'));
  });
  return { response: out.join(XAPI_SEP_LIST), readable: readable.join(' | ') };
}

function xapiFillInResponse(item, qKey, values) {
  var vs = (Array.isArray(values) ? values : [values]).map(_xapiFree);
  return { response: vs.join(XAPI_SEP_LIST), readable: vs.join(' | ') };
}
/* numeric: the value through the SAME normaliser the grading uses (quizNum, quiz-engine.js —
   decision 10.11.26), so `success` and `response` cannot disagree: "150.0" → 150, "112.50" → 112.5,
   a decimal comma → a point. One exception, percent-03's (a9d9900, 2026-11-08): a thousands-grouped
   integer ("5,200") goes out AS TYPED — the catalogue lists both "5200" and "5,200" as right
   answers, so each spelling of a right answer equals a catalogue pattern character for character. */
function xapiNumericResponse(item, qKey, value) {
  var t = String(value == null ? '' : value).trim();
  if (/^\d{1,3}(,\d{3})+$/.test(t)) return { response: t, readable: t };
  var s = (typeof quizNum === 'function') ? quizNum(t) : t;
  if (!/^\d+(\.\d+)?$/.test(s)) s = _xapiFree(value);
  return { response: s, readable: s };
}
function xapiTrueFalseResponse(item, qKey, value) {
  var s = (value === true || value === 'true') ? 'true' : 'false';
  return { response: s, readable: s };
}
function xapiSequencingResponse(item, qKey, ordered) {
  var m = xapiQMeta(item, qKey), pool = Array.isArray(m.answers) ? m.answers : [];
  var texts = (ordered || []).map(function (v) { return _xapiPick(v, pool, item, qKey, 'answers').text; });
  return { response: texts.join(XAPI_SEP_LIST), readable: texts.join(' > ') };
}
function xapiOtherResponse(item, qKey, text) {
  var s = _xapiFree(text);
  return { response: s, readable: s };
}
function _xapiNoShape(item, qKey, want) {
  console.warn('[xAPI] response: metadata type needs "' + want + '" but the call site passed none', item, qKey);
  return [];
}

/* Dispatcher. spec = string | { type?, choices | pairs | steps | values | value | order | text }.
   The METADATA type governs (Kata reads the metadata); spec.type is only a cross-check. */
function xapiResponse(item, qKey, spec) {
  var m = xapiQMeta(item, qKey), type = m.questionType;
  if (typeof spec === 'string' || spec == null) spec = { text: spec == null ? '' : spec };
  if (spec.type && type && spec.type !== type)
    console.warn('[xAPI] response: call site says "' + spec.type + '", metadata says "' + type + '"', item, qKey);
  if (!type) { type = spec.type || 'other'; console.warn('[xAPI] response: no questionType in metadata, using "' + type + '"', item, qKey); }
  try {
    switch (type) {
      case 'choice':      return xapiChoiceResponse(item, qKey, spec.choices != null ? spec.choices : [spec.text]);
      case 'matching':    return xapiMatchingResponse(item, qKey, spec.pairs || _xapiNoShape(item, qKey, 'pairs'));
      case 'performance': return xapiPerformanceResponse(item, qKey, spec.steps != null ? spec.steps : spec.values);
      case 'fill-in':     return xapiFillInResponse(item, qKey, spec.values != null ? spec.values : spec.text);
      case 'numeric':     return xapiNumericResponse(item, qKey, spec.value != null ? spec.value : spec.text);
      case 'true-false':  return xapiTrueFalseResponse(item, qKey, spec.value != null ? spec.value : spec.text);
      case 'sequencing':  return xapiSequencingResponse(item, qKey, spec.order || spec.choices);
      default:            return xapiOtherResponse(item, qKey, spec.text != null ? spec.text : JSON.stringify(spec));
    }
  } catch (e) {
    console.error('[xAPI] response formatting failed', item, qKey, e);
    return { response: _xapiFree(spec.text), readable: _xapiFree(spec.text) };
  }
}

/* Report one graded answer.
     item      the item suffix, e.g. '005'
     qKey      the question key, e.g. 'q1'
     correct   whether the answer is correct
     isLast    whether this is the final answer to the question (correct, or attempts exhausted).
               Only 'answered.last' enters the component score denominator.
     answer    spec object for xapiResponse ({choices} | {pairs} | {steps} | {value} …), or a
               plain string for a single-value type.
   ⚠️ The write to XAPI_Q_RESULTS happens BEFORE the try/catch and outside it: a reporting failure
   must not be able to corrupt the score. */
function xapiAnswered(item, qKey, correct, isLast, answer) {
  XAPI_Q_RESULTS[item + '/' + qKey] = !!correct;
  if (!window.XAPI_USING_G || typeof sendStatement720 !== 'function') return;
  try {
    var r = xapiResponse(item, qKey, answer);
    sendStatement720(isLast ? 'answered.last' : 'answered', 'question',
      { success: !!correct,
        score: { scaled: correct ? 1 : 0 },
        response: r.response,
        extensions: { student_answer: [r.readable] } },   /* fallback for library letters < k */
      xapiQ(item, qKey));
  } catch (e) { console.error('[xAPI] answered ' + item + '/' + qKey, e); }
}

/* The (item/qKey) pairs already reported with 'requested.1' during THIS page load. Same key
   xapiAnswered uses for XAPI_Q_RESULTS. */
var XAPI_HINTS_SENT = {};

/* A hint request. ⚠️ Place only in the branch where the hint is actually being OPENED. Hints here
   are overlays whose `hidden` is toggled, and calling this on the toggle would report a second
   request on every close.

   ── Dedupe: once per question ──
   Opening alone is not enough. The hint overlay closes with its button and with Escape and both
   leave the hint button live (quizOpenHint reopens as often as the learner wants, producer
   07.09), so a learner who opened a hint twice would report 'requested.1' twice.

   ── Scope: the whole unit attempt ──
   XAPI_HINTS_SENT alone is cleared on reload, which used to mean a learner who refreshed and
   reopened the same hint reported 'requested.1' a second time. Every cross-part 'חזרה' is also a
   fresh page load, so this happened in normal use and not only on a manual refresh. The keys now
   live in the state document too, under `hints`, through the same sendStatementOnce the
   'completed' ledger uses — so they survive a reload, a cross-part hop and a tab close.
   XAPI_HINTS_SENT stays in front of it as the in-memory fast path, so a repeat click costs no
   document read.

   Two orderings matter:
   - The memory latch is set only when sendStatementOnce reports the key SETTLED. While a restore
     is in flight it returns false and sends nothing, so latching there would swallow the
     learner's first real hint of the session.
   - Both latches sit after the XAPI_USING_G guard, so neither records a statement that never
     left. */
function xapiRequestedHint(item, qKey){
  var _k = item + '/' + qKey;
  if (XAPI_HINTS_SENT[_k]) return;
  if (!window.XAPI_USING_G || typeof sendStatement720 !== 'function') return;
  try {
    if (typeof sendStatementOnce === 'function') {
      /* Fails OPEN: with no document alreadySent() is false, so the hint is still reported. */
      if (sendStatementOnce('hints', _k, 'requested.1', 'question', null, xapiQ(item, qKey))) {
        XAPI_HINTS_SENT[_k] = true;
      }
      return;
    }
    sendStatement720('requested.1', 'question', null, xapiQ(item, qKey));
    XAPI_HINTS_SENT[_k] = true;
  } catch (e) { console.error('[xAPI] requested ' + _k, e); }
}

/* The component 'completed'. Closes the open item first, then reports through the ledger.
   ⚠️ Must be called on failure paths too. A component the learner did not pass still has to be
   reported, otherwise their whole attempt goes unrecorded — routing a failing learner is the
   platform's job, via the component's recommendedAfterFail (guide §6.5). */
function xapiCompleteComponent(result){
  try { xapiFinishItems(); } catch (e) {}
  try {
    sendCompletedOnce('done', currentPartSlug(), 'onlinelesson', result || null);
  } catch (e) { console.error('[xAPI] completed component', e); }
}

/* The last screen's button: report the component, then stop. Kata removes the component on
   'completed' (v2.7 p.23) and routes on it; outside Kata the disabled button is the only sign the
   click landed. partExit() in 70-platform.js ends here — the hop that used to follow lives on
   only under DEV_NAV (10-identity.js). There is no unit-level statement any more
   (the xapiCompleteUnit that stood here until 2026-09-16): v2.5/v2.7 define object as item or
   component only, and the platform derives unit state itself. */
function xapiEndComponent(result, btn){
  xapiCompleteComponent(result);
  if (btn) { btn.disabled = true; btn.setAttribute('aria-disabled', 'true'); }
}

/* The ended look, re-applied (QA/2026-09-20 D-8). xapiEndComponent disables the button once, at
   the click; a reload, or stepping back and forward onto the last screen, repaints it, and the
   painters relabel it שנמשיך? and ENABLE it. The done ledger already swallowed the duplicate
   'completed' such a click would send, so this was never a data problem, but the screen said the
   work was not recorded. The ledger is the authority here too: disabled only once this
   component's 'completed' is recorded in the state document, never merely because the learner
   is on the last screen. repaintScreen / applyExecutionState (70-platform.js) call it after every
   repaint. */
function restoreEndedButton() {
  /* The stop screen (XAPI_STOP, 70-platform.js) is a second, earlier end: re-disable its button only
     when the stop holds AND the 'completed' is in the ledger — answered-but-not-clicked comes back
     LIVE, so the click still stops and reports. */
  if (typeof stopBlocks === 'function' && typeof XAPI_STOP !== 'undefined' && XAPI_STOP && currentScreen === XAPI_STOP.at) {
    if (!stopBlocks(currentScreen) || !alreadySent('done', currentPartSlug())) return;
    var sb = stopButton();
    if (sb) { sb.disabled = true; sb.setAttribute('aria-disabled', 'true'); }
    return;
  }
  if (currentScreen !== partEndScreen()) return;
  if (!alreadySent('done', currentPartSlug())) return;
  var btn = typeof lastScreenButton === 'function' ? lastScreenButton() : null;
  if (btn) { btn.disabled = true; btn.setAttribute('aria-disabled', 'true'); }
}


/* ── YouTube: onStateChange of the IFrame Player API (guide §6.9.2; methodica-math-percent-05) ──
   One flag per PLAYER instance: __xapiPlaying = "a 'played' is open, not yet closed by 'paused'".
   'played' goes out only while the flag is off, 'paused' only while it is on, so the first
   'played' of every viewing is sent, an orphan 'paused' is impossible, and a seek
   (BUFFERING -> PLAYING while playing) is silent. ENDED re-arms the flag and reports nothing.
   The caller passes the item suffix (s37 -> '004'); see 70-platform.js ytWirePlayers. */
function xapiYouTubeState(e, item) {
  if (!window.XAPI_USING_G || typeof sendStatement720 !== 'function') return;
  if (!item) { console.warn('[xAPI] youtube state with no item suffix -- not reporting'); return; }
  var p = e && e.target;
  if (!p) return;
  var t = (typeof p.getCurrentTime === 'function') ? p.getCurrentTime() : undefined;
  var ctx = { time: t, objectId: xapiItemId(item) };
  if (e.data === YT.PlayerState.PLAYING) {
    if (p.__xapiPlaying) return;          // a seek mid-play - already open
    p.__xapiPlaying = true;
    try { sendStatement720('played', 'question', null, ctx); } catch (_) {}
  } else if (e.data === YT.PlayerState.PAUSED) {
    if (!p.__xapiPlaying) return;         // nothing open - never send an orphan
    p.__xapiPlaying = false;
    try { sendStatement720('paused', 'question', null, ctx); } catch (_) {}
  } else if (e.data === YT.PlayerState.ENDED) {
    p.__xapiPlaying = false;              // re-arm for a replay; ENDED itself is not reported
  }
}

/* ═══════════════════ Video: played / paused ═══════════════════
   objectId is the ITEM (15.09.26, test team): the library builds object.id from
   sttmContext.objectId and ignores questionId for these two verbs, so without it the component id
   was sent (720-common-lib/_test/video-object-id.js). ⚠️ MOE's "דוגמאות XAPI" §6/§7 show a
   component id; written confirmation is still open (Documentation/MOE/NOTE-TO-MOE-played-paused-object-id.md).

   ── HTML5 <video>: opt-in only ──
   Only video[data-xapi-report="NNN"] is wired. Every <video> in this unit is a decorative
   autoplay/loop/muted companion clip and carries no attribute, so none reports. Two rules bind anything ever opted in:
     - never opt in a `loop` video — every iteration would report a 'played';
     - never load() / swap src on a reported video while it plays — the 'pause' that fires is not
       the learner's ('emptied' guards the common ordering).
   State machine from methodica-science-mass-weight-01 (port 1 of the guide, §0 / §6.9.2) instead
   of the pausedOnce latch, which swallowed the first 'played' of every viewing (MOE, 17.09.26). */
function xapiWireVideos() {
  if (!window.XAPI_USING_G || typeof sendStatement720 !== 'function') return;
  document.querySelectorAll('video[data-xapi-report]').forEach(function (v) {
    if (v.__xapiWired) return; v.__xapiWired = true;
    var item = v.getAttribute('data-xapi-report');
    var ctx  = { objectId: xapiItemId(item) };   // the ITEM this video belongs to
    var playing   = false;  // a 'played' is open, not yet closed by a 'paused'
    var reloading = false;  // a load()/src swap is in flight: its 'pause' is not the learner
    function send(verb) {
      try { sendStatement720(verb, 'question', null, Object.assign({ time: v.currentTime }, ctx)); } catch (e) {}
    }
    v.addEventListener('emptied', function () { reloading = true; });
    v.addEventListener('play', function () {
      reloading = false;
      if (playing) return;                           // already open: nothing started
      playing = true;
      send('played');
    });
    v.addEventListener('pause', function () {
      if (!playing) return;                          // nothing open -> an orphan is impossible
      playing = false;
      if (v.ended) return;                           // end of clip, not a learner pause
      if (reloading || v.readyState === 0) return;   // load()/src swap, not a learner pause
      send('paused');
    });
    v.addEventListener('ended', function () { playing = false; });
  });
}
