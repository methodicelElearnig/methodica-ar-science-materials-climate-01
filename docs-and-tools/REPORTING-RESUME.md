# Reporting and resume — methodica-science-materials-climate-01

Follows `Documentation/reporting-and-resume/` (the guide and the 03.11 hardening document, at `16e9e10`). Donors, all
read-only: **materials-uses-01** (shared layer, engine hooks, painters, page head and tail — its quiz engine was taken
from this unit), **air-uses-01** (the answer spec for drags and dropdowns), **intro-func-03** (the companion pick).

## State

| Phase | State |
|---|---|
| Optimization | done 03.12 (`OPTIMIZATION-REPORT.md`) |
| Kata registration | done 03.12, 7 draft components (`KATA-REGISTRATION.md`) |
| Reporting | done 03.12 |
| Issue reporting | the dialog reports unit / component / item / page from `METADATA` (checked with the form request intercepted); one real report is left to the unit owner |
| Resume | ON 03.12 (`RESUME_ENABLED = true`, library `-l`) |
| **Tests** | **done 03.12**: `verify-metadata` 355, `verify-report` 1,159, `resume-flow` 89, `write-guard` 101, 25 of 25 mutations caught (`_test/README.md`) |
| Package, CDN, live rounds | next; every upload and every Kata write on the owner's word |

## What reports

- **24 questions**, one `answered` per check (`answered.last` on a right answer or the second attempt), with
  `response` built from the catalogue text (`20-xapi.js` response layer). Map: `CATALOGUE-MAP.md`.
- **Hints:** `requested.1`, once per question.
- **Items:** `initialized` on entry, `completed` when left forward; Back closes nothing.
- **Components:** `completed` on the last forward click, which then navigates nowhere (Kata routes). No unit-level
  statement.

| Component | End screen | Result |
|---|---|---|
| 01 | S8 | no promise: success true, score = right / 3 |
| 02 | S17 | S9 promises 4 of 5: success = at least 4 right, score = right / 5 |
| 03 | S26, or **S22** | S18 promises 3 of the first 4 "כדי להתקדם": below 3 the component ends on S22 (success false) and S23–S26 are not shown; otherwise success true, score = right / 4 |
| 04 | S29 | no question: success true, no score |
| 05 | S33 | no promise: success at 60 % (2 of 3) |
| 06, 07 | S40, S45 | 2 of 3 parts |

## Rules that do not apply here

No learning-path choice (`selected`), no true/false, no guided items, no video. The S0 companion pick reports nothing.
The two text boxes on 04 S29 are never checked and have no catalogue question: no `answered` (MOE 19.11.26, guide §13).

## Decisions

- **Any-order dropdowns** (02 S10: menus 1–2 and 3–4; 05 S32: menus 1–2). Kata holds one canonical order. A correct
  answer is reported in that order whatever order the learner used; a wrong answer is reported as filled. The canonical
  order is read from the catalogue `correctAnswers`, **not** from `q.blanks[i].correct`: `quizCheck` swaps the engine
  key to follow the learner (`quizDdAlignKeys`). Found in the first local walk.
- **The stop in 03** and the gates above: unit owner, 2026-12-03.
- Cross-component hops (`partHop`) remain only under `?dev=1` without `?registration`.

## Checked locally (stub library, real Chrome)

Every component walked right: all 24 right answers equal `_test/kata-patterns.json` character for character (the
multi-selects clicked in reverse order, both any-order questions filled in the other order). Gates: 02 with two wrong =
success false 0.6; 03 with two of the first four wrong = stop on S22, success false 0.5, the button disabled, a second
click does nothing; 05 and 06 with two wrong = success false; 01 with a retry and a wrong = success true 0.67.
The jsdom suites repeat all of this on every run (`_test/README.md`), with the hint (`requested` once per question) and
Back (closes nothing) added.

## Resume

One v6 state document per component (`40-resume.js`), addressed by `?registration`.

| Saved | Where | Why |
|---|---|---|
| current screen, verdicts, every question (submitted and pending, the Retry gate, the answer toggle side, the drag hint) | `payload.q`, `payload.qResults` | |
| narration heard, S1-S3 | `payload.mc.narr` | it opens the forward button; a heard screen comes back with its whole text and the button open |
| carousel card and furthest card, S4 | `payload.mc.car` | the forward button opens on the last card |
| flipped cards, S17 | `payload.mc.flip` | the gate; the cards come back face up |
| the two text boxes, S29 | `payload.mc.vi` | both filled opens the forward button |
| companion | `ui.character` + the localStorage mirror `matclimate01_selectedCharacter` | picked in 01, adopted by 02-07 |

- A gate earned without a click is flushed at once: the narration end, the last carousel card, the last flipped card
  (`onUnitState(true)` in `unit.js`).
- **The end button stays shut.** `mcViInput` (S29) and `mcFlipGate` (S17) call `restoreEndedButton()`: typing or
  flipping after the end click does not re-open it (the trap from the hardening document, §9).
- **Any-order dropdowns:** the painter re-aligns the engine key (`quizDdAlignKeys`) before marking, so a correct answer
  filled in the other order comes back marked correct.

Checked in Chrome (stub library, reload on the same registration):
- 01: S5 with a first wrong drag comes back with the board, the marks, the retry line, the hint and the shut check
  button; S1 heard = open with all its text, S3 not heard = locked; the carousel card; the purple companion.
- 02: the swapped any-order answer comes back correct; S17 ended = shut, and a flip keeps it shut.
- 04: the text comes back; the end button is shut and typing keeps it shut; no statement is re-sent.
- 07: a failed component comes back on S45 with the learner's wrong answer, the toggle side and the shut button; no
  statement is re-sent.

## Running locally

Serve the unit root (`python -m http.server 8800`) and open
`/methodica-science-materials-climate-01-02/index.html?slxapi=1&registration=X&xapiLib=../_test/xapi-720-l.js`.
`__stmts()` in the console lists what was sent; `__reset()` clears the log. Load `../_test/drive.js` for the scripted
learner (`__drive.walk({14: 'wrong'})`, `__drive.lines()`). `?dev=1` (without `registration`) walks across components.
