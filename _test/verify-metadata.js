/* ═══════════════════ the catalogue contract — methodica-ar-science-materials-climate-01 ═══════════════════
   NOT DEPLOYED. jsdom (harness.js). The code's map onto the catalogue (metadata/, which must equal Kata):
     ids        METADATA.id = XAPI_COMP_ID, learningUnitId = XAPI_UNIT_ID, the unit file's id
     screens    SCREEN_TO_SUBCONTENT has exactly the component's screens; every item has screens, in
                item order, its pages 1..k; the item's own "מסך N" count (informationToBot) = k
     questions  every catalogue question is mapped by exactly one XAPI_QMAP entry, on a screen of its
                item that holds an engine question; XAPI_EVAL_ITEMS = the items with questions
     orders     the code hands over INDEXES, so its orders must be the catalogue's: options = answers;
                a dropdown's pool = answers.target and its blanks = answers.source (matching) or the
                steps (performance); a drag's tokens = answers.source / answers (sequencing), and
                XAPI_DND sends every zone to a real target
     keys       the engine's right answer, put through the response layer, = Kata's pattern
                (_test/kata-patterns.json), for all 24 questions - without driving the page
     any-order  an any-order dropdown's catalogue key lists one pair per blank (the canonical order)
     gates      PART_PASS / XAPI_STOP name mapped questions; the opening screen states the same number
     text       no catalogue string carries a reserved delimiter ([,] [.] [:])

   Run:  NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/verify-metadata.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./harness');
const R = H.makeReporter('verify-metadata');
const { ok, eq } = R;

const PATTERNS = JSON.parse(H.readText(path.join(H.BASE, '_test', 'kata-patterns.json')));
const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const suffix = id => String(id).replace(/\/+$/, '').slice(-3);
/* the number each opening screen promises, read from the markup: [component, screen, need] */
const PROMISE = { '02': [9, 4], '03': [18, 3], '06': [34, 2], '07': [41, 2] };

