/* Category tabs for the Mock Test page. The category is picked from the folder name or description. */
(function () {
  var CATS = [
    ['cgstate', 'CG State Exams', /cg\s*-?psc|chhattisgarh psc|vyapam|व्यापम|patwari|पटवारी|hostel warden|cg\s*tet|shikshak/i],
    ['ssc', 'SSC', /\bssc\b|\bcgl\b|\bchsl\b|\bmts\b/i],
    ['rail', 'Railway', /railway|\brrb\b|ntpc|group\s*-?d\b|\balp\b/i],
    ['bank', 'Banking', /bank|\bibps\b|\bsbi\b|\brbi\b/i],
    ['def', 'Defence & Police', /defence|defense|police|army|navy|air\s*force|\bnda\b|\bcds\b|agniveer|constable/i]
  ];
  var cur = 'cgstate', picked = false;
  function cat(p) {
    var t = [].map.call(p.querySelectorAll('strong,small'), function (x) { return x.textContent; }).join(' ');
    for (var i = 0; i < CATS.length; i++) if (CATS[i][2].test(t)) return CATS[i][0];
    return 'cgstate';   /* jo kisi exam se match na ho, wo CG State Exams me */
  }
  function start() {
    var sec = document.getElementById('mock');
    if (!sec) return;
    var st = document.createElement('style');
    st.textContent = '#mock .rvs-cat-off{display:none!important}' +
      '.rvs-cats{display:flex;gap:8px;overflow-x:auto;padding:4px 0 10px;margin-bottom:6px}' +
      '.rvs-cats button{flex:0 0 auto;padding:9px 16px;border-radius:999px;border:1px solid #c9a94a;background:transparent;color:inherit;font-weight:700;font-size:14px;cursor:pointer}' +
      '.rvs-cats button.on{background:#0f1b33;color:#ffd45c;border-color:#0f1b33}';
    document.head.appendChild(st);
    var bar = document.createElement('div'), empty = document.createElement('p');
    bar.className = 'rvs-cats';
    empty.textContent = 'Tests for this exam are coming soon. Meanwhile, try the other categories.';
    CATS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = c[1]; b.dataset.c = c[0];
      b.onclick = function () { cur = c[0]; picked = true; apply(); };
      bar.appendChild(b);
    });
    var head = sec.querySelector('.welcome');
    sec.insertBefore(bar, head ? head.nextSibling : sec.firstChild);
    sec.insertBefore(empty, bar.nextSibling);
    function apply() {
      var shown = 0;
      if (!picked) {   /* open the first category that has a folder */
        var have = [].filter.call(sec.querySelectorAll(':scope > .panel'), function (p) { return p.style.display !== 'none'; }).map(cat);
        var first = CATS.filter(function (c) { return have.indexOf(c[0]) > -1; })[0];
        if (first) cur = first[0];
      }
      [].forEach.call(sec.querySelectorAll(':scope > .panel'), function (p) {
        var off = cat(p) !== cur;
        p.classList.toggle('rvs-cat-off', off);
        if (!off && p.style.display !== 'none') shown++;
      });
      [].forEach.call(bar.children, function (b) { b.classList.toggle('on', b.dataset.c === cur); });
      empty.hidden = shown > 0;
    }
    new MutationObserver(apply).observe(sec, { childList: true });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Chapter tabs inside any folder whose name contains "chapter wise". The chapter is the text after "Set 01" in the mock title. */
(function () {
  var chosen = {};
  function chapter(p) {
    var t = (p.querySelector('strong') || p).textContent;
    var m = /\bset\s*[-_#]?\s*\d+[\s:|\-–]*(.*)$/i.exec(t);
    return (m && m[1].trim()) || 'Other';
  }
  function build(sec) {
    var h = sec.querySelector('.welcome h2');
    if (!h || !/chapter\s*-?\s*wise/i.test(h.textContent)) return;
    var panels = [].slice.call(sec.querySelectorAll(':scope > .panel'));
    var names = panels.map(chapter).filter(function (n, i, a) { return a.indexOf(n) === i; });
    var bar = sec.querySelector(':scope > .rvs-chapters');
    if (!names.length) { if (bar) bar.remove(); return; }
    var cur = names.indexOf(chosen[sec.id]) > -1 ? chosen[sec.id] : names[0];
    var sig = names.join('|');
    if (!bar || bar.dataset.sig !== sig) {
      if (bar) bar.remove();
      bar = document.createElement('div');
      bar.className = 'rvs-cats rvs-chapters';
      bar.dataset.sig = sig;
      names.forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = n;
        b.onclick = function () { chosen[sec.id] = n; build(sec); };
        bar.appendChild(b);
      });
      var head = sec.querySelector('.welcome');
      head.parentNode.insertBefore(bar, head.nextSibling);
    }
    [].forEach.call(bar.children, function (b) { b.classList.toggle('on', b.textContent === cur); });
    panels.forEach(function (p) { p.classList.toggle('rvs-ch-off', chapter(p) !== cur); });
  }
  function start() {
    var main = document.querySelector('main');
    if (!main) return;
    var st = document.createElement('style');
    st.textContent = 'main .rvs-ch-off{display:none!important}';
    document.head.appendChild(st);
    var wait;
    function run() { [].forEach.call(main.querySelectorAll(':scope > section'), build); }
    new MutationObserver(function () { clearTimeout(wait); wait = setTimeout(run, 50); }).observe(main, { childList: true, subtree: true });
    run();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
