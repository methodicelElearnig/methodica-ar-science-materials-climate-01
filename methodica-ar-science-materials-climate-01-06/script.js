'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01-06 - רכיב 6 מתוך 7 · שאלת הערכה (שאלת שיא א) · שקופיות 49-55

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 34, end: 40, next: "../methodica-ar-science-materials-climate-01-07/", prev: "../methodica-ar-science-materials-climate-01-05/" };

var COMPONENT_SLUG = 'methodica-ar-science-materials-climate-01-06';
var COMPONENT_ID = 6;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-ar-science-materials-climate-01-06';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
var XAPI_METADATA_FILE = '../metadata/methodica-ar-science-materials-climate-01-06.json?v=2026122201ar';

/* ═══════════════════ the catalogue map (metadata/methodica-ar-science-materials-climate-01-06.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never
   const/let: the shared layer reads these through typeof guards. docs-and-tools/CATALOGUE-MAP.md;
   _test/verify-metadata.js holds every entry against the catalogue. */

/* screen -> [item suffix, page within the item]. Exactly this component's screens (global
   numbering), from the catalogue's own informationToBot screen maps. */
var SCREEN_TO_SUBCONTENT = {
  34: ['001', 1],     // peak A opening
  35: ['001', 2],     // the story
  36: ['001', 3],     // part א
  37: ['001', 4],     // the graphs (scroll)
  38: ['001', 5],     // part ב
  39: ['001', 6],     // bridge
  40: ['001', 7]      // part ג
};

/* engine question screen (QUESTIONS) -> [item, question key]. */
var XAPI_QMAP = {
  36: ['001', 'q1'],      // choice
  38: ['001', 'q2'],      // matching - three menus
  40: ['001', 'q3']       // sequencing
};

/* the items that ask a graded question */
var XAPI_EVAL_ITEMS = { '001': 1 };

/* S34: "יש בה 3 סעיפים. עליכם להצליח ב-2 לפחות." A set is one part. */
var PART_PASS = { need: 2, sets: [['001/q1'], ['001/q2'], ['001/q3']] };

/* A saved payload older than 22.12.26 (70-platform.js upgradePayload): part ב was S39 and the bridge
   before it S38; they changed places. A learner saved on the old bridge goes to part ב while it is
   still unanswered, never past it. */
var RESUME_LAYOUT = { v: 2, upgrade: function (p) {
  var done = !!(p.q && p.q[39] && p.q[39].done);
  if (p.q && p.q[39]) { p.q[38] = p.q[39]; delete p.q[39]; }
  if (p.currentScreen === 39) p.currentScreen = 38;
  else if (p.currentScreen === 38 && done) p.currentScreen = 39;
} };
