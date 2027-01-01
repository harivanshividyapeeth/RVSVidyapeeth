/* RVS: (1) test sirf internet ON hone par start ho  (2) har mock me student ko Rank + Percentile (overall + subject/topic-wise)
   Ye file cms-loader.js se load hoti hai, isliye index.html me kuch badalna nahi padta. Fail hone par site normal chalti rehti hai. */
const FS = 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
const $ = (id) => document.getElementById(id);
const r2 = (n) => Math.round((parseFloat(n) || 0) * 100) / 100;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MAXS = 15;                 // max subjects/topics ranked per test (must match firestore rules s0..s14)
const PEND = 'RVS_LB_PEND';

/* ================= 1. ONLINE ONLY ================= */
async function isOnline() {
  if (navigator.onLine === false) return false;
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 5000);
    await fetch('https://www.gstatic.com/generate_204?_=' + Date.now(), { mode: 'no-cors', cache: 'no-store', signal: c.signal });
    clearTimeout(t); return true;
  } catch (e) { return false; }
}
function overlay(html) {
  const o = document.createElement('div');
  o.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(16,27,50,.55);display:flex;align-items:center;justify-content:center;padding:18px';
  o.innerHTML = '<div style="background:#fff;color:#14213d;border-radius:16px;padding:20px;max-width:380px;width:100%;font-family:Arial,sans-serif;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35)">' + html +
    '<button style="margin-top:14px;border:0;border-radius:10px;padding:11px 24px;font-weight:700;background:#244b87;color:#fff;font-size:15px">OK</button></div>';
  o.querySelector('button').onclick = () => o.remove();
  document.body.appendChild(o);
}
function offlineMsg() {
  overlay('<div style="font-size:34px">📡</div><h3 style="margin:8px 0">No Internet Connection</h3><div style="font-size:14px;color:#475467">An internet connection is required to take a mock test, so that your result and rank can be saved. Please turn on your internet and try again.</div>');
}
window.rvsOnline = isOnline;
['openTest', 'openExtraTest'].forEach((n) => {
  const orig = window[n];
  if (typeof orig !== 'function') return;
  window[n] = function () {
    const a = arguments, self = this;
    isOnline().then((ok) => (ok || (window.rvsOffline && window.rvsOffline.ready()) ? orig.apply(self, a) : offlineMsg()));
  };
});

/* ================= 2. RANK + PERCENTILE ================= */
async function fb() {
  let w = 0; while (!window.rvsFirebase && w++ < 100) await new Promise((r) => setTimeout(r, 100));
  return window.rvsFirebase || null;
}
function readFrame(w) {          // test page ke andar se sawalon ke sahi jawab, topics aur student ke jawab
  try {
    return JSON.parse(w.eval('JSON.stringify({a:questions.map(function(q){return q.a}),t:(typeof topicNames!=="undefined"?topicNames:[]),s:state.map(function(x){return x.answer}),n:(typeof NEG!==\"undefined\"?NEG:0.25)})'));
  } catch (e) { return null; }
}
function subjects(info) {        // topic/subject wise score (+1 sahi, -1/4 galat)
  if (!info || !info.t || !info.t.length) return [];
  const names = [...new Set(info.t)].slice(0, MAXS);
  const ng = (typeof info.n === 'number' && info.n >= 0 && info.n <= 1) ? info.n : 0.25;   // negative marking of this mock (default 1/4)
  return names.map((n) => {
    let r = 0, wr = 0, c = 0;
    info.a.forEach((ans, i) => {
      if (info.t[i] !== n) return; c++;
      const s = info.s[i]; if (s === null || s === undefined) return;
      if (s === ans) r++; else wr++;
    });
    return { n: n, s: r2(r - wr * ng), c: c };
  });
}
const recKey = (uid, key) => 'RVS_RANKREC::' + uid + '::' + key;
const saveRec = (uid, rec) => { try { localStorage.setItem(recKey(uid, rec.key), JSON.stringify(rec)); } catch (e) {} };
const loadRec = (uid, key) => { try { return JSON.parse(localStorage.getItem(recKey(uid, key)) || 'null'); } catch (e) { return null; } };

