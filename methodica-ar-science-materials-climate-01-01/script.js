'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01-01 - רכיב 1 מתוך 7 · ללמוד משהו חדש · שקופיות 2-15

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   The split follows the deck's own "רכיב N" marker slides (3, 16, 28, 38, 43, 48, 56),
   which name both the component and its folder.
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 0, end: 8, next: "../methodica-ar-science-materials-climate-01-02/", prev: null };

var COMPONENT_SLUG = 'methodica-ar-science-materials-climate-01-01';
var COMPONENT_ID = 1;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-ar-science-materials-climate-01-01';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
var XAPI_METADATA_FILE = '../metadata/methodica-ar-science-materials-climate-01-01.json?v=2026122101ar';

/* ═══════════════════ the catalogue map (metadata/methodica-ar-science-materials-climate-01-01.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never
   const/let: the shared layer reads these through typeof guards. docs-and-tools/CATALOGUE-MAP.md;
   _test/verify-metadata.js holds every entry against the catalogue. */

/* screen -> [item suffix, page within the item]. Exactly this component's screens (global
   numbering), from the catalogue's own informationToBot screen maps. */
var SCREEN_TO_SUBCONTENT = {
  0: ['001', 1],      // S0 companion choice
  1: ['001', 2],      // comic 1 (narrated)
  2: ['001', 3],      // comic 2
  3: ['001', 4],      // comic 3
  4: ['002', 1],      // the 5-card carousel
  5: ['003', 1],      // flow chart (drag)
  6: ['004', 1],      // warm-up opening
  7: ['004', 2],      // warm-up 1
  8: ['005', 1]       // warm-up 2
};

/* engine question screen (QUESTIONS) -> [item, question key]. */
var XAPI_QMAP = {
  5: ['003', 'q1'],       // matching - token i = answers.source[i], zone z = answers.target[z]
  7: ['004', 'q1'],       // choice
  8: ['005', 'q1']        // choice
};

/* the items that ask a graded question */
var XAPI_EVAL_ITEMS = { '003': 1, '004': 1, '005': 1 };

/* XAPI_DND: a drag question as the catalogue reads it. Token i is index i of the catalogue pool
   named by `tokens` (the bank order is the catalogue's, asserted by verify-metadata); zone z is
   index zones[z] of the other pool. A sequencing question needs no entry: it reads the tokens in
   zone order. */
var XAPI_DND = {
  5: { tokens: 'source', zones: [0, 1, 2, 3, 4] }
};

/* No promise on any screen (an instruction component; S6: "שתי שאלות קלילות לחימום"): success true,
   the score = right / 3. */
var PART_PASS = null;
