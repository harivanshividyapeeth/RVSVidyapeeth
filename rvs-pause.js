/* RVS: har mock me student ke har pause ka record (kab pause kiya, kab wapas aaya, kitna time laga) -> Firestore attempt_logs.
   cms-loader.js se load hota hai; index.html me kuch badalna nahi padta. Sirf email/Google login wale students ka record bante hai. */
const FS = 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const K = 'RVS_PAUSE::';
async function fb() { let n = 0; while (!window.rvsFirebase && n++ < 100) await sleep(100); return window.rvsFirebase || null; }
const rd = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* state machine: ek mock-session ka record. ev = active | paused | exited | finished */
function step(rec, ev, now, ctx) {
  if (ev === 'active') {
    if (rec && (rec.status === 'paused' || rec.status === 'running') && rec.sid) {
      const paused = rec.status === 'paused', from = paused ? rec.openAt : (rec.lastSeen || now), ms = Math.max(0, now - from);
      if (paused || ms >= 15000) rec.pauses.push({ f: from, t: now, ms: ms, k: paused ? 'pause' : 'break' });   // 'break' = app band/net gaya, Pause dabaye bina
      rec.status = 'running'; rec.openAt = 0; rec.lastSeen = now; return rec;
    }
    return { sid: ctx.uid + '_' + ctx.key + '_' + now, key: ctx.key, title: ctx.title, startedAt: now, status: 'running', pauses: [], openAt: 0, lastSeen: now, endedAt: 0 };
  }
  if (!rec) return null;
  if (ev === 'paused') { rec.status = 'paused'; rec.openAt = now; }
  else if (ev === 'exited') { rec.status = 'exited'; rec.endedAt = now; rec.openAt = 0; }
  else if (ev === 'finished') { rec.status = 'finished'; rec.endedAt = now; rec.openAt = 0; }
  rec.lastSeen = now; return rec;
}
async function push(uid, rec, w, u) {
  try {
    const F = await import(FS), ps = rec.pauses.slice(-40), tot = rec.pauses.reduce((a, p) => a + p.ms, 0);
    await F.setDoc(F.doc(w.db, 'attempt_logs', rec.sid), { uid: uid, name: String(u.displayName || (u.email || '').split('@')[0] || '').slice(0, 80), email: (u.email || '').toLowerCase().slice(0, 120),
      testKey: rec.key, testTitle: String(rec.title || rec.key).slice(0, 100), startedAt: rec.startedAt, endedAt: rec.endedAt || 0, status: rec.status, pauseCount: rec.pauses.length, pauseMs: tot,
      pauses: ps.map((p) => ({ f: p.f, t: p.t, ms: p.ms, k: p.k })), updatedAt: F.serverTimestamp() }, { merge: true });
    return true;
  } catch (e) { console.warn('[RVS pause]', e && e.code); return false; }
}
function titleOf(key) {
  try { const t = window.RVS_TESTS && window.RVS_TESTS[key]; if (t && t.name) return t.name; } catch (e) {}
  try { return ($('testFrame').contentDocument.title || key).trim().slice(0, 80); } catch (e) { return key; }
}
const lastSig = {};   // COST FIX: jab kuch badla hi nahi (status/pause ginti), to dobara Firestore par write nahi
window.addEventListener('message', async (e) => {
  const f = $('testFrame'); if (!f || e.source !== f.contentWindow) return;
  const ev = e.data && e.data.rvsMock; if (typeof ev !== 'string') return;
  const key = window.__rvsCurKey; if (!key) return;
  const w = await fb(), u = w && w.auth.currentUser; if (!u) return;
  const k = K + u.uid + '::' + key, rec = step(rd(k), ev, Date.now(), { uid: u.uid, key: key, title: titleOf(key) });
  if (!rec) return;
  const sig = rec.status + '|' + rec.pauses.length + '|' + (rec.endedAt || 0);
  if (lastSig[k] === sig && !rec.dirty) { wr(k, rec); return; }
  rec.dirty = true; wr(k, rec);
  if (await push(u.uid, rec, w, u)) { rec.dirty = false; wr(k, rec); lastSig[k] = sig; }
});
/* test chalte waqt har 15 sec par "last seen" (band hone par break ka time nikalne ke liye) */
setInterval(() => {
  try { const key = window.__rvsCurKey, u = window.rvsFirebase && window.rvsFirebase.auth.currentUser; if (!key || !u || !window.__rvsMockActive) return;
    const k = K + u.uid + '::' + key, r = rd(k); if (r && r.status === 'running') { r.lastSeen = Date.now(); wr(k, r); } } catch (e) {}
}, 15000);
/* net ki wajah se jo bhej nahi paye the, wapas bhejo */
async function flush() {
  try { const w = await fb(), u = w && w.auth.currentUser; if (!u) return;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i);
      if (k && k.indexOf(K + u.uid + '::') === 0) { const r = rd(k); if (r && r.dirty && (await push(u.uid, r, w, u))) { r.dirty = false; wr(k, r); } } } } catch (e) {}
}
window.addEventListener('online', flush); setTimeout(flush, 5000);