const held = () => navigator.onLine === false || !!(window.rvsOffline && window.rvsOffline.hold());
async function publish(key, uid, rec) {   // pehla attempt hi ranking me ginta hai
  if (held()) throw { code: 'unavailable', message: 'offline' };   // queue me jayega
  const F = await import(FS), db = window.rvsFirebase.db;
  const ref = F.doc(db, 'leaderboard', key, 'entries', uid);
  const ex = await F.getDoc(ref);
  if (ex.exists()) return false;
  const data = { uid: uid, score: rec.score, total: rec.total, correct: rec.correct, wrong: rec.wrong, sn: rec.subs.map((s) => s.n), createdAt: F.serverTimestamp() };
  rec.subs.forEach((s, i) => { data['s' + i] = s.s; });
  await F.setDoc(ref, data);
  return true;
}
async function recFromServer(key, uid) {      // student ka pehla attempt server (leaderboard) me pehle se save hai
  const F = await import(FS);
  const snap = await F.getDoc(F.doc(window.rvsFirebase.db, 'leaderboard', key, 'entries', uid));
  if (!snap.exists()) return null;
  const d = snap.data();
  return { key: key, title: '', score: r2(d.score), total: r2(d.total), correct: d.correct || 0, wrong: d.wrong || 0,
           subs: (d.sn || []).map((n, i) => ({ n: n, s: d['s' + i], c: 0 })), inPool: true, ts: Date.now(), fromServer: true };
}
async function ranks(rec, Ppre) {
  const F = await import(FS), db = window.rvsFirebase.db;
  const coll = F.collection(db, 'leaderboard', rec.key, 'entries');
  const cnt = (q) => F.getCountFromServer(q).then((s) => s.data().count);
  const gt = (f, v) => cnt(F.query(coll, F.where(f, '>', v)));
  const le = (f, v) => cnt(F.query(coll, F.where(f, '<=', v)));
  const fields = ['score'].concat(rec.subs.map((_, i) => 's' + i));
  const vals = [rec.score].concat(rec.subs.map((x) => x.s));
  /* COST FIX: total pehle se pata ho to dobara ginti nahi; overall score ke liye "<=" ki ginti = total - ">" (har entry me score hota hi hai) */
  const P = Ppre != null ? Ppre : await cnt(coll);
  const qs = fields.reduce((a, f, i) => a.concat(i === 0 ? [gt(f, vals[i])] : [gt(f, vals[i]), le(f, vals[i])]), []);
  const res = await Promise.all(qs);
  let pos = 0;
  const out = fields.map((f, i) => {
    const H = res[pos++], L = i === 0 ? P - H : res[pos++];
    let N = P, LL = L; if (!rec.inPool) { N = P + 1; LL = L + 1; }   // reattempt: pool me jod kar dekha
    return { rank: H + 1, of: N, pct: N ? Math.round(LL / N * 1000) / 10 : 0 };
  });
  return { overall: out[0], subs: out.slice(1) };
}

/* ---- Result page ke andar "🏆 Rank" tab (Score | Weak Area | 🏆 Rank | Mock Analysis) ---- */
const T = (v) => 'var(--navy,#14213d)';
function body(rec, st) {
  if (typeof st === 'string') return '<p class="small">' + esc(st) + '</p>';
  const o1 = st.overall;
  let h = '<div style="display:flex;gap:10px;margin:12px 0;flex-wrap:wrap">' +
    '<div style="flex:1 1 90px;background:#eef3ff;border-radius:12px;padding:12px;text-align:center"><div style="font-size:26px;font-weight:800;color:#244b87">' + o1.rank + '<span style="font-size:13px;color:#667085"> / ' + o1.of + '</span></div>Rank</div>' +
    '<div style="flex:1 1 90px;background:#fff4d9;border-radius:12px;padding:12px;text-align:center"><div style="font-size:26px;font-weight:800;color:#8a5a00">' + o1.pct + '</div>Percentile</div>' +
    '<div style="flex:1 1 90px;background:#eaf7ef;border-radius:12px;padding:12px;text-align:center"><div style="font-size:26px;font-weight:800;color:#0a7a3d">' + rec.score + '</div>Score / ' + rec.total + '</div></div>';
  if (rec.subs.length) {
    h += '<div style="font-weight:700;margin:10px 0 6px">Subject / Topic wise</div><div style="overflow:auto"><table style="border-collapse:collapse;width:100%;font-size:13px"><tr style="background:' + T() + ';color:#fff"><th style="text-align:left;padding:7px">Subject</th><th style="padding:7px">Score</th><th style="padding:7px">Rank</th><th style="padding:7px">Percentile</th></tr>';
    rec.subs.forEach((s, i) => {
      const x = st.subs[i] || {};
      h += '<tr style="border-bottom:1px solid #e0e5ed"><td style="padding:7px">' + esc(s.n) + '</td><td style="padding:7px;text-align:center">' + (s.c ? s.s + ' / ' + s.c : s.s) + '</td><td style="padding:7px;text-align:center">' + (x.rank || '-') + ' / ' + (x.of || '-') + '</td><td style="padding:7px;text-align:center">' + (x.pct == null ? '-' : x.pct) + '</td></tr>';
    });
    h += '</table></div>';
  }
  return h + '<p class="small" style="margin-top:10px">Rank is based on the first attempt of every student who has taken this test. Percentile = % of students who scored equal to or less than you. Your rank can change as more students take the test.</p>';
}
function render(panel, rec, st) { panel.innerHTML = '<h3>🏆 Rank &amp; Percentile' + (rec && rec.title ? ' <span class="small" style="font-weight:400">— ' + esc(rec.title) + '</span>' : '') + '</h3>' + body(rec, st); }

