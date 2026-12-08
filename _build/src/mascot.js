/* Maina the hill myna (original mascot), progress and Bhasha Score, journey stages, daily lamp, lesson-end screen,
   milestones, odometer and karaoke highlight. All local; nothing is fetched. Motion is limited to transform, opacity and SVG strokes,
   and everything marked "fxa" is switched to a plain fade (lite) or off by the motion level set in motion2.js. */
(function (B) {
  'use strict';
  var U = B.ui, h = U.h, t = U.t, set = U.set, NS = 'http://www.w3.org/2000/svg';
  function lget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function S(tag, a, kids) { var e = document.createElementNS(NS, tag); if (a) for (var k in a) e.setAttribute(k, a[k]); (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  U.svg = S;
  function reduced() { return !!(B.fx && B.fx.reduced()); }
  function noMotion() { return reduced() || document.documentElement.getAttribute('data-motion') === 'off'; }

  // ---------- Maina, an original Indian hill myna: glossy dark plumage, yellow face wattle, orange beak, white wing patch
  B.myna = function (mood, size) {
    mood = ['happy', 'sleepy', 'proud', 'cheer'].indexOf(mood) < 0 ? 'happy' : mood; size = size || 96;
    var star = function (x, y, s) { return S('path', { d: 'M' + x + ' ' + (y - s) + ' L' + (x + s * .3) + ' ' + (y - s * .3) + ' L' + (x + s) + ' ' + y + ' L' + (x + s * .3) + ' ' + (y + s * .3) + ' L' + x + ' ' + (y + s) + ' L' + (x - s * .3) + ' ' + (y + s * .3) + ' L' + (x - s) + ' ' + y + ' L' + (x - s * .3) + ' ' + (y - s * .3) + ' Z', fill: '#ffc21a' }); };
    var z = function (x, y, sz, c) { var e = S('text', { x: x, y: y, 'font-size': sz, 'font-weight': '800', fill: '#ffc21a', 'font-family': 'Poppins,system-ui,sans-serif' }); e.textContent = 'z'; if (c) e.setAttribute('class', c); return e; };
    var svg = S('svg', { viewBox: '0 0 120 120', width: size, height: size, class: 'myna fxa m-' + mood, 'aria-hidden': 'true', focusable: 'false', 'data-mood': mood }, [
      S('ellipse', { cx: 60, cy: 113, rx: 26, ry: 4, fill: 'currentColor', opacity: '.12' }),
      S('g', { class: 'my-all' }, [
        S('path', { class: 'my-tail', d: 'M36 86 L8 106 L18 110 L42 98 Z', fill: '#19183a' }),
        S('g', { class: 'my-legs', stroke: '#ff9a1f', 'stroke-width': '3', 'stroke-linecap': 'round', fill: 'none' }, [S('path', { d: 'M52 102 L52 111 M48 111 L56 111' }), S('path', { d: 'M66 102 L66 111 M62 111 L70 111' })]),
        S('g', { class: 'my-body' }, [
          S('ellipse', { cx: 60, cy: 80, rx: 32, ry: 26, fill: '#1f1d3d' }),
          S('ellipse', { cx: 54, cy: 72, rx: 19, ry: 11, fill: '#5a56a8', opacity: '.42', transform: 'rotate(-18 54 72)' }),
          S('g', { class: 'my-wing' }, [S('path', { d: 'M32 74 Q54 62 80 78 Q60 97 36 90 Z', fill: '#2c2a63' }), S('ellipse', { cx: 70, cy: 79, rx: 7, ry: 3.4, fill: '#fff', opacity: '.92', transform: 'rotate(22 70 79)' })])
        ]),
        S('g', { class: 'my-head' }, [
          S('circle', { cx: 62, cy: 42, r: 21, fill: '#1f1d3d' }),
          S('ellipse', { cx: 56, cy: 33, rx: 11, ry: 6, fill: '#5a56a8', opacity: '.35', transform: 'rotate(-20 56 33)' }),
          S('path', { d: 'M45 36 Q39 52 57 60 Q50 49 53 36 Z', fill: '#ffc21a' }),
          S('g', { class: 'my-bk-c' }, [S('path', { d: 'M80 39 Q99 41 101 48 Q93 55 80 53 Z', fill: '#ff7a1a' }), S('path', { d: 'M92 43 Q99 44 101 48 Q97 51 91 51 Z', fill: '#ffc21a' })]),
          S('g', { class: 'my-bk-o' }, [S('path', { d: 'M80 38 Q99 38 101 44 L80 47 Z', fill: '#ff7a1a' }), S('path', { d: 'M80 50 Q97 51 99 57 Q90 59 80 55 Z', fill: '#ff9a1f' }), S('path', { d: 'M80 47 L100 44 Q97 50 80 50 Z', fill: '#7a1d12' })]),
          S('g', { class: 'my-eye-o' }, [S('circle', { cx: 70, cy: 37, r: 5.6, fill: '#fff' }), S('circle', { cx: 71.2, cy: 37.4, r: 3.1, fill: '#10102a' }), S('circle', { cx: 72.2, cy: 36.2, r: 1, fill: '#fff' })]),
          S('path', { class: 'my-eye-c', d: 'M64.5 38.5 Q70 43.5 75.5 38.5', stroke: '#f4efe0', 'stroke-width': '2.2', 'stroke-linecap': 'round', fill: 'none' })
        ]),
        S('g', { class: 'my-zz' }, [z(88, 24, 15), z(99, 13, 10)]),
        S('g', { class: 'my-sp' }, [star(98, 22, 6), star(22, 36, 5), star(104, 70, 4)])
      ])
    ]);
    return svg;
  };
  // mood for the home screen: sleepy late at night, proud on a streak, otherwise happy
  B.mood = function () { var hr = new Date().getHours(); if (hr >= 23 || hr < 5) return 'sleepy'; if (U.streak() >= 3) return 'proud'; return 'happy'; };

  // ---------- Progress: what was practised, per learning language. Kept on this device only.
  var PR = U.prog = (function () {
    var d = {}; try { d = JSON.parse(lget('bh-prog') || '{}') || {}; } catch (e) { d = {}; } if (!d.l || typeof d.l !== 'object') d.l = {};
    function L(lang) { var x = d.l[lang]; if (!x) x = d.l[lang] = {}; ['ph', 'ro', 'ta', 'gr'].forEach(function (k) { if (!x[k]) x[k] = {}; }); ['au', 'bu'].forEach(function (k) { if (!(x[k] > 0)) x[k] = 0; }); return x; }
    var api = { data: d, lang: L };
    api.save = function () { lset('bh-prog', JSON.stringify(d)); };
    api.finish = function (lang, kind, ids) { // practised phrases count towards the journey, the goal lamp and the streak
      var x = L(lang), n = 0; (ids || []).forEach(function (id) { if (!x.ph[id]) x.ph[id] = 0; x.ph[id]++; n++; if (U.logReview) U.logReview(); });
      if (kind === 'au' || kind === 'bu') x[kind]++; api.save(); return n;
    };
    api.stars = function (lang, id, st) { var x = L(lang); if (!(x.ro[id] >= st)) x.ro[id] = st; api.save(); };
    api.tale = function (lang, id) { var x = L(lang); x.ta[id] = (x.ta[id] || 0) + 1; api.save(); };
    api.reset = function () { d.l = {}; api.save(); };
    return api;
  })();

  // ---------- Bhasha Score: 0 to 1000, every part visible
  U.score = function (lang) {
    var x = PR.lang(lang), known = 0, saved = 0;
    U.words.list.forEach(function (w) { if (w.lang === lang) { saved++; if (w.st >= 2) known++; } });
    var ph = Object.keys(x.ph).length, ro = 0, ta = Object.keys(x.ta).length, gr = Object.keys(x.gr).length;
    Object.keys(x.ro).forEach(function (k) { ro += x.ro[k]; });
    var parts = [['sc_known', Math.min(300, known * 4), 300], ['sc_saved', Math.min(100, saved), 100], ['sc_phrases', Math.min(250, ph), 250], ['sc_roles', Math.min(120, ro * 7), 120], ['sc_tales', Math.min(100, ta * 11), 100], ['sc_audio', Math.min(80, x.au * 8), 80], ['sc_build', Math.min(50, x.bu * 2 + gr * 3), 50]];
    var total = 0; parts.forEach(function (p) { total += p[1]; });
    return { total: total, parts: parts, known: known, saved: saved, phrases: ph };
  };

  // ---------- Journey stages: the phrasebook in order, 20 phrases a stage
  var STG = null;
  U.stages = function () {
    if (STG) return STG; STG = [];
    var order = ['greet', 'intro', 'talk', 'daily', 'food', 'travel', 'shop', 'health', 'people', 'feel', 'work', 'home', 'time', 'num'];
    order.forEach(function (c) {
      var ids = B.PHRASES.filter(function (p) { return p.cat === c; }).map(function (p) { return p.id; }), n = Math.max(1, Math.round(ids.length / 20)), per = Math.ceil(ids.length / n);
      for (var i = 0; i < n; i++) STG.push({ cat: c, part: i + 1, parts: n, ids: ids.slice(i * per, (i + 1) * per) });
    });
    return STG;
  };
  U.stageState = function (lang, st) { var x = PR.lang(lang), n = 0; st.ids.forEach(function (id) { if (x.ph[id]) n++; }); return { n: n, of: st.ids.length, done: n >= Math.ceil(st.ids.length * 0.7) }; };
  U.nextStage = function (lang) { var s = U.stages(), i; for (i = 0; i < s.length; i++) if (!U.stageState(lang, s[i]).done) return i; return s.length - 1; };

  // ---------- Daily lamp (a diya): lit when today's goal is met
  var GOAL = 10;
  U.goal = function () { var n = (U.stats && U.stats[U.today()]) || 0; return { n: n, goal: GOAL, lit: n >= GOAL }; };
  U.lamp = function (size) {
    var g = U.goal(), st = g.lit ? 'lit' : (g.n > 0 ? 'half' : 'off');
    var s = S('svg', { viewBox: '0 0 80 70', width: size || 64, height: Math.round((size || 64) * 70 / 80), class: 'lamp fxa lamp-' + st, 'data-state': st, role: 'img', 'aria-label': t('lamp_' + st, { n: g.n, m: g.goal }) }, [
      S('circle', { class: 'lamp-glow', cx: 40, cy: 26, r: 24, fill: '#ffc21a', opacity: '0' }),
      S('path', { class: 'lamp-flame', d: 'M40 6 Q50 20 46 30 Q40 36 34 30 Q30 20 40 6 Z', fill: '#ff7a1a' }),
      S('path', { class: 'lamp-core', d: 'M40 16 Q45 24 43 30 Q40 33 37 30 Q35 24 40 16 Z', fill: '#ffe08a' }),
      S('path', { d: 'M12 38 Q40 36 68 38 Q66 60 40 64 Q14 60 12 38 Z', fill: '#b5532a' }),
      S('path', { d: 'M12 38 Q40 44 68 38 Q40 41 12 38 Z', fill: '#7a2f12' }),
      S('path', { d: 'M24 64 L56 64 L52 68 L28 68 Z', fill: '#8a3a18' })
    ]);
    return s;
  };
  U.lampChip = function () { var g = U.goal(), box = h('div', { class: 'lampchip', title: t('lamp_' + (g.lit ? 'lit' : g.n ? 'half' : 'off'), { n: g.n, m: g.goal }) }, [U.lamp(46), h('span', { text: g.n + '/' + g.goal })]); return box; };

  // ---------- Count-up and odometer (digits roll with a transform)
  U.countUp = function (el, to, ms) {
    to = Math.round(to); if (noMotion() || !(to > 0)) { el.textContent = String(to); return; }
    var t0 = null, d = ms || 600; el.textContent = '0';
    (function step(ts) { if (!el.isConnected && t0 != null) return; if (t0 == null) t0 = ts; var p = Math.min(1, (ts - t0) / d); el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); else el.textContent = String(to); })(performance.now ? performance.now() : 0);
  };
  U.odometer = function (to, from) {
    var s = String(Math.max(0, Math.round(to))), f = String(Math.max(0, Math.round(from == null ? to : from))); while (f.length < s.length) f = '0' + f;
    var box = h('span', { class: 'odo fxa', role: 'img', 'aria-label': String(to), 'data-v': String(to) });
    s.split('').forEach(function (dg, i) {
      var col = h('span', { class: 'odo-c', 'aria-hidden': 'true' }), strip = h('span', { class: 'odo-s' });
      for (var k = 0; k < 10; k++) strip.appendChild(h('i', { text: String(k) }));
      col.appendChild(strip); box.appendChild(col);
      var a = +(f[i] || 0), b = +dg; strip.style.transform = 'translateY(' + (-a * 10) + '%)';
      if (noMotion() || a === b) { strip.style.transform = 'translateY(' + (-b * 10) + '%)'; strip.style.transition = 'none'; }
      else requestAnimationFrame(function () { requestAnimationFrame(function () { strip.style.transitionDelay = (i * 40) + 'ms'; strip.style.transform = 'translateY(' + (-b * 10) + '%)'; }); });
    });
    return box;
  };

  // ---------- Karaoke: each word of a line lifts in turn while it is spoken
  U.karaokeLine = function (text, lang) { // returns an element whose words are .kw spans
    var d = h('div', { class: 'ph-t kline', lang: lang }); var toks = B.tokenize(text, lang);
    toks.forEach(function (tk) { if (!tk.w) { d.appendChild(document.createTextNode(tk.t)); return; } d.appendChild(h('span', { class: 'kw', text: tk.t })); });
    return d;
  };
  U.karaoke = function (box, rate) {
    var ws = [].slice.call(box.querySelectorAll('.kw')), tms = [], stopped = false; ws.forEach(function (w) { w.classList.remove('on', 'done'); });
    if (!ws.length) return function () { };
    var per = 330 / (rate || 0.9), at = 0;
    ws.forEach(function (w, i) { tms.push(setTimeout(function () { if (stopped) return; if (ws[i - 1]) { ws[i - 1].classList.remove('on'); ws[i - 1].classList.add('done'); } w.classList.add('on'); }, at)); at += Math.max(140, Math.min(700, (w.textContent.length * 85) / (rate || 0.9))) + 20; });
    return function (finish) { stopped = true; tms.forEach(clearTimeout); ws.forEach(function (w) { w.classList.remove('on'); if (finish) w.classList.add('done'); else w.classList.remove('done'); }); };
  };

  // ---------- Skeleton shimmer for waits
  U.skel = function (n) { var b = h('div', { class: 'skel-box fxa', 'aria-hidden': 'true' }); for (var i = 0; i < (n || 3); i++) b.appendChild(h('div', { class: 'skel' })); return b; };

  // ---------- Lesson end: ring, count-up numbers, word chips, score tick, Maina and the lamp
  U.lessonEnd = function (host, o) {
    var lang = o.lang, pct = o.total ? Math.round(100 * o.done / o.total) : 100, C = 2 * Math.PI * 46, mood = pct >= 80 ? 'cheer' : (pct >= 50 ? 'proud' : 'happy');
    host.textContent = '';
    var fg = S('circle', { class: 'ring-fg', cx: 56, cy: 56, r: 46, fill: 'none', 'stroke-width': '9', 'stroke-linecap': 'round', transform: 'rotate(-90 56 56)', 'stroke-dasharray': C.toFixed(2), 'stroke-dashoffset': noMotion() ? (C * (1 - pct / 100)).toFixed(2) : C.toFixed(2) });
    var ring = S('svg', { viewBox: '0 0 112 112', class: 'ring fxa', width: 132, height: 132, role: 'img', 'aria-label': pct + '%' }, [S('circle', { class: 'ring-bg', cx: 56, cy: 56, r: 46, fill: 'none', 'stroke-width': '9' }), fg]);
    var pc = h('b', { class: 'ring-n', text: String(pct) }), pctBox = h('div', { class: 'ring-w' }, [ring, h('div', { class: 'ring-c' }, [pc, h('small', { text: '%' })])]);
    var sc1 = U.score(lang).total, sc0 = o.score0 == null ? sc1 : o.score0, stats = h('div', { class: 'le-stats' });
    (o.stats || []).forEach(function (s) { var n = h('b', { text: String(s[1]) }); stats.appendChild(h('div', { class: 'le-stat' }, [n, h('span', { text: s[0] })])); if (typeof s[1] === 'number') setTimeout(function () { U.countUp(n, s[1]); }, 120); });
    var stars = null; if (o.stars != null) { stars = h('div', { class: 'le-stars', role: 'img', 'aria-label': o.stars + '/3' }); for (var k = 1; k <= 3; k++) stars.appendChild(h('span', { class: 'le-star' + (k <= o.stars ? ' on' : ''), style: '--i:' + k, text: '★' })); }
    var chips = h('div', { class: 'le-words' }); (o.words || []).slice(0, 12).forEach(function (id, i) { var p = B.PHRASES.filter(function (x) { return x.id === id; })[0]; if (!p) return; chips.appendChild(h('span', { class: 'le-chip fxa', style: '--i:' + i, lang: lang, text: p[lang] || p.en })); });
    var goal = U.goal(), scoreBox = h('div', { class: 'le-score' }, [h('span', { text: t('sc_title') }), U.odometer(sc1, sc0), sc1 > sc0 ? h('em', { class: 'le-plus', text: '+' + (sc1 - sc0) }) : null]);
    var acts = h('div', { class: 'acts le-acts' }); (o.actions || []).forEach(function (a) { acts.appendChild(h('button', { type: 'button', class: 'abtn' + (a.gold ? ' gold' : ''), text: a.label, onclick: a.fn })); });
    acts.appendChild(h('a', { class: 'abtn', href: '/journey/', 'data-nav': '1', text: '🗺 ' + t('nav_journey') }));
    var card = h('section', { class: 'panel le fxa', 'aria-live': 'polite' }, [
      h('div', { class: 'le-top' }, [pctBox, B.myna(mood, 104)]),
      h('h2', { text: o.title || t('le_done') }), o.sub ? h('p', { class: 'lede', text: o.sub }) : null, stars, stats, scoreBox,
      chips.childNodes.length ? h('div', null, [h('h3', { class: 'le-h', text: t('le_words') }), chips]) : null,
      h('div', { class: 'le-lamp' }, [U.lamp(54), h('span', { text: goal.lit ? t('lamp_lit', { n: goal.n, m: goal.goal }) : t('lamp_keep', { n: goal.n, m: goal.goal }) })]),
      acts
    ]);
    host.appendChild(card);
    if (!noMotion()) requestAnimationFrame(function () { requestAnimationFrame(function () { fg.setAttribute('stroke-dashoffset', (C * (1 - pct / 100)).toFixed(2)); }); });
    U.countUp(pc, pct, 700);
    if (pct >= 80) { if (B.fx) B.fx.celebrate(); } else if (B.fx) B.fx.done();
    setTimeout(function () { if (B.mile) B.mile.check(); }, 900);
    return card;
  };

  // ---------- Milestones: a small scene, Maina and one line, never blocking
  var MS = [['s', 3], ['s', 7], ['s', 30], ['s', 100], ['w', 10], ['w', 50], ['w', 100], ['w', 250], ['w', 500], ['c', 100], ['c', 250], ['c', 500], ['c', 750], ['c', 1000]];
  function msVal(kind, lang) { return kind === 's' ? U.streak() : kind === 'w' ? U.score(lang).known : U.score(lang).total; }
  function scene(kind, n) {
    if (kind === 's' && n >= 100) return S('svg', { viewBox: '0 0 160 70', width: 160, height: 70, class: 'sc sc-lamps fxa', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map(function (i) { return S('g', { transform: 'translate(' + (i * 30 - 4) + ' 14) scale(.55)', class: 'sc-l', style: '--i:' + i }, [S('circle', { cx: 40, cy: 26, r: 24, fill: '#ffc21a', opacity: '.25' }), S('path', { d: 'M40 6 Q50 20 46 30 Q40 36 34 30 Q30 20 40 6 Z', fill: '#ff7a1a' }), S('path', { d: 'M12 38 Q40 36 68 38 Q66 60 40 64 Q14 60 12 38 Z', fill: '#b5532a' })]); }));
    if (kind === 's' && n >= 30) return S('svg', { viewBox: '0 0 160 70', width: 160, height: 70, class: 'sc sc-tree fxa', 'aria-hidden': 'true' }, [S('rect', { x: 76, y: 34, width: 8, height: 30, rx: 3, fill: '#7a4a24' }), S('g', { class: 'sc-crown' }, [S('circle', { cx: 80, cy: 28, r: 20, fill: '#2a9d8f' }), S('circle', { cx: 64, cy: 36, r: 13, fill: '#3bb5a5' }), S('circle', { cx: 97, cy: 35, r: 14, fill: '#34a899' })]), S('path', { d: 'M20 66 H140', stroke: '#b9a77a', 'stroke-width': '3', 'stroke-linecap': 'round' })]);
    if (kind === 's' && n >= 7) return S('svg', { viewBox: '0 0 160 70', width: 160, height: 70, class: 'sc sc-sun fxa', 'aria-hidden': 'true' }, [S('circle', { class: 'sc-sunc', cx: 80, cy: 46, r: 17, fill: '#ffc21a' }), S('g', { class: 'sc-rays', stroke: '#ffc21a', 'stroke-width': '3', 'stroke-linecap': 'round' }, [S('path', { d: 'M80 16 V8 M52 26 L46 20 M108 26 L114 20 M40 46 H30 M120 46 H130' })]), S('path', { d: 'M0 70 V54 Q40 40 80 56 Q120 40 160 54 V70 Z', fill: '#2a6f5f' })]);
    return S('svg', { viewBox: '0 0 80 70', width: 80, height: 70, class: 'sc sc-lamp fxa', 'aria-hidden': 'true' }, [S('path', { class: 'lamp-flame', d: 'M40 6 Q50 20 46 30 Q40 36 34 30 Q30 20 40 6 Z', fill: '#ff7a1a' }), S('path', { d: 'M12 38 Q40 36 68 38 Q66 60 40 64 Q14 60 12 38 Z', fill: '#b5532a' })]);
  }
  var msBusy = false;
  B.mile = {
    pending: function () { var seen = (lget('bh-ms2') || '').split(','), lang = set.focus, out = []; MS.forEach(function (m) { var id = m[0] + m[1]; if (seen.indexOf(id) < 0 && msVal(m[0], lang) >= m[1]) out.push(m); }); return out; },
    check: function () {
      if (msBusy) return; var p = B.mile.pending(); if (!p.length) return;
      var seen = (lget('bh-ms2') || '').split(',').filter(Boolean);
      // mark every reached milestone as seen but celebrate the biggest of each kind once
      var best = {}; p.forEach(function (m) { seen.push(m[0] + m[1]); if (!best[m[0]] || m[1] > best[m[0]][1]) best[m[0]] = m; }); lset('bh-ms2', seen.join(','));
      var list = Object.keys(best).map(function (k) { return best[k]; }); msBusy = true; (function next() { var m = list.shift(); if (!m) { msBusy = false; return; } B.mile.show(m, next); })();
    },
    show: function (m, done) {
      var kind = m[0], n = m[1], card = h('div', { class: 'mile fxa', role: 'status', 'data-m': kind + n }, [
        h('div', { class: 'mile-art' }, [scene(kind, n), B.myna(kind === 's' && n >= 7 ? 'cheer' : 'proud', 72)]),
        h('div', { class: 'mile-t' }, [h('b', { text: t('ms_' + kind, { n: n }) }), h('span', { text: t('ms_sub_' + kind) })]),
        h('button', { type: 'button', class: 'abtn', 'aria-label': t('close'), text: '✕', onclick: close })]);
      var tm; function close() { clearTimeout(tm); if (card.parentNode) card.parentNode.removeChild(card); if (done) setTimeout(done, 300); }
      document.body.appendChild(card); if (B.fx) { B.fx.done(); if (!noMotion()) B.fx.celebrate(); } tm = setTimeout(close, 7000);
    }
  };
})(window.B);
