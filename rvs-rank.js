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
    isOnline().then((ok) => (ok ? orig.apply(self, a) : offlineMsg()));
  };
});

/* ================= 2. RANK + PERCENTILE ================= */
async function fb() {
  let w = 0; while (!window.rvsFirebase && w++ < 100) await new Promise((r) => setTimeout(r, 100));
  return window.rvsFirebase || null;
}
function readFrame(w) {          // test page ke andar se sawalon ke sahi jawab, topics aur student ke jawab
  try {
    return JSON.parse(w.eval('JSON.stringify({a:questions.map(function(q){return q.a}),t:(typeof topicNames!=="undefined"?topicNames:[]),s:state.map(function(x){return x.answer})})'));
  } catch (e) { return null; }
}
function subjects(info) {        // topic/subject wise score (+1 sahi, -1/4 galat)
  if (!info || !info.t || !info.t.length) return [];
  const names = [...new Set(info.t)].slice(0, MAXS);
  return names.map((n) => {
    let r = 0, wr = 0, c = 0;
    info.a.forEach((ans, i) => {
      if (info.t[i] !== n) return; c++;
      const s = info.s[i]; if (s === null || s === undefined) return;
      if (s === ans) r++; else wr++;
    });
    return { n: n, s: r2(r - wr / 4), c: c };
  });
}
const recKey = (uid, key) => 'RVS_RANKREC::' + uid + '::' + key;
const saveRec = (uid, rec) => { try { localStorage.setItem(recKey(uid, rec.key), JSON.stringify(rec)); } catch (e) {} };
const loadRec = (uid, key) => { try { return JSON.parse(localStorage.getItem(recKey(uid, key)) || 'null'); } catch (e) { return null; } };

async function publish(key, uid, rec) {   // pehla attempt hi ranking me ginta hai
  const F = await import(FS), db = window.rvsFirebase.db;
  const ref = F.doc(db, 'leaderboard', key, 'entries', uid);
  const ex = await F.getDoc(ref);
  if (ex.exists()) return false;
  const data = { uid: uid, score: rec.score, total: rec.total, correct: rec.correct, wrong: rec.wrong, sn: rec.subs.map((s) => s.n), createdAt: F.serverTimestamp() };
  rec.subs.forEach((s, i) => { data['s' + i] = s.s; });
  await F.setDoc(ref, data);
  return true;
}
async function ranks(rec) {
  const F = await import(FS), db = window.rvsFirebase.db;
  const coll = F.collection(db, 'leaderboard', rec.key, 'entries');
  const cnt = (q) => F.getCountFromServer(q).then((s) => s.data().count);
  const gt = (f, v) => cnt(F.query(coll, F.where(f, '>', v)));
  const le = (f, v) => cnt(F.query(coll, F.where(f, '<=', v)));
  const fields = ['score'].concat(rec.subs.map((_, i) => 's' + i));
  const vals = [rec.score].concat(rec.subs.map((x) => x.s));
  const res = await Promise.all([cnt(coll)].concat(fields.reduce((a, f, i) => a.concat([gt(f, vals[i]), le(f, vals[i])]), [])));
  const P = res[0];
  const out = fields.map((f, i) => {
    const H = res[1 + i * 2], L = res[2 + i * 2];
    let N = P, LL = L; if (!rec.inPool) { N = P + 1; LL = L + 1; }   // reattempt: pool me jod kar dekha
    return { rank: H + 1, of: N, pct: N ? Math.round(LL / N * 1000) / 10 : 0 };
  });
  return { overall: out[0], subs: out.slice(1) };
}

