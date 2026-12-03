# Kata registration — 2026-12-03

The unit was new to Kata; `metadata/` (authored by the unit owner) was the source, with one change (below).
**From this send on, Kata is the source of truth**: before any change that ends in a package, run
`retrieve-metadata.ps1` and diff `metadata/` against `metadata-from/`.

| Step | Command | Result |
|---|---|---|
| Read-only check | GET objective; `send-metadata.ps1 -Preflight` | objective `MOE.SCI.G7.CHEM.MAT-IMPACT.BENEFIT-COST.CLIMATE-FLOW` 200; unit and 7 components 404 (absent=8, exists=0) |
| Dry run | `send-metadata.ps1 -DryRun` | created=30, updated=1, failed=0 |
| **Live send** (unit owner's OK) | `send-metadata.ps1` | **created=30** (1 unit, 7 components, 22 items, all HTTP 201), **updated=1** (03 `recommendedAfterFail` → 02), failed=0 |
| Read back | `retrieve-metadata.ps1 -KeepRaw -FailOnDrift` | unit=1, components=7, items=22, warnings=0, no drift |
| Status | `send-metadata.ps1 -Status` | draft=7, published=0 |

The API key came from `$env:KATA_API_KEY` and was never written to the repo or a log.

## Changed in `metadata/` before the send

- **02-001 q1 and 05-002 q1** (dropdowns whose menus can be filled in either order) listed 4 and 2 alternative
  `correctAnswers` lists. A Kata pattern is one string and no sibling unit has sent that shape, so `correctAnswers`
  keeps the **first** alternative. The response layer (Phase 3) must report a correct answer in that canonical order
  whatever order the learner chose (unit owner's decision, 2026-12-03).
- **Not changed:** 06 and 07 both keep `order: 6` (unit owner's decision: the two peak questions).

## Kata vs `metadata/`

Same values everywhere, except fields Kata owns:

- `correctXapiResponsesPattern` and `xapiInteractionComponents`, computed by Kata for all **24** questions. The response
  layer must emit these strings exactly; they are in `_test/kata-patterns.json` (retrieved 2026-12-03, drafts —
  refresh after any metadata re-send).
- `createdAt` / `updatedAt` = the send time; unit `manufacturer` `310` → Kata derives it from the key's group.
- Sent by the script, not in the files: unit `title` as `{ he }`, component `hostedContentRef`
  = `https://lomdot.education.gov.il/metodica/720/science/materials-climate/01/<component>/index.html`.

Non-choice patterns, for the response layer:

| Question | Screen | Type | Pattern |
|---|---|---|---|
| 01-003 q1 | S5 | matching | `שימוש במשאבי טבע ופגיעה אפשרית בבתי גידול[.]חומרי גלם[,]…[,]פסולת וזיהום[.]סוף חיי המוצר` (5 pairs) |
| 02-001 q1 | S10 | matching | `התועלת של כיסוי הטלפון לאדם - תפריט 1[.]מגן על המכשיר[,]… תפריט 2[.]מאריך את חיי הטלפון[,]… תפריט 3[.]צורך אנרגיה[,]… תפריט 4[.]ניצול משאבי טבע` |
| 02-002 q1 | S11 | sequencing | `כריתת עצים[,]ייצור עפרונות[,]שימוש בעיפרון[,]פסולת[,]מיחזור` |
| 03-002 q1 | S20 | matching | 4 pairs, two targets (`קשור מאוד למחיר סביבתי` / `קשור מעט למחיר סביבתי`) |
| 03-004 q1 | S22 | matching | 3 pairs |
| 03-005 q1 | S24 | matching | `34 מיליון טונות[.]2010[,]42 מיליון טונות[.]2016[,]62 מיליון טונות[.]2022` |
| 03-006 q1 | S26 | matching | `תפריט 1[.]לארגן מידע[,]תפריט 2[.]כריתת עצים[,]תפריט 3[.]מים ואנרגיה` |
| 05-002 q1 | S32 | matching | `תפריט 1[.]בקשת מקורות מבינה מלאכותית[,]תפריט 2[.]בדיקה מול בינה מלאכותית מבוססת מקורות מדעיים` |
| 06-001 q2 | S39 | matching | `בקבוק פלסטיק חד פעמי[.]0.50[,]בקבוק פלסטיק רב פעמי[.]0.027[,]בקבוק נירוסטה רב פעמי[.]0.029` |
| 06-001 q3 | S40 | sequencing | 4 bottles, in order |
| 07-001 q2 | S44 | matching | `רדיד אלומיניום[.]28.6[,]קופסת אוכל[.]3.67` |
| 07-001 q3 | S45 | performance | `תפריט 1[.]קופסת אוכל רב פעמית[,]תפריט 2[.]ייצור[,]תפריט 3[.]גזי חממה[,]תפריט 4[.]השפעות סביבתיות נוספות` |

The other 12 questions are `choice`; the pattern is the option text from `answers` (multi-select 03-001 q1 with three
and 05-001 q1 with two, joined with `[,]` in `answers` order).

## Not done

- **Publish**: the components stay `draft`. Publishing is reversible, but it puts the unit in the platform catalogue.
  It waits for the unit owner, after the live rounds (Phase 8).
- No `arab-sector` / `druze-sector` / `bedouin-sector`; no Arabic title (no Arabic twin).

## For Nimrod (collected for `DEPLOY.md`)

- Any-order questions (02-001 q1, 05-002 q1): registered with one canonical order; the page reports the canonical
  order for any correct fill. Is that how MOE wants any-order questions stored?
- Multi-menu dropdowns are `matching` with "תפריט N" sources (03-006, 05-002) while 07-001 q3 is `performance`.
- 06 and 07: `componentPurpose: practice` with `isAssessment: true`, both `order: 6`.
- Item 04-001: its text says the typing is optional; the screen requires both boxes before המשך (left as built).