/* ---- Rank kab dikhana hai: admin (Rank Settings) se control; default = 500 asli students ke baad, apne aap ---- */
async function rankCfg(key) {
  try {
    const F = await import(FS);
    const snap = await F.getDoc(F.doc(window.rvsFirebase.db, 'cms_settings', 'rank'));
    const c = snap.exists() ? snap.data() : {};
    const def = c.defaultThreshold > 0 ? c.defaultThreshold : 500;
    const t = (c.tests && c.tests[key]) || {};
    return { mode: t.mode || 'auto', threshold: t.threshold > 0 ? t.threshold : def };
  } catch (e) { return { mode: 'auto', threshold: 500 }; }          // setting na padh paye to chhupa kar rakho (safe)
}
async function poolCount(key) {
  const F = await import(FS);
  return (await F.getCountFromServer(F.collection(window.rvsFirebase.db, 'leaderboard', key, 'entries'))).data().count;
}
const canShow = (cfg, P) => cfg.mode === 'published' || (cfg.mode !== 'hold' && P >= cfg.threshold);
/* COST FIX: rank + settings + total ginti ek baar nikal kar 10 minute tak yaad rakhte hain (Rank tab baar baar kholne / Share dabane par dobara reads nahi) */
const RC_TTL = 10 * 60 * 1000;
async function rankData(rec, uid, key) {
  const ck = 'RVS_RANKCACHE::' + uid + '::' + key;
  try { const c = JSON.parse(sessionStorage.getItem(ck) || 'null'); if (c && Date.now() - c.t < RC_TTL) return c.d; } catch (e) {}
  const cfg = await rankCfg(key), P = await poolCount(key);
  const d = { cfg: cfg, P: P, st: canShow(cfg, P) ? await ranks(rec, P) : null };
  try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
  return d;
}
function renderWaiting(panel, rec, cfg, P) {
  let h = '<h3>🏆 Rank &amp; Percentile' + (rec.title ? ' <span class="small" style="font-weight:400">— ' + esc(rec.title) + '</span>' : '') + '</h3>';
  if (cfg.mode === 'hold') h += '<div style="background:#fff4d9;border-radius:12px;padding:14px;margin:10px 0">Your rank for this test will be published soon. It will appear here automatically.</div>';
  else {
    const pct = Math.min(100, Math.round(P / cfg.threshold * 100));
    h += '<div style="background:#fff4d9;border-radius:12px;padding:14px;margin:10px 0"><b>Rank will be shown after ' + cfg.threshold + ' students attempt this test.</b><br><span class="small">It will appear here automatically once enough students have attempted it.</span>' +
         '<div style="height:10px;background:#f0e2b8;border-radius:99px;margin:12px 0 6px;overflow:hidden"><div style="height:100%;width:' + pct + '%;background:#d5a642"></div></div><span class="small">' + P + ' / ' + cfg.threshold + ' students attempted so far</span></div>';
  }
  h += '<div style="background:#eaf7ef;border-radius:12px;padding:12px;text-align:center;margin:10px 0"><div style="font-size:26px;font-weight:800;color:#0a7a3d">' + rec.score + '</div>Your score / ' + rec.total + '</div>';
  if (rec.subs.length) {
    h += '<div style="font-weight:700;margin:10px 0 6px">Subject / Topic wise score</div><div style="overflow:auto"><table style="border-collapse:collapse;width:100%;font-size:13px"><tr style="background:' + T() + ';color:#fff"><th style="text-align:left;padding:7px">Subject</th><th style="padding:7px">Score</th></tr>';
    rec.subs.forEach((x) => { h += '<tr style="border-bottom:1px solid #e0e5ed"><td style="padding:7px">' + esc(x.n) + '</td><td style="padding:7px;text-align:center">' + (x.c ? x.s + ' / ' + x.c : x.s) + '</td></tr>'; });
    h += '</table></div>';
  }
  panel.innerHTML = h;
}

