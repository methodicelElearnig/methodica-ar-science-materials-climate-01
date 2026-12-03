# Optimization report — 2026-12-03

Done before reporting pins any path (ADDING-REPORTING-AND-RESUME §15, BOOT-AND-RESUME-HARDENING §2.4–2.5, §6 rules
4–5). Baseline: `OPTIMIZATION-BASELINE.md`. Tools and method are methodica-science-materials-uses-01's.

| | Before | After |
|---|---|---|
| Shipped | 18.63 MB (102 files) | **10.59 MB (93 files)** |
| Images, JPEG | 6.17 MB (26) | 3.22 MB (21) |
| Images, PNG | 5.40 MB (12) | 1.06 MB (9) |
| Clips | 4.44 MB (14) | 3.80 MB (14) |
| Narration | 1.76 MB (8) | 1.76 MB (8), untouched |
| `styles.css` | 442,571 bytes | 313,573 bytes |
| Boot media per component | whole component (02 = 2.9 MB, 05 = 2.7 MB) | 0.14–0.82 MB (below) |

Per folder after: 01 = 3,308,579 · 02 = 430,378 · 03 = 269,959 · 04 = 158,338 · 05 = 303,328 · 06 = 629,617 ·
07 = 395,113 · unit-assets = 4,536,402 · unit-css = 313,573 · unit-js = 242,198.

## Commits (one class of change each)

| Commit | What |
|---|---|
| Asset contract guard | `_test/verify-assets.js` |
| Five unused images deleted | 1,669,478 bytes (list in the baseline) |
| Byte-identical files hoisted | `graph-ai-summary.png` and `flow-chevron.png` to `unit-assets/img/`; one `pause-bar` icon |
| 17 images re-encoded | 7.85 → 3.58 MB (below) |
| Five clips re-encoded | 1.87 → 1.23 MB (below) |
| Lazy images, narration `preload="none"`, one `?v=` | the boot fetches only its landing screen's media (below) |
| `styles.css` pruned | 442,571 → 313,573 bytes (below) |

## Images

`docs-and-tools/reencode-media.py`, rows in `reencode-rows.md`, boxes in `media-display-boxes.json` measured in Chrome
on every screen 0–45. PNG: libimagequant 256 colours (quality floor 70) then `oxipng -o4`; JPEG: q82 progressive.
Files under 100 KB are untouched; a JPEG that is only re-encoded (not resized) is kept unless it gains ≥ 10 %.

- **Resized (1):** `pencil-boy.png` 640×861 → 317×426 (2 × its 158×213 box), 617,433 → 44,444.
- **Quantised at natural size (6 PNG):** `graph-ai-summary.png` 1,352,595 → 423,848, `graph-1.png` 846,755 → 213,256,
  `study-1.png`, and the three companion stills. Looked at 1:1: the fur and the graph's sky gradient show no banding.
- **Re-encoded at natural size (10 JPEG):** the three comics, `graph-consensus.jpg` 643,426 → 294,166, the 06 and 07
  graphs and backdrops, `plastic-road.jpg`.
- **Kept (2):** `bottles-bg.jpg` (2560 wide = 2 × its full-bleed box, no gain), `carousel-1.jpg` (no gain).
- **Natural size kept on purpose:** every image the learner can zoom (the overlay draws it near full canvas).

File names are kept: the CDN folder holds only a foreign build, so every media URL is new. **After the first
deployment a changed image or clip needs a new name** (guide §15.2 rule 6).

## Clips

`libx264 -profile:v high -preset slow -crf 24 -maxrate 440k -bufsize 880k -pix_fmt yuv420p -movflags +faststart -an`
for the clips above 500 kbps. Frame sizes kept (each is drawn at about half its frame, so already ≤ 2 × its box).

