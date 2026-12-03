# Catalogue map — screens, items, questions

Source of truth: each component's `script.js` (`SCREEN_TO_SUBCONTENT`, `XAPI_QMAP`, `XAPI_DND`, gates) against Kata
(`metadata/`, `_test/kata-patterns.json`). Option, pool and token orders in `questions.js` equal the catalogue
`answers` order for all 24 questions (checked 2026-12-03), so the code hands over indexes, never on-screen text.

| Comp | Item | Screens | Question | Engine type → Kata type | What the code hands over |
|---|---|---|---|---|---|
| 01 | 001 | 0–3 | — | | |
| 01 | 002 | 4 | — | | |
| 01 | 003 | 5 | q1 | dnd → matching | token i = `answers.source[i]`, zone z = `answers.target[z]` |
| 01 | 004 | 6–7 | q1 (S7) | single → choice | option index |
| 01 | 005 | 8 | q1 | single → choice | option index |
| 02 | 001 | 9–10 | q1 (S10) | dropdown, any order → matching | blank i = `source[i]`, value = target text; canonical when correct |
| 02 | 002 | 11 | q1 | dnd → sequencing | token indexes in slot order |
| 02 | 003 | 12–14 | q1 (S14) | single → choice | |
| 02 | 004 | 15 | q1 | single → choice | |
| 02 | 005 | 16–17 | q1 (S16) | single → choice | |
| 03 | 001 | 18–19 | q1 (S19) | multi → choice | indexes, emitted in `answers` order |
| 03 | 002 | 20 | q1 | dnd → matching | zones 0–1 = target 0, zones 2–3 = target 1 |
| 03 | 003 | 21 | q1 | single → choice | |
| 03 | 004 | 22 | q1 | dnd → matching | zone z = target z |
| 03 | 005 | 23–25 | q1 (S24), q2 (S25) | dnd → matching; single → choice | zone z = target z |
| 03 | 006 | 26 | q1 | dropdown → matching | blank i = `source[i]` |
| 04 | 001 | 27–29 | — | (two text boxes, never checked) | nothing |
| 05 | 001 | 30–31 | q1 (S31) | multi → choice | |
| 05 | 002 | 32 | q1 | dropdown, any order → matching | canonical when correct |
| 05 | 003 | 33 | q1 | single → choice | |
| 06 | 001 | 34–40 | q1 (S36), q2 (S39), q3 (S40) | single → choice; dropdown → matching; dnd → sequencing | |
| 07 | 001 | 41–45 | q1 (S43), q2 (S44), q3 (S45) | single → choice; dropdown → matching; dropdown → performance | S45: the four values in step order |

Every screen 0–45 is mapped to exactly one item; every catalogue question is mapped to exactly one screen.