let busy = Promise.resolve();    // result save/publish chal raha ho to Rank tab uska intezaar karta hai
async function refresh(panel) {
  panel.innerHTML = '<h3>🏆 Rank &amp; Percentile</h3><p class="small">Loading your rank…</p>';
  try { await busy; } catch (e) {}
  const F0 = await fb(), u = F0 && F0.auth.currentUser, key = window.__rvsCurKey;
  if (!u) return render(panel, null, 'Please log in with email or Google to see your rank. (Rank is not available for old ID logins.)');
  try {   // admin ne is student ko is test ki ranking se hataya ho (10 min me ek hi baar check)
    const bk = 'RVS_BLKOK::' + u.uid + '::' + key;
    if (!(Date.now() - (+sessionStorage.getItem(bk) || 0) < RC_TTL)) {
      const F = await import(FS);
      const bl = await F.getDoc(F.doc(window.rvsFirebase.db, 'leaderboard_blocked', key + '__' + u.uid));
      if (bl.exists()) return render(panel, null, 'Your attempt for this test is not eligible for ranking.');
      try { sessionStorage.setItem(bk, String(Date.now())); } catch (e) {}
    }
  } catch (e) {}
  let rec = key && loadRec(u.uid, key);
  if (!rec && key) {
    try { rec = await recFromServer(key, u.uid); if (rec) saveRec(u.uid, rec); }
    catch (e) { return render(panel, null, 'Rank could not be loaded. Please check your internet and try again.'); }
  }
  if (!rec) return render(panel, null, 'Your rank is not available for this test because it was attempted before ranking started. Attempt this test again to get a rank.');
  try {
    const d = await rankData(rec, u.uid, key);
    if (!d.st) return renderWaiting(panel, rec, d.cfg, d.P);
    render(panel, rec, d.st);
  }
  catch (e) {
    console.error('[RVS rank]', e && e.code, e && e.message);
    render(panel, rec, e && e.code === 'permission-denied' ? 'Rank is not available right now. Please contact the admin.' : 'Rank could not be loaded. Please check your internet and try again.');
  }
}
function ensureTab(doc) {
  const tabs = doc.querySelector('.result-tabs');
  if (!tabs || doc.getElementById('rvsRankTab')) return;
  const ana = tabs.querySelector('[data-tab="analysisPanel"]');
  const btn = doc.createElement('button');
  btn.type = 'button'; btn.className = 'tab-btn'; btn.id = 'rvsRankTab'; btn.dataset.tab = 'rankPanel'; btn.textContent = '🏆 Rank';
  if (ana) tabs.insertBefore(btn, ana); else tabs.appendChild(btn);              // Weak Area aur Mock Analysis ke beech
  const panel = doc.createElement('section');
  panel.className = 'result-panel hidden'; panel.id = 'rankPanel';
  const wp = doc.getElementById('weakPanel');
  if (wp) wp.insertAdjacentElement('afterend', panel);
  else { const ap = doc.getElementById('analysisPanel'); (ap ? ap.parentNode : tabs.parentNode).appendChild(panel); }
  btn.addEventListener('click', () => {
    doc.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    doc.querySelectorAll('.result-panel').forEach((p) => p.classList.toggle('hidden', p.id !== 'rankPanel'));
    refresh(panel);
  });
}
/* ---- Practice button (admin Settings se ON/OFF + link) ---- */
let practice = null;
(async () => {
  try { const F0 = await fb(); const F = await import(FS); let c = null;   // COST FIX: practice setting 30 min tak phone me yaad rakho (pehle har visit par 1 read)
    try { const ck = JSON.parse(localStorage.getItem('RVS_PRACTICE_C') || 'null');
      if (ck && Date.now() - ck.t < 30 * 60 * 1000) c = ck.c;
      else { const sn = await F.getDoc(F.doc(F0.db, 'cms_settings', 'practice')); c = sn.exists() ? sn.data() : null; localStorage.setItem('RVS_PRACTICE_C', JSON.stringify({ t: Date.now(), c: c })); } } catch (e) {}
    if (c && c.on && c.url) practice = { label: String(c.label || 'Practice More').slice(0, 30), url: String(c.url) }; } catch (e) {}
})();

