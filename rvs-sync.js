/* RVS: student ki attempt history + profile ka server backup aur auto-restore.
   Phone ka browser storage saaf kare ya student naya phone/browser use kare, login karte hi history wapas aa jati hai.
   Ye file cms-loader.js se load hoti hai (index.html me kuch badalna nahi padta). Fail hone par site normal chalti hai. */
const FS = 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
const PFX = ['RVS_ATT::', 'RVS_PROFILE'];                 // history (mock/typing/vocab) + profile
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b64 = (k) => btoa(unescape(encodeURIComponent(k))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const isMine = (k) => PFX.some((p) => k.indexOf(p) === 0);

/* kaun sa version naya/zyada hai: attempts ki ginti, phir time */
function score(o) {
  try {
    if (o == null) return 0;
    if (Array.isArray(o)) return o.length * 1e13 + ((o[0] && o[0].ts) || 0);
    if (o.n != null) return (o.n || 0) * 1e13 + ((o.last && o.last.ts) || 0);
    return o.ts || 0;
  } catch (e) { return 0; }
}
async function fb() {
  let w = 0; while (!window.rvsFirebase && w++ < 100) await sleep(100);
  return window.rvsFirebase || null;
}
function sessId() {
  try { const x = sessionStorage.getItem('RVS_SESSION') || localStorage.getItem('RVS_SESSION'); return x ? (JSON.parse(x).id || '') : ''; } catch (e) { return ''; }
}
function localKeys() {
  try { return (window.rvsUserKeys ? window.rvsUserKeys() : []).filter(isMine); } catch (e) { return []; }
}

const pushedByUid = {};          // har student ke liye: kaun si key kis score par server par save ho chuki
const jget = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const PULL_GAP = 12 * 60 * 60 * 1000;   // poora server data (har item = 1 read) padhna din me sirf 1-2 baar
let running = false;
async function sync() {
  if (running) return false;
  if (navigator.onLine === false || (window.rvsOffline && window.rvsOffline.hold())) return false;            // offline me khali jawab ko server ka data mat samjho
  running = true;
  try {
    const F0 = await fb(); if (!F0) return false;
    if (F0.auth.authStateReady) await F0.auth.authStateReady();
    const u = F0.auth.currentUser;
    if (!u || !sessId()) return false;                      // login session abhi ready nahi
    const F = await import(FS);
    const col = F.collection(F0.db, 'userdata', u.uid, 'items');
    /* COST FIX: pehle har sync par (login, background jana, internet aana) poori collection padhi jati thi => bahut reads.
       Ab poora padhna sirf: pehli baar / naye phone / 12 ghante baad. Baaki samay sirf naya badla hua data upload hota hai (0 reads). */
    const pk = 'RVS_SYNC_PUSHED::' + u.uid, pullKey = 'RVS_SYNC_PULLED::' + u.uid;
    const pushed = pushedByUid[u.uid] || (pushedByUid[u.uid] = Object.assign({}, jget(pk) || {}));
    const lk = localKeys(), lastPull = +localStorage.getItem(pullKey) || 0;
    const needPull = !lastPull || Date.now() - lastPull > PULL_GAP || lk.length === 0;
    const cloud = {};
    if (needPull) {
      const snap = await F.getDocs(col);
      snap.forEach((d) => { const x = d.data(); if (x && x.k) cloud[x.k] = x; });
      try { localStorage.setItem(pullKey, String(Date.now())); } catch (e) {}
    }
    let restored = 0;
    const keys = new Set(Object.keys(cloud).concat(lk));
    for (const k of keys) {
      if (!isMine(k)) continue;
      let ls = null, lo = null, co = null;
      try { ls = localStorage.getItem(k); lo = ls ? JSON.parse(ls) : null; } catch (e) {}
      if (cloud[k]) { try { co = JSON.parse(cloud[k].v); } catch (e) {} }
      const lsc = score(lo), csc = score(co);
      if (co && csc > lsc) {                                // server ke paas zyada/naya -> phone me wapas daalo
        localStorage.setItem(k, cloud[k].v); restored++; pushed[k] = csc;
      } else if (lo && lsc > csc) {                         // phone me zyada/naya -> server par backup
        if (pushed[k] !== lsc) {
          await F.setDoc(F.doc(col, b64(k)), { k: k, v: ls, score: lsc, ts: Date.now() });
          pushed[k] = lsc;
        }
      } else pushed[k] = Math.max(lsc, csc);
    }
    try { localStorage.setItem(pk, JSON.stringify(pushed)); } catch (e) {}
    if (restored && !window.__rvsMockActive) {
      let done = false; try { done = !!sessionStorage.getItem('RVS_SYNC_RELOADED'); } catch (e) {}
      if (!done) { try { sessionStorage.setItem('RVS_SYNC_RELOADED', '1'); } catch (e) {} location.reload(); }
    }
    return true;
  } catch (e) {
    console.warn('[RVS sync]', e && e.code, e && e.message);
    return false;
  } finally { running = false; }
}

/* boot: login session ready hote hi ek baar sync (restore + backup) */
(async function boot() {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}   // browser ko bolo storage na hataye
  for (let i = 0; i < 12; i++) { await sleep(i ? 4000 : 2500); if (await sync()) break; }
})();

/* naya attempt, internet wapas aana, ya app background me jana -> backup */
window.addEventListener('message', (e) => {
  const f = document.getElementById('testFrame');
  if (f && e.source === f.contentWindow && e.data && e.data.rvsAttempt) setTimeout(sync, 1500);
});
window.addEventListener('online', () => setTimeout(sync, 1000));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sync(); });

/* login screen par "Keep me signed in" pehle se tick rakho, taaki session band hone par history gayab na lage */
(function keepTick() {
  let n = 0;
  const t = setInterval(() => {
    const k = document.getElementById('lgKeep');
    if (k && !k.dataset.rvsKeep) { k.checked = true; k.dataset.rvsKeep = '1'; }
    if (++n > 20) clearInterval(t);
  }, 500);
})();
