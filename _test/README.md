# `_test/` — regression oracle (methodica-ar-science-materials-climate-01)

**Not deployed.** The package allowlist leaves the whole folder out, including the stub libraries
(`xapi-720-l.js` shares its basename with the CDN library by design: the loader's gate reads the name).

| File | What it does |
|---|---|
| `verify-arabic.js` | Static, the Arabic twin: no Hebrew outside comments in shipped code (Hebrew as `\u` escapes only in the allowed places), `lang="ar" dir="rtl"`, no Hebrew slug / key / `720active/science/` prefix, metadata ids under `/720/ar/`, `languages` Arabic, no Arab sector from us. |
| `verify-assets.js` | Static. Every reference resolves case-exact, one `?v=`, no byte-identical media, no unreferenced asset, lazy images, no hidden clip with an inline `src`, landing media ≤ 1 MB per component. |
| `verify-metadata.js` | jsdom. The catalogue contract and the code's map onto it: ids, screens ↔ items (pages, the item's own screen count), every question mapped once, option / pool / token orders = the catalogue's, the engine key = `correctAnswers`, the right answer through the response layer = Kata's pattern, the gates against their opening screens. |
| `verify-report.js` | jsdom. Every component walked right / retry / wrong by the scripted learner: each `answered.last` response = Kata's pattern character for character, items opened and closed once in order, the component result from each promise (stated in the suite, not read from the page), the gates at their edges, the stop in 03, the hint once, Back, the shut end button. `node _test/verify-report.js 03` runs one component. |
| `resume-flow.js` | jsdom. Reloads on the same storage: the gates (narration, carousel, flip cards, text boxes), pending and finished answers, the any-order key, the stop, the end button, the companion with and without its mirror, hints, and the gates saved at once. |
| `write-guard.js` | jsdom. No write before the restore, a failed read closes the writes, the leave save through `-l`, the page head (preloads, cover net), lazy boot media. Family suite, from materials-uses-01. |
| `mutations.js` | Negative tests: 25 mutations of the real source, each must make its suite fail. Restores every file. `node _test/mutations.js <text>` runs the ones whose name or suite contains the text. |
| `boot-walk.js` | A tool, real Chrome, served from a subpath: what each component's boot downloads, then every screen opened through `goTo`. |
| `css-snapshot.js` | A tool: computed style of every element in every state, in Chrome, for a before / after diff. |
| `harness.js` | Shared jsdom boot through the REAL loader (materials-uses-01's). |
| `drive.js` | The scripted learner (page handlers only: options, dropdowns, drags; the companion pick, narration end, carousel, flip cards, text boxes). A plain browser script: usable from a localhost console too. |
| `kata-patterns.json` | The 24 Arabic `correctXapiResponsesPattern` (derived by Kata's rule 20.12.26, `docs-and-tools/METADATA-REVIEW.md`). Refresh after a metadata re-send (`retrieve-metadata.ps1 -KeepRaw`). |
| `kata-probe.mjs` | The live Kata round player (the Hebrew twin's copy of `Tools/kata-rounds/live-round.mjs` + `@open`, `# net slow4g`, `# expect none`). Round files and results live outside the repo: `../../kata-rounds/<date>/` (`make-rounds.js`); 20.12.26: 21/21 PASS. |
| `xapi-720-l.js`, `xapi-720-k.js` | Local stand-ins for the CDN library (sessionStorage). Browser: `?slxapi=1&registration=X&xapiLib=../_test/xapi-720-l.js` on localhost. |

## Running

jsdom 29, css-tree and puppeteer-core live OUTSIDE the OneDrive folder, in `%LOCALAPPDATA%\lomda-test-tf`
(elsewhere: `npm install jsdom@29 css-tree puppeteer-core` in an empty folder outside OneDrive).

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\lomda-test-tf\node_modules"
```

```powershell
node _test/verify-arabic.js
```

```powershell
node _test/verify-assets.js
```

```powershell
node _test/verify-metadata.js
```

```powershell
node _test/verify-report.js
```

```powershell
node _test/resume-flow.js
```

```powershell
node _test/write-guard.js
```

```powershell
node _test/mutations.js
```

A `TypeError ... activeElement` printed after a suite finishes is jsdom calling motion.js's observer on a
window the suite already closed; it is not a failure.

## Results, 2026-12-03

`verify-assets` 520/520 · `verify-metadata` 355 · `verify-report` 1,159 · `resume-flow` 89 · `write-guard` 101 ·
`mutations` 25 of 25 caught.

The first mutation run caught 19 of 25. The six holes were in the suites, not in the unit, and are closed: the report
suite read the gates back from the page it was testing (now stated in the suite); the scripted learner's "wrong" answer
for an any-order question was a right one; a reload with the localStorage mirror hid a companion that was never written
to the document; the any-order key re-alignment was only needed for a retry, which no scenario reached; one mutation
changed nothing a learner could see and was replaced.

## Results, 2026-12-20 (Arabic twin layer)

`verify-arabic` 108 · `verify-assets` 520/520 · `verify-metadata` 355 · `verify-report` 1,159 · `resume-flow` 89 ·
`write-guard` 101 · `mutations` 25 of 25 caught. The Hebrew counts of 03.12 are kept: the twin layer changed ids,
keys and texts, not behaviour.
