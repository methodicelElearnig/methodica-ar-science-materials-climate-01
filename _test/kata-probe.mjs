// NOT DEPLOYED. Copied from methodica-science-materials-uses-01 (2026-12-03; temp-volume-01 / character-materials-02's / liquid-uses-01's). Dev tooling only. A copy of Tools/kata-rounds/live-round.mjs (2026-11-11) with three additions for
// the probes it cannot run: the step `@open <suffix>` (relaunch the link with a suffix, e.g. `@open &resetState`),
// the header `# net slow4g` (Chrome's Slow 4G preset, cache off), `# expect none` (no completed expected), and a
// timing note per launch (library, first media, cover drop).
//
// One live Kata round: a fresh launch link for a pseudonymous test learner, the deployed component in headless
// Chrome, scripted steps, and every statement the page sent to Kata's xAPI (with Kata's HTTP status).
//
//   node live-round.mjs <steps.txt> [out.json]
//
// steps.txt, first lines are headers:
//   # comp <componentId, e.g. https://lomdot.education.gov.il/metodica/720active/math/percent/05/methodica-math-percent-05-03/>
//   # student <pseudonymous id, e.g. VADIM-LC-0503-K1>   (use a NEW id per round so the registration is fresh)
//   # expect <success> <scaled>                          (the component completed the round must end with)
// then one step per line:
//   <js>               run in the page, async allowed
//   @wait <ms>
//   @reload            relaunch the same link and wait for the page (resume)
//   @print <js expr>   print the value
//   @expect <js expr>  print the value; the round fails if it is falsy
//   @mark              remember the statement count (a later @nonew fails if answered/requested/completed came after it)
//   @nonew
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

