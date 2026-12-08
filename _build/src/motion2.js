/* Motion, part 2: the motion level (full, lite, off), word bloom, a sky that follows the clock, optional seasonal touches,
   a sleeping Maina on empty screens, and view transitions that morph the title you tapped.
   Guardrails: common actions stay under about 600 ms; only transform, opacity and SVG strokes are animated;
   reduced motion turns everything off, and low-power or Save-Data devices get plain fades.
   Nothing here fetches anything. */
(function (B) {
  'use strict';
  var U = B.ui, h = U.h, set = U.set, $ = U.$, M2 = B.motion2 = { from: 0 }, sky = null, sea = null, skyT = 0, mo = null;
  function reduced() { return !!(B.fx && B.fx.reduced()); }

  // ---------- motion level: off (reduced motion), lite (low power or Save-Data), full
  M2.level = function () {
    if (reduced()) return 'off';
    var c = navigator.connection; if (c && c.saveData) return 'lite';
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return 'lite';
    if (navigator.deviceMemory && navigator.deviceMemory <= 1) return 'lite';
    return 'full';
  };
  function applyLevel() { document.documentElement.setAttribute('data-motion', M2.level()); }

  // ---------- sky: soft dawn, day, dusk and night colours, with a sun or moon placed by the hour
  function hourF() { var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  M2.skyKind = function (hr) { hr = hr == null ? hourF() : hr; return hr >= 5 && hr < 8 ? 'dawn' : hr >= 8 && hr < 17 ? 'day' : hr >= 17 && hr < 19.5 ? 'dusk' : 'night'; };
  M2.sky = function () {
    var on = set.ambient !== false; document.documentElement.classList.toggle('sky-on', on);
    if (!on) { if (sky) { sky.remove(); sky = null; } document.documentElement.removeAttribute('data-sky'); return; }
    var hr = hourF(), kind = M2.skyKind(hr); document.documentElement.setAttribute('data-sky', kind);
    if (!sky) { sky = h('div', { class: 'sky fxa', 'aria-hidden': 'true' }, [h('i', { class: 'sky-o' })]); document.body.insertBefore(sky, document.body.firstChild); }
    var o = sky.firstChild, p, x, y;
    if (kind === 'night') { p = ((hr >= 19.5 ? hr - 19.5 : hr + 4.5) / 9.5); x = 12 + 76 * Math.min(1, p); y = 24 - 14 * Math.sin(Math.PI * Math.min(1, p)); }
    else { p = Math.max(0, Math.min(1, (hr - 5) / 14.5)); x = 8 + 84 * p; y = 40 - 30 * Math.sin(Math.PI * p); }
    o.style.left = x.toFixed(1) + '%'; o.style.top = y.toFixed(1) + '%'; sky.setAttribute('data-k', kind);
  };

  // ---------- seasonal touches (off unless switched on): petals in spring, rain in the monsoon, warm sparks around the festival months
  M2.seasonKind = function (m) { m = m == null ? new Date().getMonth() : m; return (m === 1 || m === 2) ? 'petal' : (m >= 5 && m <= 8) ? 'rain' : (m === 9 || m === 10) ? 'glow' : ''; };
  M2.season = function () {
    var kind = M2.seasonKind(), on = set.season === true && !!kind && M2.level() === 'full';
    if (sea && (!on || sea.getAttribute('data-k') !== kind)) { sea.remove(); sea = null; document.documentElement.classList.remove('sea-on'); }
    document.documentElement.classList.toggle('sea-on', on);
    if (!on || sea) return;
    sea = h('div', { class: 'season fxa se-' + kind, 'data-k': kind, 'aria-hidden': 'true' });
    for (var i = 0; i < 14; i++) sea.appendChild(h('i', { style: 'left:' + ((i * 17 + 5) % 96) + '%;animation-delay:-' + ((i * 1.3) % 9).toFixed(1) + 's;animation-duration:' + (7 + (i * 3) % 6) + 's' }));
    document.body.insertBefore(sea, document.body.firstChild);
  };

  // ---------- word bloom: when a word moves up a status (new, learning, known) it opens like a small flower
  function stOf(c) { return /(^|\s)known(\s|$)/.test(c) ? 2 : /(^|\s)learn(\s|$)/.test(c) ? 1 : 0; }
  function watch() {
    var app = $('#app'); if (!app || mo || !window.MutationObserver) return;
    mo = new MutationObserver(function (list) {
      if (M2.level() === 'off') return;
      list.forEach(function (m) {
        var el = m.target; if (!el.classList || !el.classList.contains('tk')) return;
        var a = stOf(m.oldValue || ''), b = stOf(el.className); if (b > a) { el.classList.remove('bloom'); void el.offsetWidth; el.classList.add('bloom', 'bl' + b); setTimeout(function () { el.classList.remove('bloom', 'bl1', 'bl2'); }, 900); }
      });
    });
    mo.observe(app, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
  }

  // ---------- empty screens get a sleeping Maina
  function lively() {
    var app = $('#app'); if (!app) return;
    [].forEach.call(app.querySelectorAll('.empty'), function (e) { if (e.hasAttribute('data-my') || e.classList.contains('bd-lane')) return; e.setAttribute('data-my', '1'); e.insertBefore(h('span', { class: 'empty-art' }, [B.myna('sleepy', 72)]), e.firstChild); });
  }

  // ---------- view transitions: the title you tapped morphs into the next page's title (where the browser supports it)
  M2.vt = function (fn) {
    if (!document.startViewTransition || M2.level() !== 'full') { fn(); return; }
    var from = M2.from && (Date.now() - M2.fromAt < 800) ? M2.from : null; M2.from = null;
    if (from) from.style.viewTransitionName = 'ttl';
    function clear() { if (from) from.style.viewTransitionName = ''; var t1 = $('#app h1'); if (t1) t1.style.viewTransitionName = ''; }
    try {
      var tr = document.startViewTransition(function () { fn(); if (from) { var t1 = $('#app h1'); if (t1) t1.style.viewTransitionName = 'ttl'; } });
      tr.finished.then(clear, clear);
    } catch (e) { fn(); clear(); }
  };

  M2.after = function () { M2.sky(); M2.season(); lively(); };
  M2.init = function () {
    applyLevel(); try { var mq = window.matchMedia('(prefers-reduced-motion: reduce)'); (mq.addEventListener || mq.addListener).call(mq, 'change', function () { applyLevel(); M2.sky(); M2.season(); }); } catch (e) { }
    if (B.motion) B.motion.vt = M2.vt;
    document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.card'); if (c) { var t1 = c.querySelector('h2'); if (t1) { M2.from = t1; M2.fromAt = Date.now(); } } }, true);
    watch(); M2.sky(); M2.season(); lively();
    skyT = setInterval(function () { if (!document.hidden) M2.sky(); }, 600000);
    var ap = $('#app'); if (ap && window.MutationObserver) new MutationObserver(function () { lively(); }).observe(ap, { childList: true, subtree: true });
    if (B.motion) { var af = B.motion.after; B.motion.after = function () { af.apply(this, arguments); M2.after(); }; }
  };
})(window.B);