let sheet = null;
function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }
function showSheet(rec, st) {
  closeSheet();
  const o = document.createElement('div'); sheet = o;
  o.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483645;background:#fff;color:#14213d;border-radius:20px 20px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.35);max-height:82vh;overflow:auto;padding:16px 16px 22px;font-family:Arial,sans-serif';
  let h = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:16px">🏆 Your Rank' + (rec && rec.title ? ' — ' + esc(rec.title) : '') + '</b><button id="rkx" style="border:0;background:#eef1f7;border-radius:8px;padding:6px 12px;font-weight:700">Close</button></div>';
  if (typeof st === 'string' && st !== 'loading') h += '<p style="color:#475467;font-size:14px">' + esc(st) + '</p>';
  else if (st === 'loading') h += '<p style="color:#475467">Rank nikal rahe hain…</p>';
  else {
    const o1 = st.overall;
    h += '<div style="display:flex;gap:10px;margin:12px 0"><div style="flex:1;background:#eef3ff;border-radius:12px;padding:12px;text-align:center"><div style="font-size:28px;font-weight:800;color:#244b87">' + o1.rank + '<span style="font-size:14px;color:#667085"> / ' + o1.of + '</span></div>Rank</div>' +
         '<div style="flex:1;background:#fff4d9;border-radius:12px;padding:12px;text-align:center"><div style="font-size:28px;font-weight:800;color:#8a5a00">' + o1.pct + '</div>Percentile</div>' +
         '<div style="flex:1;background:#eaf7ef;border-radius:12px;padding:12px;text-align:center"><div style="font-size:28px;font-weight:800;color:#0a7a3d">' + rec.score + '</div>Score / ' + rec.total + '</div></div>';
    if (rec.subs.length) {
      h += '<div style="font-weight:700;margin:6px 0">Subject / Topic wise</div><div style="overflow:auto"><table style="border-collapse:collapse;width:100%;font-size:13px"><tr style="background:#14213d;color:#fff"><th style="text-align:left;padding:7px">Subject</th><th style="padding:7px">Score</th><th style="padding:7px">Rank</th><th style="padding:7px">Percentile</th></tr>';
      rec.subs.forEach((s, i) => {
        const x = st.subs[i] || {};
        h += '<tr style="border-bottom:1px solid #eef1f7"><td style="padding:7px">' + esc(s.n) + '</td><td style="padding:7px;text-align:center">' + s.s + '/' + s.c + '</td><td style="padding:7px;text-align:center">' + (x.rank || '-') + ' / ' + (x.of || '-') + '</td><td style="padding:7px;text-align:center">' + (x.pct == null ? '-' : x.pct) + '</td></tr>';
      });
      h += '</table></div>';
    }
    h += '<p style="font-size:12px;color:#667085;margin:10px 0 0">Rank sirf un students ke pehle attempt se banta hai jinhone ye test diya hai. Percentile = kitne % students ne aapse kam ya barabar score kiya. Naye students aane par rank badal sakta hai.</p>';
  }
  o.innerHTML = h; document.body.appendChild(o);
  o.querySelector('#rkx').onclick = closeSheet;
}

async function handleResult(key, d, w) {
  const F0 = await fb(); if (!F0) return;
  const u = F0.auth.currentUser;
  if (!u) { showSheet(null, 'Rank dekhne ke liye email ya Google se login karna zaroori hai (purani ID se login par rank nahi banta).'); return; }
  const r = d.res, info = readFrame(w);
  let title = key; try { title = (w.document.title || key).trim().slice(0, 60); } catch (e) {}
  const rec = { key: key, title: title, score: r2(r.score), total: r2(r.total), correct: r.right || 0, wrong: r.wrong || 0, subs: subjects(info), inPool: false, ts: Date.now() };
  showSheet(rec, 'loading');
  try {
    rec.inPool = await publish(key, u.uid, rec);
    saveRec(u.uid, rec);
    showSheet(rec, await ranks(rec));
  } catch (e) {
    console.error('[RVS rank]', e && e.code, e && e.message);
    saveRec(u.uid, rec);
    if (e && e.code !== 'permission-denied') { queue(key, u.uid, rec); showSheet(rec, 'Internet ya server ki dikkat ki wajah se rank abhi nahi bana. Internet aate hi apne aap save ho jayega; baad me "🏆 My Rank" dabakar dekhein.'); }
    else showSheet(rec, 'Rank abhi available nahi hai (admin ko Firebase rules publish karne hain).');
  }
}
function queue(key, uid, rec) {
  try { const a = JSON.parse(localStorage.getItem(PEND) || '[]'); a.push({ key: key, uid: uid, rec: rec }); localStorage.setItem(PEND, JSON.stringify(a.slice(-30))); } catch (e) {}
}
async function flush() {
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

/* "🏆 My Rank" button: sirf tab dikhta hai jab test ka result page khula ho (test chalte waqt nahi) */
const pill = document.createElement('button');
pill.textContent = '🏆 My Rank';
pill.style.cssText = 'display:none;position:fixed;right:12px;bottom:84px;z-index:2147483644;border:0;border-radius:999px;padding:11px 16px;font:700 14px Arial,sans-serif;background:#d5a642;color:#14213d;box-shadow:0 6px 18px rgba(0,0,0,.3)';
pill.onclick = async () => {
  const F0 = await fb(); const u = F0 && F0.auth.currentUser, key = window.__rvsCurKey;
  if (!u) return showSheet(null, 'Rank dekhne ke liye email ya Google se login karna zaroori hai.');
  const rec = key && loadRec(u.uid, key);
  if (!rec) return showSheet(null, 'Is test ka rank abhi available nahi hai.');
  showSheet(rec, 'loading');
  try { showSheet(rec, await ranks(rec)); } catch (e) { showSheet(rec, 'Rank abhi load nahi hua. Internet check karke dobara try karein.'); }
};
document.body.appendChild(pill);
setInterval(() => {
  let done = false;
  try { const f = $('testFrame'), t = $('test'); done = !!(t && !t.hidden && f && f.contentDocument && f.contentDocument.body && f.contentDocument.body.classList.contains('rvs-done')); } catch (e) {}
  const u = window.rvsFirebase && window.rvsFirebase.auth.currentUser, key = window.__rvsCurKey;
  pill.style.display = (done && u && key && loadRec(u.uid, key) && !sheet) ? 'block' : 'none';
}, 1000);
