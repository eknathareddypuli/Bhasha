/* Install as an app: install button, iPhone hint, update prompt. Nothing is sent anywhere. */
(function (B) {
  'use strict';
  var U = B.ui, h = U.h, t = U.t, P = B.pwa = { evt: null, installed: false };
  function standalone() { try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
  function ios() { return /iphone|ipad|ipod/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  P.standalone = standalone;
  P.can = function () { return !standalone() && !!(P.evt || ios()); };
  P.install = function () {
    if (P.evt) { var e = P.evt; P.evt = null; e.prompt(); try { e.userChoice.then(function (c) { if (c && c.outcome === 'accepted') U.toast(t('pwa_done')); P.refresh(); }); } catch (x) { } }
    else if (ios()) U.toast(t('pwa_ios'));
  };
  P.button = function () { return P.can() ? h('button', { type: 'button', class: 'abtn gold', id: 'pwa-install', style: 'margin-top:12px;margin-right:8px', text: '📲 ' + t('pwa_install'), onclick: P.install }) : null; };
  P.refresh = function () { var b = document.getElementById('pwa-install'); if (b && !P.can()) b.remove(); };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); P.evt = e; });
  window.addEventListener('appinstalled', function () { P.evt = null; P.installed = true; U.toast(t('pwa_done')); P.refresh(); });
  // update prompt: when a new service worker has installed and an old one is in charge
  P.watch = function (reg) {
    function ask() {
      if (document.getElementById('pwa-upd')) return;
      var bar = h('div', { class: 'pwa-upd', id: 'pwa-upd', role: 'status' }, [h('span', { text: t('pwa_update') }), h('button', { type: 'button', class: 'abtn gold', text: t('pwa_reload'), onclick: function () { location.reload(); } })]);
      document.body.appendChild(bar);
    }
    function track(w) { if (!w) return; w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(); }); }
    if (reg.waiting && navigator.serviceWorker.controller) ask();
    reg.addEventListener('updatefound', function () { track(reg.installing); });
    try { setInterval(function () { reg.update().catch(function () { }); }, 3600000); } catch (e) { }
  };
})(window.B);
