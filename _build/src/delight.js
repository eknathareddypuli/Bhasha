/* Delight touches: swipe on cards, a buddy Maina that reacts to answers, streak freezes, level-up moment, weekly recap picture.
   Motion rules: transform and opacity only, each effect under 600 ms, and everything marked "fxa" follows the motion level
   (full / lite fade / off). Nothing leaves the device. */
(function (B) {
  'use strict';
  var U = B.ui, h = U.h, t = U.t, set = U.set, D = B.delight = { buddy: null };
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function off() { return document.documentElement.getAttribute('data-motion') === 'off' || !!(B.fx && B.fx.reduced()); }
  function fx(n) { if (B.fx && B.fx[n]) B.fx[n](); }

  // ---------- swipe a card: drag sideways, it follows your finger, springs back or flies off
  B.swipe = function (el, o) {
    if (!el || el.__sw) return; el.__sw = 1; el.classList.add('swipe');
    var tl = h('span', { class: 'sw-tag sw-l', 'aria-hidden': 'true', text: o.leftLabel || '' }), tr = h('span', { class: 'sw-tag sw-r', 'aria-hidden': 'true', text: o.rightLabel || '' });
    el.appendChild(tl); el.appendChild(tr);
    var sx = 0, sy = 0, dx = 0, on = false, lock = null, pid = null;
    function tags(x) { tr.style.opacity = o.right ? String(Math.min(1, Math.max(0, x) / 90)) : '0'; tl.style.opacity = o.left ? String(Math.min(1, Math.max(0, -x) / 90)) : '0'; }
    function rest() { el.classList.remove('dragging'); el.style.transform = ''; tags(0); }
    el.addEventListener('pointerdown', function (e) { if (e.button > 0 || (e.target.closest && e.target.closest('select,input,textarea,a,label,summary'))) return; on = true; sx = e.clientX; sy = e.clientY; dx = 0; lock = null; pid = e.pointerId; });
    el.addEventListener('pointermove', function (e) {
      if (!on) return; var mx = e.clientX - sx, my = e.clientY - sy;
      if (lock == null) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; lock = Math.abs(mx) > Math.abs(my) * 1.2 ? 'x' : 'y'; if (lock === 'y') { on = false; return; } try { el.setPointerCapture(pid); } catch (x) { } el.classList.add('dragging'); }
      dx = mx; if ((dx < 0 && !o.left) || (dx > 0 && !o.right)) dx = dx / 4;
      el.style.transform = 'translateX(' + Math.round(dx) + 'px) rotate(' + (dx / 28).toFixed(2) + 'deg)'; tags(dx);
    });
    function end(cancel) {
      if (!on) return; on = false; if (lock !== 'x') return; var th = Math.max(70, el.offsetWidth * 0.25), dir = 0;
      if (!cancel && dx > th && o.right) dir = 1; else if (!cancel && dx < -th && o.left) dir = -1;
      if (!dir) { el.classList.remove('dragging'); el.style.transform = ''; tags(0); return; }
      fx('swipe'); var fn = dir > 0 ? o.right : o.left;
      if (off()) { rest(); fn(); return; }
      el.classList.remove('dragging'); el.classList.add('fly'); el.style.transform = 'translateX(' + (dir * 120) + '%) rotate(' + (dir * 14) + 'deg)'; el.style.opacity = '0';
      setTimeout(function () { fn(); }, 200);
    }
    var moved = 0; el.addEventListener('click', function (e) { if (moved && Date.now() - moved < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
    el.addEventListener('pointerup', function () { if (lock === 'x' && Math.abs(dx) > 8) moved = Date.now(); end(false); }); el.addEventListener('pointercancel', function () { end(true); });
  };

  // ---------- streak with freezes: one freeze is earned for every 7 days in a row (keep up to 2); a missed day uses one
  U.freeze = function () {
    var ST = U.stats || {}, days = Object.keys(ST).filter(function (k) { return ST[k] > 0; }).sort(), out = { streak: 0, have: 0, used: [] };
    if (!days.length) return out;
    function key(x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
    var p = days[0].split('-'), d = new Date(+p[0], +p[1] - 1, +p[2], 12), end = new Date(), tk, run = 0, n = 0; end.setHours(12, 0, 0, 0); tk = key(end);
    while (d <= end && n++ < 4000) {
      var k = key(d);
      if (ST[k] > 0) { out.streak++; run++; if (run % 7 === 0 && out.have < 2) out.have++; }
      else if (k !== tk) { if (out.have > 0) { out.have--; out.used.push(k); } else { out.streak = 0; run = 0; } }
      d.setDate(d.getDate() + 1);
    }
    return out;
  };
  U.streak = function () { return U.freeze().streak; };
  var lc0 = U.lampChip;
  U.lampChip = function () {
    var box = lc0(), f = U.freeze();
    if (f.have > 0) box.appendChild(h('span', { class: 'frz', 'aria-label': t('frzHave', { n: f.have }), title: t('frzHave', { n: f.have }), text: '❄ ' + f.have }));
    var y = new Date(); y.setDate(y.getDate() - 1); var yk = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    if (f.used.indexOf(yk) >= 0 && !U.goal().lit) box.classList.add('frozen');
    return box;
  };

  // ---------- buddy Maina: a small bird that reacts to right and wrong answers on practice screens
  var BUD = ['review', 'build', 'roleplay', 'tales', 'audio', 'pairs', 'say', 'twisters', 'drive', 'kids'];
  function mkBuddy() {
    if (D.buddy) return D.buddy;
    var el = h('div', { class: 'buddy', id: 'buddy', 'aria-hidden': 'true', hidden: true }); el.appendChild(B.myna('happy', 56)); document.body.appendChild(el); D.buddy = el; return el;
  }
  function mood(m) { var el = D.buddy; if (!el) return; var s = el.firstChild; if (s) { s.setAttribute('class', 'myna fxa m-' + m); s.setAttribute('data-mood', m); } }
  var idleT = 0;
  function wake() { clearTimeout(idleT); if (D.buddy && D.buddy.firstChild && D.buddy.firstChild.getAttribute('data-mood') === 'sleepy') mood('happy'); idleT = setTimeout(function () { mood('sleepy'); }, 90000); }
  D.react = function (kind) {
    var el = D.buddy; if (!el || el.hidden) return; wake(); if (off()) return;
    el.classList.remove('b-good', 'b-bad', 'b-done'); void el.offsetWidth; el.classList.add('b-' + kind);
    if (kind === 'done') { mood('cheer'); setTimeout(function () { mood('happy'); }, 1400); }
    if (kind === 'bad') { mood('sleepy'); setTimeout(function () { mood('happy'); }, 900); }
  };
  D.route = function (view) {
    var el = mkBuddy(); el.hidden = BUD.indexOf(view) < 0; wake();
    try { var f = U.freeze(), last = f.used[f.used.length - 1], seen = lget('bh-frz-seen'); if (last && last !== seen) { lset('bh-frz-seen', last); U.toast(t('frz')); fx('freeze'); } } catch (e) { }
  };
  D.init = function () {
    ['good', 'bad', 'done'].forEach(function (n) { var o = B.fx[n]; B.fx[n] = function () { o.apply(this, arguments); D.react(n); }; });
    if (B.motion) { var af = B.motion.after; B.motion.after = function (v) { af.apply(this, arguments); D.route(v); }; }
    var jv = B.views.journey; B.views.journey = function (app) { jv(app); try { levelUp(app); recap(app); } catch (e) { } };
  };

  // ---------- level-up: when a stage on the journey path is completed, it blooms and Maina cheers
  function levelUp(app) {
    var lang = set.focus, key = 'bh-lvm-' + lang, stages = U.stages(), done = [];
    stages.forEach(function (s, i) { if (U.stageState(lang, s).done) done.push(i); });
    var prev = lget(key); lset(key, done.join(','));
    if (prev == null) return; var was = prev ? prev.split(',').map(Number) : [], fresh = done.filter(function (i) { return was.indexOf(i) < 0; });
    if (!fresh.length) return;
    var i = fresh[fresh.length - 1], node = app.querySelector('.jp-node[data-i="' + i + '"]'); if (node) { node.classList.add('bloom'); }
    fx('level');
    var card = h('div', { class: 'lvup fxa', role: 'status', id: 'lvup' }, [B.myna('cheer', 84), h('div', null, [h('b', { text: t('lvUp') }), h('span', { text: ' ' + (i + 1) + ' · ' + t('cat_' + stages[i].cat) + (stages[i].parts > 1 ? ' ' + stages[i].part : '') })])]);
    card.addEventListener('click', function () { card.remove(); }); document.body.appendChild(card); setTimeout(function () { if (card.parentNode) card.remove(); }, 3200);
  }
  D.levelUp = levelUp;

  // ---------- weekly recap: numbers for the last 7 days and a shareable picture drawn on a canvas
  function week() {
    var ST = U.stats || {}, w = 0, days = 0, d = new Date();
    for (var i = 0; i < 7; i++) { var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (ST[k] > 0) { w += ST[k]; days++; } d.setDate(d.getDate() - 1); }
    return { words: w, days: days, streak: U.streak(), score: U.score(set.focus).total };
  }
  D.week = week;
  function mynaImage(mood, size) {
    return new Promise(function (ok) {
      var svg = B.myna(mood, size), css = '';
      try { [].forEach.call(document.styleSheets, function (sh) { [].forEach.call(sh.cssRules || [], function (r) { var x = r.cssText || ''; if (r.type === 1 && /\.my(na|-)/.test(r.selectorText || '') && !/animation|transition/.test(x)) css += x; }); }); } catch (e) { }
      svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); var st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; svg.insertBefore(st, svg.firstChild);
      var u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })), im = new Image();
      im.onload = function () { ok({ im: im, u: u }); }; im.onerror = function () { URL.revokeObjectURL(u); ok(null); }; im.src = u;
    });
  }
  D.recapBlob = function () {
    var w = week(), W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffd98a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1c1b4b'; c.textAlign = 'center'; c.font = '800 84px Poppins, system-ui, sans-serif'; c.fillText('Bhasha', W / 2, 150);
    c.font = '600 44px Poppins, system-ui, sans-serif'; c.fillText(t('wkH') + ' · ' + U.langName(set.focus), W / 2, 220);
    var rows = [[w.words, t('wkWords')], [w.days, t('wkDays')], [w.streak, t('wkStreak')], [w.score, t('sc_title')]], y = 640;
    rows.forEach(function (r, i) { c.fillStyle = '#1c1b4b'; c.font = '800 120px Poppins, system-ui, sans-serif'; c.textAlign = 'left'; c.fillText(String(r[0]), 150, y + i * 170); c.font = '600 42px Poppins, system-ui, sans-serif'; c.fillStyle = '#4a4880'; c.fillText(r[1], 540, y + i * 170 - 14); });
    c.textAlign = 'center'; c.fillStyle = '#1c1b4b'; c.font = '600 36px Poppins, system-ui, sans-serif'; c.fillText('bhasha.eknathalabs.com', W / 2, H - 70);
    return mynaImage(w.days >= 5 ? 'cheer' : 'proud', 360).then(function (m) { if (m) { c.drawImage(m.im, W / 2 - 180, 260, 360, 360); URL.revokeObjectURL(m.u); } return new Promise(function (ok) { cv.toBlob(function (b) { ok({ blob: b, w: W, h: H }); }, 'image/png'); }); });
  };
  function recap(app) {
    var w = week(), save = h('button', { type: 'button', class: 'abtn gold', id: 'wk-save', text: '🖼 ' + t('wkSave'), onclick: function () {
      D.recapBlob().then(function (r) {
        var f = null; try { f = new File([r.blob], 'bhasha-week.png', { type: 'image/png' }); } catch (e) { }
        if (f && navigator.canShare && navigator.canShare({ files: [f] }) && navigator.share) { navigator.share({ files: [f], title: 'Bhasha' }).catch(function () { }); return; }
        var u = URL.createObjectURL(r.blob), a = h('a', { href: u, download: 'bhasha-week.png' }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      });
    } });
    var box = h('section', { class: 'panel wk', id: 'wk' }, [h('h2', { text: t('wkH') }), h('div', { class: 'le-stats' }, [[w.words, t('wkWords')], [w.days, t('wkDays')], [w.streak, t('wkStreak')]].map(function (s) { return h('div', { class: 'le-stat' }, [h('b', { text: String(s[0]) }), h('span', { text: s[1] })]); })), h('div', { class: 'acts' }, [save])]);
    app.appendChild(box);
  }
})(window.B);
