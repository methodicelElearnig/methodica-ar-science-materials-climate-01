# Arabic metadata — review (20.12.2026)

Source: the eight Arabic metadata files found in the working tree of this repo on 20.12.2026 (dated 15.12.2026
09:34, generator timestamps `2026-12-15T07:29:56Z`), committed as found in `578341a` (Vadim 20.12: "use updated
files which are in local repo"). They are the Hebrew unit's metadata with titles, question texts and answers in
Arabic; `informationToBot` stays Hebrew (as every Arabic twin). Against the 03.12 files they change the component
titles (04 مهمّة ميدانية, 05 لنتحدَّ أنفسنا, 06/07 السؤال الأكبر), item titles (بنود → أجزاء) and re-flow question texts.

On 20.12.2026 they were:

1. **re-ided** to the Arabic identity: every `id`, `questionId` and `learningUnitId` moved from
   `…/720active/science/materials-climate/01/methodica-science-materials-climate-01…` to
   `…/720/ar/science/materials-climate/01/methodica-ar-science-materials-climate-01…` (= `XAPI_ID_PREFIX`), inner
   slugs included. All 53 ids (7 components, 22 items, 24 questions) map one-to-one onto the Hebrew ids in Kata.
2. given **Kata's response patterns by Kata's rule** (`correctXapiResponsesPattern`, `xapiInteractionComponents`,
   written right after `correctAnswers`):
   - choice, sequencing: `[correctAnswers joined by "[,]"]`, components `choices` = every answer as `{id, description}`
   - matching: `[source[.]target joined by "[,]"]`, components `source` / `target` = every answer as `{id, description}`
   - performance: `[stepId[.]response joined by "[,]"]`, components `steps` = `{id: stepId, description: null}`

   The rule was checked first against Kata's Hebrew unit read on 20.12.2026: 24 of 24 questions rebuilt identical.
   `_test/kata-patterns.json` now holds the 24 Arabic patterns.

## Checks against Kata's Hebrew unit (read 20.12.2026)

Kata's Hebrew unit = the Hebrew repo `metadata/` (no MOE edit since 03.12; only the patterns, which the Hebrew repo
keeps in `_test/kata-patterns.json`, and `manufacturer` shown as the provider name). Title `{he}` only, 7 components
published, sectors `state-general`, `state-religious`.

| Check | Result |
|---|---|
| components / items / questions | 7 / 22 / 24, same order |
| `componentPurpose`, `isAssessment`, `isRequired`, `order`, `relativeDifficulty`, `masteryLevel`, `depthLevel`, `estimatedTimeInMinutes`, `cognitiveLevels`, `skills` | equal in all 7 (06 and 07 both `order: 6`, as Hebrew) |
| item `contentType`, `mediaFormat` | equal in all 22 |
| question `questionType`, scoring fields, `correctAnswers` count, answer / source / target counts | equal in all 24 |
| performance step ids (07-001 q3) | translated (`القائمة 1…4` for `תפריט 1…4`), same count; the page sends the Arabic ids |
| `languages` | `["Arabic"]` |
| every correct answer is one of the question's answers | yes (choice, sequencing, matching) |
| Hebrew letters in `questionText` / `answers` / `correctAnswers` | none |
| bidi controls (LRM, RLM, ALM, isolates) in questions and answers | none |

`_unit.json` is not sent: the sender runs in parent-unit mode (the Arabic components join the Hebrew unit
`methodica-science-materials-climate-01`, which is never written). Its `targetSectors` stay as the Hebrew unit's;
Arab sectors are MOE's to add after approval.
