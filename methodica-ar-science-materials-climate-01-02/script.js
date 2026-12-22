'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01-02 - רכיב 2 מתוך 7 · זמן תרגול · שקופיות 17-27

   CONFIGURATION ONLY. Every behaviour is shared in ../unit-js/.
   ═══════════════════════════════════════════════════════════════════ */
/* next/prev are folder paths; engine.js appends index.html. start/end = KICKOFF.md screen map. */
window.PART_CONFIG = { start: 9, end: 17, next: "../methodica-ar-science-materials-climate-01-03/", prev: "../methodica-ar-science-materials-climate-01-01/" };

var COMPONENT_SLUG = 'methodica-ar-science-materials-climate-01-02';
var COMPONENT_ID = 2;

/* ═══════════════════ xAPI (720) - this component's configuration ═══════════════════ */

var XAPI_COMP_SLUG     = 'methodica-ar-science-materials-climate-01-02';
var XAPI_COMP_ID       = XAPI_ID_PREFIX + XAPI_COMP_SLUG + '/';     // must equal metadata `id`
var XAPI_METADATA_FILE = '../metadata/methodica-ar-science-materials-climate-01-02.json?v=2026122201ar';

/* ═══════════════════ the catalogue map (metadata/methodica-ar-science-materials-climate-01-02.json) ═══════════════════
   Read by the platform layer (../unit-js/20-xapi.js, 70-platform.js) at CALL time. `var`, never
   const/let: the shared layer reads these through typeof guards. docs-and-tools/CATALOGUE-MAP.md;
   _test/verify-metadata.js holds every entry against the catalogue. */

/* screen -> [item suffix, page within the item]. Exactly this component's screens (global
   numbering), from the catalogue's own informationToBot screen maps. */
var SCREEN_TO_SUBCONTENT = {
  9: ['001', 1],      // practice opening
  10: ['001', 2],     // q1
  11: ['002', 1],     // q2
  12: ['003', 1],     // הידעת?
  13: ['003', 2],     // the two studies (scroll)
  14: ['003', 3],     // q3
  15: ['004', 1],     // q4
  16: ['005', 1],     // q5
  17: ['005', 2]      // flip cards
};

/* engine question screen (QUESTIONS) -> [item, question key]. */
var XAPI_QMAP = {
  10: ['001', 'q1'],      // matching - four menus, blank i = answers.source[i]; menus 1-2 and 3-4 in either order
  11: ['002', 'q1'],      // sequencing
  14: ['003', 'q1'],      // choice
  15: ['004', 'q1'],      // choice
  16: ['005', 'q1']       // choice
};

/* the items that ask a graded question */
var XAPI_EVAL_ITEMS = { '001': 1, '002': 1, '003': 1, '004': 1, '005': 1 };

/* S9: "נענה על 5 שאלות - צריך לענות נכון על 4 שאלות לפחות". A set is one question. Below 4 the
   component ends with success:false (guide §6.4). */
var PART_PASS = { need: 4, sets: [['001/q1'], ['002/q1'], ['003/q1'], ['004/q1'], ['005/q1']] };

/* A saved payload older than 22.12.26 (70-platform.js upgradePayload). S11 lost its fifth card,
   "transport to the shop" (token 4), and a board is saved as token INDEXES: 5 -> 4, 6 -> 5. A slot
   that held the removed card comes back empty; in the last wrong answer it stays as -1, so the
   retry reads as an edited board (no mark on the empty slot, the check opens once it is full). */
var RESUME_LAYOUT = { v: 2, upgrade: function (p) {
  var s = p.q && p.q[11];
  if (!s) return;
  var move = function (drops, gone) {
    var o = {};
    Object.keys(drops || {}).forEach(function (z) {
      var t = Number(drops[z]);
      if (t !== 4) o[z] = t > 4 ? t - 1 : t; else if (gone !== undefined) o[z] = gone;
    });
    return o;
  };
  if (s.drops) s.drops = move(s.drops);
  if (s.lastWrongSig) {
    var sig = JSON.parse(s.lastWrongSig);
    if (sig[2]) { sig[2] = move(sig[2], -1); s.lastWrongSig = JSON.stringify(sig); }
  }
} };
