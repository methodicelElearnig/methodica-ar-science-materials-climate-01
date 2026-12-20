'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01-05 - רכיב 5 מתוך 7 · בואו נאתגר את עצמנו · שקופיות 44-47

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 30, end: 33, next: "../methodica-ar-science-materials-climate-01-06/", prev: "../methodica-ar-science-materials-climate-01-04/" };

var COMPONENT_SLUG = 'methodica-ar-science-materials-climate-01-05';
var COMPONENT_ID = 5;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-ar-science-materials-climate-01-05';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
var XAPI_METADATA_FILE = '../metadata/methodica-ar-science-materials-climate-01-05.json?v=2026122001ar';

/* ═══════════════════ the catalogue map (metadata/methodica-ar-science-materials-climate-01-05.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never
   const/let: the shared layer reads these through typeof guards. docs-and-tools/CATALOGUE-MAP.md;
   _test/verify-metadata.js holds every entry against the catalogue. */

/* screen -> [item suffix, page within the item]. Exactly this component's screens (global
   numbering), from the catalogue's own informationToBot screen maps. */
var SCREEN_TO_SUBCONTENT = {
  30: ['001', 1],     // challenge opening
  31: ['001', 2],     // q1
  32: ['002', 1],     // q2
  33: ['003', 1]      // q3
};

/* engine question screen (QUESTIONS) -> [item, question key]. */
var XAPI_QMAP = {
  31: ['001', 'q1'],      // choice, two correct
  32: ['002', 'q1'],      // matching - two menus, in either order
  33: ['003', 'q1']       // choice
};

/* the items that ask a graded question */
var XAPI_EVAL_ITEMS = { '001': 1, '002': 1, '003': 1 };

/* S30 promises nothing: the MOE default, success at 60 % (MOE 2026-10-08) - 2 of the 3 questions. */
var PART_PASS = null;
var XAPI_PART_PASS = 0.6;
