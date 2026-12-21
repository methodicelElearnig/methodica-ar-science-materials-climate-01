/* ═══════════════════ what the unit reports — methodica-ar-science-materials-climate-01 ═══════════════════
   NOT DEPLOYED. jsdom (harness.js) + the scripted learner (drive.js), through the REAL loader and the
   stub library. Every component is walked with the page's own handlers:
     right    every `answered.last` response = Kata's pattern character for character
              (_test/kata-patterns.json), success true; the multi-selects are clicked in reverse and
              the any-order dropdowns filled in the OTHER order
     retry    wrong then right: `answered` (false) then `answered.last` (true, = the pattern)
     wrong    wrong twice: `answered` then `answered.last`, both false, never the pattern
   and in every walk: the component `initialized` first and its `completed` last and once; every item
   `initialized` once and `completed` once, in catalogue order; nothing but those verbs; the component
   result from its promise; the end button shut, a second click sends nothing and moves nowhere.
   Then the gates at their edges (02: 4 / 3 of 5; 03: the stop on S22 at 2 of 4, on at 3 of 4;
   05: 2 / 1 of 3; 06, 07: 2 / 1 of 3), the hint (`requested`, once per question), Back (closes
   nothing), 04 (no `answered` at all), and a static look for an identifier declared in two files.

   Run:  NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/verify-report.js [component]
*/
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./harness');
const R = H.makeReporter('verify-report');
const { ok, eq } = R;

const DRIVE = H.readText(path.join(H.BASE, '_test', 'drive.js'));
const PATTERNS = JSON.parse(H.readText(path.join(H.BASE, '_test', 'kata-patterns.json')));
const ONLY = process.argv[2] || null;
const short = id => String(id || '').replace(/\/+$/, '').split('/').pop();
const qkeyOf = s => { const parts = String(s.opts && s.opts.questionId || '').split('/'); return parts[parts.length - 2].slice(-6) + '/' + parts[parts.length - 1]; };

/* screen -> 'NN-NNN/qN' and the gate of every component (read from the booted page) */
async function facts(c) {
  const p = H.boot(c, { search: '?slxapi=1&registration=F-' + c + '&xapiLib=../_test/xapi-720-l.js' });
  await p.ready;
  const qmap = p.json('XAPI_QMAP'), pass = p.json('(typeof PART_PASS !== "undefined") ? PART_PASS : null');
  const share = p.val('(typeof XAPI_PART_PASS === "number") ? XAPI_PART_PASS : null');
  const anyOrder = p.json('QUESTIONS.filter(function (q) { return q.anyOrder && inPart(q.screen); }).map(function (q) { return q.screen; })');
  const hintPolicy = p.json('QUESTIONS.filter(function (q) { return inPart(q.screen); }).reduce(function (o, q) { o[q.screen] = q.hintPolicy; return o; }, {})');
  p.close();
  const screens = Object.keys(qmap).map(Number).sort((a, b) => a - b);
  return { qmap, pass, share, screens, anyOrder, hintPolicy, key: n => c + '-' + qmap[n][0] + '/' + qmap[n][1], local: n => qmap[n][0] + '/' + qmap[n][1] };
}

/* The promises, stated HERE (from the opening screens and the owner's decisions of 2026-12-03) and
   never read back from the page under test - a gate changed in script.js must fail this suite:
     need / of   the first `of` mapped questions are the promised ones, `need` of them pass
     share       no promise on screen: success at this share of all the questions (MOE default)
     neither     success always */
const GATES = {
  '01': {},
  '02': { need: 4, of: 5 },
  '03': { need: 3, of: 4, stopAt: 22 },
  '04': {},
  '05': { share: 0.6 },
  '06': { need: 2, of: 3 },
  '07': { need: 2, of: 3 },
};

/* the result the component must report when exactly `rightScreens` were answered right */
function expected(c, F, rightScreens) {
  const G = GATES[c];
  if (G.need) {
    const promised = F.screens.slice(0, G.of);
    const passed = promised.filter(n => rightScreens.indexOf(n) !== -1).length;
    return { success: passed >= G.need, score: { scaled: passed / G.of } };
  }
  if (!F.screens.length) return { success: true };
  const scaled = rightScreens.length / F.screens.length;
  return { success: G.share ? scaled >= G.share : true, score: { scaled } };
}

