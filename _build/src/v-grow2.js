/* Survival packs, Grammar cards, Build the sentence (drag and drop) and the Journey path with the Bhasha Score. */
(function (B) {
  'use strict';
  var U = B.ui, h = U.h, t = U.t, set = U.set, $ = U.$, G = B.grow, P = G.phrase, shuffle = G.shuffle, rom = G.rom, langSel = G.langSel, meaning = G.meaning;
  B.views = B.views || {};
  function wl(ms) { return Math.max(0, Math.round(ms * G.pace)); }
  function sepOf(lang) { return lang === 'ja' ? '' : ' '; }

  // ================= Build the sentence: drag word tiles into the line (or tap them; keyboard works too)
  U.buildGame = function (host, o) {
    var lang = o.lang, toks = o.tokens.slice(), sep = sepOf(lang), tries = 0, order = toks.map(function (w, i) { return i; }), solved = false;
    if (toks.length > 1) { var n = 0; do { order = shuffle(order); n++; } while (n < 8 && order.every(function (v, i) { return v === i; })); }
    var lane = h('div', { class: 'bd-lane fxa', role: 'list', 'aria-label': t('bd_lane') }), tray = h('div', { class: 'bd-tray fxa', role: 'list', 'aria-label': t('bd_tray') });
    var msg = h('p', { class: 'qz-res', 'aria-live': 'polite' }), bCheck = h('button', { type: 'button', class: 'abtn gold', id: 'bd-check', text: '✓ ' + t('check'), onclick: check }), bReset = h('button', { type: 'button', class: 'abtn', id: 'bd-reset', text: '↺ ' + t('bd_reset'), onclick: reset });
    var tiles = toks.map(function (w, i) { return h('button', { type: 'button', class: 'bd-tile', role: 'listitem', lang: lang, 'data-i': String(i), text: w }); });
    order.forEach(function (i) { tray.appendChild(tiles[i]); });
    function tl() { return [].filter.call(lane.children, function (c) { return c.classList.contains('bd-tile'); }); }
    function words() { return tl().map(function (c) { return c.textContent; }); }
    function upd() { lane.classList.toggle('empty', !tl().length); bCheck.disabled = !!solved; }
    function snap(b) { b.classList.remove('snap'); void b.offsetWidth; b.classList.add('snap'); }
    function tapMove(b) { if (solved) return; if (b.parentNode === tray) { lane.appendChild(b); snap(b); } else { tray.appendChild(b); } tl().forEach(function (c) { c.classList.remove('ok', 'off'); }); upd(); if (B.fx) B.fx.tap(); }
    function reset() { if (solved) return; tiles.forEach(function (b) { b.classList.remove('ok', 'off'); }); order.forEach(function (i) { tray.appendChild(tiles[i]); }); msg.textContent = ''; upd(); }
    function inside(r, x, y, pad) { return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad; }
    tiles.forEach(function (b) {
      b.addEventListener('click', function (e) { if (e.detail === 0) tapMove(b); }); // keyboard; pointer taps are handled below
      b.addEventListener('pointerdown', function (e) {
        if (e.button || solved) return; var sx = e.clientX, sy = e.clientY, moved = false, ghost = null, rc = b.getBoundingClientRect(), dx = sx - rc.left, dy = sy - rc.top;
        try { b.setPointerCapture(e.pointerId); } catch (x) { }
        function mv(ev) {
          if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) { moved = true; ghost = b.cloneNode(true); ghost.classList.add('bd-ghost'); ghost.style.width = rc.width + 'px'; document.body.appendChild(ghost); b.classList.add('lift'); }
          if (moved) { ghost.style.transform = 'translate(' + (ev.clientX - dx) + 'px,' + (ev.clientY - dy) + 'px)'; lane.classList.toggle('over', inside(lane.getBoundingClientRect(), ev.clientX, ev.clientY, 14)); }
        }
        function up(ev) {
          b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
          if (!moved) { if (ev.type === 'pointerup') tapMove(b); return; }
          ghost.remove(); b.classList.remove('lift'); lane.classList.remove('over');
          if (ev.type === 'pointercancel') return;
          if (inside(lane.getBoundingClientRect(), ev.clientX, ev.clientY, 14)) {
            var kids = tl().filter(function (c) { return c !== b; }), idx = kids.length;
            for (var k = 0; k < kids.length; k++) { var r = kids[k].getBoundingClientRect(); if (ev.clientY < r.top || (ev.clientY <= r.bottom && ev.clientX < r.left + r.width / 2)) { idx = k; break; } }
            lane.insertBefore(b, kids[idx] || null); snap(b);
          } else tray.appendChild(b);
          tl().forEach(function (c) { c.classList.remove('ok', 'off'); }); upd();
        }
        b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      });
    });
    function check() {
      if (solved) return; var w = words();
      if (w.length < toks.length) { msg.textContent = t('bd_all'); return; }
      tries++; var okAll = true; tl().forEach(function (c, i) { var good = c.textContent === toks[i]; c.classList.toggle('ok', good); c.classList.toggle('off', !good); if (!good) okAll = false; });
      if (okAll) {
        solved = true; msg.textContent = t('bd_right'); tl().forEach(function (c, i) { c.classList.add('right'); c.style.setProperty('--i', i); }); lane.classList.add('glow'); upd(); if (B.fx) B.fx.good();
        U.speak(toks.join(sep), lang, null, set.rate); if (o.onDone) o.onDone(tries === 1, tries);
      } else { msg.textContent = t('bd_wrong'); lane.classList.remove('shake'); void lane.offsetWidth; lane.classList.add('shake'); if (B.fx) B.fx.bad(); }
    }
    host.appendChild(lane); host.appendChild(tray); host.appendChild(h('div', { class: 'acts' }, [bCheck, bReset, h('button', { type: 'button', class: 'abtn', 'aria-label': t('speak'), text: '🔊', onclick: function () { U.speak(toks.join(sep), lang, null, set.rate); } })])); host.appendChild(msg); upd();
    return { solved: function () { return solved; }, tokens: toks };
  };

  var BD = { lang: null };
  function tokensOf(p, lang) { return B.tokenize(p[lang], lang).filter(function (x) { return x.w; }).map(function (x) { return x.t; }); }
  B.views.build = function (app) {
    U.stopSpeak(); app.textContent = ''; BD.lang = BD.lang || set.focus; var lang = BD.lang;
    app.appendChild(h('div', { class: 'gh' }, [h('div', null, [h('h1', { text: t('nav_build') }), h('p', { class: 'lede', text: t('bdLede') })]), B.myna('happy', 76)]));
    app.appendChild(h('div', { class: 'tools' }, [langSel('bd-lang', lang, function (v) { BD.lang = v; B.views.build(app); })]));
    var stage = h('div', { class: 'panel bd', id: 'bd-stage' }); app.appendChild(stage);
    var pool = shuffle(B.PHRASES.filter(function (p) { var n = p[lang] ? tokensOf(p, lang).length : 0; return n >= 3 && n <= 7; })), N = 6, round = 0, first = 0, score0 = U.score(lang).total, ids = [];
    function next() {
      stage.textContent = ''; if (round >= N || round >= pool.length) return finish();
      var p = pool[round], toks = tokensOf(p, lang); ids.push(p.id); G.last = { id: p.id, tokens: toks.slice() };
      stage.appendChild(h('div', { class: 'al-top' }, [h('span', { class: 'chip', id: 'bd-pos', text: t('al_pos', { n: round + 1, m: N }) })]));
      stage.appendChild(h('div', { class: 'al-en', text: meaning(p, lang) }));
      var area = h('div', { class: 'bd-area' }); stage.appendChild(area);
      var holder = h('div', { class: 'acts bd-next' });
      U.buildGame(area, { lang: lang, tokens: toks, onDone: function (f) { if (f) first++; holder.appendChild(h('button', { type: 'button', class: 'abtn gold', id: 'bd-next', text: (round + 1 >= N || round + 1 >= pool.length) ? t('bd_finish') : t('next'), onclick: function () { round++; next(); } })); } });
      stage.appendChild(holder);
    }
    function finish() {
      var total = Math.min(N, pool.length); U.prog.finish(lang, 'bu', ids);
      U.lessonEnd(stage, { lang: lang, title: t('bd_done'), sub: t('bd_first', { n: first, m: total }), done: first, total: total, score0: score0, words: ids, stats: [[t('bd_stat_r'), total], [t('bd_stat_f'), first]], actions: [{ label: '↻ ' + t('bd_again'), gold: 1, fn: function () { B.views.build(app); } }] });
    }
    G.cleanups.push(function () { U.stopSpeak(); }); next();
  };

  // ================= Grammar cards: 60 seconds each
  var GR = { lang: null, card: 'wo' };
  B.views.grammar = function (app) {
    U.stopSpeak(); app.textContent = ''; GR.lang = GR.lang || set.focus; var lang = GR.lang, data = B.GRAM[lang];
    app.appendChild(h('div', { class: 'gh' }, [h('div', null, [h('h1', { text: t('nav_grammar') }), h('p', { class: 'lede', text: t('grLede') })]), B.myna('proud', 76)]));
    app.appendChild(h('div', { class: 'tools' }, [langSel('gr-lang', lang, function (v) { GR.lang = v; B.views.grammar(app); })]));
    var tabs = h('div', { class: 'seg', role: 'group', 'aria-label': t('nav_grammar') }), done = U.prog.lang(lang).gr;
    ['wo', 'pp', 'gn'].forEach(function (k) { tabs.appendChild(h('button', { type: 'button', class: 'abtn', 'data-c': k, 'aria-pressed': String(GR.card === k), text: (done[lang + k] ? '✓ ' : '') + t('gr_' + k), onclick: function () { GR.card = k; B.views.grammar(app); } })); });
    app.appendChild(tabs);
    if (!data) { app.appendChild(h('p', { class: 'empty', text: t('gr_none') })); return; }
    var c = data[GR.card], sep = sepOf(lang), sentence = c.w.join(sep);
    var card = h('section', { class: 'panel gr-card fxa' }, [h('div', { class: 'al-top' }, [h('span', { class: 'chip lr', text: '⏱ ' + t('gr_sec') }), h('span', { class: 'chip', text: U.langNative(lang) })]), h('h2', { text: t('gr_' + GR.card) }), h('p', { class: 'gr-rule', lang: 'en', text: c.r })]);
    var grid = h('div', { class: 'gr-words', role: 'list' });
    c.w.forEach(function (w, i) { var r = rom(w, lang); grid.appendChild(h('button', { type: 'button', class: 'gr-w', role: 'listitem', 'aria-label': w + ' = ' + c.g[i], onclick: function () { U.speak(w, lang, null, 0.7); } }, [h('span', { class: 'gr-t', lang: lang, text: w }), r ? h('small', { class: 'ph-r', text: r }) : null, h('small', { class: 'gr-g', lang: 'en', text: c.g[i] })])); });
    card.appendChild(grid);
    card.appendChild(h('div', { class: 'gr-en' }, [h('span', { lang: 'en', text: c.en }), h('button', { type: 'button', class: 'abtn', id: 'gr-say', 'aria-label': t('speak'), text: '🔊', onclick: function () { U.speak(sentence, lang, null, set.rate); } })]));
    app.appendChild(card);
    var tryBox = h('section', { class: 'panel gr-try' }, [h('h3', { text: t('gr_try') }), h('p', { class: 'note', text: t('gr_try_n') })]); app.appendChild(tryBox);
    U.buildGame(tryBox, { lang: lang, tokens: c.w, onDone: function () { U.prog.lang(lang).gr[lang + GR.card] = 1; U.prog.save(); } });
    app.appendChild(h('p', { class: 'note', text: t('gNote') }));
  };

  // ================= Survival packs
  var SV = { lang: null, pack: 'emergency' };
  B.views.survival = function (app) {
    U.stopSpeak(); app.textContent = ''; SV.lang = SV.lang || set.focus; var lang = SV.lang;
    app.appendChild(h('div', { class: 'gh' }, [h('div', null, [h('h1', { text: t('nav_survival') }), h('p', { class: 'lede', text: t('svLede') })]), B.myna('happy', 76)]));
    app.appendChild(h('div', { class: 'tools' }, [langSel('sv-lang', lang, function (v) { SV.lang = v; B.views.survival(app); })]));
    var tabs = h('div', { class: 'seg sv-tabs', role: 'group', 'aria-label': t('nav_survival') });
    B.PACKS.forEach(function (k) { tabs.appendChild(h('button', { type: 'button', class: 'abtn', 'data-p': k.id, 'aria-pressed': String(SV.pack === k.id), text: k.icon + ' ' + t('pk_' + k.id), onclick: function () { SV.pack = k.id; B.views.survival(app); } })); });
    app.appendChild(tabs);
    var pack = B.PACKS.filter(function (k) { return k.id === SV.pack; })[0] || B.PACKS[0], box = h('section', { class: 'panel sv-list' }), txt = [];
    box.appendChild(h('div', { class: 'acts sv-acts' }, [
      h('button', { type: 'button', class: 'abtn', id: 'sv-print', text: '🖨 ' + t('sv_print'), onclick: function () { window.print(); } }),
      h('button', { type: 'button', class: 'abtn', id: 'sv-copy', text: '⧉ ' + t('sv_copy'), onclick: function () { var s = txt.join('\n'); try { navigator.clipboard.writeText(s).then(function () { U.toast(t('sv_copied')); }, function () { U.toast(s.slice(0, 40)); }); } catch (e) { U.toast(t('sv_copied')); } } })]));
    box.appendChild(h('h2', { class: 'sv-h', text: pack.icon + ' ' + t('pk_' + pack.id) }));
    pack.ids.forEach(function (id) {
      var p = P(id), r = rom(p[lang], lang); txt.push(p[lang] + (r ? ' (' + r + ')' : '') + ' = ' + p.en);
      var row = h('div', { class: 'ph sv-row', 'data-id': id }, [h('div', { class: 'ph-main' }, [h('div', { class: 'ph-t sv-t', lang: lang, text: p[lang] }), r ? h('div', { class: 'ph-r', text: r }) : null, h('div', { class: 'ph-n', text: meaning(p, lang) })]),
        h('div', { class: 'ph-a' }, [h('button', { type: 'button', class: 'abtn', 'aria-label': t('speak') + ': ' + p[lang], text: '🔊', onclick: function () { U.speak(p[lang], lang, null, set.rate); } }), h('button', { type: 'button', class: 'abtn', 'aria-label': t('slow'), text: '🐢', onclick: function () { U.speak(p[lang], lang, null, 0.55); } }), h('button', { type: 'button', class: 'abtn sv-show', 'aria-label': t('sv_show'), text: '🔍', onclick: function () { big(p, r); } })])]);
      box.appendChild(row);
    });
    app.appendChild(box); app.appendChild(h('p', { class: 'note', text: t('gNote') }));
    function big(p, r) {
      var prev = document.activeElement, ov = h('div', { class: 'sv-big fxa', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('sv_show') }, [h('div', { class: 'sv-bigt', lang: lang, text: p[lang] }), r ? h('div', { class: 'sv-bigr', text: r }) : null, h('div', { class: 'sv-bige', lang: 'en', text: p.en }), h('div', { class: 'acts' }, [h('button', { type: 'button', class: 'abtn gold', id: 'sv-bigsay', text: '🔊', 'aria-label': t('speak'), onclick: function () { U.speak(p[lang], lang, null, 0.8); } }), h('button', { type: 'button', class: 'abtn', id: 'sv-close', text: '✕ ' + t('close'), onclick: close })])]);
      function key(e) { if (e.key === 'Escape') close(); } function close() { document.removeEventListener('keydown', key); ov.remove(); if (prev && prev.focus) prev.focus(); }
      document.addEventListener('keydown', key); document.body.appendChild(ov); $('#sv-close', ov).focus();
    }
  };

  // ================= Journey: the phrasebook as a path, and the Bhasha Score with every part visible
  var CAT = { greet: '👋', intro: '🙂', talk: '💬', daily: '☀', food: '🍛', travel: '🧭', shop: '🛍', health: '🩺', people: '👪', feel: '💛', work: '💼', home: '🏡', time: '⏰', num: '🔢' };
  B.views.journey = function (app) {
    U.stopSpeak(); app.textContent = ''; var lang = set.focus, sc = U.score(lang), key = 'bh-sc-' + lang, old = sc.total;
    try { var o = parseInt(localStorage.getItem(key), 10); if (o >= 0) old = o; localStorage.setItem(key, String(sc.total)); } catch (e) { }
    var cur = U.nextStage(lang), stages = U.stages();
    app.appendChild(h('div', { class: 'gh' }, [h('div', null, [h('h1', { text: t('nav_journey') }), h('p', { class: 'lede', text: t('jyLede') })]), B.myna(B.mood(), 84)]));
    app.appendChild(h('div', { class: 'tools' }, [(function () { var s = h('select', { id: 'jy-lang', 'aria-label': t('focusLang') }, B.INDIC.map(function (l) { return h('option', { value: l, text: U.langNative(l) + ' · ' + U.langName(l) }); })); s.value = lang; s.addEventListener('change', function () { set.focus = s.value; U.saveSet(); B.views.journey(app); }); return h('div', { class: 'tf' }, [h('label', { for: 'jy-lang', text: t('focusLang') }), s]); })(), U.lampChip()]));
    var parts = h('details', { class: 'why jy-parts' }, [h('summary', { text: t('sc_how') })]);
    sc.parts.forEach(function (p) { parts.appendChild(h('div', { class: 'jy-part' }, [h('span', { text: t(p[0]) }), h('i', { class: 'jy-bar', 'aria-hidden': 'true' }, [h('b', { style: 'transform:scaleX(' + (p[1] / p[2]).toFixed(3) + ')' })]), h('em', { text: p[1] + '/' + p[2] })])); });
    parts.appendChild(h('p', { class: 'note', text: t('sc_note') }));
    app.appendChild(h('section', { class: 'panel jy-score fxa' }, [h('span', { class: 'jy-lab', text: t('sc_title') }), h('div', { class: 'jy-n', id: 'jy-score' }, [U.odometer(sc.total, old), h('small', { text: '/ 1000' })]), parts]));
    var list = h('ol', { class: 'jp fxa', 'aria-label': t('nav_journey') });
    stages.forEach(function (s, i) {
      var st = U.stageState(lang, s), k = Math.sin(i * 0.95).toFixed(2), isCur = i === cur;
      var nd = h('a', { class: 'jp-node' + (st.done ? ' done' : '') + (isCur ? ' cur' : ''), href: '/audio/?stage=' + i, 'data-nav': '1', 'data-i': String(i), 'aria-current': isCur ? 'step' : null, 'aria-label': t('cat_' + s.cat) + (s.parts > 1 ? ' ' + s.part : '') + ': ' + st.n + '/' + st.of }, [h('span', { class: 'jp-ic', 'aria-hidden': 'true', text: CAT[s.cat] || '•' }), st.done ? h('span', { class: 'jp-ok', 'aria-hidden': 'true', text: '✓' }) : null]);
      nd.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); AL_go(i); });
      list.appendChild(h('li', { class: 'jp-i', style: '--k:' + k }, [isCur ? h('span', { class: 'jp-me' }, [B.myna('happy', 52)]) : null, nd, h('span', { class: 'jp-l', text: t('cat_' + s.cat) + (s.parts > 1 ? ' ' + s.part : '') + ' · ' + st.n + '/' + st.of })]));
    });
    app.appendChild(list);
    function AL_go(i) { U.go('/audio/?stage=' + i); }
    app.appendChild(h('p', { class: 'note', text: t('jyNote') }));
  };
})(window.B);
