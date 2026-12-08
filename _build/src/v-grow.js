/* Audio lessons, Role-play and Audio stories. Everything is built from the phrasebook, spoken by the device voice, and kept on this device. */
(function (B) {
  'use strict';
  var U = B.ui, h = U.h, t = U.t, set = U.set, $ = U.$;
  B.views = B.views || {};
  var G = B.grow = { pace: 1, cleanups: [] };
  var prevClean = B.views._cleanup;
  B.views._cleanup = function () { if (prevClean) prevClean(); G.cleanups.forEach(function (f) { try { f(); } catch (e) { } }); G.cleanups = []; };

  var PM = null;
  function P(id) { if (!PM) { PM = {}; B.PHRASES.forEach(function (p) { PM[p.id] = p; }); } return PM[id]; }
  G.phrase = P;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  G.shuffle = shuffle;
  function rom(txt, lang) { return (B.isBrahmic(txt) || lang === 'ja' || lang === 'ko') ? B.translit(txt, set.scheme, lang) : ''; }
  G.rom = rom;
  function langSel(id, lang, fn) {
    var s = h('select', { id: id, 'aria-label': t('language') }, B.LEARN.map(function (l) { return h('option', { value: l, text: U.langNative(l) + ' · ' + U.langName(l) }); })); s.value = lang;
    s.addEventListener('change', function () { fn(s.value); });
    return h('div', { class: 'tf' }, [h('label', { for: id, text: t('language') }), s]);
  }
  G.langSel = langSel;
  // the meaning shown for a phrase: English, or (for learners of English) the interface language
  function meaning(p, lang) { return U.mn(p, lang); }
  function promptLang(p, lang) { return lang === 'en' ? ((set.ui !== 'en' && p[set.ui]) ? set.ui : 'hi') : 'en'; }
  G.meaning = meaning;
  function wl(ms) { return Math.max(0, Math.round(ms * G.pace)); }
  function stageLabel(i) { var s = U.stages()[i]; return (i + 1) + ' · ' + t('cat_' + s.cat) + (s.parts > 1 ? ' ' + s.part : ''); }
  G.stageLabel = stageLabel;
  function head(app, key, lede) { app.appendChild(h('div', { class: 'gh' }, [h('div', null, [h('h1', { text: t('nav_' + key) }), h('p', { class: 'lede', text: t(lede) })]), B.myna(key === 'audio' ? 'happy' : 'proud', 76)])); }
  function qs(k) { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } }
  var wake = null;
  function wakeOn() { try { if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () { }); } catch (e) { } }
  function wakeOff() { try { if (wake) { wake.release(); wake = null; } } catch (e) { } }
  G.wakeOn = wakeOn; G.wakeOff = wakeOff;

  // ================= Audio lessons: hear, try, hear again, with pauses for you to speak
  var AL = { lang: null, stage: null, size: 8 };
  B.views.audio = function (app) {
    U.stopSpeak(); app.textContent = ''; AL.lang = AL.lang || set.focus;
    var qsStage = qs('stage'); if (qsStage != null && /^\d+$/.test(qsStage)) { AL.stage = Math.min(+qsStage, U.stages().length - 1); AL.lang = set.focus; }
    if (AL.stage == null) AL.stage = U.nextStage(AL.lang);
    head(app, 'audio', 'alLede');
    var lsel = langSel('al-lang', AL.lang, function (v) { AL.lang = v; AL.stage = U.nextStage(v); B.views.audio(app); });
    var ssel = h('select', { id: 'al-stage', 'aria-label': t('al_from') }, U.stages().map(function (s, i) { var st = U.stageState(AL.lang, s); return h('option', { value: String(i), text: stageLabel(i) + (st.done ? ' ✓' : ' (' + st.n + '/' + st.of + ')') }); })); ssel.value = String(AL.stage);
    ssel.addEventListener('change', function () { AL.stage = +ssel.value; });
    var zsel = h('select', { id: 'al-size', 'aria-label': t('al_size') }, [6, 8, 12].map(function (n) { return h('option', { value: String(n), text: t('al_n', { n: n }) }); })); zsel.value = String(AL.size); zsel.addEventListener('change', function () { AL.size = +zsel.value; });
    var keep = h('input', { type: 'checkbox', id: 'al-wake' }); keep.checked = true;
    app.appendChild(h('div', { class: 'tools' }, [lsel, h('div', { class: 'tf' }, [h('label', { for: 'al-stage', text: t('al_from') }), ssel]), h('div', { class: 'tf' }, [h('label', { for: 'al-size', text: t('al_size') }), zsel])]));
    var stage = h('div', { class: 'panel al-stage', id: 'al-box' });
    app.appendChild(stage);
    function setup() {
      stage.textContent = '';
      stage.appendChild(h('ol', { class: 'steps' }, ['al_s1', 'al_s2', 'al_s3', 'al_s4'].map(function (k) { return h('li', { text: t(k) }); })));
      stage.appendChild(h('div', { class: 'acts' }, [h('button', { type: 'button', class: 'abtn gold', id: 'al-go', text: '▶ ' + t('al_start'), onclick: start }), h('div', { class: 'tf chk' }, [keep, h('label', { for: 'al-wake', text: t('al_wake') })])]));
      stage.appendChild(h('p', { class: 'note', text: t('al_note') }));
    }
    setup();

    function start() {
      var lang = AL.lang, st = U.stages()[AL.stage], x = U.prog.lang(lang), score0 = U.score(lang).total;
      var fresh = shuffle(st.ids.filter(function (id) { return !x.ph[id]; })), seen = shuffle(st.ids.filter(function (id) { return x.ph[id]; }));
      var ids = fresh.concat(seen).slice(0, Math.min(AL.size, st.ids.length)), steps = [], starts = [];
      function tgtRec(id, recall) { steps.push({ k: 'en', id: id, recall: recall }); steps.push({ k: 'pause', id: id, ms: 2200, label: 'al_try', recall: recall, hide: 1 }); steps.push({ k: 'tg', id: id, recall: recall }); }
      ids.forEach(function (id, i) {
        starts.push(steps.length);
        steps.push({ k: 'en', id: id }); steps.push({ k: 'pause', id: id, ms: 2000, label: 'al_try', hide: 1 });
        steps.push({ k: 'slow', id: id }); steps.push({ k: 'pause', id: id, ms: 2800, label: 'al_repeat' }); steps.push({ k: 'tg', id: id });
        if ((i + 1) % 3 === 0 || i === ids.length - 1) { var grp = ids.slice(Math.max(0, i - (i % 3 === 2 ? 2 : i % 3)), i + 1); if (grp.length >= 2) grp.forEach(function (g) { tgtRec(g, 1); }); }
      });
      var R = { seq: 0, i: 0, paused: false, timer: 0, stopK: null, stopped: false }, done = 0;
      if (keep.checked) wakeOn();
      G.cleanups.push(function () { R.stopped = true; R.seq++; clearTimeout(R.timer); U.stopSpeak(); wakeOff(); });
      stage.textContent = ''; stage.appendChild(U.skel(3));
      var prog = h('div', { class: 'al-prog' }, [h('i', { style: 'transform:scaleX(0)' })]), pos = h('span', { class: 'chip', id: 'al-pos' }), kind = h('span', { class: 'chip lr', id: 'al-kind' });
      var enBox = h('div', { class: 'al-en', id: 'al-en', 'aria-live': 'polite' }), tgBox = h('div', { class: 'al-tg', id: 'al-tg' }), rmBox = h('div', { class: 'ph-r', id: 'al-rom' }), bar = h('div', { class: 'al-wait', hidden: true }, [h('i')]);
      var bPause = h('button', { type: 'button', class: 'abtn', id: 'al-pause', text: '⏸ ' + t('al_pause'), onclick: function () { if (R.paused) resume(); else pause(); } });
      var bSkip = h('button', { type: 'button', class: 'abtn', id: 'al-skip', text: '⏭ ' + t('al_skip'), onclick: skip }), bStop = h('button', { type: 'button', class: 'abtn', id: 'al-stop', text: '■ ' + t('stop'), onclick: function () { R.stopped = true; R.seq++; clearTimeout(R.timer); U.stopSpeak(); wakeOff(); setup(); } });
      function showCard() { stage.textContent = ''; stage.appendChild(h('div', { class: 'al-top' }, [pos, kind])); stage.appendChild(prog); stage.appendChild(h('div', { class: 'al-card' }, [enBox, tgBox, rmBox, bar])); stage.appendChild(h('div', { class: 'acts' }, [bPause, bSkip, bStop])); }
      function render(s) {
        var p = P(s.id), lang2 = lang; pos.textContent = t('al_pos', { n: ids.indexOf(s.id) + 1, m: ids.length });
        kind.textContent = ({ en: '🎧 ' + t('al_listen'), slow: '🐢 ' + t('slow'), tg: s.recall ? '🧠 ' + t('al_recall') : '🔁 ' + t('al_again'), pause: '🗣 ' + t(s.label) })[s.k] || '';
        enBox.textContent = meaning(p, lang2);
        var show = !(s.hide || s.k === 'en' && s.recall); tgBox.textContent = ''; rmBox.textContent = '';
        var line = U.karaokeLine(p[lang2], lang2); line.classList.toggle('veil', !show); tgBox.appendChild(line); rmBox.textContent = show ? rom(p[lang2], lang2) : '';
        prog.firstChild.style.transform = 'scaleX(' + Math.min(1, R.i / steps.length).toFixed(3) + ')';
      }
      function go(i) {
        if (R.stopped) return; R.i = i; if (i >= steps.length) return finish();
        var s = steps[i], my = ++R.seq, p = P(s.id); render(s); bar.hidden = true; if (R.stopK) { R.stopK(); R.stopK = null; }
        function nxt() { if (my !== R.seq || R.stopped) return; go(i + 1); }
        if (s.k === 'en') U.speak(meaning(p, AL.lang), promptLang(p, AL.lang), nxt, set.rate);
        else if (s.k === 'pause') {
          var ms = wl(s.ms + Math.min(3000, (p[AL.lang] || '').length * 55)); bar.hidden = false; bar.firstChild.style.animation = 'none'; void bar.offsetWidth; bar.firstChild.style.animation = 'bhWait ' + ms + 'ms linear forwards'; R.timer = setTimeout(nxt, ms);
        } else {
          var line = $('.kline', tgBox); line.classList.remove('veil'); rmBox.textContent = rom(p[AL.lang], AL.lang); var rate = s.k === 'slow' ? 0.62 : set.rate;
          R.stopK = U.karaoke(tgBox, rate); U.speak(p[AL.lang], AL.lang, function () { if (R.stopK) R.stopK(true); nxt(); }, rate, s.k === 'slow');
        }
      }
      function pause() { R.paused = true; R.seq++; clearTimeout(R.timer); U.stopSpeak(); if (R.stopK) R.stopK(); bPause.textContent = '▶ ' + t('al_resume'); }
      function resume() { R.paused = false; bPause.textContent = '⏸ ' + t('al_pause'); go(R.i); }
      function skip() { R.seq++; clearTimeout(R.timer); U.stopSpeak(); if (R.stopK) R.stopK(); R.paused = false; bPause.textContent = '⏸ ' + t('al_pause'); var nx = starts.filter(function (s) { return s > R.i; })[0]; if (nx == null) return finish(); go(nx); }
      function finish() {
        R.stopped = true; R.seq++; wakeOff(); U.prog.finish(lang, 'au', ids);
        U.lessonEnd(stage, { lang: lang, title: t('al_done'), sub: t('al_done_sub'), done: ids.length, total: ids.length, score0: score0, words: ids, stats: [[t('al_stat_p'), ids.length], [t('al_stat_s'), Math.max(1, Math.round(steps.length * 4 / 60))]], actions: [{ label: '↻ ' + t('al_more'), gold: 1, fn: function () { AL.stage = U.nextStage(lang); B.views.audio(app); } }] });
      }
      setTimeout(function () { if (R.stopped) return; showCard(); go(0); }, wl(250));
    }
    if (qs('go') === '1') setTimeout(start, 60);
  };

  // ================= Role-play: a scene where your reply changes what the other person says
  var RP = { lang: null };
  B.views.roleplay = function (app) {
    U.stopSpeak(); app.textContent = ''; RP.lang = RP.lang || set.focus; var lang = RP.lang;
    head(app, 'roleplay', 'rpLede');
    app.appendChild(h('div', { class: 'tools' }, [langSel('rp-lang', lang, function (v) { RP.lang = v; B.views.roleplay(app); })]));
    var x = U.prog.lang(lang), grid = h('div', { class: 'cards rp-list' });
    B.ROLES.forEach(function (r) {
      var st = x.ro[r.id] || 0;
      grid.appendChild(h('button', { type: 'button', class: 'card rp-card', 'data-r': r.id, onclick: function () { play(r); } }, [h('span', { class: 'ci', 'aria-hidden': 'true', text: r.icon }), h('h2', { text: t('role_' + r.id) }), h('span', { class: 'rp-stars', 'aria-label': st + '/3', text: '★'.repeat(st) + '☆'.repeat(3 - st) })]));
    });
    app.appendChild(grid);
    var stage = h('div', { class: 'rp-stage', id: 'rp-stage' }); app.appendChild(stage); app.appendChild(h('p', { class: 'note', text: t('gNote') }));

    function play(r) {
      grid.hidden = true; stage.textContent = ''; var score0 = U.score(lang).total, mist = 0, used = [], node = r.nodes[r.start], alive = true, stopK = null, hint = h('input', { type: 'checkbox', id: 'rp-hint' });
      hint.checked = lang !== 'en'; G.cleanups.push(function () { alive = false; U.stopSpeak(); });
      var log = h('div', { class: 'rp-log fxa', 'aria-live': 'polite' }), opts = h('div', { class: 'rp-opts fxa' }), top = h('div', { class: 'acts' }, [h('button', { type: 'button', class: 'abtn', id: 'rp-back', text: '← ' + t('rp_back'), onclick: function () { alive = false; U.stopSpeak(); B.views.roleplay(app); } }), h('div', { class: 'tf chk' }, [hint, h('label', { for: 'rp-hint', text: t('rp_hint') })])]);
      stage.appendChild(h('h2', { text: r.icon + ' ' + t('role_' + r.id) })); stage.appendChild(top); stage.appendChild(log); stage.appendChild(opts);
      function bubble(side, id, extra) {
        var p = P(id), line = U.karaokeLine(p[lang], lang), rr = rom(p[lang], lang);
        var m = h('div', { class: 'rp-b ' + side + (extra ? ' ' + extra : '') }, [h('span', { class: 'rp-who', 'aria-hidden': 'true', text: side === 'them' ? '🧑' : '🙂' }), h('div', { class: 'rp-t' }, [line, rr ? h('div', { class: 'ph-r', text: rr }) : null, h('div', { class: 'ph-n rp-en', text: meaning(p, lang), hidden: !hint.checked })])]);
        log.appendChild(m); m.scrollIntoView && m.scrollIntoView({ block: 'nearest' }); return m;
      }
      hint.addEventListener('change', function () { [].forEach.call(stage.querySelectorAll('.rp-en,.rp-oen'), function (n) { n.hidden = !hint.checked; }); });
      function theirTurn(id, then, extra) {
        if (!alive) return; var dots = h('div', { class: 'rp-b them typing fxa', 'aria-hidden': 'true' }, [h('span', { class: 'rp-who', text: '🧑' }), h('div', { class: 'dots' }, [h('i'), h('i'), h('i')])]);
        log.appendChild(dots); opts.textContent = '';
        setTimeout(function () {
          if (!alive) return; if (dots.parentNode) dots.parentNode.removeChild(dots); var m = bubble('them', id, extra); stopK = U.karaoke(m, set.rate);
          U.speak(P(id)[lang], lang, function () { if (stopK) stopK(true); if (alive && then) then(); }, set.rate);
        }, wl(650));
      }
      function ask() {
        if (!alive) return; opts.textContent = ''; var os = shuffle(node.o);
        os.forEach(function (o) {
          var p = P(o[0]), rr = rom(p[lang], lang), b = h('button', { type: 'button', class: 'abtn rp-opt', 'data-id': o[0], 'data-ok': o[1] ? '1' : '0' }, [h('span', { class: 'rp-ot', lang: lang, text: p[lang] }), rr ? h('small', { class: 'ph-r', text: rr }) : null, h('small', { class: 'ph-n rp-oen', text: meaning(p, lang), hidden: !hint.checked })]);
          b.addEventListener('click', function () {
            if (b.disabled) return; U.stopSpeak();
            if (o[1]) { [].forEach.call(opts.children, function (c) { c.disabled = true; }); b.classList.add('right'); if (B.fx) B.fx.good(); var m = bubble('me', o[0]); U.speak(p[lang], lang, function () { if (!alive) return; used.push(o[0]); if (o[2]) { node = r.nodes[o[2]]; theirTurn(node.s, ask); } else end(); }, set.rate); }
            else { mist++; b.classList.add('wrong'); b.disabled = true; if (B.fx) B.fx.bad(); bubble('me', o[0], 'miss'); theirTurn('pardon', ask, 'miss'); }
          });
          opts.appendChild(b);
        });
      }
      function end() {
        var stars = mist === 0 ? 3 : (mist <= 1 ? 2 : 1), ids = []; Object.keys(r.nodes).forEach(function (k) { ids.push(r.nodes[k].s); }); used.forEach(function (i) { ids.push(i); });
        var uniq = ids.filter(function (v, i, a) { return a.indexOf(v) === i; }); U.prog.finish(lang, 'ro', uniq); U.prog.stars(lang, r.id, stars);
        setTimeout(function () { if (!alive) return; U.lessonEnd(stage, { lang: lang, title: t('rp_done'), sub: t('rp_mist', { n: mist }), done: stars, total: 3, stars: stars, score0: score0, words: used, stats: [[t('rp_stat_t'), used.length], [t('rp_stat_m'), mist]], actions: [{ label: '↻ ' + t('rp_again'), gold: 1, fn: function () { play(r); } }, { label: '← ' + t('rp_back'), fn: function () { B.views.roleplay(app); } }] }); }, wl(500));
      }
      theirTurn(node.s, ask);
    }
    var auto = qs('r'); if (auto) { var rr = B.ROLES.filter(function (r) { return r.id === auto; })[0]; if (rr) setTimeout(function () { play(rr); }, 30); }
  };

  // ================= Audio stories: three levels, then questions about what you heard
  var TL = { lang: null, level: 1 };
  B.views.tales = function (app) {
    U.stopSpeak(); app.textContent = ''; TL.lang = TL.lang || set.focus; var lang = TL.lang;
    head(app, 'tales', 'taLede');
    app.appendChild(h('div', { class: 'tools' }, [langSel('ta-lang', lang, function (v) { TL.lang = v; B.views.tales(app); })]));
    var tabs = h('div', { class: 'seg', role: 'group', 'aria-label': t('ta_level') });
    [1, 2, 3].forEach(function (lv) { tabs.appendChild(h('button', { type: 'button', class: 'abtn', 'data-lv': String(lv), 'aria-pressed': String(TL.level === lv), text: ['🌱', '🍃', '🌳'][lv - 1] + ' ' + t('lv_' + lv), onclick: function () { TL.level = lv; B.views.tales(app); } })); });
    app.appendChild(tabs); app.appendChild(h('p', { class: 'note', text: t('lvd_' + TL.level) }));
    var x = U.prog.lang(lang), grid = h('div', { class: 'cards ta-list' });
    B.TALES.filter(function (s) { return s.level === TL.level; }).forEach(function (s) {
      grid.appendChild(h('button', { type: 'button', class: 'card rp-card', 'data-s': s.id, onclick: function () { play(s); } }, [h('span', { class: 'ci', 'aria-hidden': 'true', text: s.icon }), h('h2', { text: t('tale_' + s.id) }), h('p', { text: t('ta_lines', { n: s.lines.length }) }), x.ta[s.id] ? h('span', { class: 'chip ok', text: '✓ ' + x.ta[s.id] }) : null]));
    });
    app.appendChild(grid); var stage = h('div', { class: 'rp-stage', id: 'ta-stage' }); app.appendChild(stage);

    function play(s) {
      grid.hidden = true; tabs.hidden = true; stage.textContent = ''; var alive = true, score0 = U.score(lang).total, lv = s.level, stopK = null, i = 0, paused = false;
      G.cleanups.push(function () { alive = false; U.stopSpeak(); });
      var log = h('div', { class: 'rp-log fxa', 'aria-live': 'polite' }), ctl = h('div', { class: 'acts' }), eq = h('div', { class: 'eq fxa', 'aria-hidden': 'true' }, [h('i'), h('i'), h('i'), h('i'), h('i')]), count = h('span', { class: 'chip', id: 'ta-pos' });
      var bPause = h('button', { type: 'button', class: 'abtn', id: 'ta-pause', text: '⏸ ' + t('al_pause') }), bBack = h('button', { type: 'button', class: 'abtn', text: '← ' + t('rp_back'), onclick: function () { alive = false; U.stopSpeak(); B.views.tales(app); } });
      ctl.appendChild(bPause); ctl.appendChild(bBack);
      stage.appendChild(h('h2', { text: s.icon + ' ' + t('tale_' + s.id) })); stage.appendChild(h('div', { class: 'al-top' }, [count, h('span', { class: 'chip lr', text: ['🌱', '🍃', '🌳'][lv - 1] + ' ' + t('lv_' + lv) })])); if (lv === 3) stage.appendChild(eq); stage.appendChild(log); stage.appendChild(ctl);
      var rate = lv === 1 ? Math.min(set.rate, 0.75) : set.rate;
      function line() {
        if (!alive) return; if (i >= s.lines.length) return quiz(); count.textContent = t('al_pos', { n: i + 1, m: s.lines.length });
        var id = s.lines[i], p = P(id), side = i % 2 ? 'me' : 'them', rr = rom(p[lang], lang), body;
        if (lv === 3) { body = h('div', { class: 'rp-b ' + side + ' hid' }, [h('span', { class: 'rp-who', text: side === 'them' ? '🧑' : '🙂' }), h('div', { class: 'rp-t' }, [h('span', { class: 'ph-n', text: '♪' })])]); }
        else { var kl = U.karaokeLine(p[lang], lang), en = h('div', { class: 'ph-n rp-en', text: meaning(p, lang), hidden: lv === 2 }); body = h('div', { class: 'rp-b ' + side }, [h('span', { class: 'rp-who', text: side === 'them' ? '🧑' : '🙂' }), h('div', { class: 'rp-t' }, [kl, rr ? h('div', { class: 'ph-r', text: rr }) : null, en]), lv === 2 ? h('button', { type: 'button', class: 'abtn ta-peek', 'aria-label': t('ta_peek'), text: '👁', onclick: function () { en.hidden = !en.hidden; } }) : null]); }
        log.appendChild(body); body.scrollIntoView && body.scrollIntoView({ block: 'nearest' }); eq.classList.add('on');
        stopK = lv === 3 ? null : U.karaoke(body, rate);
        U.speak(p[lang], lang, function () { eq.classList.remove('on'); if (stopK) stopK(true); if (!alive || paused) return; i++; setTimeout(line, wl(lv === 1 ? 700 : 350)); }, rate, lv === 1);
      }
      bPause.addEventListener('click', function () { paused = !paused; bPause.textContent = (paused ? '▶ ' + t('al_resume') : '⏸ ' + t('al_pause')); if (paused) { U.stopSpeak(); if (stopK) stopK(); eq.classList.remove('on'); } else line(); });
      function quiz() {
        if (!alive) return; ctl.hidden = true; eq.classList.remove('on'); var nq = [0, 2, 3, 4][lv], no = lv === 1 ? 2 : 3, qs2 = shuffle(s.lines.map(function (id, k) { return k; })).slice(0, nq), qi = 0, right = 0;
        log.querySelectorAll('.hid').forEach(function (n) { n.classList.remove('hid'); });
        if (lv === 3) { log.textContent = ''; s.lines.forEach(function (id, k) { var p = P(id); log.appendChild(h('div', { class: 'rp-b ' + (k % 2 ? 'me' : 'them') }, [h('span', { class: 'rp-who', text: k % 2 ? '🙂' : '🧑' }), h('div', { class: 'rp-t' }, [h('div', { class: 'ph-t', lang: lang, text: p[lang] }), h('div', { class: 'ph-n', text: meaning(p, lang) })])])); }); }
        var box = h('section', { class: 'panel qz ta-quiz fxa' }); stage.appendChild(box);
        function ask() {
          if (!alive) return; box.textContent = ''; if (qi >= qs2.length) return finish();
          var id = s.lines[qs2[qi]], p = P(id), pool = shuffle(s.lines.filter(function (x) { return x !== id && meaning(P(x), lang) !== meaning(p, lang); })).slice(0, no - 1), os = shuffle([id].concat(pool));
          box.appendChild(h('h3', { text: t('ta_q', { n: qi + 1, m: qs2.length }) })); box.appendChild(h('div', { class: 'acts' }, [h('button', { type: 'button', class: 'abtn gold', id: 'ta-play', text: '🔊 ' + t('ta_hear'), onclick: function () { U.speak(p[lang], lang, null, set.rate); } })]));
          var wrap = h('div', { class: 'qz-opts' }); os.forEach(function (oid) {
            var b = h('button', { type: 'button', class: 'abtn opt ta-opt', 'data-id': oid, text: meaning(P(oid), lang) });
            b.addEventListener('click', function () { if (wrap.getAttribute('data-done')) return; wrap.setAttribute('data-done', '1'); var ok = oid === id; if (ok) right++; b.classList.add(ok ? 'right' : 'wrong'); if (B.fx) (ok ? B.fx.good : B.fx.bad)(); [].forEach.call(wrap.children, function (c) { if (c.getAttribute('data-id') === id) c.classList.add('right'); }); box.appendChild(h('button', { type: 'button', class: 'abtn gold', id: 'ta-next', text: t('next'), onclick: function () { qi++; ask(); } })); });
            wrap.appendChild(b);
          }); box.appendChild(wrap); setTimeout(function () { U.speak(p[lang], lang, null, set.rate); }, wl(250));
        }
        ask();
        function finish() {
          var pass = right >= Math.ceil(nq / 2); if (pass) U.prog.tale(lang, s.id); U.prog.finish(lang, 'ta', s.lines);
          U.lessonEnd(stage, { lang: lang, title: pass ? t('ta_done') : t('ta_retry'), sub: t('ta_score', { n: right, m: nq }), done: right, total: nq, score0: score0, words: s.lines, stats: [[t('ta_stat_l'), s.lines.length], [t('ta_stat_q'), right + '/' + nq]], actions: [{ label: '↻ ' + t('ta_again'), gold: 1, fn: function () { play(s); } }, { label: '← ' + t('rp_back'), fn: function () { B.views.tales(app); } }] });
        }
      }
      line();
    }
    var auto = qs('s'); if (auto) { var ss = B.TALES.filter(function (x) { return x.id === auto; })[0]; if (ss) { TL.level = ss.level; setTimeout(function () { play(ss); }, 30); } }
  };
})(window.B);