async function walk(c, reg, plans, opts) {
  const p = H.boot(c, { search: '?slxapi=1&registration=' + reg + '&xapiLib=../_test/xapi-720-l.js' });
  await p.ready;
  p.exec(DRIVE);
  p.end = p.val('__drive.walk(' + JSON.stringify(plans || {}) + ', ' + JSON.stringify(opts || {}) + ')');
  await H.sleep(40);
  return p;
}

/* the checks every finished walk must pass */
function common(tag, c, F, p, plans, defPlan, endScreen) {
  const meta = H.metadata(c), S = p.stmts();
  const verbs = S.map(s => s.verb);
  ok(tag, 'no console error', p.errors.filter(e => !/activeElement/.test(e)).length === 0, p.errors.slice(0, 2).join(' | '));
  ok(tag, 'no response warning', p.warns.filter(w => /\[xAPI\]/.test(w)).length === 0, p.warns.slice(0, 2).join(' | '));
  ok(tag, 'the CDN library was never fetched', !p.val('window.__cdnLibFetched'));
  eq(tag, 'only the known verbs', [...new Set(verbs)].filter(v => ['initialized', 'completed', 'answered', 'answered.last', 'requested', 'requested.1'].indexOf(v) === -1), []);
  eq(tag, 'first statement: the component initialized', [S[0].verb, S[0].objectType], ['initialized', 'onlinelesson']);
  const last = S[S.length - 1];
  eq(tag, 'last statement: the component completed', [last.verb, last.objectType], ['completed', 'onlinelesson']);
  eq(tag, 'one component initialized, one completed', S.filter(s => s.objectType === 'onlinelesson').map(s => s.verb), ['initialized', 'completed']);
  eq(tag, 'the walk ends on screen ' + endScreen, p.end, endScreen);

  /* items: opened and closed once, in catalogue order, up to the item the walk ended in */
  const s2s = p.json('SCREEN_TO_SUBCONTENT');
  const items = meta.subContent.map(it => short(it.id));
  const reached = items.slice(0, items.indexOf(H.PART_DIR(c) + '-' + s2s[endScreen][0]) + 1);
  const itemS = S.filter(s => s.objectType === 'question' && (s.verb === 'initialized' || s.verb === 'completed'));
  eq(tag, 'items initialized once, in order', itemS.filter(s => s.verb === 'initialized').map(s => short(s.objectId)), reached);
  eq(tag, 'items completed once, in order', itemS.filter(s => s.verb === 'completed').map(s => short(s.objectId)), reached);
  let open = null, nested = false;
  itemS.forEach(s => { if (s.verb === 'initialized') { if (open) nested = true; open = short(s.objectId); } else { if (open !== short(s.objectId)) nested = true; open = null; } });
  ok(tag, 'an item closes before the next opens', !nested);

  /* answers */
  const rightScreens = [];
  F.screens.filter(n => n <= endScreen).forEach(n => {
    const plan = plans[n] || defPlan, key = F.key(n);
    const A = S.filter(s => /^answered/.test(s.verb) && qkeyOf(s) === key);
    const where = key + ' (' + plan + ')';
    if (plan === 'right' || plan === 'swap') {
      eq(tag, where + ': one answered.last', A.map(s => s.verb), ['answered.last']);
      if (A[0]) { eq(tag, where + ': response = Kata pattern', A[0].result.response, PATTERNS[key]); eq(tag, where + ': success', A[0].result.success, true); }
      rightScreens.push(n);
    } else if (plan === 'retry') {
      eq(tag, where + ': answered, then answered.last', A.map(s => s.verb), ['answered', 'answered.last']);
      if (A.length === 2) {
        eq(tag, where + ': first attempt false', A[0].result.success, false);
        ok(tag, where + ': the wrong response is not the pattern', A[0].result.response !== PATTERNS[key] && A[0].result.response !== '');
        eq(tag, where + ': second response = Kata pattern', A[1].result.response, PATTERNS[key]);
        eq(tag, where + ': second attempt true', A[1].result.success, true);
      }
      rightScreens.push(n);
    } else if (plan === 'wrong') {
      eq(tag, where + ': answered, then answered.last', A.map(s => s.verb), ['answered', 'answered.last']);
      ok(tag, where + ': both false, never the pattern', A.every(s => s.result.success === false && s.result.response !== PATTERNS[key] && s.result.response !== ''));
      ok(tag, where + ': the two wrong answers differ (a real second attempt)', A.length === 2 && A[0].result.response !== A[1].result.response);
    }
    A.forEach(s => {
      ok(tag, where + ': no DOM id or delimiter junk in the response', !/q\d+-|=|\s\|\s/.test(s.result.response), s.result.response);
      eq(tag, where + ': scaled follows success', s.result.score && s.result.score.scaled, s.result.success ? 1 : 0);
    });
  });
  eq(tag, 'no answered for an unmapped question', S.filter(s => /^answered/.test(s.verb)).map(qkeyOf).filter(k => F.screens.map(F.key).indexOf(k) === -1), []);

  /* the component result, from its promise */
  eq(tag, 'component result', last.result, expected(c, F, rightScreens));

  /* the end: the button shut, a second click sends nothing and moves nowhere */
  const n0 = S.length;
  const btn = p.val('(function () { var b = (typeof XAPI_STOP !== "undefined" && XAPI_STOP && currentScreen === XAPI_STOP.at && stopBlocks(currentScreen)) ? stopButton() : lastScreenButton(); var d = b.disabled; b.disabled = false; b.click(); restoreEndedButton(); return [d, b.disabled, currentScreen]; })()');
  eq(tag, 'the end button is shut, a forced second click sends nothing and stays', [btn[0], btn[1], btn[2], p.stmts().length], [true, true, endScreen, n0]);
  return rightScreens;
}

