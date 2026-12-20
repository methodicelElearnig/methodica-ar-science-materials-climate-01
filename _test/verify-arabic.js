#!/usr/bin/env node
/* ═══════════════════ verify-arabic - methodica-ar-science-materials-climate-01 ═══════════════════
   Static checks of the Arabic twin (copied 20.12.26 from methodica-ar-science-character-materials-01):
   - no Hebrew character outside comments in the shipped code (pages, unit-js, unit-css, script.js);
     Hebrew needed by code is written as \u escapes (the form's problem-type labels, the hint regex);
   - every page is lang="ar" dir="rtl";
   - the Arabic identity everywhere: no Hebrew-unit slug, storage key or /720active/science/ prefix;
   - metadata: languages Arabic, ids under /720/ar/, no Arab sector added by us (MOE adds them, 25.11).
   Run from the unit root: node _test/verify-arabic.js */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const SLUG = 'methodica-ar-science-materials-climate-01';
const PREFIX = 'https://lomdot.education.gov.il/metodica/720/ar/science/materials-climate/01/';
const HEB = /[֐-׿]/;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };

function stripJs(src, css) {
  let out = '', i = 0, q = null;
  while (i < src.length) {
    const c = src[i];
    if (q) { out += c; if (c === '\\') { out += src[i + 1] || ''; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '"' || c === "'" || (c === '`' && !css)) { q = c; out += c; i++; continue; }
    if (src.startsWith('/*', i)) { let j = src.indexOf('*/', i + 2); j = j < 0 ? src.length : j + 2; out += src.slice(i, j).replace(/[^\n]/g, ''); i = j; continue; }
    if (!css && src.startsWith('//', i) && src[i - 1] !== ':') { const j = src.indexOf('\n', i); i = j < 0 ? src.length : j; continue; }
    out += c; i++;
  }
  return out;
}
const stripHtml = (s) => s.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ''))
  .replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/g, (m, a, b, c) => a + stripJs(b) + c);

const comps = fs.readdirSync(ROOT).filter((d) => /^methodica-ar-science-materials-climate-01-0\d$/.test(d)).sort();
ok(comps.length === 7, 'seven component folders ' + SLUG + '-0N (found ' + comps.length + ')');
const files = ['index.html'];
for (const c of comps) files.push(c + '/index.html', c + '/script.js');
for (const f of fs.readdirSync(path.join(ROOT, 'unit-js'))) if (f.endsWith('.js')) files.push('unit-js/' + f);
files.push('unit-css/styles.css');

for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const body = f.endsWith('.html') ? stripHtml(src) : stripJs(src, f.endsWith('.css'));
  const bad = body.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => HEB.test(l));
  ok(bad.length === 0, f + ': Hebrew outside comments at line(s) ' + bad.map((b) => b[0]).join(', '));
  ok(!/methodica-science-materials-climate-01|methodica_science_materials_climate_01|720active\/science\//.test(src),
    f + ': carries the Hebrew unit slug, storage key or id prefix');
  if (f.endsWith('.html')) {
    ok(/<html lang="ar" dir="rtl">/.test(src), f + ': <html lang="ar" dir="rtl">');
    /* this unit's buttons are empty elements that show data-label through CSS (as the Hebrew twin), so the
       -02 check "data-label equals the visible label" does not apply; their text is covered by the Hebrew scan. */
  }
}
/* Hebrew written as \u05xx escapes reaches the page too (live round 26.11: the drop-zone aria-label
   'מקום לגרירה N' was written that way and no text scan saw it). Allowed only where it never renders:
   matching / stripping regexes and the Hebrew labels sent to the shared report form. */
const ESC = /\\u05[0-9a-fA-F]{2}/;
const ESC_OK = [/_xapiNorm|s\.replace\(_XAPI_BIDI/, /const strip = /, /const lead = /, /var REPORT_TYPE_HE = /];
for (const f of files) {
  fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').forEach((l, i) => {
    if (ESC.test(l)) ok(ESC_OK.some((r) => r.test(l)), f + ':' + (i + 1) + ': Hebrew as \\u escapes outside the allowed places');
  });
}
const id = fs.readFileSync(path.join(ROOT, 'unit-js/10-identity.js'), 'utf8');
ok(id.includes("XAPI_ID_PREFIX = '" + PREFIX + "'"), '10-identity XAPI_ID_PREFIX = ' + PREFIX);
ok(id.includes("XAPI_UNIT_ID = '" + SLUG + "'"), '10-identity XAPI_UNIT_ID = ' + SLUG);
/* Arabic media: the vendor's Arabic narration (S1-S4, re-timed 03.12) and the repainted charts replaced the Hebrew
   files under the SAME names, so there is nothing to tell apart by name here; the Hebrew-in-Arabic scan and the
   screen walk cover them. */
const mdir = path.join(ROOT, 'metadata');
const unit = JSON.parse(fs.readFileSync(path.join(mdir, SLUG + '_unit.json'), 'utf8'));
ok(unit.id === SLUG, '_unit.json id = ' + SLUG);
ok(!(unit.targetSectors || []).some((s) => /arab|druze|bedouin/.test(s)), '_unit.json: no Arab sector added by us (MOE adds them)');
for (const c of comps) {
  const m = JSON.parse(fs.readFileSync(path.join(mdir, c + '.json'), 'utf8'));
  ok(m.id === PREFIX + c + '/', c + '.json id');
  ok(m.learningUnitId === SLUG, c + '.json learningUnitId');
  ok(JSON.stringify(m.languages) === '["Arabic"]', c + '.json languages Arabic');
  const ids = JSON.stringify(m).match(/https:\/\/lomdot[^"]*/g) || [];
  /* every id is an Arabic one */
  ok(ids.every((u) => u.startsWith(PREFIX + SLUG + '-0')), c + '.json: every id under ' + PREFIX + SLUG + '-0N/');
  ok((m.subContent || []).every((it) => it.id.startsWith(PREFIX + c + '/')), c + '.json: every item under ' + PREFIX + c + '/');
}
console.log('verify-arabic: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
