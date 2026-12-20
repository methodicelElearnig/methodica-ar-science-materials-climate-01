'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01-04 - רכיב 4 מתוך 7 · פעילות בכיתה · שקופיות 39-42

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 27, end: 29, next: "../methodica-ar-science-materials-climate-01-05/", prev: "../methodica-ar-science-materials-climate-01-03/" };

var COMPONENT_SLUG = 'methodica-ar-science-materials-climate-01-04';
var COMPONENT_ID = 4;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-ar-science-materials-climate-01-04';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
var XAPI_METADATA_FILE = '../metadata/methodica-ar-science-materials-climate-01-04.json?v=2026122001ar';

/* ═══════════════════ the catalogue map (metadata/methodica-ar-science-materials-climate-01-04.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never
   const/let: the shared layer reads these through typeof guards. docs-and-tools/CATALOGUE-MAP.md;
   _test/verify-metadata.js holds every entry against the catalogue. */

/* screen -> [item suffix, page within the item]. Exactly this component's screens (global
   numbering), from the catalogue's own informationToBot screen maps. */
var SCREEN_TO_SUBCONTENT = {
  27: ['001', 1],     // class task opening
  28: ['001', 2],     // the task (scroll)
  29: ['001', 3]      // two free-text boxes
};

/* engine question screen (QUESTIONS) -> [item, question key]. */
var XAPI_QMAP = {

};

/* the items that ask a graded question */
var XAPI_EVAL_ITEMS = {  };

/* No question: S29's two text boxes are never checked and the catalogue lists no question for them,
   so they send no `answered` (MOE 19.11.26, guide §13). success true, no score. */
var PART_PASS = null;
