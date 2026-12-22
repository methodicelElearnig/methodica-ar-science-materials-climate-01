/* ═══════════════════ negative tests — methodica-ar-science-materials-climate-01 ═══════════════════
   NOT DEPLOYED. Each mutation breaks ONE thing in the real source; the suite named beside it must then
   FAIL (exit code not 0). A suite that still passes is reported here as a hole. Every file is restored,
   also when a run throws. Do not run it with uncommitted work in the mutated files open in an editor.

   Run:  NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/mutations.js [filter]
*/
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const BASE = path.join(__dirname, '..');
const U = 'methodica-ar-science-materials-climate-01';
const FILTER = process.argv[2] || '';

/* [name, file, find (string, once), replace, suite, suite argument] */
const M = [
  ['any-order answer reported as filled', 'unit-js/70-platform.js', 'if (canon) vals = canon.slice();', '', 'verify-report.js', '05'],
  ['06 item reports all-right instead of the gate', 'unit-js/70-platform.js', 'if (_itemIsPartSet(item)) return partResult();', '', 'verify-report.js', '06'],
  ['any-order performance key read from target only', 'unit-js/70-platform.js', 'var v = c ? (c.response != null ? c.response : c.target) : null;', 'var v = c ? c.target : null;', 'verify-report.js', '02'],
  ['the answered hook taken out of quizCheck', 'unit-js/quiz-engine.js', "try { onQuizAnswered(screen, q, st, correct); }", "try { /* gone */ }", 'verify-report.js', '01'],
  ['the hint hook taken out', 'unit-js/quiz-engine.js', "try { onQuizHint(screen); }", "try { /* gone */ }", 'verify-report.js', '03'],
  ['02 passes at 3 of 5', U + '-02/script.js', 'var PART_PASS = { need: 4,', 'var PART_PASS = { need: 3,', 'verify-report.js', '02'],
  ['02 gate number differs from its opening screen', U + '-02/script.js', 'var PART_PASS = { need: 4,', 'var PART_PASS = { need: 3,', 'verify-metadata.js'],
  ['03 has no stop', U + '-03/script.js', 'var XAPI_STOP = { at: 22, need: PART_PASS.need, sets: PART_PASS.sets };', 'var XAPI_STOP = null;', 'verify-report.js', '03'],
  ['03 S20 zones sent to the wrong targets', U + '-03/script.js', "20: { tokens: 'source', zones: [0, 0, 1, 1] }", "20: { tokens: 'source', zones: [0, 1, 0, 1] }", 'verify-metadata.js'],
  ['a question mapped to another item', U + '-01/script.js', "7: ['004', 'q1']", "7: ['005', 'q1']", 'verify-metadata.js'],
  ['a screen moved to another item', U + '-06/script.js', "35: ['001', 2]", "35: ['002', 2]", 'verify-metadata.js'],
  ['two options swapped in questions.js', 'unit-js/questions.js', null, null, 'verify-metadata.js'],
  ['a catalogue key changed', 'metadata/' + U + '-05.json', '"response": "طلب مصادر من الذكاء الاصطناعي"\n            },\n            {\n              "stepId": "القائمة 2"', '"response": "فحص اتساق إجابات الذكاء الاصطناعي فقط"\n            },\n            {\n              "stepId": "القائمة 2"', 'verify-metadata.js'],
  ['a Kata pattern changed', '_test/kata-patterns.json', '"01-005/q1": "حوالي 3 ملايين"', '"01-005/q1": "حوالي 3 ملايين "', 'verify-report.js', '01'],
  ['05 has no 60 % rule', U + '-05/script.js', 'var XAPI_PART_PASS = 0.6;', 'var XAPI_PART_PASS = 0.3;', 'verify-report.js', '05'],
  ['the component end does not shut its button', 'unit-js/70-platform.js', "try { xapiEndComponent(res, lastScreenButton()); }", "try { xapiEndComponent(res, null); }", 'verify-report.js', '04'],
  ['resume switched off', 'unit-js/10-identity.js', 'var RESUME_ENABLED = true;', 'var RESUME_ENABLED = false;', 'resume-flow.js'],
  ['the narration gate is not saved', 'unit-js/70-platform.js', "if (_mcHere('narr')) mc.narr = _copy(mcNarrHeard);", '', 'resume-flow.js'],
  ['the narration end is not flushed', 'unit-js/unit.js', "if (first && typeof onUnitState === 'function') onUnitState(true);", '', 'resume-flow.js'],
  ['the carousel is not restored', 'unit-js/70-platform.js', "mcCar.s4 = { k: Math.max(0, k), seen: Math.max(seen, k) };", '', 'resume-flow.js'],
  ['typing after the end re-opens S29', 'unit-js/unit.js', "if (typeof restoreEndedButton === 'function' && currentScreen === 29) { try { restoreEndedButton(); } catch (e) {} }", '', 'resume-flow.js'],
  ['a flip after the end re-opens S17', 'unit-js/unit.js', "if (typeof restoreEndedButton === 'function' && currentScreen === 17) { try { restoreEndedButton(); } catch (e) {} }", '', 'resume-flow.js'],
  ['the any-order key is not re-aligned on a repaint', 'unit-js/70-platform.js', "if (q.type === 'dropdown' && q.anyOrder && st.attempts) { try { quizDdAlignKeys(q, st); } catch (e) {} }", '', 'resume-flow.js'],
  ['the Retry gate is not saved', 'unit-js/70-platform.js', "'selectedSet', 'lastWrongSig', 'tgl',", "'selectedSet', 'tgl',", 'resume-flow.js'],
  ['the companion is not written to the document', 'unit-js/unit.js', "try { setUnitCharacter(cardEl.dataset.value); }", "try { localStorage.setItem(CHARACTER_STORAGE_KEY, cardEl.dataset.value); }", 'resume-flow.js'],
  ['an older payload is not upgraded', 'unit-js/70-platform.js', 'st = upgradePayload(st);', '', 'resume-flow.js'],
  ['the payload is not stamped', 'unit-js/70-platform.js', 'if (_layout()) p.lay = _layout().v;', '', 'resume-flow.js'],
  ['02 cards are not re-numbered', U + '-02/script.js', 't > 4 ? t - 1 : t', 't', 'resume-flow.js'],
  ['06 old bridge skips part ב', U + '-06/script.js', 'p.currentScreen === 38 && done', 'p.currentScreen === 38', 'resume-flow.js'],
  ['06 bridge and part ב swapped back in the map', U + '-06/script.js', "38: ['001', 'q2'],", "39: ['001', 'q2'],", 'verify-metadata.js'],
  ['a write before the restore', 'unit-js/40-resume.js', null, null, 'write-guard.js'],
  ['the preload names another library letter', U + '-03/index.html', 'common/xapi-720-l.js">', 'common/xapi-720-k.js">', 'write-guard.js'],
];

