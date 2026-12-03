# Optimization baseline — 2026-12-03

Taken after hygiene and the delivered metadata (`ba78db9`), before any optimization
(ADDING-REPORTING-AND-RESUME §15.4 step 1), following methodica-science-materials-uses-01 (same engine, same
tools). "Shipped" = the seven component folders, `unit-assets/`, `unit-css/`, `unit-js/` and the root `index.html`
(the package allowlist later drops the root redirect and the `.deckignore` file).

| | Bytes | Files |
|---|---|---|
| Shipped | 18,634,430 | 102 |
| Images, JPEG | 6,165,984 | 26 |
| Images, PNG | 5,398,925 | 12 |
| Clips (MP4) | 4,438,289 | 14 |
| Narration (MP3, 96–128 kbps) | 1,757,972 | 8 |
| HTML (seven pages + root redirect) | 118,494 | 8 |
| `unit-css/styles.css` | 442,571 (9,057 lines) | 1 |
| `unit-js/` | 240,162 | 6 |
| SVG, fonts, `.deckignore` | 65,103 | 20 |

Per folder: 01 = 3,589,542 · 02 = 2,906,816 · 03 = 270,313 · 04 = 176,265 · 05 = 2,677,483 · 06 = 1,278,102 ·
07 = 1,654,926 · unit-assets = 5,397,639 · unit-css = 442,571 · unit-js = 240,162.

## Clips

All 14 are the companions' clips in `unit-assets/video/`, without an audio track, 4–8 s.

| File | Size | Frame | kbps |
|---|---|---|---|
| `yellow-climbing.mp4` (S34, S41) | 425,844 | 800×598, 24 fps | 843 |
| `purple-selection.mp4` (S0) | 475,043 | 586×800 | 647 |
| `purple-jump-rope.mp4` (S6) | 423,924 | 632×710, 30 fps | 565 |
| `yellow-warmup.mp4` (S6) | 281,525 | 608×694 | 563 |
| `yellow-cheese-puff.mp4` (S9) | 260,035 | 378×720 | 520 |
| `purple-rubik.mp4` (S9) | 252,788 | 530×702 | 506 |
| `purple-glow.mp4` (S23) | 466,407 | 656×720 | 466 |
| `purple-backflip.mp4` (S18) | 447,190 | 656×692 | 447 |
| `purple-climbing.mp4` (S34, S41) | 318,116 | 674×712 | 427 |
| `yellow-paint.mp4` (S27) | 207,508 | 640×702, 30 fps | 415 |
| `purple-magic.mp4` (S30) | 393,208 | 606×678 | 393 |
| `purple-read.mp4` (S27) | 215,898 | 512×632 | 296 |
| `yellow-smart.mp4` (S18, S30) | 135,432 | 356×706, 30 fps | 269 |
| `yellow-popcorn.mp4` (S0, S23) | 135,371 | 592×556, 30 fps | 269 |

## Images

The graphs are delivered at 1,494–2,000 px wide; three of them and the three companion stills are 24/32-bit PNG.
Drawn boxes are measured in `media-display-boxes.json`.

Dead (named by nothing anywhere in the repo, 1,669,478 bytes): 06 `bottle-graphs.jpg` (417,956; the screen uses
`bottle-graphs-deck.jpg`), 07 `food-packaging-bg-hq.jpg` (291,385), `packaging-graphs.jpg` (364,920),
`per-use-graph.jpg` (207,762), and 05 `graph-consensus.jpg` (387,707: `MC_STUDY2` is used only by 02's questions,
which has its own, different file).

Byte-identical: `graph-ai-summary.png` in 02 and 05 (1,352,595 each); `flow-chevron.png` in 01, 03 and 05;
`unit-assets/img/audio/pause-bar-1.svg` = `pause-bar-2.svg` (the two bars of the pause icon).

## Boot

- No `<img>` carries `loading="lazy"`: 17 raster images in the markup off the landing screens, 16 in the
  `questions.js` / `unit.js` templates.
- `unit.js` decodes **every** image of the component at window load (QA 22.11, "images lag"), so the boot downloads
  all of them: 02 = 2.9 MB, 05 = 2.7 MB.
- 01 loads the three comic narrations at boot (`preload="auto"`, 496 KB).
- The companion clips are already painted on a visible screen only (`mcSwapMedia`), so no hidden clip loads at boot.

## Code

- Four `?v=` values on the code references of the seven pages (`2026112602`, `2026120120`, `2026120121`,
  `2026120124`); a few media references carry their own (`?v=3`, `?v=4`, `?v=7`, `?v=2026120101`).
- No sync XHR, no external host except the shared Google Form of the "מצאתם בעיה?" dialog. Fonts are local: one
  variable Assistant woff2 in two subsets (35,988 bytes) — nothing to do.

## CDN

`…/metodica/720/science/materials-climate/01/methodica-science-materials-climate-01-0N/index.html` answers 200 with
a **foreign build** (50,591 bytes, title "מדידת מסה — לומדה"); this unit's own media was never there. So every
media URL of this unit is new and the re-encoded files keep their names.

## Guard

`node _test/verify-assets.js` (ported from materials-uses-01): 405/455 on this baseline; the 50 failures are the work
list above.
