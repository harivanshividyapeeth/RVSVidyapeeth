/* RVS VIDYAPEETH - mock loader
   Reads mocks/mock-list.json and adds new folders/mocks to the Mock Test page.
   Nothing existing is replaced: old mocks, login, attempts, results all work as before. */
(function () {
  'use strict';
  var LIST_URL = 'mocks/mock-list.json';
  var DYN = {};

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function slug(s) { return String(s).replace(/[^A-Za-z0-9]+/g, '_'); }
  function toB64(text) {
    var bytes = new TextEncoder().encode(text), bin = '', i, n = 0x8000;
    for (i = 0; i < bytes.length; i += n) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + n));
    return btoa(bin);
  }
  function panel(ico, title, sub, onclick) {
    return '<div class="panel" onclick="' + onclick + '"><span class="ico">' + ico + '</span><div><strong>' +
      esc(title) + '</strong><small>' + esc(sub) + '</small></div><span class="arrow">\u203A</span></div>';
  }
  function toast(msg) { try { if (window.rvsToast) return rvsToast(msg); } catch (e) {} alert(msg); }

  function build(list) {
    var mockSec = $('mock'), testSec = $('test');
    if (!mockSec || !testSec || !window.RVS_TESTS || !list || !list.folders) return;
    list.folders.forEach(function (f) {
      var mocks = (f.mocks || []).filter(function (m) { return m && m.file && m.name; });
      if (!f.name || !mocks.length) return;
      var secId = 'mock-dyn-' + slug(f.id || f.name);
      if ($(secId)) return;
      var inner = '';
      mocks.forEach(function (m) {
        var key = 'D_' + slug(m.file);
        DYN[key] = { file: m.file, folder: f.name, secId: secId };
        window.RVS_TESTS[key] = { name: m.name, total: +m.total || 0 };
        inner += panel('\uD83D\uDCC4', m.name, m.desc || 'Scorecard & Explanations', "openExtraTest('" + key + "')");
      });
      var sec = document.createElement('section');
      sec.id = secId; sec.hidden = true;
      sec.innerHTML = '<div class="breadcrumb"><button onclick="show(\'home\')">Home</button> \u203A <button onclick="show(\'mock\')">Mock Test</button> \u203A ' +
        esc(f.name) + '</div><button class="back" onclick="show(\'mock\')">\u2190 Mock Test</button><div class="welcome"><h2>' +
        esc(f.name) + '</h2><p>Select the test below to begin.</p></div>' + inner;
      testSec.parentNode.insertBefore(sec, testSec);
      mockSec.insertAdjacentHTML('beforeend',
        panel('\uD83D\uDCC1', f.name, f.desc || (mocks.length + ' Mock Test' + (mocks.length > 1 ? 's' : '')), "show('" + secId + "')"));
    });
    try { if (window.rvsRefreshAll) rvsRefreshAll(); } catch (e) {}
  }

  /* open: fetch the mock html, hand it to the existing opener (same iframe, same gate, same result saving) */
  var prevOpen = window.openExtraTest;
  window.openExtraTest = function (k) {
    var d = DYN[k];
    if (!d) return prevOpen.apply(this, arguments);
    fetch(d.file, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { EXTRA_TEST_DATA[k] = toB64(t); prevOpen(k); })
      .catch(function () { toast('Could not load this mock. Check your internet and try again.'); });
  };

  /* back button of the test screen returns to the mock's own folder */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#testBack');
    var d = b && DYN[window.__rvsCurKey];
    if (!d) return;
    e.stopImmediatePropagation(); e.preventDefault();
    show(d.secId);
  }, true);
  var tb = $('testBack');
  if (tb && window.MutationObserver) {
    new MutationObserver(function () {
      var d = DYN[window.__rvsCurKey], t = d && ('\u2190 ' + d.folder);
      if (d && tb.textContent !== t) tb.textContent = t;
    }).observe(tb, { childList: true, characterData: true, subtree: true });
  }

  fetch(LIST_URL, { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(build)
    .catch(function () {});
})();
