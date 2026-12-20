'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01-03 - רכיב 3 מתוך 7 · זמן תרגול #2 · שקופיות 29-37

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 18, end: 26, next: "../methodica-ar-science-materials-climate-01-04/", prev: "../methodica-ar-science-materials-climate-01-02/" };

var COMPONENT_SLUG = 'methodica-ar-science-materials-climate-01-03';
var COMPONENT_ID = 3;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-ar-science-materials-climate-01-03';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
var XAPI_METADATA_FILE = '../metadata/methodica-ar-science-materials-climate-01-03.json?v=2026122001ar';

/* ═══════════════════ the catalogue map (metadata/methodica-ar-science-materials-climate-01-03.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never
   const/let: the shared layer reads these through typeof guards. docs-and-tools/CATALOGUE-MAP.md;
   _test/verify-metadata.js holds every entry against the catalogue. */

/* screen -> [item suffix, page within the item]. Exactly this component's screens (global
   numbering), from the catalogue's own informationToBot screen maps. */
var SCREEN_TO_SUBCONTENT = {
  18: ['001', 1],     // practice 2 opening
  19: ['001', 2],     // q1
  20: ['002', 1],     // q2
  21: ['003', 1],     // q3
  22: ['004', 1],     // q4
  23: ['005', 1],     // two harder exercises: opening
  24: ['005', 2],     // exercise 1, part א
  25: ['005', 3],     // exercise 1, part ב
  26: ['006', 1]      // exercise 2
};

/* engine question screen (QUESTIONS) -> [item, question key]. */
var XAPI_QMAP = {
  19: ['001', 'q1'],      // choice, three correct
  20: ['002', 'q1'],      // matching - zones 0-1 = target 0, zones 2-3 = target 1
  21: ['003', 'q1'],      // choice
  22: ['004', 'q1'],      // matching
  24: ['005', 'q1'],      // matching
  25: ['005', 'q2'],      // choice
  26: ['006', 'q1']       // matching - three menus
};

/* the items that ask a graded question */
var XAPI_EVAL_ITEMS = { '001': 1, '002': 1, '003': 1, '004': 1, '005': 1, '006': 1 };

/* XAPI_DND: a drag question as the catalogue reads it. Token i is index i of the catalogue pool
   named by `tokens` (the bank order is the catalogue's, asserted by verify-metadata); zone z is
   index zones[z] of the other pool. A sequencing question needs no entry: it reads the tokens in
   zone order. */
var XAPI_DND = {
  20: { tokens: 'source', zones: [0, 0, 1, 1] },
  22: { tokens: 'source', zones: [0, 1, 2] },
  24: { tokens: 'source', zones: [0, 1, 2] }
};

/* S18: "4 שאלות ... ענו נכון על 3 שאלות לפחות כדי להתקדם" - the promise is the first four questions
   (S19-S22). Below 3, the forward click off S22 ends the component there (Kata recommendedAfterFail
   -> 02) and the two harder exercises (S23-S26) are not shown. With 3 or 4 the learner goes on; the
   component result stays the promise: success, score = right / 4 (unit owner, 2026-12-03). */
var PART_PASS = { need: 3, sets: [['001/q1'], ['002/q1'], ['003/q1'], ['004/q1']] };
var XAPI_STOP = { at: 22, need: PART_PASS.need, sets: PART_PASS.sets };
