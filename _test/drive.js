/* ═══════════════════ the scripted learner - methodica-ar-science-materials-climate-01 ═══════════════════
   NOT DEPLOYED. A plain browser script: the jsdom harness reads this file and evaluates it in a booted
   page; in a real browser load it from the console of a localhost page
   (`await import('/_test/drive.js')` does not work for a classic script - use
   `document.head.appendChild(Object.assign(document.createElement('script'), {src: '../_test/drive.js'}))`).
   It answers through the page's OWN handlers only and moves on with each screen's own forward
   control, so the platform hooks fire exactly as they do for a learner. Written for this unit on
   methodica-science-materials-uses-01/_test/drive.js:
     - engine questions: quizSelect (options), the dropdown <select> + its change event,
       quizDndPick / quizDndDrop (the drag slots), quizCheck;
     - the gates: the S0 companion pick (selectOption), the S1-S3 narration ends (its 'ended' event),
       the S4 carousel walks to its last card (mcCarGo), the S17 cards flip (mcFlip), the S29 boxes
       get text (their 'input' event).

     __drive.answer(n, mode)   mode: 'right' | 'wrong' | 'wrong2' (a second, different wrong) |
                               'swap' (an any-order dropdown filled right, in the OTHER order)
     __drive.solve(n, plan)    plan: 'right' | 'swap' | 'retry' (wrong, then right) | 'wrong' (wrong
                               until the attempts run out) | 'skip' (leave it unanswered)
     __drive.screen(plans, o)  everything the ACTIVE screen asks for (gates, its question)
     __drive.forward()         the active screen's own forward control (false when it is disabled)
     __drive.walk(plans, opts) from the current screen to the end of the component:
                               plans[n] = the plan for question n (default opts.plan, default 'right')
     __drive.lines()           the stub's statement log as readable lines
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  var D = window.__drive = {};
  var Q = function (n) { return QUESTIONS.find(function (x) { return x.screen === n; }); };
  var sec = function (n) { return document.getElementById('q' + n); };
  var opt = function (n, id) { return sec(n).querySelector('.scq-opt[data-id="' + id + '"]'); };
  var ids = function (q) { return q.options.map(function (o) { return o.id; }); };

  D.answer = function (n, mode) {
    var q = Q(n), st = quizState[n];
    if (q.type === 'single') {
      var wrongs = ids(q).filter(function (id) { return id !== q.correct; });
      quizSelect(n, opt(n, mode === 'right' ? q.correct : (mode === 'wrong2' ? (wrongs[1] || wrongs[0]) : wrongs[0])));
    } else if (q.type === 'multi') {
      var key = q.correctSet || [];
      var others = ids(q).filter(function (id) { return key.indexOf(id) === -1; });
      /* right = the key clicked in REVERSE order (the response must come out in answers order) */
      var want = mode === 'right' ? key.slice().reverse() : (mode === 'wrong2' ? [others[1] || others[0]] : [key[0], others[0]]);
      sec(n).querySelectorAll('.scq-opt.selected').forEach(function (o) {
        if (want.indexOf(o.dataset.id) === -1 && !o.classList.contains('correct')) quizSelect(n, o);
      });
      want.forEach(function (id) { var o = opt(n, id); if (o && !o.classList.contains('selected')) quizSelect(n, o); });
    } else if (q.type === 'dropdown') {
      Array.prototype.slice.call(sec(n).querySelectorAll('.dd-select')).forEach(function (s, i) {
        var b = q.blanks[i];
        if (s.disabled) return;   /* a blank the retry kept as right */
        var o = b.pool.filter(function (v) { return v !== b.correct; });
        var v = mode === 'right' ? b.correct : (mode === 'wrong2' ? (o[1] || o[0]) : o[0]);
        var g = (q.anyOrder || []).filter(function (grp) { return grp.indexOf(i) !== -1; })[0];
        if (mode === 'swap') {
          v = b.correct;
          if (g) v = q.blanks[g[(g.indexOf(i) + 1) % g.length]].correct;
        } else if (g && mode !== 'right') {
          /* an any-order blank: "another value of the pool" may be its partner's key, which is RIGHT.
             wrong = a value outside the group's keys in every blank; wrong2 = that only in the group's
             first blank, the others on their own key (a different answer, still wrong) */
          var keys = g.map(function (k) { return q.blanks[k].correct; });
          var outside = b.pool.filter(function (x) { return keys.indexOf(x) === -1; });
          v = (mode === 'wrong2' && g.indexOf(i) !== 0) ? b.correct : outside[0];
        }
        s.value = v;
        s.dispatchEvent(new Event('change', { bubbles: true }));
      });
    } else if (q.type === 'dnd') {
      /* right = the key (a zone that accepts several takes the first one still free);
         wrong = every zone's token shifted by one; wrong2 = that board with its second and third
         zones swapped (zone 0 stays wrong; two zones of one category would report the same pairs) */
      var T = q.tokens.length, used = {}, board = [];
      q.zones.forEach(function (z) {
        var t = z.accept ? z.accept.filter(function (x) { return !used[x]; })[0] : z.correct;
        used[t] = true;
        board.push((mode !== 'right' && mode !== 'swap') ? (t + 1) % T : t);
      });
      if (mode === 'wrong2') { var x1 = board[1]; board[1] = board[2]; board[2] = x1; }
      board.forEach(function (t, i) { quizDndPick(n, t); quizDndDrop(n, i); });
    }
    return st;
  };

  D.solve = function (n, plan) {
    var q = Q(n), st = quizState[n];
    if (!q || !st || st.done || plan === 'skip') return;
    if (plan === 'right' || plan === 'swap') { D.answer(n, plan); quizCheck(n); return; }
    if (plan === 'retry') {
      D.answer(n, 'wrong'); quizCheck(n);
      if (!st.done) { D.answer(n, 'right'); quizCheck(n); }
      return;
    }
    var k = 0;
    while (!st.done && k < 5) { D.answer(n, k % 2 ? 'wrong2' : 'wrong'); quizCheck(n); k++; }
  };

  var planOf = function (plans, opts, n) { return plans[n] || opts.plan || 'right'; };

  /* everything the active screen asks for before its forward control opens */
  D.screen = function (plans, opts) {
    plans = plans || {}; opts = opts || {};
    var n = currentScreen;
    if (n === 0 && !document.querySelector('#s0 .option-card.selected')) {
      selectOption(document.querySelector('#s0 .option-card[data-value="' + (opts.character || 'character-yellow') + '"]') ||
                   document.querySelector('#s0 .option-card'));
    }
    if (n >= 1 && n <= 3 && !mcNarrHeard[n]) {
      var a = document.getElementById('s' + n + '-narration');
      if (a) { try { a.pause(); } catch (e) {} a.dispatchEvent(new Event('ended')); }
    }
    if (n === 4) { for (var k = 0; k < 6; k++) mcCarGo('s4', 1); }
    if (n === 17) document.querySelectorAll('#s17 .frc-card').forEach(function (c) { if (!mcFlipState.flipped[Number(c.dataset.index)]) mcFlip(c); });
    if (n === 29) document.querySelectorAll('#s29 .mc-vi-input').forEach(function (inp, i) {
      if (inp.value) return;
      inp.value = i ? 'رف للكتب' : 'قنينة بلاستيكية';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    if (Q(n) && sec(n)) D.solve(n, planOf(plans, opts, n));
  };

  /* the active screen's own forward control: the check button turned המשך / סיימתי, or its המשך */
  D.forward = function () {
    var n = currentScreen;
    var b = (Q(n) && sec(n)) ? document.getElementById('q' + n + '-check')
                             : document.querySelector('.screen.active .btn-continue');
    if (!b || b.disabled) return false;
    b.click();
    return true;
  };

  D.walk = function (plans, opts) {
    plans = plans || {}; opts = opts || {};
    var guard = 0;
    while (guard++ < 80) {
      var before = currentScreen;
      D.screen(plans, opts);
      if (opts.until !== undefined && currentScreen === opts.until) break;
      if (!D.forward()) break;
      if (currentScreen === before) break;        /* the end of the component, or a stop */
    }
    return currentScreen;
  };

  D.lines = function () {
    return __stmts().map(function (s) {
      var r = s.result || {};
      var o = String(s.objectId || '').replace(/\/$/, '').split('/').slice(-1)[0];
      return [s.verb, s.objectType, o, r.response === undefined ? '' : r.response,
              r.success === undefined ? '' : r.success, r.score ? r.score.scaled : ''].join(' | ');
    });
  };
})();