function mutate(name, file, find, repl) {
  const p = path.join(BASE, file);
  const src = fs.readFileSync(p, 'utf8');
  let out;
  if (name === 'two options swapped in questions.js') {
    /* swap the first two options of the S7 question */
    const i = src.indexOf('screen: 7,'), a = src.indexOf("{ id: 'a'", i), b = src.indexOf("{ id: 'b'", a), c = src.indexOf("{ id: 'c'", b);
    if (i < 0 || a < 0 || b < 0 || c < 0) throw new Error('S7 options not found');
    out = src.slice(0, a) + src.slice(b, c) + src.slice(a, b) + src.slice(c);
  } else if (name === 'a write before the restore') {
    /* scheduleResumeSave loses its _resumeReady guard */
    const f = 'function scheduleResumeSave() {\n  if (!RESUME_ENABLED || !_resumeReady || _restoring || _resumeReadFailed) return;';
    if (src.split(f).length !== 2) throw new Error('scheduleResumeSave guard not found once');
    out = src.replace(f, 'function scheduleResumeSave() {\n  if (!RESUME_ENABLED || _restoring || _resumeReadFailed) return;');
  } else {
    if (src.split(find).length !== 2) throw new Error('"' + find.slice(0, 50) + '" is not in ' + file + ' exactly once');
    out = src.replace(find, repl);
  }
  fs.writeFileSync(p, out);
  return () => fs.writeFileSync(p, src);
}

let holes = 0, ran = 0;
for (const [name, file, find, repl, suite, arg] of M) {
  if (FILTER && name.indexOf(FILTER) === -1 && suite.indexOf(FILTER) === -1) continue;
  let restore = null, verdict;
  try {
    restore = mutate(name, file, find, repl);
    const r = spawnSync(process.execPath, [path.join(__dirname, suite)].concat(arg ? [arg] : []), { cwd: BASE, env: process.env, encoding: 'utf8', timeout: 600000 });
    const m = /(\d+) passed, (\d+) failed/.exec(r.stdout || '');
    verdict = (r.status !== 0 && m && Number(m[2]) > 0) ? 'caught (' + m[2] + ' failed)' : (r.status !== 0 ? 'caught (the suite crashed: exit ' + r.status + ')' : 'NOT CAUGHT');
  } catch (e) {
    verdict = 'NOT RUN: ' + e.message;
  } finally {
    if (restore) restore();
  }
  ran++;
  if (!/^caught/.test(verdict)) holes++;
  console.log((/^caught/.test(verdict) ? '  ok   ' : '  HOLE ') + name + '  ->  ' + suite + (arg ? ' ' + arg : '') + ': ' + verdict);
}
console.log('\nmutations: ' + (ran - holes) + ' caught, ' + holes + ' not caught, of ' + ran);
process.exitCode = holes ? 1 : 0;
