#!/usr/bin/env node
/* =====================================================================
   methodica-ar-science-materials-climate-01 — prune unit-css/styles.css of what can never apply.
   Copied from methodica-science-materials-uses-01/docs-and-tools/prune-css.js (2026-12-03; temp-volume-01 /
   character-materials-02's). One local change: names built around a value (dynHoles, below).

   The stylesheet is the engine package's: core.css and motion.css are pasted in twice, and
   it carries the rules of screens this unit does not have. Three removals, each one a no-op
   by construction (and proven again by _test/css-snapshot.js, 0 differences):

   A. a declaration that can never win: a LATER rule with the SAME selector declares the same
      property with at least the same importance, in the same @media / @supports context or
      outside any. Same selector = same specificity and the same elements, so the later one
      always wins. For a selector list the declaration goes only when that holds for every
      selector of the list. Two declarations of one property inside ONE rule (a fallback pair)
      are never touched.
   B. a selector that names a class or an id used nowhere: not in any component's index.html,
      not in unit-js/*.js, and not starting with a prefix a script concatenates a name from.
      An id with a digit in it is kept (screen ids are built at run time), and so is a name
      that appears only inside :not() / :is() / :where() / :has(). A rule goes when all its
      selectors go.
   C. a @keyframes block that a later @keyframes of the same name replaces.

   Not shipped. From the unit root (css-tree lives with jsdom, outside OneDrive):

     NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node docs-and-tools/prune-css.js            (dry run)
     NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node docs-and-tools/prune-css.js --apply
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const csstree = require('css-tree');

const ROOT = path.resolve(__dirname, '..');
const CSS = path.join(ROOT, 'unit-css', 'styles.css');
const APPLY = process.argv.includes('--apply');
const LIST = process.argv.includes('--names');

const src = fs.readFileSync(CSS, 'utf8');
const ast = csstree.parse(src, { positions: true });

/* ---- the corpus a class / id name can be used from ---- */
const parts = fs.readdirSync(ROOT).filter(d => /^methodica-.*-\d\d$/.test(d));
const corpus = [
  ...parts.map(p => fs.readFileSync(path.join(ROOT, p, 'index.html'), 'utf8')),
  ...parts.map(p => fs.readFileSync(path.join(ROOT, p, 'script.js'), 'utf8')),
  ...fs.readdirSync(path.join(ROOT, 'unit-js')).filter(n => n.endsWith('.js'))
    .map(n => fs.readFileSync(path.join(ROOT, 'unit-js', n), 'utf8')),
].join('\n');
const words = new Set(corpus.match(/[A-Za-z_][\w-]*/g));
/* a name a script builds: 'lq-step-' + n, `m-${kind}` … — everything under the prefix is kept */
const dynPrefixes = new Set();
for (const m of corpus.matchAll(/([A-Za-z_][\w-]*[-_])(?=\$\{|['"`]\s*\+)/g)) dynPrefixes.add(m[1]);
/* materials-climate-01 (2026-12-03): a name built AROUND a value, with no dash before the hole -
   `mc-q${n}-char` (unit.js mcQCompanion: .mc-q7-char / .mc-q8-char). The prefix rule above misses it
   (the first prune dropped both rules; css-snapshot caught it on s8). Everything that starts with the
   text before the hole and ends with the text after it is kept. */
const dynHoles = [];
for (const m of corpus.matchAll(/([A-Za-z_][\w-]*[A-Za-z0-9])\$\{[^}]*\}([\w-]*)/g)) dynHoles.push([m[1], m[2]]);
const nameUsed = (name, isId) => {
  if (words.has(name)) return true;
  if (isId && /\d/.test(name)) return true;
  for (const p of dynPrefixes) if (name.startsWith(p)) return true;
  for (const [pre, post] of dynHoles) if (name.length > pre.length + post.length && name.startsWith(pre) && name.endsWith(post)) return true;
  return false;
};

/* ---- collect the style rules, in source order ---- */
const rules = [];          // {node, ctx, selectors:[{text, node, dead}], decls:[{prop, important, node}]}
const keyframes = [];      // {name, node}
(function walk(list, ctx) {
  list.forEach(node => {
    if (node.type === 'Rule' && node.prelude.type === 'SelectorList') {
      const selectors = node.prelude.children.toArray().map(s => ({ text: csstree.generate(s), node: s, dead: false }));
      const decls = [];
      node.block.children.forEach(d => {
        if (d.type === 'Declaration') decls.push({ prop: d.property.startsWith('--') ? d.property : d.property.toLowerCase(), important: !!d.important, node: d, dead: false });
      });
      rules.push({ node, ctx, selectors, decls });
    } else if (node.type === 'Atrule') {
      const name = node.name.toLowerCase();
      if (/keyframes$/.test(name)) keyframes.push({ name: csstree.generate(node.prelude), node });
      else if ((name === 'media' || name === 'supports') && node.block) {
        walk(node.block.children, ctx + '@' + name + ' ' + csstree.generate(node.prelude) + ' ');
      }
    }
  });
})(ast.children, '');

/* ---- B: selectors naming a class / id used nowhere ---- */
const deadNames = new Set();
for (const r of rules) {
  for (const s of r.selectors) {
    /* a name inside :not() / :is() / :where() / :has() does not decide whether the selector
       can match (`.a:not(.gone)` matches every .a), so those are left alone */
    let inFn = 0;
    csstree.walk(s.node, {
      enter(n) {
        if (n.type === 'PseudoClassSelector' && n.children) { inFn++; return; }
        if (inFn) return;
        if (n.type === 'ClassSelector' && !nameUsed(n.name, false)) { s.dead = true; deadNames.add('.' + n.name); }
        if (n.type === 'IdSelector' && !nameUsed(n.name, true)) { s.dead = true; deadNames.add('#' + n.name); }
      },
      leave(n) { if (n.type === 'PseudoClassSelector' && n.children) inFn--; },
    });
  }
}

/* ---- A: declarations a later same-selector rule always overrides ---- */
/* last[selector][prop] = list of {idx, ctx, important}, in source order */
const later = new Map();
rules.forEach((r, idx) => {
  for (const s of r.selectors) {
    if (s.dead) continue;
    for (const d of r.decls) {
      const k = s.text + '\u0001' + d.prop;
      if (!later.has(k)) later.set(k, []);
      later.get(k).push({ idx, ctx: r.ctx, important: d.important });
    }
  }
});
let deadDecls = 0;
rules.forEach((r, idx) => {
  const live = r.selectors.filter(s => !s.dead);
  if (!live.length) return;
  for (const d of r.decls) {
    const beaten = live.every(s => later.get(s.text + '\u0001' + d.prop).some(o =>
      o.idx > idx && (o.ctx === '' || o.ctx === r.ctx) && (o.important || !d.important)));
    if (beaten) { d.dead = true; deadDecls++; }
  }
});

/* ---- C: @keyframes replaced by a later one of the same name ---- */
const lastKf = new Map();
keyframes.forEach((k, i) => lastKf.set(k.name, i));
const deadKf = keyframes.filter((k, i) => lastKf.get(k.name) !== i);

/* ---- edits, as source ranges ---- */
const cuts = [];           // [start, end, replacement]
const cutNode = n => {
  let a = n.loc.start.offset, b = n.loc.end.offset;
  while (a > 0 && (src[a - 1] === ' ' || src[a - 1] === '\t')) a--;        // its indent
  if (src[b] === '\r') b++;
  if (src[b] === '\n') b++;                                                 // its line break
  cuts.push([a, b, '']);
};
const cutDecl = n => {
  let a = n.loc.start.offset, b = n.loc.end.offset;
  while (src[b] === ' ' || src[b] === '\t') b++;
  if (src[b] === ';') b++;
  const lineStart = src.lastIndexOf('\n', a - 1) + 1;
  const alone = /^[ \t]*$/.test(src.slice(lineStart, a)) && /^[ \t]*(\r?\n)/.test(src.slice(b));
  if (alone) { a = lineStart; b = src.indexOf('\n', b) + 1; }               // the whole line
  else while (src[b] === ' ') b++;                                          // one-line rule: the gap after
  cuts.push([a, b, '']);
};
let deadRules = 0, deadSelectors = 0;
for (const r of rules) {
  const liveSel = r.selectors.filter(s => !s.dead);
  const liveDecl = r.decls.filter(d => !d.dead);
  const hasOther = r.node.block.children.toArray().some(c => c.type !== 'Declaration');
  if (!liveSel.length || (!liveDecl.length && !hasOther)) { deadRules++; cutNode(r.node); continue; }
  if (liveSel.length < r.selectors.length) {
    deadSelectors += r.selectors.length - liveSel.length;
    const multi = /\n/.test(src.slice(r.node.prelude.loc.start.offset, r.node.prelude.loc.end.offset));
    cuts.push([r.node.prelude.loc.start.offset, r.node.prelude.loc.end.offset,
      liveSel.map(s => src.slice(s.node.loc.start.offset, s.node.loc.end.offset)).join(multi ? ',\n' : ', ')]);
  }
  r.decls.filter(d => d.dead).forEach(d => cutDecl(d.node));
}
deadKf.forEach(k => cutNode(k.node));

cuts.sort((x, y) => x[0] - y[0]);
let out = '', pos = 0;
for (const [a, b, rep] of cuts) {
  if (a < pos) continue;                       // inside a range already cut
  out += src.slice(pos, a) + rep; pos = b;
}
out += src.slice(pos);
/* an @media / @supports left with nothing but white space */
out = out.replace(/@(?:media|supports)[^{}]*\{\s*\}[ \t]*\r?\n?/g, '');
out = out.replace(/\n{4,}/g, '\n\n\n');

csstree.parse(out, { onParseError: e => { throw new Error('the pruned stylesheet does not parse: ' + e.message); } });

console.log(`rules ${rules.length}; removed: ${deadRules} rules, ${deadSelectors} selectors from lists, ` +
  `${deadDecls} declarations that can never win, ${deadKf.length} replaced @keyframes; ` +
  `${deadNames.size} class / id names used nowhere`);
console.log(`styles.css ${Buffer.byteLength(src)} -> ${Buffer.byteLength(out)} bytes` + (APPLY ? '' : ' (dry run)'));
if (LIST) console.log([...deadNames].sort().join(' '));
if (APPLY) fs.writeFileSync(CSS, out);
