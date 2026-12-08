/* Bridge table (words that are related across Indian languages), camera text lookup (on-device OCR), and car / hands-free mode.
   Nothing here sends anything anywhere: OCR runs in a worker from this site, audio is the device voice. */
(function (B) {
  'use strict';
  var U = B.ui, h = U.h, t = U.t, set = U.set, G = B.grow;
  function head(app, key, lede, mood) { app.appendChild(h('div', { class: 'gh' }, [h('div', null, [h('h1', { text: t('nav_' + key) }), h('p', { class: 'lede', text: t(lede) })]), B.myna(mood || 'proud', 76)])); }
  function langSelect(id, langs, lang, fn) {
    var s = h('select', { id: id, 'aria-label': t('language') }, langs.map(function (l) { return h('option', { value: l, text: U.langNative(l) + ' · ' + U.langName(l) }); })); s.value = lang;
    s.addEventListener('change', function () { fn(s.value); });
    return h('div', { class: 'tf' }, [h('label', { for: id, text: t('language') }), s]);
  }

  // ================= Bridge: the same idea across eleven Indian languages
  var BR = { know: null };
  B.views.bridge = function (app) {
    U.stopSpeak(); app.textContent = ''; var F = B.BRIDGE.fam, all = F.ia.concat(F.dr);
    BR.know = BR.know || (all.indexOf(set.focus) >= 0 ? set.focus : 'hi');
    head(app, 'bridge', 'brLede', 'happy');
    app.appendChild(h('div', { class: 'tools' }, [langSelect('br-know', all, BR.know, function (v) { BR.know = v; B.views.bridge(app); })]));
    var hit = 0, tot = 0, cards = h('div', { class: 'br-grid' });
    B.BRIDGE.rows.forEach(function (row) {
      var kc = row.w[BR.know][1], groups = {}, order = [];
      all.forEach(function (l) { var c = row.w[l][1]; if (!groups[c]) { groups[c] = []; order.push(c); } groups[c].push(l); });
      var card = h('section', { class: 'panel br-card', 'data-en': row.en }, [h('h3', { text: row.en })]);
      order.sort(function (a, b) { return (a === kc ? -1 : 0) - (b === kc ? -1 : 0); });
      order.forEach(function (c) {
        var line = h('div', { class: 'br-line' + (c === kc ? ' kin' : '') });
        groups[c].forEach(function (l) {
          var w = row.w[l][0], same = c === kc && l !== BR.know; if (l !== BR.know) { tot++; if (same) hit++; }
          var r = G.rom(w, l);
          line.appendChild(h('button', { type: 'button', class: 'br-chip' + (c === kc ? ' kin' : '') + (l === BR.know ? ' me' : ''), lang: l, 'data-l': l, 'aria-label': U.langName(l) + ': ' + w, onclick: function () { U.speak(w, l, null, set.rate); } }, [h('span', { class: 'br-w', text: w }), r ? h('small', { class: 'br-r', text: r }) : null, h('small', { class: 'br-n', text: U.langName(l) })]));
        });
        card.appendChild(line);
      });
      cards.appendChild(card);
    });
    app.appendChild(h('div', { class: 'panel br-sum', id: 'br-score' }, [h('b', { text: t('brScore', { n: hit, m: tot }) })]));
    app.appendChild(h('p', { class: 'note', text: t('brIA') + ': ' + F.ia.map(U.langName).join(', ') + '. ' + t('brDR') + ': ' + F.dr.map(U.langName).join(', ') + '.' }));
    app.appendChild(cards);
  };

  // ================= Camera: read the text on a sign, menu or label, offline
  var OCR = { te: 'tel', hi: 'hin', kn: 'kan', ta: 'tam', ml: 'mal', bn: 'ben', mr: 'mar', gu: 'guj', as: 'asm', or: 'ori', ne: 'nep' };
  B.ocrLangs = OCR;
  var CM = { lang: null, loading: null };
  function loadLib() {
    if (window.Tesseract) return Promise.resolve();
    if (CM.loading) return CM.loading;
    CM.loading = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '/vendor/tesseract/tesseract.min.js'; s.onload = ok; s.onerror = function () { CM.loading = null; no(new Error('lib')); }; document.head.appendChild(s); });
    return CM.loading;
  }
  B.views.camera = function (app) {
    U.stopSpeak(); app.textContent = ''; var langs = Object.keys(OCR);
    CM.lang = CM.lang && OCR[CM.lang] ? CM.lang : (OCR[set.focus] ? set.focus : 'hi'); var lang = CM.lang, busy = false, worker = null;
    head(app, 'camera', 'cmLede', 'proud');
    app.appendChild(h('div', { class: 'tools' }, [langSelect('cm-lang', langs, lang, function (v) { CM.lang = v; B.views.camera(app); })]));
    var out = h('section', { class: 'panel cm-out', id: 'cm-out', 'aria-live': 'polite' });
    function pick(capture) {
      var i = h('input', { type: 'file', accept: 'image/*', class: 'sr', 'data-cm': capture ? 'cam' : 'pic' }); if (capture) i.setAttribute('capture', 'environment');
      i.addEventListener('change', function () { var f = i.files && i.files[0]; i.remove(); if (f) run(f); }); document.body.appendChild(i); i.click(); setTimeout(function () { if (i.parentNode) i.remove(); }, 60000);
    }
    app.appendChild(h('div', { class: 'acts' }, [
      h('button', { type: 'button', class: 'abtn gold', id: 'cm-take', text: '📷 ' + t('cmTake'), onclick: function () { pick(true); } }),
      h('button', { type: 'button', class: 'abtn', id: 'cm-choose', text: '🖼 ' + t('cmChoose'), onclick: function () { pick(false); } })]));
    app.appendChild(h('p', { class: 'note', text: t('cmDl') }));
    app.appendChild(out);
    G.cleanups.push(function () { if (worker) { try { worker.terminate(); } catch (e) { } worker = null; } });
    function bitmap(f) {
      return new Promise(function (ok, no) { var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { URL.revokeObjectURL(u); ok(im); }; im.onerror = function () { URL.revokeObjectURL(u); no(new Error('img')); }; im.src = u; });
    }
    function run(f) {
      if (busy) return; busy = true; out.textContent = '';
      var bar = h('div', { class: 'cm-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, [h('span', { style: 'transform:scaleX(0)' })]);
      var msg = h('p', { class: 'note', id: 'cm-msg', text: t('cmWait') });
      out.appendChild(msg); out.appendChild(bar);
      function prog(p) { var v = Math.max(0, Math.min(1, p || 0)); bar.firstChild.style.transform = 'scaleX(' + v.toFixed(2) + ')'; bar.setAttribute('aria-valuenow', String(Math.round(v * 100))); }
      var cv = h('canvas', { class: 'cm-prev', id: 'cm-prev', 'aria-hidden': 'true' });
      bitmap(f).then(function (im) {
        var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
        var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
        out.insertBefore(cv, msg); return loadLib();
      }).then(function () {
        return window.Tesseract.createWorker(OCR[lang], 1, { workerPath: '/vendor/tesseract/worker.min.js', corePath: '/vendor/tesseract/', langPath: '/vendor/tesseract/lang/', workerBlobURL: false, gzip: true, logger: function (m) { if (m && typeof m.progress === 'number') prog(m.progress); } });
      }).then(function (w) { worker = w; return w.recognize(cv); }).then(function (r) {
        try { worker.terminate(); } catch (e) { } worker = null; busy = false; show(r.data || {}, lang, out, cv);
      }).catch(function () { try { if (worker) worker.terminate(); } catch (e) { } worker = null; busy = false; msg.textContent = t('cmFail'); bar.remove(); });
    }
  };
  function show(data, lang, out, cv) {
    var keep = out.querySelector('#cm-prev'); out.textContent = ''; if (keep) out.appendChild(keep);
    var lines = String(data.text || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean), n = 0, box = h('div', { class: 'cm-lines', id: 'cm-lines' });
    var detail = h('div', { class: 'cm-detail', id: 'cm-detail', 'aria-live': 'polite' });
    lines.forEach(function (ln) {
      var row = h('p', { class: 'cm-line', lang: lang });
      ln.split(/\s+/).forEach(function (tok) {
        var core = tok.replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, ''); if (!core || !/\p{L}/u.test(core)) return; n++;
        row.appendChild(h('button', { type: 'button', class: 'cm-w', 'data-w': core, text: core, onclick: function () { pickWord(core, ln); } })); row.appendChild(document.createTextNode(' '));
      });
      if (row.childNodes.length) box.appendChild(row);
    });
    if (!n) { out.appendChild(h('p', { class: 'note', id: 'cm-none', text: t('cmNone') })); return; }
    out.appendChild(h('p', { class: 'note', text: t('cmTap') })); out.appendChild(box); out.appendChild(detail);
    function pickWord(w, ctx) {
      U.speak(w, lang, null, set.rate); detail.textContent = '';
      var hint = U.phraseHint ? U.phraseHint(lang, w) : null, r = G.rom(w, lang);
      detail.appendChild(h('div', { class: 'cm-card' }, [h('b', { lang: lang, class: 'cm-big', text: w }), r ? h('span', { class: 'ph-r', text: r }) : null, hint ? h('span', { class: 'cm-mean', text: hint }) : null,
        h('button', { type: 'button', class: 'abtn gold', id: 'cm-save', text: '➕ ' + t('cmSave'), onclick: function (ev) { var b = ev.currentTarget; try { U.words.put({ w: w, lang: lang, m: hint || '', c: ctx }); b.textContent = '✓ ' + t('cmSaved'); b.disabled = true; if (B.fx) B.fx.good(); } catch (e) { } } })]));
    }
  }

  // ================= Car mode: hands-free, big buttons, lock-screen controls
  var DR = { lang: null, stage: null, ids: [], i: 0, playing: false, seq: 0, timer: 0, aud: null };
  function silence() {
    var rate = 8000, n = rate, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    function s(o, x) { for (var k = 0; k < x.length; k++) v.setUint8(o + k, x.charCodeAt(k)); }
    s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  B.views.drive = function (app) {
    U.stopSpeak(); app.textContent = ''; DR.lang = DR.lang || set.focus; var lang = DR.lang; if (DR.stage == null) DR.stage = U.nextStage(lang);
    head(app, 'drive', 'drLede', 'happy');
    app.appendChild(h('div', { class: 'tools' }, [G.langSel('dr-lang', lang, function (v) { DR.lang = v; DR.stage = U.nextStage(v); stop(); B.views.drive(app); })]));
    var stages = U.stages(), ssel = h('select', { id: 'dr-stage', 'aria-label': t('al_from') }, stages.map(function (s, i) { return h('option', { value: String(i), text: G.stageLabel(i) }); })); ssel.value = String(DR.stage);
    ssel.addEventListener('change', function () { DR.stage = +ssel.value; stop(); DR.ids = []; DR.i = 0; paint(); });
    app.appendChild(h('div', { class: 'tools' }, [h('div', { class: 'tf' }, [h('label', { for: 'dr-stage', text: t('al_from') }), ssel])]));
    var cur = h('div', { class: 'dr-cur', id: 'dr-cur', lang: lang, 'aria-live': 'polite' }), sub = h('div', { class: 'dr-sub', id: 'dr-sub' }), mean = h('div', { class: 'dr-mean', id: 'dr-mean' });
    var play = h('button', { type: 'button', class: 'dr-btn gold', id: 'dr-play', 'aria-label': t('drPlay'), text: '▶', onclick: toggle });
    var prev = h('button', { type: 'button', class: 'dr-btn', id: 'dr-prev', 'aria-label': t('drPrev'), text: '⏮', onclick: function () { go(-1); } });
    var next = h('button', { type: 'button', class: 'dr-btn', id: 'dr-next', 'aria-label': t('drNext'), text: '⏭', onclick: function () { go(1); } });
    app.appendChild(h('section', { class: 'panel dr' }, [cur, sub, mean, h('div', { class: 'dr-row' }, [prev, play, next]), h('p', { class: 'note', text: t('drSafe') })]));
    function ensure() { if (!DR.ids.length) { DR.ids = G.shuffle(U.stages()[DR.stage].ids); DR.i = Math.min(DR.i, DR.ids.length - 1); } }
    function paint() {
      ensure(); var p = G.phrase(DR.ids[DR.i]); if (!p) return;
      cur.textContent = p[lang] || p.en; sub.textContent = G.rom(p[lang] || '', lang); mean.textContent = G.meaning(p, lang);
      play.textContent = DR.playing ? '⏸' : '▶'; play.setAttribute('aria-label', t(DR.playing ? 'drPause' : 'drPlay'));
      if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: (p[lang] || p.en), artist: G.meaning(p, lang), album: 'Bhasha · ' + G.stageLabel(DR.stage), artwork: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }); navigator.mediaSession.playbackState = DR.playing ? 'playing' : 'paused'; } catch (e) { } }
    }
    function say(txt, lg, rate, fixed, then) { var my = DR.seq; U.speak(txt, lg, function () { if (my === DR.seq && DR.playing) then(); }, rate, fixed); }
    function wait(ms, then) { var my = DR.seq; clearTimeout(DR.timer); DR.timer = setTimeout(function () { if (my === DR.seq && DR.playing) then(); }, Math.max(0, Math.round(ms * G.pace))); }
    function step() {
      ensure(); var p = G.phrase(DR.ids[DR.i]); paint(); if (!p) return;
      var from = lang === 'en' ? 'hi' : 'en', fp = from === 'en' ? p.en : p[from];
      say(fp, from, set.rate, false, function () { wait(2000, function () { say(p[lang], lang, set.rate, false, function () { wait(1200, function () { say(p[lang], lang, 0.6, true, function () { wait(1200, function () { DR.i = (DR.i + 1) % DR.ids.length; if (DR.i === 0) DR.ids = G.shuffle(DR.ids); step(); }); }); }); }); }); });
    }
    function start() {
      DR.playing = true; DR.seq++; ensure();
      if (!DR.aud) { DR.aud = new Audio(silence()); DR.aud.loop = true; DR.aud.volume = 0.01; } try { DR.aud.play().catch(function () { }); } catch (e) { }
      if (G.wakeOn) G.wakeOn(); step();
    }
    function stop() { DR.playing = false; DR.seq++; clearTimeout(DR.timer); U.stopSpeak(); try { if (DR.aud) DR.aud.pause(); } catch (e) { } if (G.wakeOff) G.wakeOff(); if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = 'paused'; } catch (e) { } } }
    function toggle() { if (DR.playing) { stop(); paint(); } else { start(); } }
    function go(d) { var was = DR.playing; DR.seq++; clearTimeout(DR.timer); U.stopSpeak(); ensure(); DR.i = (DR.i + d + DR.ids.length) % DR.ids.length; paint(); if (was) { DR.playing = true; step(); } }
    if ('mediaSession' in navigator) { try { navigator.mediaSession.setActionHandler('play', function () { if (!DR.playing) { start(); paint(); } }); navigator.mediaSession.setActionHandler('pause', function () { stop(); paint(); }); navigator.mediaSession.setActionHandler('nexttrack', function () { go(1); }); navigator.mediaSession.setActionHandler('previoustrack', function () { go(-1); }); } catch (e) { } }
    G.cleanups.push(function () { stop(); if ('mediaSession' in navigator) { try { ['play', 'pause', 'nexttrack', 'previoustrack'].forEach(function (a) { navigator.mediaSession.setActionHandler(a, null); }); navigator.mediaSession.metadata = null; } catch (e) { } } if (DR.aud) { DR.aud = null; } });
    paint();
  };
})(window.B);
