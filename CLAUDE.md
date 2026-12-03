# Unit: methodica-science-materials-climate-01

720 SCIENCE unit, יעד 22 "תועלת, מחיר סביבתי, שינוי אקלים ותרשים זרימה". Hebrew RTL, client `-main` shape: seven
component folders `methodica-science-materials-climate-01-01…07` + shared `unit-js/`, `unit-css/`, `unit-assets/`,
and `metadata/` (unit + one JSON per component). Screens are numbered globally (0-45, `TOTAL_SCREENS = 46`); each
component's `script.js` `PART_CONFIG` bounds its range. Everything stays in this one folder; popup renders never go
in it (scratch only).

## Facts

- **Deck (01.12.26):** "יעד 22_להפקה_ 291126", **60 slides**. Peak A = slides 48-54 -> screens 34-40 (36 = part א,
  37 = graphs: swapped), peak B = slides 56-60 -> screens 41-45. The deck, its PDF export, `docs/forensics/`,
  `KICKOFF.md`, `producer-assets/`, `tools/*.py` and `index_dev.html` were removed from the tree by the producer;
  they exist **only in git history** (before `1fd0512`).
- **Components and screens:** 01 = 0-8 (learn), 02 = 9-17 (practice), 03 = 18-26 (practice 2), 04 = 27-29 (class
  task), 05 = 30-33 (challenge), 06 = 34-40 (peak A), 07 = 41-45 (peak B).
- **Engine:** the generator engine (`engine.js` / `quiz-engine.js` / `questions.js` / `unit.js`), character-materials-02's
  shared layer (liquid-uses lineage) + read-visual-rep-02's character choice and carousel. `unit.js` prefix `mc`.
  Engine opt-in added here: `fb.retryBody` (a retry popup with a body). methodica-science-materials-uses-01 took its
  engine from this unit, so it is the closest sibling.
- **SCIENCE theme** (`data-subject-theme="science"`).
- **Companions:** tall YELLOW `character-yellow` (LEFT on screen 0) + PURPLE `character-purple` (RIGHT); storage key
  `matclimate01_selectedCharacter`. Every transition slot plays a clip per monster (`CHARACTER_ASSETS`, unit.js);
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
| 02 | 001 | 9-10 | S10: dropdown, any order -> matching (alternatives) |
| 02 | 002 | 11 | S11: dnd -> sequencing |
| 02 | 003 | 12-14 | S14: single -> choice |
| 02 | 004 | 15 | S15: single -> choice |
| 02 | 005 | 16-17 | S16: single -> choice (S17 = flip cards) |
| 03 | 001 | 18-19 | S19: multi -> choice |
| 03 | 002 | 20 | S20: dnd -> matching |
| 03 | 003 | 21 | S21: single -> choice |
| 03 | 004 | 22 | S22: dnd -> matching |
| 03 | 005 | 23-25 | q1 S24: dnd -> matching; q2 S25: single -> choice |
| 03 | 006 | 26 | S26: dropdown -> matching |
| 04 | 001 | 27-29 | none (S29 = two free-text boxes, never checked) |
| 05 | 001 | 30-31 | S31: multi -> choice |
| 05 | 002 | 32 | S32: dropdown, any order -> matching (alternatives) |
| 05 | 003 | 33 | S33: single -> choice |
| 06 | 001 | 34-40 | q1 S36: single -> choice; q2 S39: dropdown -> matching; q3 S40: dnd -> sequencing |
| 07 | 001 | 41-45 | q1 S43: single -> choice; q2 S44: dropdown -> matching; q3 S45: dropdown -> performance |

- **Thresholds promised on screen:** 02 "4 שאלות לפחות" (of 5), 03 "3 שאלות לפחות כדי להתקדם", 06 and 07
  "להצליח ב-2 לפחות" (of 3). 01, 04 and 05 promise none.
- **Gates that hold המשך without a question:** narration end (S1-S3), last carousel card (S4), all three flip cards
  (S17), both text boxes filled (S29).
- Every question has `maxAttempts: 2`. No learning-path choice, no true/false, no guided items, no video.

## Working rules

- Line endings are LF (`.gitattributes`). Build packages from a fresh checkout.
- `metadata/` in the repo must equal Kata. Kata is the source of truth once the unit is registered: sync Kata -> repo,
  never the other way as a side effect of a code change.
- One `?v=` value on every code reference, the same in all seven pages (now `2026120303`), bumped with any code change.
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
- Kata: 7 **draft** components (03.12). Every Kata write and every CDN upload only on the owner's word. Key:
  `2026/Tools/full-kata-link/kata-api-key.txt` via `$env:KATA_API_KEY`, never printed.

## Toolchain

Serve the unit root on **8800**. Headless Chrome may stall the audio clock - test the narration with a simulated
clock.
