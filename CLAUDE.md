# Unit: methodica-ar-science-materials-climate-01 (Arabic twin)

**Before any change, read `../../KNOWN-ISSUES.md` (the unit folder, outside git) and remind Vadim of it.**

The Arabic twin of `methodica-science-materials-climate-01` (Hebrew repo
`methodicelElearnig/methodica-science-materials-climate-01`), 720 science, יעד 22 "תועלת, מחיר סביבתי, שינוי אקלים
ותרשים זרימה" / "المواد: الفائدة والثمن البيئي". Same engine, screens, flow, gates, hints, scoring, reporting and
resume: **functionality is the Hebrew unit's; only learner-visible text (and the Arabic narration / charts) differs.**
Comments and docs stay Hebrew/English. Arabic RTL (`<html lang="ar" dir="rtl">`), client `-main` shape: seven
component folders `methodica-ar-science-materials-climate-01-01…07` + shared `unit-js/`, `unit-css/`,
`unit-assets/`, and `metadata/` (unit + one JSON per component). Screens are numbered globally (0-45,
`TOTAL_SCREENS = 46`); each component's `script.js` `PART_CONFIG` bounds its range.

## Twin status

- **Level with Hebrew `1ddbbd7` (21.12.26, the Hebrew head and its live package `2026-12-21`).** The 21.12 Monday
  fixes went into both repos together (Hebrew PR #11, this repo's PR #3), not as a port. Before that: level with
  Hebrew `ab224ba` (03.12.26). The Arabic build
  (`0e31dfb` 03.12, XLIFF `methodica-science-materials-climate-01_target-01_he-ar.xlf` applied, repainted charts;
  `c67f5ef` Arabic narration re-timed; `f7e2b47` / `2ffe528` / `cd2ba1a` reviewer notes and terms, 14-15.12) was made
  from the Hebrew tree after reporting and resume (≈ `ac9756f`), and the Hebrew commits after it are records only
  (`dcb3f52` LIVE-VERIFICATION + `_test/kata-probe.mjs`, `9653b00` CLAUDE.md), so no Hebrew code had to be ported.
  On 20.12.26 it got the twin layer (branch `vadimr/feat/parity-with-he-2026-12`): Arabic identity, the 15.12 Arabic
  metadata with Kata's patterns, Hebrew literals as `\u` escapes, `_test/verify-arabic.js`, this file.
- **Porting a Hebrew change from now on:** `git -C <he> format-patch -1 <sha> --stdout -- . ':!metadata'` →
  rename `methodica-science-materials-climate-01` → `methodica-ar-science-materials-climate-01` in the patch paths →
  `git apply -C1 --reject`; redo rejected hunks by hand keeping the Arabic text (after a reduced-context apply read
  every hunk back: guide §9, the climate-02 `onQuizCommitted` trap); port the matching `_test` change; bump `?v=`
  in all seven pages and on `XAPI_METADATA_FILE` (one value); metadata changes go into the Arabic files by hand
  (Kata is the source of truth); commit as "… - port of methodica-science-materials-climate-01 <sha>". Then
  `node _test/verify-arabic.js`.

## Identity (differs from Hebrew on purpose)

| | Hebrew | Arabic (this repo) |
|---|---|---|
| component folders / slugs | `methodica-science-materials-climate-01-0N` | `methodica-ar-science-materials-climate-01-0N` |
| `XAPI_ID_PREFIX` | `…/metodica/720active/science/materials-climate/01/` | `…/metodica/720/ar/science/materials-climate/01/` |
| `XAPI_UNIT_ID` | `methodica-science-materials-climate-01` | `methodica-ar-science-materials-climate-01` |
| storage keys | `matclimate01_selectedCharacter`, `lomda_nav_edges::methodica-science-…`, `methodica_science_materials_climate_01_c0N_result` | `ar_matclimate01_selectedCharacter`, `lomda_nav_edges::methodica-ar-science-…`, `methodica_ar_science_materials_climate_01_c0N_result` |
| content served from | `…/720/science/materials-climate/01/` | `…/720/ar/science/materials-climate/01/` |
| `XAPI_METADATA_FILE` | `?v=` (since Hebrew PR #10, live 21.12) | `?v=` like every code reference (guide §9: CloudFront keeps a copy per encoding) |
| Kata | its own unit (published 03.12) | **no unit of its own**: 7 components inside the Hebrew unit (`send-metadata.ps1` parent-unit mode); read through the Hebrew key (`retrieve-metadata.ps1 -UnitKey methodica-science-materials-climate-01`; a `methodica-ar-…` key is a 404) |

The xAPI library stays `…/720active/common/xapi-720-l.js` (shared by all of 720).

- **Arabic components stay `draft`** until MOE approves the Arabic version in writing. `send-metadata.ps1 -Publish` throws.
- **No Arab sectors from us** (MOE, 25.11): MOE adds them after approving. The unit's `ar` title is a separate,
  owner-approved title-only PATCH (the Hebrew sender sends `{ he }` only, `$UnitTitleAr = $null`).
- Metadata: the 15.12 Arabic files (Vadim 20.12), re-ided and given Kata's patterns by rule on 20.12.26;
  `informationToBot` stays Hebrew. Review: `docs-and-tools/METADATA-REVIEW.md`.
- `docs-and-tools/*.md` records (KATA-REGISTRATION, REPORTING-RESUME, CATALOGUE-MAP, OPTIMIZATION-*) are the Hebrew
  unit's of 03.12, kept as they came: their ids, dates and counts are the Hebrew ones.

## Arabic conventions in this unit

- **No Hebrew character outside comments in shipped code** (`_test/verify-arabic.js`,
  `Tools/kata-rounds/scan-hebrew-in-arabic.py`). The only Hebrew that code needs is written as `\u` escapes: the
  issue form's problem-type labels (`unit-js/report-modal.js` `REPORT_TYPE_HE`: the shared form gets the Hebrew
  label, the learner sees the Arabic option), the `שימו לב` hint regex and the apostrophe class in `_xapiNorm`.
- `_xapiNorm` strips invisible bidi characters (`_XAPI_BIDI`, guide §6.3c rule 5).
- Free text keeps Arabic letters (`quizInputChange` allowText strip includes `\u0600-\u06FF`).
- Font Calibri (Carlito, Arial) instead of Assistant; the Arabic build's layout rules sit at the end of
  `unit-css/styles.css` ("Arabic build"): wider check button, wrapping tokens, flip-card backs, S13, S43.
- Arabic media under the Hebrew names: narration `narration-s1…s3`, `narration-s4-1…5` (sped ×1.15, `data-t`
  re-timed), charts `graph-consensus.jpg`, `study-1.png`, `waste-graph*.svg`, `graph-1.png`, `bottle-graphs-deck.jpg`,
  `pb-graph-1…3.jpg`, `unit-assets/img/graph-ai-summary.png`. The other pictures are the Hebrew ones and carry no text.

## Facts

- **Hebrew deck (01.12.26):** "יעד 22_להפקה_ 291126", **60 slides**. Peak A = slides 48-54 -> screens 34-40 (36 = part א,
  37 = graphs: swapped), peak B = slides 56-60 -> screens 41-45. The deck, its PDF export, `docs/forensics/`,
  `KICKOFF.md`, `producer-assets/`, `tools/*.py` and `index_dev.html` were removed from the tree by the producer;
  they exist only in the Hebrew repo's history (before `1fd0512`).
- **Components and screens:** 01 = 0-8 (learn), 02 = 9-17 (practice), 03 = 18-26 (practice 2), 04 = 27-29 (class
  task), 05 = 30-33 (challenge), 06 = 34-40 (peak A), 07 = 41-45 (peak B).
- **Engine:** the generator engine (`engine.js` / `quiz-engine.js` / `questions.js` / `unit.js`), character-materials-02's
  shared layer (liquid-uses lineage) + read-visual-rep-02's character choice and carousel. `unit.js` prefix `mc`.
  Engine opt-in added here: `fb.retryBody` (a retry popup with a body). methodica-science-materials-uses-01 took its
  engine from this unit, so it is the closest sibling.
- **SCIENCE theme** (`data-subject-theme="science"`).
- **Companions:** tall YELLOW `character-yellow` (LEFT on screen 0) + PURPLE `character-purple` (RIGHT); storage key
  `ar_matclimate01_selectedCharacter`. Every transition slot plays a clip per monster (`CHARACTER_ASSETS`, unit.js);
  `mcSwapMedia` swaps img<->video and carries the img's slot height. Screen 0 plays yellow-popcorn / purple-selection.
  Peak launches = the climbing clips.
- **Narration:** comic panels (S1-S3) play one joined track each (`assets/audio/narration-sN.mp3`); the audio clock
  drives the reveal (`data-t`), ONE play/pause button, המשך only after the end. The S4 carousel plays
  `narration-s4-1…5.mp3` (name built at runtime, `unit.js`), המשך after the last card.

## Screens, items and questions

Items are `<component>-NNN` in `metadata/`. 24 graded questions = 24 metadata questions.

| Comp | Item | Screens | Question (screen: engine type -> catalogue type) |
|---|---|---|---|
| 01 | 001 | 0-3 | none (companion pick, narrated comics) |
| 01 | 002 | 4 | none (carousel) |
| 01 | 003 | 5 | S5: dnd -> matching |
| 01 | 004 | 6-7 | S7: single -> choice |
| 01 | 005 | 8 | S8: single -> choice |
| 02 | 001 | 9-10 | S10: dropdown, any order -> performance |
| 02 | 002 | 11 | S11: dnd -> sequencing |
| 02 | 003 | 12-14 | S14: single -> choice |
| 02 | 004 | 15 | S15: single -> choice |
| 02 | 005 | 16-17 | S16: single -> choice (S17 = flip cards) |
| 03 | 001 | 18-19 | S19: multi -> choice |
| 03 | 002 | 20 | S20: dnd -> matching |
| 03 | 003 | 21 | S21: single -> choice |
| 03 | 004 | 22 | S22: dnd -> matching |
| 03 | 005 | 23-25 | q1 S24: dnd -> matching; q2 S25: single -> choice |
| 03 | 006 | 26 | S26: dropdown -> performance |
| 04 | 001 | 27-29 | none (S29 = two free-text boxes, never checked) |
| 05 | 001 | 30-31 | S31: multi -> choice |
| 05 | 002 | 32 | S32: dropdown, any order -> performance |
| 05 | 003 | 33 | S33: single -> choice |
| 06 | 001 | 34-40 | q1 S36: single -> choice; q2 S38: dropdown -> performance; q3 S40: dnd -> sequencing |
| 07 | 001 | 41-45 | q1 S43: single -> choice; q2 S44: dropdown -> performance; q3 S45: dropdown -> performance |

- **Thresholds promised on screen** (Arabic "على الأقل"): 02 4 of 5, 03 3 to go on, 06 and 07 2 of 3. 01, 04 and 05 promise none.
- **Gates that hold המשך without a question:** narration end (S1-S3), last carousel card (S4), all three flip cards
  (S17), both text boxes filled (S29).
- Every question has `maxAttempts: 2`. No learning-path choice, no true/false, no guided items, no video.

## Working rules

- Line endings are LF (`.gitattributes`). Build packages from a fresh checkout.
- `metadata/` in the repo must equal Kata. Kata is the source of truth once the unit is registered: sync Kata -> repo,
  never the other way as a side effect of a code change.
- One `?v=` value on every code reference, the same in all seven pages (now `2026122201ar`, also on `XAPI_METADATA_FILE`), bumped with any code change.
- **21.12.2026 (MOE Monday items, PR #3, LIVE):** every multi-dropdown question is Kata `performance`
  (stepId = the old matching source label, so the xAPI string is unchanged); `_canonTargets` reads `response`. The
  item of 06 / 07 (one item = the whole promised set) reports the gate's result (`_itemIsPartSet`, proportion-01's
  rule). Text fixes in 02-002, 03-004, 03-006, 07-001 and the consensus alt; Arabic rows: 03-002 الكوبالت, 01-003 المناسب, 03-001 no tatweel. 22 Kata item PATCHes
  (he 10 + ar 12) sent 21.12, Kata = `metadata/`. Its three open decisions were settled 22.12 (below). Record:
  `../../../QA/2026-12-21_lane6-materials-climate-01/STATUS.md`.
- **22.12.2026 (the last MOE Monday items, PR #5, LIVE):** 02-002 has six cards (the
  transport card is out); S13 shows `unit-assets/img/graph-ai-summary-marked.png` (yellow marks, drawn by us, with two misspellings added on purpose: الإلكتورنية, المصرد; S32
  keeps the unmarked picture); in 06 part ב is S38 and the "Kanji finished the calculations" bridge S39 (they changed places).
  Saved progress from before is upgraded: `RESUME_LAYOUT` in 02 / 06 `script.js`, `upgradePayload` in `70-platform.js`.
  **Any later move of a screen or a drag card needs the same** (answers are saved by screen number, cards by index).
  Kata PATCHes (he 2, ar 3) sent 22.12, Kata = `metadata/`. Package
  `../../deployments/2026-12-22` (106 files, `main` `d2c565c`), live rounds 6/6. Rolling back to `2026-12-21` would misread new saved progress. Record: `../../../QA/2026-12-22_lane17-materials-climate-01/STATUS.md`.
- Reporting and resume follow `Documentation/reporting-and-resume/` (the guide and the 03.11 hardening document).

## Platform layer (reporting and resume)

- `unit-js/10-identity, 20-xapi, 40-resume, 50-loader, 90-boot` are materials-uses-01's with this unit's ids;
  `70-platform.js` is this unit's glue. Load order in every page: 10, 20, 40, 50, `script.js`, motion, quiz-engine,
  questions, unit, report-modal, engine, 70, 90. Each component's `script.js` holds its catalogue map and gates.
- **Resume: ON** (`RESUME_ENABLED = true`, library `-l`). Changing the library letter means `LIB720`, the `[ghijkl]`
  regex and the preload links together. Any new stateful screen needs its state in `capturePartPayload` /
  `applyResumeVars` (`payload.mc`), a flush when its gate opens without a click (`onUnitState(true)`), and
  `restoreEndedButton()` in its gate if it is a component's last screen.
- A correct any-order dropdown (S10, S32) is reported in the catalogue's canonical order (`_canonTargets`), never from
  `q.blanks[i].correct`, which the engine re-aligns to the learner.
- Each component's last forward click reports `completed` and navigates nowhere; 03 can end on S22 (`XAPI_STOP`).
  `?dev=1` without `?registration` keeps the walk across components.
- Records: `docs-and-tools/REPORTING-RESUME.md`, `CATALOGUE-MAP.md`, `KATA-REGISTRATION.md`, `OPTIMIZATION-REPORT.md`.
- **Live package since 22.12.2026: `2026-12-22`** (above). The state on 21.12: **live on the CDN as a draft.** `gs://dgt-gcp-moe-metodica/720/ar/science/materials-climate/01/`;
  package `../../deployments/2026-12-21` (105 files, from `main` `790c2db`; bucket and public CDN 105/105); live rounds
  9/9 (`../../kata-rounds/2026-12-21/`). Before: `2026-12-20`.
- Kata: 7 **draft** Arabic components inside the Hebrew unit. Every Kata write and every CDN upload only on the owner's word. Key:
  `2026/Tools/full-kata-link/kata-api-key.txt` via `$env:KATA_API_KEY`, never printed.

## Toolchain

Serve the unit root on **8801** (`materials-climate-01-ar` in `2026/.claude/launch.json`; the Hebrew twin uses 8800). Headless Chrome may stall the audio clock - test the narration with a simulated
clock.
