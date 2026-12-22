/* ═══════════════════ resume, across a reload — methodica-ar-science-materials-climate-01 ═══════════════════
   NOT DEPLOYED. jsdom (harness.js) + the scripted learner (drive.js), the REAL loader, the stub library.
   A "reload" is a NEW page booted with the old page's sessionStorage (the stub keeps the state document
   and the statement log there) and localStorage - a fresh tab would lose a gate kept only in memory.

     fresh      a new registration lands on the component's first screen, nothing restored
     01         the companion, the heard comics (open, whole text) and an unheard one (locked), the
                carousel card; then a pending first-wrong drag with its Retry gate
     02         a done any-order answer filled in the OTHER order comes back marked correct; a pending
                retry; the flip gate; the end button after the end click, and a flip after it
     03         answered below the promise but the stop NOT clicked comes back live and still stops;
                after the stop the button is shut and nothing is re-sent
     04         the typed text; the end button shut after the end, and typing keeps it shut
     05 06 07   a multi-select retry, a final-wrong dropdown / drag with the answer toggle, a failed
                component
     companion  02 opened with only the mirror adopts the pick
     hints      a hint requested before the reload is not requested again
     old        progress saved before 22.12.26 (02 S11 with seven cards, 06 with the bridge before part ב)
     gate flush a gate that opens without a click (narration end, last card) is saved at once
   Over BOTH loads together every walk must still show: each question's answered.last once, each item
   completed once, the component completed once - and a reload re-sends nothing but `initialized`.

   Run:  NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/resume-flow.js
*/
'use strict';
const path = require('path');
const H = require('./harness');
const R = H.makeReporter('resume-flow');
const { ok, eq } = R;
const DRIVE = H.readText(path.join(H.BASE, '_test', 'drive.js'));
const short = id => String(id || '').replace(/\/+$/, '').split('/').pop();

const SEARCH = (reg) => '?slxapi=1&registration=' + reg + '&xapiLib=../_test/xapi-720-l.js';
async function open(c, reg, carry) {
  const p = H.boot(c, Object.assign({ search: SEARCH(reg) }, carry || {}));
  await p.ready;
  p.exec(DRIVE);
  p.reg = reg; p.c = c;
  return p;
}
/* let the debounced save land, then boot a new page on the same storage */
async function reload(p) {
  p.exec('flushResumeSaveLeaving ? flushResumeSaveLeaving() : flushResumeSave();');
  await H.sleep(60);
  const carry = { session: p.session(), local: p.local() };
  const before = p.stmts().length;
  p.close();
  const q = await open(p.c, p.reg, carry);
  q.before = before;
  return q;
}
const errs = (tag, p) => ok(tag, 'no console error', p.errors.filter(e => !/activeElement/.test(e)).length === 0, p.errors.slice(0, 2).join(' | '));
const onlyInit = (tag, p) => eq(tag, 'the reload re-sends nothing but initialized', [...new Set(p.stmts().slice(p.before).map(s => s.verb))].filter(v => v !== 'initialized'), []);
function totals(tag, p, questions, items) {
  const S = p.stmts();
  eq(tag, 'over both loads: one answered.last per question', S.filter(s => s.verb === 'answered.last').length, questions);
  eq(tag, 'over both loads: each item completed once', S.filter(s => s.verb === 'completed' && s.objectType === 'question').map(s => short(s.objectId).slice(-3)), items);
  eq(tag, 'over both loads: the component completed once', S.filter(s => s.verb === 'completed' && s.objectType === 'onlinelesson').length, 1);
}
const cls = (p, sel) => p.json('[...document.querySelectorAll(' + JSON.stringify(sel) + ')].map(function (e) { return (e.className.match(/correct|wrong|mark-ok|mark-bad/) || ["-"])[0]; })');