const [stepsFile, outFile] = process.argv.slice(2);
const lines = readFileSync(stepsFile, 'utf8').split(/\r?\n/);
const hdr = k => (lines.find(l => l.startsWith('# ' + k + ' ')) || '').slice(k.length + 3).trim();
const COMP = hdr('comp'), STUDENT = hdr('student'), EXPECT = hdr('expect').split(/\s+/);
if (!COMP || !STUDENT) { console.error('steps need "# comp" and "# student"'); process.exit(2); }
const steps = lines.filter(l => l.trim() && !l.startsWith('#'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TOOL = 'C:/Users/Vadim/OneDrive - methodic.co.il/Projects_ACTIVE/MOE/720/2026/Tools/full-kata-link/New-KataLaunchLinks.ps1';

// fresh link
const csv = join(mkdtempSync(join(tmpdir(), 'lr-')), 'links.csv');
execFileSync('pwsh', ['-NoProfile', '-File', TOOL, '-ComponentId', COMP, '-StudentId', STUDENT, '-OutFile', csv], { stdio: 'ignore' });
const row = readFileSync(csv, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)[1] || '';
const URL_ = (row.match(/"(https:[^"]*slxapi[^"]*)"/) || [])[1];
if (!URL_) { console.error('no launch link: ' + row); process.exit(2); }

const PORT = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio',
  '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'lrc-'))}`, '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
let v; for (let i = 0; i < 60 && !v; i++) { await sleep(250); try { v = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json(); } catch {} }
const ws = new WebSocket(v.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const net = new Map(); const order = []; const logs = []; let all = new Map(); let t0 = Date.now();
ws.onmessage = e => { const m = JSON.parse(e.data), p = m.params;
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Runtime.consoleAPICalled') logs.push({ type: p.type, text: p.args.map(a => a.value ?? a.description).join(' ') });
  if (m.method === 'Runtime.exceptionThrown') logs.push({ type: 'exception', text: p.exceptionDetails.exception?.description || p.exceptionDetails.text });
  if (m.method === 'Network.requestWillBeSent') { all.set(p.requestId, { url: p.request.url, type: p.type, t: Date.now() - t0, end: null }); }
  if (m.method === 'Network.loadingFinished' && all.has(p.requestId)) all.get(p.requestId).end = Date.now() - t0;
  if (m.method === 'Network.requestWillBeSent' && /kata\.cet\.ac\.il\/api\/v1\/xapi\//.test(p.request.url) && p.request.method !== 'OPTIONS') {
    net.set(p.requestId, { url: p.request.url, method: p.request.method, body: p.request.postData, hasBody: p.request.hasPostData, status: null, done: false }); order.push(p.requestId); }
  if (m.method === 'Network.responseReceived' && net.has(p.requestId)) net.get(p.requestId).status = p.response.status;
  if (m.method === 'Network.loadingFinished' && net.has(p.requestId)) net.get(p.requestId).done = true;
  if (m.method === 'Network.loadingFailed' && net.has(p.requestId)) Object.assign(net.get(p.requestId), { done: true, failed: p.errorText }); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result.result.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable', { maxPostDataSize: 1 << 20 });
await send('Network.setCacheDisabled', { cacheDisabled: true });
const SLOW = hdr('net') === 'slow4g';
if (SLOW) await send('Network.emulateNetworkConditions', { offline: false, latency: 562.5, downloadThroughput: 1.6 * 1024 * 1024 / 8 * 0.9, uploadThroughput: 750 * 1024 / 8 * 0.9 });

async function open(suffix = '') {
  all = new Map(); t0 = Date.now();
  await send('Page.navigate', { url: URL_ + suffix });
  let cover = null, scr = null;
  for (let i = 0; i < 1200; i++) { await sleep(100);
    try {
      if (cover == null && await ev(`!!document.body && !document.getElementById('boot-cover')`)) { cover = Date.now() - t0; scr = await ev(`typeof currentScreen !== 'undefined' ? currentScreen : '?'`); }
      if (await ev(`!!(window.METADATA && document.readyState === 'complete' && window._resumeReady !== false && !document.getElementById('boot-cover'))`)) break; } catch {} }
  const rs = [...all.values()], lib = rs.find(r => /xapi-720-l\.js/.test(r.url)), wr = rs.find(r => /xapiwrapper/.test(r.url));
  const media = rs.filter(r => /^(Image|Media)$/.test(r.type)), state = rs.find(r => /activities\/state/.test(r.url));
  const firstMedia = media.length ? Math.min(...media.map(r => r.t)) : null;
  notes.push(`timing${SLOW ? ' (Slow 4G, cache off)' : ''}: wrapper ${wr ? wr.t + '–' + wr.end : '?'} ms, library ${lib ? lib.t + '–' + lib.end : '?'} ms, first state request ${state ? state.t : '?'} ms, ` +
    `first media request ${firstMedia} ms, media requested before the library arrived ${lib ? media.filter(r => r.t < lib.end).length : '?'} of ${media.length}, ` +
    `cover dropped ${cover} ms on screen ${scr}, page ready ${Date.now() - t0} ms`);
  await sleep(2500);
}
const problems = []; const notes = [];
async function statements() {
  for (let t = 0, q = 0; t < 300 && q < 15; t++) { await sleep(100); q = [...net.values()].every(r => r.done) ? q + 1 : 0; }
  const out = [];
  for (const rid of order) { const r = net.get(rid);
    if (r.hasBody && r.body == null) { const b = await send('Network.getRequestPostData', { requestId: rid }); r.body = b.result ? b.result.postData : null; }
    if (!/\/statements/.test(r.url) || !/^(PUT|POST)$/.test(r.method) || !r.body) continue;
    let b; try { b = JSON.parse(r.body); } catch { continue; }
    for (const s of [].concat(b)) out.push({ status: r.status ?? r.failed, verb: s.verb.id.split('/').pop(), object: s.object.id, result: s.result || null }); }
  return out;
}
const short = o => String(o).replace(/\/+$/, '').split('/').slice(-2).join('/');
const fmt = s => `${s.status} ${s.verb} ${short(s.object)}` + (s.result ? ` ${s.result.success}` + (s.result.score ? ` ${Math.round(s.result.score.scaled * 1000) / 1000}` : '') +
  (s.result.response != null ? ` «${String(s.result.response).slice(0, 60)}»` : '') : '');

let mark = null;
// MOE runbook §1: Hebrew a learner can see in an Arabic component is always critical. For an Arabic component, after
// the page opens and after every step, collect every text the page could show (hidden elements included: hints,
// feedback and end screens are usually in the DOM from the start) plus alt / title / aria-label / placeholder /
// data-zoom-alt. File names in src/href are not text. Findings go to `hebrew` in the output; they don't fail the round.
const ARABIC = /\/ar\/|methodica-ar-/.test(COMP);
const hebrew = new Map();
const HEB_SCAN = `(() => { const H = /[\\u0590-\\u05FF]/, out = [];
  const where = el => { let p = []; for (let e = el; e && e !== document.body && p.length < 3; e = e.parentElement)
    p.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList && e.classList[0] ? '.' + e.classList[0] : '')); return p.join('>'); };
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) { const pe = n.parentElement; if (!pe || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(pe.tagName)) continue;
    const t = n.nodeValue.trim(); if (H.test(t)) out.push([t.slice(0, 120), where(pe)]); }
  for (const el of document.body.querySelectorAll('[alt],[title],[aria-label],[placeholder],[data-zoom-alt],[value]'))
    for (const a of ['alt', 'title', 'aria-label', 'placeholder', 'data-zoom-alt', 'value']) { const v = el.getAttribute(a);
      if (v && H.test(v)) out.push([v.slice(0, 120), where(el) + '@' + a]); }
  return out; })()`;
async function hebScan(at) {
  if (!ARABIC) return;
  try { for (const [t, w] of await ev(HEB_SCAN)) { const k = t + ' ¦ ' + w; if (!hebrew.has(k)) hebrew.set(k, { text: t, where: w, first: at }); } } catch {}
}
console.log(`round ${stepsFile.split(/[\\/]/).pop()} · ${STUDENT} · ${short(COMP)}`);
await open();
await hebScan('open');
const first = order.map(r => net.get(r)).find(r => /activities\/state/.test(r.url) && r.method === 'GET');
notes.push(`first state read ${first ? first.status : 'none'} (404 = fresh)`);
for (const st of steps) {
  try {
    if (st.startsWith('@wait ')) await sleep(+st.slice(6));
    else if (st === '@reload') { await sleep(1500); await open(); notes.push('reloaded, on screen ' + await ev(`typeof currentScreen !== 'undefined' ? currentScreen : '?'`).catch(() => '?')); }
    else if (st.startsWith('@open ')) { await sleep(1500); await open(st.slice(6).trim()); notes.push('opened with ' + st.slice(6).trim() + ', on screen ' + await ev(`typeof currentScreen !== 'undefined' ? currentScreen : '?'`).catch(() => '?')); }
    else if (st.startsWith('@print ')) notes.push(`${st.slice(7)} → ${JSON.stringify(await ev(st.slice(7)))}`);
    else if (st.startsWith('@expect ')) { const val = await ev(st.slice(8)); notes.push(`${val ? 'ok  ' : 'FAIL'} ${st.slice(8)} → ${JSON.stringify(val)}`); if (!val) problems.push('expect ' + st.slice(8)); }
    else if (st === '@mark') mark = (await statements()).length;
    else if (st === '@nonew') { const again = (await statements()).slice(mark).filter(s => /^(answered|requested|completed)$/.test(s.verb));
      notes.push(`${again.length ? 'FAIL' : 'ok  '} nothing re-sent after mark (${again.map(s => s.verb).join(', ') || 'none'})`); if (again.length) problems.push('re-sent after mark'); }
    else await ev(`(async()=>{${st}})()`);
  } catch (e) { problems.push('step failed: ' + st + ' — ' + e.message.split('\n')[0]); }
  await sleep(250);
  await hebScan(st.slice(0, 60));
}
await sleep(1500);
const st = await statements();
st.forEach(s => console.log('  ' + fmt(s)));
notes.forEach(n => console.log('  · ' + n));
const bad = st.filter(s => !(s.status >= 200 && s.status < 300));
if (bad.length) problems.push(`${bad.length} statement(s) not accepted by Kata`);
const compId = COMP.replace(/\/+$/, '').split('/').pop();
const comp = st.filter(s => s.verb === 'completed' && short(s.object).endsWith(compId) && !/-\d{3}$/.test(s.object.replace(/\/+$/, '')));
if (EXPECT[0] !== 'none' && comp.length !== 1) problems.push(`${comp.length} component completed`);
const res = comp[0] && comp[0].result;
// a teaching part's completed may carry success without a score
const got = res ? `${res.success}` + (res.score ? ` ${Math.round(res.score.scaled * 1000) / 1000}` : '') : 'none';
if (EXPECT[0] && EXPECT[0] !== 'none' && got !== EXPECT.join(' ')) problems.push(`component completed ${got}, expected ${EXPECT.join(' ')}`);
const errs = logs.filter(l => l.type === 'exception' || (l.type === 'error') || (/\[xAPI\]|\[resume\]/.test(l.text) && l.type === 'warning'));
if (errs.length) problems.push(errs.length + ' console error(s): ' + errs.slice(0, 3).map(e => e.text.slice(0, 120)).join(' || '));
console.log(`  component completed: ${got} · ${st.length} statements, ${bad.length} not accepted`);
if (ARABIC) console.log(`  Hebrew on the page: ${hebrew.size}` + [...hebrew.values()].slice(0, 5).map(h => `\n    «${h.text.slice(0, 60)}» ${h.where}`).join(''));
console.log(problems.length ? '  RESULT FAIL\n' + problems.map(p => '    ' + p).join('\n') : '  RESULT PASS');
if (outFile) writeFileSync(outFile, JSON.stringify({ steps: stepsFile, student: STUDENT, comp: COMP, registration: (row.match(/"([0-9a-f-]{36})"/) || [])[1], when: new Date().toISOString(), statements: st, notes, problems, logs: errs, hebrew: ARABIC ? [...hebrew.values()] : undefined }, null, 1));
ws.close();
try { execFileSync('taskkill', ['/T', '/F', '/PID', String(chrome.pid)], { stdio: 'ignore' }); } catch { chrome.kill(); }
process.exit(problems.length ? 1 : 0);