/* ---- Share My Score (WhatsApp). Rank sirf tab jata hai jab publish ho chuka ho ---- */
function shLoad() {
  return new Promise((ok, no) => { if (window.html2canvas) return ok();
    const x = document.createElement('script'); x.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; x.onload = ok; x.onerror = () => no(new Error('load')); document.head.appendChild(x); });
}
function shCard(d) {
  const bx = (v, l, c) => '<div style="flex:1;background:rgba(255,255,255,.09);border-radius:14px;padding:12px 4px;text-align:center"><div style="font-size:26px;font-weight:800;color:' + c + '">' + v + '</div><div style="font-size:12px;opacity:.8;margin-top:2px">' + l + '</div></div>';
  return '<div style="box-sizing:border-box;width:640px;padding:34px;border-radius:26px;color:#fff;font-family:Arial,Helvetica,sans-serif;background:linear-gradient(145deg,#0d1b3a,#1a3668);border:4px solid #d5a642;text-align:center">' +
    '<div style="font-size:14px;letter-spacing:4px;color:#f8e08e">RVS VIDYAPEETH</div><div style="font-size:15px;opacity:.85;margin-top:14px">' + esc(d.title) + '</div>' +
    '<div style="margin:16px 0 4px;font-size:15px;opacity:.9">🏆 My Score</div>' +
    '<div style="font-size:70px;font-weight:800;line-height:1;color:#f8e08e">' + esc(d.score) + '<span style="font-size:30px;color:#fff;opacity:.8"> / ' + esc(d.total) + '</span></div>' +
    (d.rank ? '<div style="margin-top:14px;display:inline-block;padding:8px 18px;border-radius:99px;background:rgba(246,207,91,.18);border:1px solid rgba(246,207,91,.5);font-size:17px;font-weight:700;color:#f8e08e">Rank ' + d.rank + ' / ' + d.of + ' • Percentile ' + d.pct + '</div>' : '') +
    '<div style="display:flex;gap:10px;margin-top:22px">' + bx(d.right, 'Correct', '#7be2a0') + bx(d.wrong, 'Wrong', '#ff9a9a') + bx(d.un, 'Skipped', '#f8e08e') + bx(d.acc + '%', 'Accuracy', '#9cc7ff') + '</div>' +
    '<div style="margin-top:26px;padding:18px;border-radius:16px;background:linear-gradient(135deg,#f8e08e,#d5a642);color:#0d1b3a"><div style="font-size:19px;font-weight:800">Free Mock Tests • Free Classes • Study Material</div><div style="font-size:13px;margin-top:4px">Prepare smarter for government exams — completely free!</div><div style="font-size:24px;font-weight:800;margin-top:10px">rvsvidyapeeth.in</div></div></div>';
}
async function shareScore(doc, btn) {      // score card ko IMAGE bana kar share karta hai (link + free content ke message ke saath)
  const label = btn ? btn.textContent : '';
  if (btn) { btn.textContent = 'Preparing…'; btn.disabled = true; }
  const d = { title: ((doc.title || '').trim() || 'a mock test').slice(0, 60), score: '-', total: '-', right: 0, wrong: 0, un: 0, acc: 0 };
  try {
    const r = JSON.parse($('testFrame').contentWindow.eval('JSON.stringify({s:finalResult.score,t:finalResult.total,r:finalResult.right,w:finalResult.wrong,u:finalResult.unattempted,a:finalResult.accuracy})'));
    d.score = r2(r.s); d.total = r2(r.t); d.right = r.r || 0; d.wrong = r.w || 0; d.un = r.u || 0; d.acc = Math.round(parseFloat(r.a) || 0);
    try {
      const F0 = await fb(), u = F0 && F0.auth.currentUser, key = window.__rvsCurKey, rec = u && key && loadRec(u.uid, key);
      if (rec) { const dd = await rankData(rec, u.uid, key);
        if (dd.st) { const o = dd.st.overall; d.rank = o.rank; d.of = o.of; d.pct = o.pct; } }
    } catch (e) {}
  } catch (e) {}
  const text = '🏆 I scored ' + d.score + '/' + d.total + ' in ' + d.title + ' on RVS Vidyapeeth!' + (d.rank ? ' Rank ' + d.rank + '/' + d.of + '.' : '') +
    '\n\n📚 Free mock tests, free classes & study material for govt exam preparation: ' + location.origin;
  const viaText = async () => { try { if (navigator.share) await navigator.share({ text: text }); else window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); } catch (x) {} };
  try {
    await shLoad();
    const st = document.createElement('div'); st.style.cssText = 'position:fixed;left:-10000px;top:0;width:640px;z-index:-1'; st.innerHTML = shCard(d); document.body.appendChild(st);
    let cv; try { cv = await window.html2canvas(st.firstElementChild, { scale: 2, backgroundColor: null, useCORS: true }); } finally { st.remove(); }
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png')), file = new File([blob], 'RVS_Scorecard.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: text });
    else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'RVS_Scorecard.png'; document.body.appendChild(a); a.click(); a.remove();
      try { if (window.rvsToast) window.rvsToast('Scorecard image saved - attach it in WhatsApp'); } catch (x) {}
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
    }
  } catch (e) { if (!(e && e.name === 'AbortError')) await viaText(); }
  finally { if (btn) { btn.textContent = label; btn.disabled = false; } }
}
function ensureExtras(doc) {
  const dl = doc.getElementById('downloadScoreBtn');
  if (dl && !doc.getElementById('rvsShareBtn')) {
    const b = doc.createElement('button'); b.type = 'button'; b.id = 'rvsShareBtn'; b.className = dl.className; b.textContent = '📤 Share My Score';
    b.style.marginLeft = '8px'; b.addEventListener('click', () => shareScore(doc, b)); dl.insertAdjacentElement('afterend', b);
  }
  const wp = doc.getElementById('weakPanel');
  if (wp && practice && !doc.getElementById('rvsPracticeBtn')) {
    const b = doc.createElement('button'); b.type = 'button'; b.id = 'rvsPracticeBtn'; b.className = 'primary'; b.style.marginTop = '14px';
    b.textContent = '📚 ' + practice.label; b.addEventListener('click', () => window.open(practice.url, '_blank')); wp.appendChild(b);
  }
}
setInterval(() => { try { const f = $('testFrame'); if (f && f.contentDocument) { ensureTab(f.contentDocument); ensureExtras(f.contentDocument); } } catch (e) {} }, 1000);