(async () => {
  let p, t;

  /* ── fresh ── */
  t = 'fresh';
  p = await open('03', 'RF-fresh');
  eq(t, 'a new registration lands on the first screen', p.val('currentScreen'), 18);
  eq(t, 'no boot cover left', p.val('!!document.getElementById("boot-cover")'), false);
  errs(t, p); p.close();

  /* ── 01: companion, narration, carousel ── */
  t = '01 gates';
  p = await open('01', 'RF-01', { local: {} });
  p.exec('selectOption(document.querySelector(\'#s0 .option-card[data-value="character-purple"]\'));');
  p.exec('__drive.forward(); __drive.screen(); __drive.forward(); __drive.screen(); __drive.forward();');   /* S1, S2 heard; now on S3, not heard */
  eq(t, 'on S3, its forward button locked until the narration ends', [p.val('currentScreen'), p.val('document.querySelector("#s3 .btn-continue").disabled')], [3, true]);
  /* another device: the same document, NO localStorage mirror - the document alone must carry the pick.
     BEFORE any reload of ours: a reload with the mirror would copy the pick into the document itself
     (adoptUnitCharacter), and hide a pick that was never written there */
  {
    p.exec('flushResumeSave();');
    const carry = { session: p.session(), local: {} };
    const q = await open('01', 'RF-01', carry);
    eq(t, 'without the mirror the document still restores the purple companion', q.val('window.lomdaState.selectedCharacter'), 'character-purple');
    q.close();
  }
  p = await reload(p);
  eq(t, 'back on S3, still locked', [p.val('currentScreen'), p.val('document.querySelector("#s3 .btn-continue").disabled')], [3, true]);
  eq(t, 'the companion is the purple one', p.val('window.lomdaState.selectedCharacter'), 'character-purple');
  eq(t, 'the document carries the companion', p.state().ui.character, 'character-purple');
  p.exec('goTo(1);');
  eq(t, 'S1 (heard): open, its whole text shown', [p.val('document.querySelector("#s1 .btn-continue").disabled'), p.val('document.querySelectorAll("#s1 .mc-nl:not(.is-shown)").length')], [false, 0]);
  p.exec('goTo(0);');
  eq(t, 'S0 shows the pick and is open', [p.val('(document.querySelector("#s0 .option-card.selected") || {dataset: {}}).dataset.value'), p.val('document.getElementById("s0-continue").disabled')], ['character-purple', false]);
  onlyInit(t, p);
  p.exec('goTo(3); __drive.screen(); __drive.forward(); mcCarGo("s4", 1); mcCarGo("s4", 1);');
  eq(t, 'S4 on card 3 of 5, its forward button locked', [p.val('currentScreen'), p.val('mcCar.s4.k'), p.val('document.querySelector("#s4 .btn-continue").disabled')], [4, 2, true]);
  p = await reload(p);
  eq(t, 'S4 comes back on card 3, still locked', [p.val('currentScreen'), p.val('mcCar.s4.k'), p.val('mcCar.s4.seen'), p.val('document.querySelector("#s4 .btn-continue").disabled')], [4, 2, 2, true]);
  eq(t, 'only card 3 shows', p.json('[...document.querySelectorAll("#s4 .mc-car-panel")].map(function (x) { return !x.hidden; })'), [false, false, true, false, false]);

  t = '01 pending drag';
  p.exec('__drive.screen(); __drive.forward(); __drive.answer(5, "wrong"); quizCheck(5);');
  const sig = p.val('quizState[5].lastWrongSig');
  p = await reload(p);
  eq(t, 'S5 with one attempt, not done', [p.val('currentScreen'), p.val('quizState[5].attempts'), p.val('quizState[5].done')], [5, 1, false]);
  eq(t, 'the board and the Retry gate are the saved ones', p.val('quizState[5].lastWrongSig'), sig);
  eq(t, 'every slot marked wrong, the check shut, the retry line up', [cls(p, '#q5 [id^="q5-zone-"]').every(x => x === 'mark-bad'), p.val('document.getElementById("q5-check").disabled'), /is-wrong/.test(p.val('document.getElementById("q5-feedbox").className'))], [true, true, true]);
  eq(t, 'the hint button is visible (after-wrong)', p.val('document.getElementById("q5-hint").style.visibility'), 'visible');
  onlyInit(t, p);
  p.exec('__drive.answer(5, "right"); quizCheck(5);');
  eq(t, 'the second attempt is the last one and right', p.stmts().slice(-1).map(s => [s.verb, s.result.success])[0], ['answered.last', true]);
  p.exec('__drive.walk({});');
  totals(t, p, 3, ['001', '002', '003', '004', '005']);
  errs(t, p); p.close();

  /* ── 02: any-order done, pending retry, flip gate, end ── */
  t = '02';
  p = await open('02', 'RF-02');
  p.exec('__drive.forward(); __drive.solve(10, "swap"); __drive.forward(); __drive.answer(11, "wrong"); quizCheck(11);');
  p = await reload(p);
  eq(t, 'S11 pending, one attempt', [p.val('currentScreen'), p.val('quizState[11].attempts'), p.val('quizState[11].done')], [11, 1, false]);
  p.exec('goTo(10);');
  eq(t, 'S10 (any-order, filled in the other order): done, right, every menu marked correct', [p.val('quizState[10].done'), p.val('quizState[10].wasCorrect'), cls(p, '#q10 .dd-select')], [true, true, ['correct', 'correct', 'correct', 'correct']]);
  ok(t, 'S10 shows the correct feedback', /is-correct/.test(p.val('document.getElementById("q10-feedbox").className')));
  onlyInit(t, p);
  p.exec('goTo(11); __drive.answer(11, "right"); quizCheck(11); __drive.walk({}, { until: 17 });');
  eq(t, 'on S17 the walk flipped all three cards and the button is open', [p.val('currentScreen'), p.val('document.getElementById("s17-continue").disabled')], [17, false]);
  p = await reload(p);
  eq(t, 'S17 comes back with its gate open', [p.val('currentScreen'), p.val('document.getElementById("s17-continue").disabled'), p.json('mcFlipState.flipped')], [17, false, { 0: true, 1: true, 2: true }]);
  p.exec('document.getElementById("s17-continue").click();');
  p = await reload(p);
  eq(t, 'after the end click: S17, the button shut', [p.val('currentScreen'), p.val('document.getElementById("s17-continue").disabled')], [17, true]);
  p.exec('mcFlip(document.querySelector(\'#s17 .frc-card[data-index="1"]\'));');
  eq(t, 'a flip after the end keeps it shut', p.val('document.getElementById("s17-continue").disabled'), true);
  onlyInit(t, p);
  totals(t, p, 5, ['001', '002', '003', '004', '005']);
  errs(t, p); p.close();

  /* ── 02 S10: a first check with menus 1-2 right IN THE OTHER ORDER and menus 3-4 wrong ── */
  t = '02 any-order retry';
  p = await open('02', 'RF-02c');
  p.exec('__drive.forward(); var q10 = QUESTIONS.find(function (x) { return x.screen === 10; });' +
         ' var key10 = q10.blanks.map(function (b) { return b.correct; });' +
         ' [key10[1], key10[0], key10[0], key10[0]].forEach(function (v, i) { var s = document.querySelectorAll("#q10 .dd-select")[i]; s.value = v; s.dispatchEvent(new Event("change", { bubbles: true })); });' +
         ' quizCheck(10);');
  const live10 = cls(p, '#q10 .dd-select');
  eq(t, 'live: menus 1-2 keep their mark as right, 3-4 are wrong', live10, ['correct', 'correct', 'wrong', 'wrong']);
  p = await reload(p);
  eq(t, 'after the reload the same marks (the engine key follows the learner again)', cls(p, '#q10 .dd-select'), live10);
  eq(t, 'one attempt, pending', [p.val('quizState[10].attempts'), p.val('quizState[10].done')], [1, false]);
  p.close();

  /* ── 02 flip gate, part-way ── */
  t = '02 flip';
  p = await open('02', 'RF-02b');
  p.exec('__drive.walk({}, { until: 16 }); __drive.forward(); mcFlip(document.querySelector(\'#s17 .frc-card[data-index="0"]\'));');
  p = await reload(p);
  eq(t, 'one card turned: the gate is still shut, the turn is remembered', [p.val('currentScreen'), p.val('document.getElementById("s17-continue").disabled'), p.json('mcFlipState.flipped')], [17, true, { 0: true }]);
  p.exec('mcFlip(document.querySelector(\'#s17 .frc-card[data-index="1"]\')); mcFlip(document.querySelector(\'#s17 .frc-card[data-index="2"]\'));');
  eq(t, 'the other two open it', p.val('document.getElementById("s17-continue").disabled'), false);
  p.close();

  /* ── 03: the stop ── */
  t = '03 stop';
  p = await open('03', 'RF-03');
  p.exec('__drive.forward(); __drive.solve(19, "wrong"); __drive.forward(); __drive.solve(20, "wrong"); __drive.forward(); __drive.solve(21, "right"); __drive.forward(); __drive.solve(22, "right");');
  eq(t, 'S22 answered, 2 of 4 right, not clicked on', [p.val('currentScreen'), p.val('quizState[22].done'), p.val('stopBlocks(22)')], [22, true, true]);
  p = await reload(p);
  eq(t, 'comes back on S22 with the button LIVE (the stop was not clicked)', [p.val('currentScreen'), p.val('document.getElementById("q22-check").disabled')], [22, false]);
  onlyInit(t, p);
  p.exec('document.getElementById("q22-check").click();');
  const stopS = p.stmts().slice(-1)[0];
  eq(t, 'the click stops: component completed, success false, 0.5', [stopS.verb, stopS.objectType, stopS.result], ['completed', 'onlinelesson', { success: false, score: { scaled: 0.5 } }]);
  eq(t, 'still on S22, the button shut', [p.val('currentScreen'), p.val('document.getElementById("q22-check").disabled')], [22, true]);
  p = await reload(p);
  eq(t, 'after the stop: S22, the button shut', [p.val('currentScreen'), p.val('document.getElementById("q22-check").disabled')], [22, true]);
  onlyInit(t, p);
  totals(t, p, 4, ['001', '002', '003', '004']);
  errs(t, p); p.close();

  /* ── 04: the text boxes ── */
  t = '04';
  p = await open('04', 'RF-04');
  p.exec('__drive.forward(); __drive.forward(); var i0 = document.querySelector("#s29 .mc-vi-input"); i0.value = "قنينة"; i0.dispatchEvent(new Event("input", { bubbles: true }));');
  p = await reload(p);
  eq(t, 'one box typed: the text is back, the button still shut', [p.val('currentScreen'), p.json('[...document.querySelectorAll("#s29 .mc-vi-input")].map(function (i) { return i.value; })'), p.val('document.getElementById("s29-continue").disabled')], [29, ['قنينة', ''], true]);
  p.exec('__drive.screen();');
  eq(t, 'both boxes filled open it', p.val('document.getElementById("s29-continue").disabled'), false);
  p.exec('__drive.forward();');
  p = await reload(p);
  eq(t, 'after the end: both texts, the button shut', [p.json('[...document.querySelectorAll("#s29 .mc-vi-input")].map(function (i) { return i.value; })').every(v => v !== ''), p.val('document.getElementById("s29-continue").disabled')], [true, true]);
  p.exec('var i1 = document.querySelectorAll("#s29 .mc-vi-input")[1]; i1.value = "أيضًا"; i1.dispatchEvent(new Event("input", { bubbles: true }));');
  eq(t, 'typing after the end keeps it shut', p.val('document.getElementById("s29-continue").disabled'), true);
  onlyInit(t, p);
  totals(t, p, 0, ['001']);
  eq(t, '04 never sends answered', p.stmts().filter(s => /^answered/.test(s.verb)).length, 0);
  errs(t, p); p.close();

  /* ── 05: a multi-select retry ── */
  t = '05';
  p = await open('05', 'RF-05');
  p.exec('__drive.forward(); __drive.answer(31, "wrong"); quizCheck(31);');
  const set31 = p.json('quizState[31].selectedSet');
  p = await reload(p);
  eq(t, 'S31 pending with the saved picks', [p.val('currentScreen'), p.val('quizState[31].attempts'), p.json('quizState[31].selectedSet')], [31, 1, set31]);
  p.exec('__drive.answer(31, "right"); quizCheck(31); __drive.walk({ 32: "swap" });');
  totals(t, p, 3, ['001', '002', '003']);
  eq(t, 'component: 3 of 3', p.stmts().slice(-1)[0].result, { success: true, score: { scaled: 1 } });
  errs(t, p); p.close();

  /* ── 06: final wrong with the answer toggle ── */
  t = '06';
  p = await open('06', 'RF-06');
  p.exec('__drive.walk({ 38: "wrong" }, { until: 40 });');
  p.exec('goTo(38); var tg = document.querySelector("#q38-feedbox .fb-answer-toggle"); if (tg) tg.click();');
  const tgl = p.val('quizState[38].tgl');
  ok(t, 'S38 final wrong has an answer toggle', !!tgl, String(tgl));
  const shown = p.json('[...document.querySelectorAll("#q38 .dd-select")].map(function (s) { return s.value; })');
  p = await reload(p);
  eq(t, 'S38 comes back done, wrong, on the same toggle side with the same values', [p.val('currentScreen'), p.val('quizState[38].done'), p.val('quizState[38].wasCorrect'), p.val('quizState[38].tgl'), p.json('[...document.querySelectorAll("#q38 .dd-select")].map(function (s) { return s.value; })')], [38, true, false, tgl, shown]);
  onlyInit(t, p);
  errs(t, p); p.close();

  /* ── 07: a failed component ── */
  t = '07';
  p = await open('07', 'RF-07');
  p.exec('__drive.walk({ 44: "wrong", 45: "wrong" });');
  eq(t, 'failed: 1 of 3', p.stmts().slice(-1)[0].result, { success: false, score: { scaled: 1 / 3 } });
  p = await reload(p);
  eq(t, 'comes back on S45, done, the button shut', [p.val('currentScreen'), p.val('quizState[45].done'), p.val('document.getElementById("q45-check").disabled')], [45, true, true]);
  eq(t, 'the verdict is in the document', p.state().results.methodica_ar_science_materials_climate_01_c07_result, 'fail');
  onlyInit(t, p);
  totals(t, p, 3, ['001']);
  errs(t, p); p.close();

  /* ── progress saved BEFORE 22.12.26 (RESUME_LAYOUT): 02 S11 had seven cards, the fifth of them now gone; 06 had the
     bridge on S38 and part ב on S39. The old document is written into the storage by hand, then booted. ── */
  const oldDoc = async (c, reg, payload) => {
    const a = await open(c, reg);
    a.exec('__drive.forward(); flushResumeSaveLeaving ? flushResumeSaveLeaving() : flushResumeSave();');
    await H.sleep(60);
    const session = a.session(), local = a.local();
    let hit = 0;
    Object.keys(session).forEach(k => {
      let d = null; try { d = JSON.parse(session[k]); } catch (e) {}
      if (d && d.v === 6 && 'payload' in d) { d.payload = payload; session[k] = JSON.stringify(d); hit++; }
    });
    ok('old ' + c, reg + ': the old document was put in place', hit === 1, String(hit));
    a.close();
    return open(c, reg, { session, local });
  };
  const marks11 = p => cls(p, '#q11 [id^="q11-zone-"]');
  const OLD_KEY = { 0: 2, 1: 6, 2: 0, 3: 5, 4: 3 }, OLD_TRANSPORT = { 0: 2, 1: 6, 2: 0, 3: 4, 4: 3 }, OLD_SWAP = { 0: 6, 1: 2, 2: 0, 3: 5, 4: 3 };
  const old11 = (drops, over) => ({ currentScreen: 11, qResults: {}, q: { 11: Object.assign({ attempts: 1, done: false, wasCorrect: false, hintUsed: false, selected: null, selectedSet: [], drops, lastWrongSig: JSON.stringify([null, [], drops, null]) }, over || {}) } });
  t = 'old 02';
  p = await oldDoc('02', 'RF-OLD1', old11(OLD_TRANSPORT));
  eq(t, 'a wrong board with the removed card: that slot is empty, the others hold the same cards', [p.val('currentScreen'), p.json('quizState[11].drops')], [11, { 0: 2, 1: 5, 2: 0, 4: 3 }]);
  eq(t, 'the right cards keep their mark, the empty slot has none', marks11(p), ['mark-ok', 'mark-ok', 'mark-ok', '-', 'mark-ok']);
  eq(t, 'the check is shut while a slot is empty', p.val('document.getElementById("q11-check").disabled'), true);
  p.exec('quizDndPick(11, 4); quizDndDrop(11, 3);');
  eq(t, 'and opens once it is filled', p.val('document.getElementById("q11-check").disabled'), false);
  p.exec('quizCheck(11);');
  eq(t, 'the second attempt is right', [p.val('quizState[11].wasCorrect'), p.val('quizState[11].attempts')], [true, 2]);
  errs(t, p);
  p = await reload(p);
  eq(t, 'a document saved by this version is not converted again', [p.json('quizState[11].drops'), p.state().payload.lay], [{ 0: 2, 1: 5, 2: 0, 3: 4, 4: 3 }, 2]);
  p.close();
  p = await oldDoc('02', 'RF-OLD2', old11(OLD_KEY, { attempts: 1, done: true, wasCorrect: true, lastWrongSig: undefined }));
  eq(t, 'a finished right board is still right in every slot', [p.json('quizState[11].drops'), marks11(p)], [{ 0: 2, 1: 5, 2: 0, 3: 4, 4: 3 }, ['mark-ok', 'mark-ok', 'mark-ok', 'mark-ok', 'mark-ok']]);
  errs(t, p); p.close();
  p = await oldDoc('02', 'RF-OLD3', old11(OLD_SWAP));
  eq(t, 'a wrong board without the removed card: untouched, its marks back, the check shut', [marks11(p), p.val('document.getElementById("q11-check").disabled')], [['mark-bad', 'mark-bad', 'mark-ok', 'mark-ok', 'mark-ok'], true]);
  errs(t, p); p.close();
  p = await oldDoc('02', 'RF-OLD4', old11(OLD_TRANSPORT, { attempts: 2, done: true }));
  p.exec('document.querySelector("#q11-feedbox .fb-answer-toggle").click();');
  eq(t, 'a finished wrong board opens and its answer toggle works', [p.val('quizState[11].done'), p.val('document.getElementById("q11-check").disabled')], [true, false]);
  errs(t, p); p.close();

  t = 'old 06';
  const old06 = (screen, q39) => ({ currentScreen: screen, qResults: q39 && q39.done ? { '001/q2': q39.wasCorrect } : {}, q: q39 ? { 39: q39 } : {} });
  const DONE39 = { attempts: 1, done: true, wasCorrect: true, hintUsed: false, selected: null, selectedSet: ['0.50', '0.027', '0.029'] };
  p = await oldDoc('06', 'RF-OLD5', old06(38, null));
  eq(t, 'saved on the old bridge, part ב unanswered: opens on part ב', [p.val('currentScreen'), !!p.val('!!document.querySelector("#q38.active")')], [38, true]);
  errs(t, p); p.close();
  p = await oldDoc('06', 'RF-OLD6', old06(39, { attempts: 0, done: false, selectedSet: ['0.50', '', ''] }));
  eq(t, 'saved inside part ב: opens on it with the picked value', [p.val('currentScreen'), p.val('document.querySelector("#q38 .dd-select").value')], [38, '0.50']);
  errs(t, p); p.close();
  p = await oldDoc('06', 'RF-OLD7', old06(39, DONE39));
  eq(t, 'part ב finished: still finished and right', [p.val('currentScreen'), p.val('quizState[38].done'), p.val('quizState[38].wasCorrect')], [38, true, true]);
  p.exec('__drive.forward();');
  eq(t, 'and its forward goes to the bridge', p.val('document.querySelector(".screen.active").id'), 's39');
  p.exec('__drive.forward();');
  eq(t, 'then to part ג', p.val('currentScreen'), 40);
  errs(t, p); p.close();
  p = await oldDoc('06', 'RF-OLD8', old06(38, DONE39));
  eq(t, 'back on the old bridge after part ב: opens on the bridge', p.val('currentScreen'), 39);
  errs(t, p); p.close();
  p = await oldDoc('06', 'RF-OLD9', old06(40, DONE39));
  eq(t, 'saved on part ג: stays there', [p.val('currentScreen'), p.val('quizState[38].done')], [40, true]);
  errs(t, p); p.close();

  /* ── a gate earned without a click is in the document AT ONCE (no leave save, no debounce) ── */
  t = 'gate flush';
  p = await open('01', 'RF-GF');
  p.exec('__drive.screen(); __drive.forward(); __drive.screen();');                 /* S0 pick, S1 narration ends */
  eq(t, 'S1 narration end: saved without any flush of ours', ((p.state().payload.mc || {}).narr || {})[1], true);
  p.exec('__drive.forward(); __drive.screen(); __drive.forward(); __drive.screen(); __drive.forward(); __drive.screen();');   /* S4: to the last card */
  eq(t, 'S4 last card reached: saved at once', (p.state().payload.mc || {}).car, { k: 4, seen: 4 });
  p.close();
  p = await open('02', 'RF-GF2');
  p.exec('goTo(17); [0, 1, 2].forEach(function (i) { mcFlip(document.querySelector(\'#s17 .frc-card[data-index="\' + i + \'"]\')); });');
  eq(t, 'S17 last card turned: saved at once', (p.state().payload.mc || {}).flip, { 0: true, 1: true, 2: true });
  p.close();

  /* ── the companion in a later component ── */
  t = 'companion';
  p = await open('02', 'RF-C', { local: { ar_matclimate01_selectedCharacter: 'character-purple' } });
  eq(t, '02 with only the mirror: the purple companion', p.val('window.lomdaState.selectedCharacter'), 'character-purple');
  p.exec('__drive.forward();');
  p = await reload(p);
  eq(t, 'and its document carries it after a save', p.state().ui.character, 'character-purple');
  p.close();
  p = await open('02', 'RF-C2', { local: {} });
  eq(t, 'no pick anywhere: the default companion paints, nothing is stored', [p.val('window.lomdaState.selectedCharacter'), p.val('mcWho()')], [null, p.val('DEFAULT_CHARACTER')]);
  p.close();

  /* ── hints ── */
  t = 'hints';
  p = await open('03', 'RF-H');
  p.exec('goTo(19); quizOpenHint(19); quizCloseHint(19);');
  eq(t, 'one requested', p.stmts().filter(s => /^requested/.test(s.verb)).length, 1);
  p = await reload(p);
  p.exec('quizOpenHint(19); quizCloseHint(19);');
  eq(t, 'opened again after the reload: still one', p.stmts().filter(s => /^requested/.test(s.verb)).length, 1);
  p.close();

  R.done();
})().catch(e => { console.error(e); process.exitCode = 2; });