(async () => {
  const unit = H.unitMetadata();
  eq('ids', 'the unit file id is the bare slug', unit.id, H.UNIT);
  let allQ = 0;
  const seenPatternKeys = [];

  for (const c of H.COMPONENTS) {
    const meta = H.metadata(c);
    const p = H.boot(c);
    await p.ready;
    const tag = c;
    eq(tag, 'METADATA.id = XAPI_COMP_ID', p.val('window.METADATA.id'), p.val('XAPI_COMP_ID'));
    eq(tag, 'metadata id = the file', meta.id, p.val('XAPI_COMP_ID'));
    eq(tag, 'learningUnitId = XAPI_UNIT_ID', meta.learningUnitId, p.val('window.XAPI_UNIT_ID'));

    /* screens */
    const s2s = p.json('SCREEN_TO_SUBCONTENT'), [a, b] = H.RANGE[c];
    const want = []; for (let n = a; n <= b; n++) want.push(String(n));
    eq(tag, 'SCREEN_TO_SUBCONTENT keys = the component range', Object.keys(s2s).sort((x, y) => x - y), want);
    eq(tag, 'PART_CONFIG = the range', [p.val('PART_CONFIG.start'), p.val('PART_CONFIG.end')], [a, b]);
    const items = meta.subContent.map(it => suffix(it.id));
    const order = []; want.forEach(n => { if (order[order.length - 1] !== s2s[n][0]) order.push(s2s[n][0]); });
    eq(tag, 'the screens walk the items in catalogue order, each item once', order, items);
    meta.subContent.forEach(it => {
      const sfx = suffix(it.id);
      const pages = want.filter(n => s2s[n][0] === sfx).map(n => s2s[n][1]);
      eq(tag, 'item ' + sfx + ': pages 1..k', pages, pages.map((_, i) => i + 1));
      const named = new Set([...String(it.informationToBot || '').matchAll(/מסך\s*(\d+)/g)].map(m => m[1])).size;
      if (named) eq(tag, 'item ' + sfx + ': screens = the "מסך N" count of its informationToBot', pages.length, named);
      else eq(tag, 'item ' + sfx + ': one screen (its informationToBot names none)', pages.length, 1);
    });

    /* questions */
    const qmap = p.json('XAPI_QMAP'), dnd = p.json('(typeof XAPI_DND !== "undefined") ? XAPI_DND : {}');
    const metaQ = {};
    meta.subContent.forEach(it => (it.questions || []).forEach((q, i) => { metaQ[suffix(it.id) + '/q' + (i + 1)] = q; }));
    allQ += Object.keys(metaQ).length;
    const mapped = Object.keys(qmap).map(n => qmap[n][0] + '/' + qmap[n][1]);
    eq(tag, 'every catalogue question is mapped exactly once', mapped.slice().sort(), Object.keys(metaQ).sort());
    eq(tag, 'XAPI_EVAL_ITEMS = the items with questions', Object.keys(p.json('XAPI_EVAL_ITEMS')).sort(),
       [...new Set(Object.keys(metaQ).map(k => k.split('/')[0]))].sort());

    for (const n of Object.keys(qmap)) {
      const key = qmap[n][0] + '/' + qmap[n][1], mq = metaQ[key], where = c + '-' + key + ' (S' + n + ')';
      if (!ok(tag, where + ' exists in the catalogue', !!mq)) continue;
      eq(tag, where + ': on a screen of its item', s2s[n] && s2s[n][0], qmap[n][0]);
      ok(tag, where + ': questionId ends with its key', String(mq.questionId).endsWith('/' + qmap[n][1]));
      const q = p.json('QUESTIONS.find(function (x) { return x.screen === ' + n + '; })');
      if (!ok(tag, where + ': an engine question', !!q && p.val('!!document.getElementById("q' + n + '")'))) continue;
      seenPatternKeys.push(c + '-' + key);

      /* orders */
      if (q.type === 'single' || q.type === 'multi') {
        eq(tag, where + ': type choice', mq.questionType, 'choice');
        eq(tag, where + ': options = answers, in order', q.options.map(o => strip(o.html)), mq.answers);
        const key2 = (q.type === 'single' ? [q.correct] : q.correctSet).map(id => mq.answers[q.options.findIndex(o => o.id === id)]);
        eq(tag, where + ': the engine key = correctAnswers', key2.slice().sort(), mq.correctAnswers.slice().sort());
      } else if (q.type === 'dropdown' && mq.questionType === 'matching') {
        eq(tag, where + ': one blank per source', q.blanks.length, mq.answers.source.length);
        q.blanks.forEach((bl, i) => eq(tag, where + ': blank ' + (i + 1) + ' pool = answers.target', bl.pool, mq.answers.target));
        eq(tag, where + ': correctAnswers = one pair per blank, in source order', mq.correctAnswers.map(x => x.source), mq.answers.source);
        if (q.anyOrder) {
          /* the catalogue's canonical key must be ONE of the fills the engine accepts */
          const canon = mq.correctAnswers.map(x => x.target);
          const sameSets = q.anyOrder.every(g => JSON.stringify(g.map(i => canon[i]).sort()) === JSON.stringify(g.map(i => q.blanks[i].correct).sort()));
          const fixed = q.blanks.every((bl, i) => q.anyOrder.some(g => g.indexOf(i) !== -1) || bl.correct === canon[i]);
          ok(tag, where + ': the canonical key is a fill the engine accepts (any-order groups)', sameSets && fixed);
        } else {
          eq(tag, where + ': the engine key = correctAnswers', q.blanks.map(bl => bl.correct), mq.correctAnswers.map(x => x.target));
        }
      } else if (q.type === 'dropdown' && mq.questionType === 'performance') {
        eq(tag, where + ': answers null (Kata performance shape)', mq.answers, null);
        eq(tag, where + ': one blank per step', q.blanks.length, mq.correctAnswers.length);
        q.blanks.forEach((bl, i) => ok(tag, where + ': blank ' + (i + 1) + ' pool holds its step response', bl.pool.indexOf(mq.correctAnswers[i].response) !== -1));
        if (q.anyOrder) {
          /* the catalogue's canonical key must be ONE of the fills the engine accepts (02 S10, 05 S32) */
          const canon = mq.correctAnswers.map(x => x.response);
          const sameSets = q.anyOrder.every(g => JSON.stringify(g.map(i => canon[i]).sort()) === JSON.stringify(g.map(i => q.blanks[i].correct).sort()));
          const fixed = q.blanks.every((bl, i) => q.anyOrder.some(g => g.indexOf(i) !== -1) || bl.correct === canon[i]);
          ok(tag, where + ': the canonical key is a fill the engine accepts (any-order groups)', sameSets && fixed);
        } else {
          eq(tag, where + ': the engine key = the step responses', q.blanks.map(bl => bl.correct), mq.correctAnswers.map(x => x.response));
        }
      } else if (q.type === 'dnd' && mq.questionType === 'sequencing') {
        eq(tag, where + ': tokens = answers, in order', q.tokens.map(t => strip(t.html || t.text || t.label || t)), mq.answers);
        eq(tag, where + ': the engine key = correctAnswers', q.zones.map(z => mq.answers[z.correct]), mq.correctAnswers);
        ok(tag, where + ': a sequencing drag has no XAPI_DND entry', !dnd[n]);
      } else if (q.type === 'dnd' && mq.questionType === 'matching') {
        eq(tag, where + ': tokens = answers.source, in order', q.tokens.map(t => strip(t.html || t.text || t.label || t)), mq.answers.source);
        const d = dnd[n];
        if (ok(tag, where + ': an XAPI_DND entry, tokens = source, one target per zone',
               !!d && d.tokens === 'source' && Array.isArray(d.zones) && d.zones.length === q.zones.length)) {
          ok(tag, where + ': every zone names a real target', d.zones.every(t => mq.answers.target[t] !== undefined));
          const pairs = [];
          q.zones.forEach((z, zi) => (z.accept || [z.correct]).forEach(t => pairs.push(mq.answers.source[t] + ' > ' + mq.answers.target[d.zones[zi]])));
          eq(tag, where + ': the engine key through XAPI_DND = correctAnswers',
             [...new Set(pairs)].sort(), mq.correctAnswers.map(x => x.source + ' > ' + x.target).sort());
        }
      } else {
        ok(tag, where + ': a known engine / catalogue type pair', false, q.type + ' / ' + mq.questionType);
      }

      /* keys: the right answer through the response layer = Kata's pattern */
      const right = p.val(
        '(function () { var q = QUESTIONS.find(function (x) { return x.screen === ' + n + '; }), m = XAPI_QMAP[' + n + '];' +
        ' var st = { selected: null, selectedSet: [], drops: {} };' +
        ' if (q.type === "single") st.selected = q.correct;' +
        ' else if (q.type === "multi") st.selectedSet = q.correctSet.slice().reverse();' +
        ' else if (q.type === "dropdown") st.selectedSet = q.blanks.map(function (b) { return b.correct; });' +
        ' else { var used = {}; q.zones.forEach(function (z, i) { var t = z.accept ? z.accept.filter(function (x) { return !used[x]; })[0] : z.correct; used[t] = true; st.drops[i] = t; }); }' +
        ' return xapiResponse(m[0], m[1], quizAnswerSpec(q, st, _canonTargets(q, m))).response; })()');
      eq(tag, where + ': the right answer through the response layer = Kata pattern', right, PATTERNS[c + '-' + key]);
    }

    /* gates */
    const pass = p.json('(typeof PART_PASS !== "undefined") ? PART_PASS : null');
    if (pass) {
      ok(tag, 'PART_PASS names mapped questions', pass.sets.every(set => set.every(k => mapped.indexOf(k) !== -1)));
      ok(tag, 'PART_PASS.need is within its sets', pass.need >= 1 && pass.need <= pass.sets.length);
    }
    if (PROMISE[c]) {
      const [scr, need] = PROMISE[c];
      const text = strip(p.val('document.querySelector(\'.screen[data-screen="' + scr + '"]\').textContent'));
      ok(tag, 'the opening screen S' + scr + ' states the gate number ' + need, new RegExp('(^|\\D)' + need + '(\\D|$)').test(text) && /לפחות|على الأقل/.test(text), text.slice(0, 120));
      eq(tag, 'PART_PASS.need = the promise', pass && pass.need, need);
    } else {
      ok(tag, 'no promised gate: PART_PASS is null', pass === null);
    }
    const stop = p.json('(typeof XAPI_STOP !== "undefined") ? XAPI_STOP : null');
    if (c === '03') {
      ok(tag, 'XAPI_STOP at S22 = the last promised question', !!stop && stop.at === 22 && qmap[22] && stop.sets.some(set => set.indexOf(qmap[22][0] + '/' + qmap[22][1]) !== -1));
      eq(tag, 'XAPI_STOP = PART_PASS', [stop.need, stop.sets], [pass.need, pass.sets]);
    } else ok(tag, 'no XAPI_STOP', stop === null);
    if (c === '05') eq(tag, 'XAPI_PART_PASS = 0.6', p.val('XAPI_PART_PASS'), 0.6);

    /* text: reserved delimiters */
    const bad = [];
    JSON.stringify(meta.subContent.map(it => (it.questions || []).map(q => [q.answers, q.correctAnswers])), (k, v) => {
      if (typeof v === 'string' && /\[,\]|\[\.\]|\[:\]/.test(v)) bad.push(v);
      return v;
    });
    ok(tag, 'no catalogue answer carries a reserved delimiter', bad.length === 0, bad.join(' | '));
    ok(tag, 'no console error at boot', p.errors.filter(e => !/activeElement/.test(e)).length === 0, p.errors.slice(0, 2).join(' | '));
    p.close();
  }
  eq('all', 'the catalogue lists 24 questions', allQ, 24);
  eq('all', 'kata-patterns.json holds exactly the mapped questions', Object.keys(PATTERNS).sort(), seenPatternKeys.sort());
  R.done();
})().catch(e => { console.error(e); process.exitCode = 2; });