async function handleResult(key, d, w) {
  busy = (async () => {
    const F0 = await fb(); if (!F0) return;
    const u = F0.auth.currentUser; if (!u) return;
    const r = d.res, info = readFrame(w);
    let title = key; try { title = (w.document.title || key).trim().slice(0, 60); } catch (e) {}
    const rec = { key: key, title: title, score: r2(r.score), total: r2(r.total), correct: r.right || 0, wrong: r.wrong || 0, subs: subjects(info), inPool: false, ts: Date.now() };
    try { rec.inPool = await publish(key, u.uid, rec); }
    catch (e) { console.error('[RVS rank]', e && e.code, e && e.message); if (!e || e.code !== 'permission-denied') queue(key, u.uid, rec); }
    saveRec(u.uid, rec);
  })();
}
function queue(key, uid, rec) {
  try { const a = JSON.parse(localStorage.getItem(PEND) || '[]'); a.push({ key: key, uid: uid, rec: rec }); localStorage.setItem(PEND, JSON.stringify(a.slice(-30))); } catch (e) {}
}
async function flush() {
  if (held()) return;
  try {
    const a = JSON.parse(localStorage.getItem(PEND) || '[]'); if (!a.length) return;
    const F0 = await fb(); if (!F0 || !F0.auth.currentUser) return;
    const keep = [];
    for (const it of a) {
      if (it.uid !== F0.auth.currentUser.uid) { keep.push(it); continue; }
      try { it.rec.inPool = await publish(it.key, it.uid, it.rec); saveRec(it.uid, it.rec); }
      catch (e) { if (e && e.code !== 'permission-denied') keep.push(it); }
    }
    localStorage.setItem(PEND, JSON.stringify(keep));
  } catch (e) {}
}
window.addEventListener('online', flush);
setTimeout(flush, 4000);

window.addEventListener('message', (e) => {
  const f = $('testFrame'); if (!f || e.source !== f.contentWindow) return;
  const d = e.data && e.data.rvsAttempt; if (!d || !d.res) return;
  const key = window.__rvsCurKey; if (!key) return;
  handleResult(key, d, e.source);
});
