/* eslint-disable no-undef */
// Plain old script on purpose: it has to run on a browser that cannot even parse the game.
// It follows the start step by step, shows the error on the page when it stops, and tells the
// server's log (/diag, install/cli/render/caddy.ts). No account or typed text is ever sent.
(function () {
  var KEY = 'mdx_boot';
  var note = document.getElementById('boot-note');
  var stage = 'html';
  var done = false;
  var last = '';
  var died = '';

  function get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } }
  function report(kind, text) {
    try {
      new Image().src = '/diag?k=' + kind + '&s=' + encodeURIComponent(stage) + '&m=' + encodeURIComponent(String(text || '').slice(0, 300)) +
        '&w=' + innerWidth + 'x' + innerHeight + '&t=' + Date.now();
    } catch (e) { /* nothing to tell it to */ }
  }
  function show(text) {
    if (done || !note) return;
    note.style.display = 'flex';
    note.textContent = 'O jogo não abriu neste aparelho.\nTire uma foto desta tela e mande para o suporte.\n\nEtapa: ' + stage + '\n' + text + '\n\n' + navigator.userAgent;
    var again = document.createElement('button');
    again.textContent = 'Tentar de novo';
    again.style.cssText = 'padding:12px 24px;font:600 16px sans-serif;background:#7a2f22;color:#fff;border:0;border-radius:8px';
    again.onclick = function () { location.replace('/?r=' + Date.now()); };
    note.appendChild(again);
  }

  // The last start never got to a screen: the browser killed the page (out of memory) or it hung.
  died = get();
  if (died && died !== 'ok') report('died', died);
  set('html');

  window.__mdxStage = function (name) {
    stage = name;
    set(name);
    if (name !== 'ready' || done) return;
    done = true;
    if (note) note.parentNode.removeChild(note);
    note = null;
    report('ok', '');
  };

  addEventListener('error', function (e) {
    var el = e.target;
    if (el && el !== window && el.tagName === 'SCRIPT') {
      last = 'arquivo ausente: ' + el.src;
      report('missing', el.src);
      // An old copy of the page asks for files the last update removed: fetch the page again, once.
      if (location.search.indexOf('r=') < 0) location.replace('/?r=' + Date.now());
      else show(last);
      return;
    }
    if (done || (el && el !== window)) return;
    last = (e.message || 'erro') + ' ' + (e.filename || '') + ':' + (e.lineno || 0);
    report('error', last);
    if (/dynamically imported|module script failed/i.test(last) && location.search.indexOf('r=') < 0) {
      location.replace('/?r=' + Date.now());
      return;
    }
    show(last);
  }, true);
  addEventListener('unhandledrejection', function (e) {
    if (done) return;
    var r = e.reason;
    last = String((r && (r.message || r)) || 'promessa rejeitada');
    report('reject', last);
    // Not every one stops the start: it is shown only if the start does stop.
  });
  // Leaving the page or switching apps is not a crash; dying in view is.
  addEventListener('pagehide', function () { set('ok'); });
  document.addEventListener('visibilitychange', function () { set(document.hidden ? 'ok' : stage); });

  report('open', died);
  setTimeout(function () {
    if (done) return;
    report('slow', last);
    show(last || 'Demorou demais para carregar. Pode ser a internet: espere mais um pouco ou tente de novo.');
  }, 45000);
})();
