/* RVS VIDYAPEETH - mock loader
   Reads mocks/mock-list.json and adds new folders/mocks to the Mock Test page.
   Nothing existing is replaced: old mocks, login, attempts, results all work as before. */
(function () {
  'use strict';
  var LIST_URL = 'mocks/mock-list.json';
  var DYN = {}, LATEST = [];
  /* Files 'mocks/' folder me ho ya seedha repo ke upar (root) me - dono jagah dhundhta hai. ?rvsdebug=1 laga kar link kholo to status dikhta hai */
  var DEBUG = /[?&]rvsdebug=1/.test(location.search);
  function dbg(msg, ok) {
    if (!DEBUG) return;
    var c = document.getElementById('rvsMockDbg');
    if (!c) { c = document.createElement('div'); c.id = 'rvsMockDbg'; c.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;padding:8px 12px;border-radius:10px;font:700 12px Arial,sans-serif;color:#fff;white-space:pre-line;max-height:40vh;overflow:auto'; document.body.appendChild(c); }
    c.style.background = ok ? '#0a7a3d' : '#b42318'; c.textContent += (c.textContent ? '\n' : '') + 'Mocks: ' + msg;
  }
  function alts(p) { var q = p.indexOf('mocks/') === 0 ? p.slice(6) : 'mocks/' + p; return q === p ? [p] : [p, q]; }
  function tryFetch(paths) {
    return paths.reduce(function (pr, p) {
      return pr.catch(function () { return fetch(p, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r; }); });
    }, Promise.reject()).catch(function () { throw new Error('not found: ' + paths.join(' | ')); });
  }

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
  /* Premium look: emoji ki jagah saaf line icons (home jaise) */
  var IC_FOLDER = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
  var IC_TEST = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>';
  function negLabel(n) { n = n == null || n === '' ? 0.25 : Number(n); if (!(n > 0)) return 'No negative'; return Math.abs(n - 0.25) < 0.002 ? '\u22121/4' : Math.abs(n - 1 / 3) < 0.002 ? '\u22121/3' : Math.abs(n - 0.5) < 0.002 ? '\u22121/2' : '\u2212' + (+n.toFixed(2)); }
  /* test card par chips: 100 Questions | 120 min | -1/4 (mock-list.json ke total/minutes/neg se) */
  function chipsHtml(m) {
    if (!(+m.total) && !(+m.minutes)) return '';
    var c = []; if (+m.total) c.push(+m.total + ' Questions'); if (+m.minutes) c.push(+m.minutes + ' min'); c.push(negLabel(m.neg));
    return '<small class="rvs-chips">' + c.map(function (x) { return '<i>' + esc(x) + '</i>'; }).join('') + '</small>';
  }
  function panel(ico, title, sub, onclick, chips) {
    return '<div class="panel" onclick="' + onclick + '"><span class="ico">' + ico + '</span><div><strong>' +
      esc(title) + '</strong>' + (chips || '<small>' + esc(sub) + '</small>') + '</div><span class="arrow">\u203A</span></div>';
  }
  function toast(msg) { try { if (window.rvsToast) return rvsToast(msg); } catch (e) {} alert(msg); }

  /* JSON-only mock: sirf questions ki JSON file chahiye; page mocks/_template.html se apne aap ban jata hai */
  var TPL = null;
  function jsSafe(v) { return JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'); }
  function buildFromData(url) {
    return Promise.all([
      TPL ? Promise.resolve(TPL) : tryFetch(['mocks/_template.html', '_template.html']).then(function (r) { return r.text(); }),
      tryFetch(alts(url)).then(function (r) { return r.json(); })
    ]).then(function (x) {
      TPL = x[0]; var j = x[1], qs = j.questions || [];
      if (!qs.length) throw new Error('no questions');
      var mins = Math.max(1, Math.round(+j.minutes || 20)), title = String(j.title || 'Mock Test').slice(0, 80), exam = String(j.exam || 'Mock Test').slice(0, 80);
      /* FIX: negative marking + images, same as cms-loader.js. Pehle {{NEG}} khali rehta tha aur test page ki script crash ho jaati thi.
         JSON me "neg": 0 = no negative marking, 0.25 = 1/4, 0.3333 = 1/3 (default 1/4) */
      var neg = j.neg == null || j.neg === '' ? 0.25 : Number(j.neg); if (!(neg >= 0 && neg <= 1)) neg = 0.25;
      var near = function (a, b) { return Math.abs(a - b) < 0.002; };
      var negF = neg === 0 ? '0' : near(neg, 0.25) ? '1/4' : near(neg, 1 / 3) ? '1/3' : near(neg, 0.5) ? '1/2' : neg === 1 ? '1' : String(+neg.toFixed(3));
      var okImg = function (v) { v = String(v || ''); return /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+\/=]+$/.test(v) ? v : ''; };
      /* FIX: "x<y" jaise maths ke chinh se text gayab na ho (cms-loader.js jaisa hi) */
      var fmt=v=>{const s=String(v),ok=/^<\/?(br|b|i|u|em|strong|sup|sub|p|table|thead|tbody|tr|td|th|ul|ol|li|span|div)\s*\/?>$/i;
    return s.replace(/<[^<>]*>?/g,t=>{const m=ok.exec(t);if(m&&(/^(br|p|li|td|tr|th)$/i.test(m[1])||s.toLowerCase().includes(t[1]==='/'?'<'+m[1].toLowerCase()+'>':'</'+m[1].toLowerCase()+'>')))return t;
      if(/^<img\s+src="data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+\/=]+"[^<>]*>$/i.test(t)&&!/\son\w+\s*=/i.test(t))return t;
      return t.replace(/</g,'&lt;').replace(/>/g,'&gt;')}).replace(/\r?\n/g,'<br>')};
      var PH = /^\s*see[\s_]*(the[\s_]*)?(question[\s_]*)?(image|img|figure|diagram)\s*\.?\s*$/i;
      var Q = qs.map(function (q) {
        var o = (q.o || []).slice(0, 4).map(fmt); while (o.length < 4) o.push('-');
        var im = okImg(q.img), oi = [0, 1, 2, 3].map(function (k) { return okImg((q.oi || [])[k]); }), hh = String(q.h || q.e || ''), ee = String(q.e || q.h || '');
        var r = { h: im && PH.test(hh) ? '' : fmt(hh), e: im && PH.test(ee) ? '' : fmt(ee), o: o, a: Math.max(0, Math.min(3, +q.a || 0)), i: im };
        if (oi.some(Boolean)) r.oi = oi; return r;
      });
      var Tn = qs.map(function (q) { return String(q.topic || 'General'); });
      var Xp = qs.map(function (q) { return [fmt(q.sol || ''), fmt(q.trick || ''), okImg(q.si)]; });
      var up = title.toUpperCase().replace(/[\\"<>\r\n]/g, ' '), sl = slug(title).replace(/^_+|_+$/g, '') || 'Mock';
      var map = { TITLE: esc(title), EXAM: esc(exam), TITLE_UP: up, SLUG: sl, NQ: String(Q.length), MIN: String(mins), MMSS: mins + ':00', SECONDS: String(mins * 60),
                  NEG: String(neg), NEGF: negF, NEGEN: neg > 0 ? '\u2212' + negF + ' mark' : '0 mark (no negative marking)',
                  NEGHI: neg > 0 ? '\u2212' + negF + ' \u0905\u0902\u0915' : '0 \u0905\u0902\u0915 (\u0928\u0947\u0917\u0947\u091f\u093f\u0935 \u092e\u093e\u0930\u094d\u0915\u093f\u0902\u0917 \u0928\u0939\u0940\u0902)',
                  NEGSHORT: neg > 0 ? '\u2212' + negF + ' for each wrong answer' : 'No negative marking',
                  QUESTIONS: jsSafe(Q), TOPICS: jsSafe(Tn), EXPLS: jsSafe(Xp) };
      var html = x[0];
      Object.keys(map).forEach(function (k) { html = html.split('{{' + k + '}}').join(map[k]); });
      return html;
    });
  }

  /* mock-list.json ka dhancha thoda alag ho tab bhi samajh leta hai (array, tests/items naam, "file" me .json, seedha mocks ki list ...) */
  function normalize(list) {
    var fo = [];
    if (Array.isArray(list)) fo = list;
    else if (list && typeof list === 'object') fo = list.folders || list.folder || list.categories || list.sections || ((list.mocks || list.tests) ? [{ name: list.name || 'Mock Tests', mocks: list.mocks || list.tests }] : []);
    if (!Array.isArray(fo)) fo = [];
    if (!fo.length && list && typeof list === 'object' && !Array.isArray(list)) {   // key ki spelling galat ho (jaise "foiders") to pehli list le lo
      var ak = Object.keys(list).filter(function (x) { return Array.isArray(list[x]) && list[x].length; })[0];
      if (ak) fo = list[ak];
    }
    var f0 = fo[0];
    if (f0 && !f0.mocks && !f0.tests && !f0.items && !f0.files && (f0.name || f0.title) && (f0.file || f0.data || f0.json || f0.path)) fo = [{ name: 'Mock Tests', mocks: fo }];   // seedha mocks ki list
    return { folders: fo.map(function (f) {
      var ms = f.mocks || f.tests || f.items || f.files || [];
      if (!Array.isArray(ms)) ms = [];
      return { id: f.id, name: f.name || f.title || f.id, desc: f.desc || f.description, mocks: ms.map(function (m) {
        var q = (m && (m.data || m.json || m.file || m.path || m.url || m.html)) || '', isJson = /\.json(\?|#|$)/i.test(q);
        return { name: m && (m.name || m.title), total: m && (m.total || m.questions), minutes: m && m.minutes, neg: m && m.neg, desc: m && (m.desc || m.description), data: isJson ? q : undefined, file: isJson ? undefined : q };
      }) };
    }) };
  }

  function build(list) {
    list = normalize(list);
    var mockSec = $('mock'), testSec = $('test');
    if (!mockSec || !testSec || !window.RVS_TESTS || !list || !list.folders) return;
    list.folders.forEach(function (f) {
      var mocks = (f.mocks || []).filter(function (m) { return m && (m.file || m.data) && m.name; });
      if (!f.name || !mocks.length) return;
      var secId = 'mock-dyn-' + slug(f.id || f.name);
      if ($(secId)) return;
      var inner = '';
      mocks.forEach(function (m) {
        var key = 'D_' + slug(m.file || m.data);
        DYN[key] = { file: m.file, data: m.data, folder: f.name, secId: secId };
        window.RVS_TESTS[key] = { name: m.name, total: +m.total || 0 };
        inner += panel(IC_TEST, m.name, m.desc || 'Scorecard & Explanations', "openExtraTest('" + key + "')", chipsHtml(m));
        if (!f.__first) { f.__first = 1; LATEST.push({ key: key, name: m.name, folder: f.name, chips: chipsHtml(m), ico: IC_TEST }); }
      });
      var sec = document.createElement('section');
      sec.id = secId; sec.hidden = true;
      sec.innerHTML = '<div class="breadcrumb"><button onclick="show(\'home\')">Home</button> \u203A <button onclick="show(\'mock\')">Mock Test</button> \u203A ' +
        esc(f.name) + '</div><button class="back" onclick="show(\'mock\')">\u2190 Mock Test</button><div class="welcome"><h2>' +
        esc(f.name) + '</h2><p>Select the test below to begin.</p></div>' + inner;
      testSec.parentNode.insertBefore(sec, testSec);
      mockSec.insertAdjacentHTML('beforeend',
        panel(IC_FOLDER, f.name, (f.desc ? f.desc + ' \u2022 ' : '') + mocks.length + ' Mock Test' + (mocks.length > 1 ? 's' : ''), "show('" + secId + "')"));
    });
    try { if (window.rvsHomeLatest) rvsHomeLatest(LATEST); } catch (e) {}
    try { if (window.rvsRefreshAll) rvsRefreshAll(); } catch (e) {}
  }

  /* open: fetch the mock html, hand it to the existing opener (same iframe, same gate, same result saving) */
  var prevOpen = window.openExtraTest;
  window.openExtraTest = function (k) {
    var d = DYN[k];
    if (!d) return prevOpen.apply(this, arguments);
    (d.data ? buildFromData(d.data) : tryFetch(alts(d.file)).then(function (r) { return r.text(); }))
      .then(function (t) { EXTRA_TEST_DATA[k] = toB64(t); prevOpen(k); })
      .catch(function (err) { dbg('open failed - ' + (err && err.message), false); toast('Could not load this mock. Check your internet and try again.'); });
  };

  /* FIX: 'My Attempts' se purana CGPSC/JSON test dobara kholne par bhi page ban jaye (pehle kuch nahi hota tha) */
  window.rvsDynTest = function (k) {
    var d = DYN[k]; if (!d) return null;
    return d.data ? buildFromData(d.data) : tryFetch(alts(d.file)).then(function (r) { return r.text(); });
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

  tryFetch([LIST_URL, 'mock-list.json'])
    .then(function (r) { return r.json(); })
    .then(function (list) { var fs = normalize(list).folders, n = fs.reduce(function (a, f) { return a + f.mocks.filter(function (m) { return m && (m.file || m.data) && m.name; }).length; }, 0);
      dbg('mock-list.json loaded - ' + fs.length + ' folder(s), ' + n + ' valid mock(s)' + (n ? '' : '  | file ki shakal: ' + (Array.isArray(list) ? 'array' : 'keys=' + JSON.stringify(Object.keys(list || {}))) + ' (har mock me name aur file/data hona chahiye)'), n > 0); build(list); })
    .catch(function (err) { dbg('mock-list.json problem - ' + (err && err.message) + ' (file na mile ya JSON me comma/bracket ki galti)', false); });
})();