| File | Before | After | SSIM |
|---|---|---|---|
| `yellow-climbing.mp4` | 425,844 | 213,274 | 0.989 |
| `purple-selection.mp4` | 475,043 | 342,063 | 0.974 |
| `purple-jump-rope.mp4` | 423,924 | 363,112 | 0.989 |
| `yellow-warmup.mp4` | 281,525 | 156,442 | 0.996 |
| `yellow-cheese-puff.mp4` | 260,035 | 156,112 | 0.991 |

The white ground stays 255,255,255 at the frame corners (checked at 1 s; `yellow-climbing` has two corner pixels at
253, next to the drawing). `purple-rubik.mp4` (506 kbps) gains under 10 % and is untouched; the other eight were
already within budget.

## Boot

- `loading="lazy"` on the 17 raster images in the markup off the landing screens and on the 16 script templates
  (`questions.js`, `unit.js`). SVG icons stay eager.
- `goTo()` (materials-uses-01's block) turns a screen's lazy images eager and gives a `data-src` clip its `src` the
  first time the screen opens. The companion clips need no `data-src`: `mcSwapMedia` paints a clip on a visible
  screen only.
- The S1–S3 narration tracks are `preload="none"`: they load when played (they start on entering the screen, as
  before).
- **`unit.js`, the QA 22.11 "images lag" fix:** it decoded every image of the component at page load, which
  downloaded all of them at boot. It now warms **one screen ahead** (`mcWarmNext`): 600 ms after a screen opens, and
  only once the page has loaded, the next screen's pictures are fetched and decoded. The lag fix is kept; the boot
  cost is one screen.

Boot media (real Chrome, cache disabled, 2.5 s after load, served from a subpath — `_test/boot-walk.js`), the
one-screen warm-up included:

| Component | Boot media |
|---|---|
| 01 | 822,898: the two S0 clips 135,371 + 342,063, and `comic-1.jpg` 345,464 (warm-up) |
| 02 | 156,112: the landing clip |
| 03 | 135,432: the landing clip |
| 04 | 349,108: the landing clip + `plastic-road.jpg` (warm-up) |
| 05 | 213,499: the landing clip + `kids-laptop.jpg` (warm-up) |
| 06 | 656,633: the landing clip + `bottles-bg.jpg` 443,359 (warm-up) |
| 07 | 366,788: the landing clip + `packaging-story.jpg` (warm-up) |

The same walk opens all 46 screens through `goTo`: every image drawn, both fonts loaded, no 404, no page error.

## `styles.css`

`docs-and-tools/prune-css.js` removed:
- 1,234 rules and 88 list selectors that name one of 498 classes or ids used nowhere
- 1,180 declarations that a later rule with the same selector always overrides
- 5 replaced `@keyframes`

Proof: `_test/css-snapshot.js` in real Chrome (128 states, 21,942 element records) shows 0 differences against the old
stylesheet, and 0 between two runs of the old stylesheet.

**One change to the tool.** The first run dropped `.mc-q7-char` / `.mc-q8-char`: `unit.js` builds that class around a
value (`mc-q${n}-char`), and the tool only knew names built after a dash-ended prefix. The snapshot caught it (23
differing records on s8). The tool now keeps every name that starts with the text before such a hole and ends with the
text after it; the re-run is the 0-difference result above.

## One `?v=`

`2026120301` on every code reference of the seven pages (was four values). Media references keep their own.

## Not done

- **Narration MP3s** (1.76 MB) are untouched: the audio clock drives the comic's reveal timings. They load only when
  played.
- **Git history** still holds the producer's deck and source assets (`.git` ≈ 118 MB). A history rewrite is a separate
  decision.
- `quiz-engine.js` ships question types this unit does not use (`statement`, `value-input`, hotspot, applet). Left:
  it is the shared engine.
- Minification: no sibling minifies.

## Guard

`node _test/verify-assets.js`: 436/436. Negative-tested with seven mutations, all caught: a wrong-case path, a lazy
attribute dropped in the markup, one dropped in a script template, a hidden clip with an inline `src`, a
byte-identical copy, an unreferenced file, and a `?v=` that differs in one page.