(async () => {
  const comps = H.COMPONENTS.filter(c => !ONLY || c === ONLY);
  for (const c of comps) {
    const F = await facts(c), last = H.RANGE[c][1];
    let p;

    /* right - the any-order questions filled in the other order */
    const swap = {}; F.anyOrder.forEach(n => { swap[n] = 'swap'; });
    p = await walk(c, 'R-' + c, swap, { plan: 'right' });
    common(c + ' right', c, F, p, swap, 'right', last);
    if (c === '04') eq(c + ' right', '04 sends no answered at all', p.stmts().filter(s => /^answered|^requested/.test(s.verb)).length, 0);
    p.close();

    if (!F.screens.length) continue;

    /* retry - every question wrong once, then right (an any-order one answered in key order) */
    p = await walk(c, 'T-' + c, {}, { plan: 'retry' });
    common(c + ' retry', c, F, p, {}, 'retry', last);
    p.close();

    /* wrong - every question wrong twice. 03 stops on S22. */
    p = await walk(c, 'W-' + c, {}, { plan: 'wrong' });
    common(c + ' wrong', c, F, p, {}, 'wrong', GATES[c].stopAt || last);
    p.close();

    /* the gate at its edges: exactly need right, and one fewer */
    const G = GATES[c];
    const gateSet = G.need ? F.screens.slice(0, G.of) : F.screens.slice();
    const need = G.need ? G.need : (G.share ? Math.ceil(G.share * F.screens.length - 1e-9) : null);
    if (need !== null) {
      for (const k of [need, need - 1]) {
        const plans = {}; gateSet.forEach((n, i) => { if (i >= k) plans[n] = 'wrong'; });
        p = await walk(c, 'G' + k + '-' + c, plans, { plan: 'right' });
        const endAt = (GATES[c].stopAt && k < need) ? GATES[c].stopAt : last;
        const tag = c + ' gate ' + k + '/' + gateSet.length;
        common(tag, c, F, p, plans, 'right', endAt);
        const res = p.stmts()[p.stmts().length - 1].result;
        eq(tag, 'success = ' + (k >= need), res.success, k >= need);
        /* a component whose only graded item IS the promised set (06, 07): the item's completed carries
           the gate's result too, not "all right" (MOE Monday 13741391147, 21.12.26) */
        if (G.need && H.metadata(c).subContent.filter(it => (it.questions || []).length).length === 1) {
          const ic = p.stmts().filter(s => s.objectType === 'question' && s.verb === 'completed').pop();
          eq(tag, 'the item completed = the component result', [ic && ic.result.success, ic && ic.result.score && ic.result.score.scaled],
             [res.success, res.score && res.score.scaled]);
        }
        if (c === '03' && k < need) ok(tag, 'the harder exercises were never opened (no item 005)', !p.stmts().some(s => short(s.objectId).endsWith('-005')));
        p.close();
      }
    }

    /* the hint: reported once per question, however often it is opened */
    const hs = F.screens.find(n => F.hintPolicy[n] === 'always') || F.screens.find(n => F.hintPolicy[n] === 'after-wrong');
    if (hs !== undefined) {
      /* straight to the question (a jump, as a resume would land): the walk cannot pass an unanswered one */
      p = await walk(c, 'H-' + c, {}, { plan: 'skip' });
      p.exec('goTo(' + hs + ');');
      eq(c + ' hint', 'the walk reached S' + hs + ' unanswered', [p.val('currentScreen'), p.val('quizState[' + hs + '].done')], [hs, false]);
      if (F.hintPolicy[hs] === 'after-wrong') p.exec('__drive.answer(' + hs + ', "wrong"); quizCheck(' + hs + ');');
      p.exec('quizOpenHint(' + hs + '); quizCloseHint(' + hs + '); quizOpenHint(' + hs + '); quizCloseHint(' + hs + ');');
      const req = p.stmts().filter(s => /^requested/.test(s.verb));
      eq(c + ' hint', 'one requested for S' + hs + ', whatever the number of openings', req.length, 1);
      if (req[0]) eq(c + ' hint', 'the requested names the question', qkeyOf(req[0]), F.key(hs));
      p.close();
    }

    /* Back: opens the earlier item, closes nothing */
    const mid = F.screens[F.screens.length - 1];
    p = await walk(c, 'B-' + c, {}, { plan: 'right', until: mid });
    const before = p.stmts().length, at = p.val('currentScreen');
    p.exec('goTo(currentScreen - 1); goTo(currentScreen - 1);');
    const back = p.stmts().slice(before);
    eq(c + ' back', 'two steps back from S' + at + ' send no completed', back.filter(s => s.verb === 'completed').length, 0);
    p.exec('goTo(currentScreen + 1); goTo(currentScreen + 1);');
    eq(c + ' back', 'returning forward re-answers nothing', p.stmts().slice(before).filter(s => /^answered/.test(s.verb)).length, 0);
    p.close();
  }

  /* static: no top-level identifier declared in two script files of a page (guide §3.3) */
  if (!ONLY) {
    const files = ['10-identity', '20-xapi', '40-resume', '50-loader', 'motion', 'quiz-engine', 'questions', 'unit', 'report-modal', 'engine', '70-platform', '90-boot'].map(f => 'unit-js/' + f + '.js');
    const seen = {};
    files.concat([H.PART_DIR('01') + '/script.js']).forEach(f => {
      const src = H.readText(path.join(H.BASE, f));
      for (const m of src.matchAll(/^(?:var|let|const|function)\s+([A-Za-z_$][\w$]*)/gm)) (seen[m[1]] = seen[m[1]] || new Set()).add(f);
    });
    const dup = Object.keys(seen).filter(k => seen[k].size > 1).map(k => k + ': ' + [...seen[k]].join(', '));
    eq('static', 'no identifier is declared at the top level of two files', dup, []);
    const plat = H.readText(path.join(H.BASE, 'unit-js', '70-platform.js'));
    ok('static', 'onQuizCommitted flushes', /function onQuizCommitted\(screen\) \{ flushResumeSave\(\); \}/.test(plat));
    ok('static', 'the canonical any-order answer is read from the catalogue, not from q.blanks', /function _canonTargets[\s\S]*?xapiQMeta\(m\[0\], m\[1\]\)\.correctAnswers/.test(plat) && !/anyOrder\)\s*vals\s*=\s*q\.blanks/.test(plat));
  }
  R.done();
})().catch(e => { console.error(e); process.exitCode = 2; });
