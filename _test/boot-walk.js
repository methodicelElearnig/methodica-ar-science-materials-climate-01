/* Browser pass in real Chrome, served from a SUBPATH (the unit sits one folder below the server root, as
 * on the CDN): per component, what the boot downloads, then a walk of every screen through goTo().
 * A TOOL for the optimization report (guide §15.4, BOOT-AND-RESUME-HARDENING §6 rule 4), not a suite:
 *
 *   NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/boot-walk.js
 *
 * Reports per component: boot media (files + bytes, cache disabled, 2.5 s after load - so the
 * one-screen-ahead warm-up of unit.js mcWarmNext is included), fonts loaded, then for the walk: failed
 * requests (404 / network), page errors, images that did not draw, clips without a src.
 * Exit code 1 on any failed request, page error or undrawn image.
 */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..'), UNIT = path.basename(ROOT), SERVE = path.dirname(ROOT);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const f = path.join(SERVE, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(SERVE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  const size = fs.statSync(f).size, range = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
  const head = { 'Content-Type': T[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  if (range) {
    const a = Number(range[1]), b = range[2] ? Number(range[2]) : size - 1;
    r.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': b - a + 1 });
    return fs.createReadStream(f, { start: a, end: b }).pipe(r);
  }
  r.writeHead(200, { ...head, 'Content-Length': size });
  fs.createReadStream(f).pipe(r);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/${UNIT}`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  let bad = 0;
  for (let i = 1; i <= 7; i++) {
    const part = `${UNIT}-0${i}`;
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 710 });
    await page.setCacheEnabled(false);
    const failed = [], errors = [], media = {};
    page.on('pageerror', e => errors.push(String(e.message || e)));
    page.on('requestfailed', q => { if (!/ERR_ABORTED/.test((q.failure() || {}).errorText || '')) failed.push(q.url().replace(base, '') + ' ' + (q.failure() || {}).errorText); });
    page.on('response', s => {
      const u = s.url().replace(base + '/', '').split('?')[0];
      if (s.status() >= 400 && !/favicon.ico$/.test(u)) failed.push(u + ' ' + s.status());
      if (/\.(png|jpe?g|mp4|mp3)$/.test(u)) media[u] = fs.statSync(path.join(ROOT, u.replace(/^\.\.\//, ''))).size;
    });
    await page.goto(`${base}/${part}/index.html`, { waitUntil: 'load' });
    await sleep(2500);
    const boot = { ...media }, bootBytes = Object.values(boot).reduce((a, b) => a + b, 0);
    const fonts = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').length; });
    const walk = await page.evaluate(async () => {
      const P = window.PART_CONFIG, out = [];
      for (let n = P.start; n <= P.end; n++) {
        goTo(n);
        await new Promise(r => setTimeout(r, 500));
        const scr = document.querySelector('.screen.active');
        if (!scr || Number(scr.dataset.screen) !== n) { out.push(`screen ${n} did not open`); continue; }
        for (const el of scr.querySelectorAll('img[src]')) {
          if (!el.complete) { try { await el.decode(); } catch (e) {} }
          if (!el.naturalWidth) out.push(`s${n}: ${el.getAttribute('src')} did not draw (loading=${el.loading})`);
        }
        for (const v of scr.querySelectorAll('video')) if (!v.getAttribute('src')) out.push(`s${n}: a clip without src`);
      }
      return out;
    });
    console.log(`${part}: boot media ${bootBytes.toLocaleString('en')} bytes [${Object.entries(boot).map(([u, b]) => u.split('/').pop() + ' ' + b.toLocaleString('en')).join(', ')}], fonts loaded ${fonts}`);
    for (const x of [...failed, ...errors, ...walk]) { bad++; console.log('  FAIL ' + x); }
    await page.close();
  }
  await browser.close(); server.close();
  console.log(bad ? `${bad} problems` : 'walk clean: no failed request, page error or undrawn image');
  process.exit(bad ? 1 : 0);
})();
