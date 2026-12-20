'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01-07 - רכיב 7 מתוך 7 · שאלת הערכה (שאלת שיא ב) · שקופיות 57-63

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. The unit's last component. */
window.PART_CONFIG = { start: 41, end: 45, next: null, prev: "../methodica-ar-science-materials-climate-01-06/" };

var COMPONENT_SLUG = 'methodica-ar-science-materials-climate-01-07';
var COMPONENT_ID = 7;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-ar-science-materials-climate-01-07';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
var XAPI_METADATA_FILE = '../metadata/methodica-ar-science-materials-climate-01-07.json?v=2026122001ar';

/* ═══════════════════ the catalogue map (metadata/methodica-ar-science-materials-climate-01-07.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never
   const/let: the shared layer reads these through typeof guards. docs-and-tools/CATALOGUE-MAP.md;
   _test/verify-metadata.js holds every entry against the catalogue. */

/* screen -> [item suffix, page within the item]. Exactly this component's screens (global
   numbering), from the catalogue's own informationToBot screen maps. */
var SCREEN_TO_SUBCONTENT = {
  41: ['001', 1],     // peak B opening
  42: ['001', 2],     // the story
  43: ['001', 3],     // part א
  44: ['001', 4],     // part ב
  45: ['001', 5]      // part ג
};

/* engine question screen (QUESTIONS) -> [item, question key]. */
var XAPI_QMAP = {
  43: ['001', 'q1'],      // choice
  44: ['001', 'q2'],      // matching - two menus
  45: ['001', 'q3']       // performance - four menus, step order
};

/* the items that ask a graded question */
var XAPI_EVAL_ITEMS = { '001': 1 };

/* S41: "יש בה 3 סעיפים. עליכם להצליח ב-2 לפחות." A set is one part. */
var PART_PASS = { need: 2, sets: [['001/q1'], ['001/q2'], ['001/q3']] };
