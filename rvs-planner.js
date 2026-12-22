/* RVS Study Planner: student apne tasks (date/time ke saath) banate hain, progress ring + streak, PDF/image Progress Card, server backup.
   cms-loader.js se load hota hai; index.html me kuch badalna nahi padta. */
const FS = 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/* ===== RVS Planner core (student module + admin dono me same) ===== */
const H2C = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
const JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const plPad = (n) => String(n).padStart(2, '0');
const plYmd = (d) => d.getFullYear() + '-' + plPad(d.getMonth() + 1) + '-' + plPad(d.getDate());
const plToday = () => plYmd(new Date());
const plAdd = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return plYmd(d); };
const plDays = (s) => s ? Math.round((new Date(s + 'T00:00:00') - new Date(plToday() + 'T00:00:00')) / 864e5) : null;
const plNice = (s) => new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const plT12 = (t) => { if (!t) return ''; const a = t.split(':').map(Number); return (a[0] % 12 || 12) + ':' + plPad(a[1]) + ' ' + (a[0] < 12 ? 'AM' : 'PM'); };
function plRange(p) {
  const t = new Date(), td = plYmd(t);
  if (p === 'all') return { from: '0000-00-00', to: '9999-99-99', label: 'All time' };
  if (p === 'month') {
    const a = new Date(t.getFullYear(), t.getMonth(), 1), b = new Date(t.getFullYear(), t.getMonth() + 1, 0);
    return { from: plYmd(a), to: plYmd(b), label: t.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) };
  }
  const a = plAdd(td, -((t.getDay() + 6) % 7)), b = plAdd(a, 6);
  return { from: a, to: b, label: plNice(a) + ' – ' + plNice(b) };
}
function plStreaks(tasks) {
  const set = new Set(tasks.filter((x) => x.done && x.dd).map((x) => x.dd)), days = [...set].sort();
  let best = 0, run = 0, prev = null;
  days.forEach((d) => { run = (prev && plAdd(prev, 1) === d) ? run + 1 : 1; if (run > best) best = run; prev = d; });
  let cur = 0, c = set.has(plToday()) ? plToday() : (set.has(plAdd(plToday(), -1)) ? plAdd(plToday(), -1) : null);
  while (c && set.has(c)) { cur++; c = plAdd(c, -1); }
  return { cur: cur, best: best };
}
function plCalc(tasks, p) {
  const r = plRange(p), L = tasks.filter((x) => x.d >= r.from && x.d <= r.to);
  const done = L.filter((x) => x.done).length, total = L.length, sub = {};
  L.forEach((x) => { const k = x.s || 'General'; (sub[k] = sub[k] || { s: k, d: 0, t: 0 }); sub[k].t++; if (x.done) sub[k].d++; });
  const st = plStreaks(tasks);
  return { label: r.label, from: r.from, to: r.to, total: total, done: done, pct: total ? Math.round(done / total * 100) : 0, streak: st.cur, best: st.best,
           subjects: Object.values(sub).sort((a, b) => b.t - a.t).slice(0, 6),
           recent: L.filter((x) => x.done).sort((a, b) => (b.dd || '').localeCompare(a.dd || '')).slice(0, 8) };
}
function plCard(m) {
  const C = 314.16, off = (C * (1 - (m.pct || 0) / 100)).toFixed(1);
  const box = (v, l) => '<div style="flex:1;background:rgba(255,255,255,.08);border-radius:14px;padding:12px 6px;text-align:center"><div style="font-size:24px;font-weight:800;color:#f8e08e">' + v + '</div><div style="font-size:12px;opacity:.8;margin-top:2px">' + l + '</div></div>';
  const sub = (m.subjects || []).map((x) => { const p = x.t ? Math.round(x.d / x.t * 100) : 0;
    return '<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span>' + esc(x.s) + '</span><span>' + x.d + '/' + x.t + '</span></div><div style="height:8px;background:rgba(255,255,255,.15);border-radius:9px;overflow:hidden;margin-top:3px"><div style="height:100%;width:' + p + '%;background:linear-gradient(90deg,#f6cf5b,#e2a82b)"></div></div></div>'; }).join('') || '<div style="opacity:.7;font-size:13px">No tasks in this period</div>';
  const rec = (m.recent || []).map((x) => '<div style="font-size:13px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.1)">✔ ' + esc(x.t) + (x.s ? ' <span style="opacity:.6">• ' + esc(x.s) + '</span>' : '') + '</div>').join('') || '<div style="opacity:.7;font-size:13px">Nothing completed yet</div>';
  const mk = m.mocks && m.mocks.n ? box(m.mocks.n, 'Mocks taken') + box(Math.round(m.mocks.best) + '%', 'Best mock score') : '';
  return '<div style="box-sizing:border-box;width:720px;padding:30px;border-radius:22px;color:#fff;font-family:Arial,Helvetica,sans-serif;background:linear-gradient(135deg,#0d1b3a,#17305f);border:3px solid #d5a642">' +
    '<div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:13px;letter-spacing:3px;color:#f8e08e">RVS VIDYAPEETH</div><div style="font-size:26px;font-weight:800;margin-top:4px">Progress Card</div></div><div style="text-align:right;font-size:13px;opacity:.9">' + esc(m.label) + (m.examDays != null && m.examDays >= 0 ? '<div style="color:#f8e08e;margin-top:3px">🎯 ' + (m.examDays === 0 ? 'Exam today' : m.examDays + ' days to exam') + '</div>' : '') + '</div></div>' +
    '<div style="margin:18px 0 4px;font-size:21px;font-weight:700">' + esc(m.name || 'Student') + '</div>' +
    '<div style="display:flex;gap:22px;align-items:center;margin-top:12px"><svg width="132" height="132" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="10"/>' +
    '<circle cx="60" cy="60" r="50" fill="none" stroke="#f6cf5b" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + off + '" transform="rotate(-90 60 60)"/>' +
    '<text x="60" y="68" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Arial">' + (m.pct || 0) + '%</text></svg>' +
    '<div style="flex:1;display:flex;gap:10px;flex-wrap:wrap">' + box(m.done + '/' + m.total, 'Tasks done') + box('🔥 ' + m.streak, 'Day streak') + box(m.best, 'Best streak') + mk + '</div></div>' +
    '<div style="display:flex;gap:26px;margin-top:20px"><div style="flex:1"><div style="font-weight:700;color:#f8e08e;font-size:14px">Subjects</div>' + sub + '</div><div style="flex:1"><div style="font-weight:700;color:#f8e08e;font-size:14px;margin-bottom:4px">Recently completed</div>' + rec + '</div></div>' +
    (m.note ? '<div style="margin-top:18px;padding:12px 14px;border-radius:12px;background:rgba(246,207,91,.12);border:1px solid rgba(246,207,91,.4);font-size:13px"><b style="color:#f8e08e">📝 Mentor note:</b> ' + esc(m.note) + '</div>' : '') +
    '<div style="margin-top:20px;font-size:11px;opacity:.65;display:flex;justify-content:space-between"><span>Generated on ' + new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + '</span><span>rvsvidyapeeth.in</span></div></div>';
}
function plLoad(src) {
  return new Promise((ok, no) => { if (document.querySelector('script[data-pl="' + src + '"]')) return ok();
    const s = document.createElement('script'); s.src = src; s.dataset.pl = src; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.appendChild(s); });
}
async function plCapture(m, kind) {      // kind: 'pdf' | 'img'  (card ko tasveer bana kar -> Hindi bhi sahi dikhti hai)
  await plLoad(H2C); if (kind === 'pdf') await plLoad(JSPDF);
  const st = document.createElement('div'); st.style.cssText = 'position:fixed;left:-10000px;top:0;width:720px;z-index:-1';
  st.innerHTML = plCard(m); document.body.appendChild(st);
  try {
    const cv = await window.html2canvas(st.firstElementChild, { scale: 2, backgroundColor: null, useCORS: true });
    const name = 'RVS_Progress_' + String(m.name || 'Student').replace(/[^A-Za-z0-9]+/g, '_') + '_' + plToday();
    if (kind === 'img') { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = name + '.png'; document.body.appendChild(a); a.click(); a.remove(); }
    else {
      const w = 210, h = cv.height * w / cv.width, pdf = new window.jspdf.jsPDF({ unit: 'mm', format: h <= 297 ? 'a4' : [w, h] });
      pdf.addImage(cv.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, h); pdf.save(name + '.pdf');
    }
  } finally { st.remove(); }
}

const KEY = 'RVS_PLAN::';
let S = null, W = null, curId = null, dirty = false, pushT = null;
let OPEN = (() => { try { return sessionStorage.getItem('RVS_PL_OPEN') === '1'; } catch (e) { return false; } })();
async function fb() { let n = 0; while (!window.rvsFirebase && n++ < 100) await sleep(100); return window.rvsFirebase || null; }
async function who() {
  const F0 = await fb(); if (!F0) return null;
  if (F0.auth.authStateReady) await F0.auth.authStateReady();
  const u = F0.auth.currentUser;
  if (u) return { id: u.uid, fire: true, u: u, db: F0.db };
  try { const x = sessionStorage.getItem('RVS_SESSION') || localStorage.getItem('RVS_SESSION'); const id = x ? JSON.parse(x).id : ''; if (id) return { id: 'L:' + id, fire: false }; } catch (e) {}
  return null;
}
function uname() {
  const h = $('hpName'), t = (h && h.textContent || '').trim();
  if (t && t !== 'Welcome') return t.slice(0, 80);
  return (W && W.u && (W.u.displayName || (W.u.email || '').split('@')[0])) || 'Student';
}
const persist = () => { try { localStorage.setItem(KEY + S.id, JSON.stringify({ ver: S.ver, tasks: S.tasks, last: S.last, exam: S.exam, sg: S.sg })); } catch (e) {} };
async function push() {
  if (!S || !S.fire || !W) return;
  try {
    const F = await import(FS), st = plStreaks(S.tasks);
    await F.setDoc(F.doc(W.db, 'planner', S.id), Object.assign({ uid: S.id, name: uname(), email: (W.u.email || '').toLowerCase().slice(0, 120), tasks: S.tasks,
      done: S.tasks.filter((x) => x.done).length, total: S.tasks.length, streak: st.cur, best: st.best, lastActive: S.last || Date.now(), ver: S.ver, updatedAt: F.serverTimestamp() }, (S.exam || S.examTouched) ? { exam: S.exam || '' } : {}), { merge: true });
    dirty = false;
  } catch (e) { dirty = true; console.warn('[RVS planner]', e && e.code); }
}
async function loadState() {
  let loc = null; try { loc = JSON.parse(localStorage.getItem(KEY + W.id) || 'null'); } catch (e) {}
  S = { id: W.id, fire: W.fire, ver: (loc && loc.ver) || 0, tasks: (loc && loc.tasks) || [], last: (loc && loc.last) || 0, note: '', exam: (loc && loc.exam) || '', sg: (loc && loc.sg) || [] };
  if (!W.fire) return;
  try {
    const F = await import(FS), sn = await F.getDoc(F.doc(W.db, 'planner', W.id));
    if (sn.exists()) {
      const c = sn.data(); S.note = c.note || '';
      if ((c.ver || 0) > S.ver) { S.ver = c.ver; S.tasks = Array.isArray(c.tasks) ? c.tasks : []; S.last = c.lastActive || 0; S.exam = c.exam || ''; persist(); }
      else if ((c.ver || 0) < S.ver) dirty = true;
    } else if (S.tasks.length) dirty = true;
    if (dirty) push();
  } catch (e) { console.warn('[RVS planner]', e && e.code); }
}
function change(fn) { fn(); S.ver++; S.last = Date.now(); persist(); render(); clearTimeout(pushT); pushT = setTimeout(push, 1500); }
const cmp = (a, b) => (a.d + (a.tm || '99')).localeCompare(b.d + (b.tm || '99'));
function row(x) {
  return '<div class="rpl-row' + (x.done ? ' dn' : '') + '" data-id="' + esc(x.id) + '"><button class="rpl-ck" data-a="tg">' + (x.done ? '✓' : '') + '</button><div class="rpl-tx"><b>' + esc(x.t) +
    '</b><small>' + esc(x.s || 'General') + ' • ' + plNice(x.d) + (x.tm ? ' • ' + plT12(x.tm) : '') + '</small></div>' + (x.done ? '' : '<button class="rpl-x s" data-a="cal" title="Add to phone calendar">🔔</button>') + '<button class="rpl-x" data-a="del">×</button></div>';
}
function render() {
  const box = $('rvsPlanner'); if (!box || !S) return;
  const td = plToday(), T = S.tasks, tt = T.filter((x) => x.d === td).sort(cmp), tdone = tt.filter((x) => x.done).length;
  const pct = tt.length ? Math.round(tdone / tt.length * 100) : 0, st = plStreaks(T), wk = plCalc(T, 'week');
  const over = T.filter((x) => !x.done && x.d < td).sort(cmp), up = T.filter((x) => x.d > td && x.d <= plAdd(td, 7)).sort(cmp);
  const later = T.filter((x) => x.d > plAdd(td, 7) && !x.done).length;
  const sec = (h, a) => a.length ? '<div class="rpl-h">' + h + '</div>' + a.map(row).join('') : '';
  const C = 251.3, off = (C * (1 - pct / 100)).toFixed(1);
  const dd = plDays(S.exam), cd = '<div class="rpl-cd" data-a="exam">' + (S.exam ? (dd < 0 ? '🎯 Exam date passed — tap to change' : dd === 0 ? '🎯 Exam is today! All the best' : '🎯 <b>' + dd + '</b> days to your exam') : '🎯 Set your exam date') + ' <span>✎</span></div>';
  const sg = (S.sg || []).map((t) => '<div class="rpl-sg" data-t="' + esc(t) + '"><span>💡 Revise ' + esc(t) + '</span><button data-a="sgadd">＋ Tomorrow</button><button data-a="sgx">×</button></div>').join('');
  box.classList.toggle('rpl-c', !OPEN);
  if (!OPEN) {      // band hone par sirf ek premium button
    box.innerHTML = '<button class="rpl-open" data-a="open"><span class="rpl-oi">📋</span><span class="rpl-ot"><b>My Study Planner &amp; Progress Card</b><small>Today ' + tdone + '/' + tt.length + ' • 🔥 ' + st.cur + ' day streak' + (S.exam && dd >= 0 ? ' • 🎯 ' + dd + ' days to exam' : '') + '</small></span><span class="rpl-oa">›</span></button>';
    return;
  }
  box.innerHTML = '<div class="rpl-top"><div><div class="rpl-t">📋 My Study Planner</div><div class="rpl-s">Your progress is visible to the RVS team to help you prepare better.</div></div><button class="rpl-cl" data-a="close">✕ Close</button></div>' +
    (S.note ? '<div class="rpl-note"><b>📝 Message from RVS team:</b> ' + esc(S.note) + '</div>' : '') + cd +
    '<div class="rpl-stats"><svg width="92" height="92" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="9"/><circle cx="50" cy="50" r="40" fill="none" stroke="#f6cf5b" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + off + '" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Arial">' + (tt.length ? pct + '%' : '—') + '</text></svg>' +
    '<div class="rpl-g"><div><b>' + tdone + '/' + tt.length + '</b><small>Today</small></div><div><b>🔥 ' + st.cur + '</b><small>Day streak</small></div><div><b>' + wk.done + '/' + wk.total + '</b><small>This week</small></div></div></div>' +
    (sg ? '<div class="rpl-h">💡 Suggested for you (from your weak topics)</div>' + sg : '') + sec('⚠️ Overdue', over) + sec('Today', tt) + sec('Next 7 days', up) + (!over.length && !tt.length && !up.length ? '<div class="rpl-e">No tasks yet. Add your first task below 👇</div>' : '') + (later ? '<div class="rpl-e">+' + later + ' more task(s) later</div>' : '') +
    '<div class="rpl-add"><input id="rplT" maxlength="80" placeholder="New task, e.g. Revise Census 2011"><div class="rpl-f"><input id="rplS" list="rplSL" maxlength="30" placeholder="Subject"><datalist id="rplSL"><option>Maths<option>Reasoning<option>English<option>Hindi<option>GK<option>Current Affairs<option>Computer<option>Mock Test</datalist><input id="rplD" type="date" value="' + td + '"><input id="rplM" type="time"></div><div class="rpl-f"><button class="rpl-b" data-a="add">＋ Add task</button><button class="rpl-b g" data-a="dl">⬇ Progress Card</button></div></div>';
}
async function model(p) {
  const m = plCalc(S.tasks, p); m.name = uname(); m.note = S.note; m.mocks = null; m.examDays = plDays(S.exam);
  if (W.fire) { try {
    const F = await import(FS), sn = await F.getDocs(F.query(F.collection(W.db, 'results'), F.where('uid', '==', W.id), F.limit(300))); let n = 0, best = 0;
    sn.forEach((d) => { const r = d.data(), ms = r.createdAt && r.createdAt.toMillis ? r.createdAt.toMillis() : 0, dd = plYmd(new Date(ms));
      if (dd >= m.from && dd <= m.to) { n++; if (r.total) best = Math.max(best, r.score / r.total * 100); } });
    m.mocks = { n: n, best: best }; } catch (e) {} }
  return m;
}
function dlModal() {
  const ov = document.createElement('div'); ov.className = 'rpl-ov';
  ov.innerHTML = '<div class="rpl-bx"><h3 style="margin:0 0 10px">Download Progress Card</h3><select id="rplP"><option value="week">This week</option><option value="month">This month</option><option value="all">All time</option></select><div class="rpl-f" style="margin-top:12px"><button class="rpl-b" data-k="pdf">PDF</button><button class="rpl-b g" data-k="img">Image</button></div><div id="rplMsg" style="font-size:12px;margin-top:8px;min-height:16px"></div><button class="rpl-b g" id="rplX" style="margin-top:6px;width:100%">Close</button></div>';
  document.body.appendChild(ov);
  ov.querySelector('#rplX').onclick = () => ov.remove();
  ov.onclick = async (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const msg = ov.querySelector('#rplMsg'); msg.textContent = 'Preparing your card…';
    try { if (navigator.onLine === false) throw 0; await plCapture(await model(ov.querySelector('#rplP').value), b.dataset.k); msg.textContent = 'Done ✔'; }
    catch (er) { msg.textContent = 'Could not create the card. Please check your internet and try again.'; } };
}
const icsEsc = (s) => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => '\\' + c).replace(/\n/g, ' ');
function icsText(x) {      // task ko phone calendar event (.ics) me badalta hai; time ho to 10 min pehle reminder
  const d = x.d.replace(/-/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RVS Vidyapeeth//Planner//EN', 'BEGIN:VEVENT', 'UID:' + x.id + '@rvsvidyapeeth.in', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'SUMMARY:' + icsEsc('RVS: ' + x.t), 'DESCRIPTION:' + icsEsc((x.s || 'General') + ' task from RVS Study Planner')];
  if (!x.tm) L.push('DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + plAdd(x.d, 1).replace(/-/g, ''));
  else { const s = new Date(x.d + 'T' + x.tm + ':00'), e = new Date(s.getTime() + 30 * 6e4), f = (t) => t.getFullYear() + plPad(t.getMonth() + 1) + plPad(t.getDate()) + 'T' + plPad(t.getHours()) + plPad(t.getMinutes()) + '00';
    L.push('DTSTART:' + f(s), 'DTEND:' + f(e), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(x.t), 'TRIGGER:-PT10M', 'END:VALARM'); }
  L.push('END:VEVENT', 'END:VCALENDAR'); return L.join('\r\n');
}
function icsDownload(x) {
  if (!x) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([icsText(x)], { type: 'text/calendar' })); a.download = 'RVS_task.ics';
  document.body.appendChild(a); a.click(); a.remove();
}
function examModal() {
  const ov = document.createElement('div'); ov.className = 'rpl-ov';
  ov.innerHTML = '<div class="rpl-bx"><h3 style="margin:0 0 10px">Your exam date</h3><input id="rplE" type="date" min="' + plToday() + '" value="' + esc(S.exam || '') + '" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:inherit"><div class="rpl-f" style="margin-top:12px"><button class="rpl-b" id="rplES">Save</button><button class="rpl-b g" id="rplEC">Remove</button></div><button class="rpl-b g" id="rplEX" style="margin-top:8px;width:100%">Close</button></div>';
  document.body.appendChild(ov);
  ov.querySelector('#rplEX').onclick = () => ov.remove();
  ov.querySelector('#rplES').onclick = () => { const v = ov.querySelector('#rplE').value; if (!v) return; S.examTouched = true; change(() => { S.exam = v; }); ov.remove(); };
  ov.querySelector('#rplEC').onclick = () => { S.examTouched = true; change(() => { S.exam = ''; }); ov.remove(); };
}
/* Mock submit hote hi: aaj ka "Mock" task apne aap tick + kamzor topics ka suggestion */
function weakTopics(info) {
  if (!info || !info.t || !info.t.length) return []; const m = {};
  info.a.forEach((ans, i) => { const k = info.t[i]; if (!k) return; (m[k] = m[k] || { c: 0, n: 0 }); m[k].n++; if (info.s[i] === ans) m[k].c++; });
  return Object.entries(m).filter(([k, v]) => v.n >= 2 && v.c / v.n < 0.5).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n).slice(0, 3).map((x) => x[0]);
}
window.addEventListener('message', (e) => {
  const f = $('testFrame'); if (!f || e.source !== f.contentWindow || !e.data || !e.data.rvsAttempt || !S) return;
  let info = null; try { info = JSON.parse(e.source.eval('JSON.stringify({a:questions.map(function(q){return q.a}),t:(typeof topicNames!=="undefined"?topicNames:[]),s:state.map(function(x){return x.answer})})')); } catch (x) {}
  const td = plToday(), mt = S.tasks.find((y) => !y.done && y.d === td && /mock/i.test((y.s || '') + ' ' + y.t));
  if (mt) { change(() => { mt.done = true; mt.dd = td; }); try { if (window.rvsToast) window.rvsToast('Planner: "' + mt.t.slice(0, 40) + '" marked done ✔'); } catch (x) {} }
  const have = new Set(S.tasks.filter((y) => !y.done).map((y) => y.t)), add = weakTopics(info).filter((t) => !have.has('Revise ' + t) && !(S.sg || []).includes(t));
  if (add.length) { S.sg = (S.sg || []).concat(add).slice(-5); persist(); render(); }
});
function onClick(e) {
  const b = e.target.closest('[data-a]'); if (!b || !S) return; const a = b.dataset.a, id = b.closest('[data-id]') && b.closest('[data-id]').dataset.id;
  if (a === 'open' || a === 'close') { OPEN = a === 'open'; try { sessionStorage.setItem('RVS_PL_OPEN', OPEN ? '1' : '0'); } catch (x) {} return render(); }
  if (a === 'dl') return dlModal();
  if (a === 'exam') return examModal();
  if (a === 'cal') return icsDownload(S.tasks.find((y) => y.id === id));
  if (a === 'sgx' || a === 'sgadd') { const tp = b.closest('[data-t]').dataset.t;
    return change(() => { S.sg = S.sg.filter((x) => x !== tp); if (a === 'sgadd') S.tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: 'Revise ' + tp, s: 'Revision', d: plAdd(plToday(), 1), tm: '', done: false, dd: '' }); }); }
  if (a === 'add') {
    const t = $('rplT').value.trim(), d = $('rplD').value || plToday(); if (!t) return $('rplT').focus();
    return change(() => { if (S.tasks.length >= 300) { const i = S.tasks.findIndex((x) => x.done); if (i >= 0) S.tasks.splice(i, 1); else return; }
      S.tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: t.slice(0, 80), s: ($('rplS').value.trim() || 'General').slice(0, 30), d: d, tm: $('rplM').value || '', done: false, dd: '' }); });
  }
  if (a === 'tg') change(() => { const x = S.tasks.find((y) => y.id === id); if (x) { x.done = !x.done; x.dd = x.done ? plToday() : ''; } });
  if (a === 'del' && confirm('Delete this task?')) change(() => { S.tasks = S.tasks.filter((y) => y.id !== id); });
}
function css() {
  if ($('rplCss')) return; const s = document.createElement('style'); s.id = 'rplCss';
  s.textContent = '#rvsPlanner{margin:14px 0;border-radius:18px;padding:16px;color:#fff;border:1.5px solid transparent;background:linear-gradient(135deg,#0d1b3a,#17305f) padding-box,linear-gradient(135deg,#f8e08e,#b98a1e 45%,#f8e08e) border-box;box-shadow:0 10px 28px rgba(13,27,58,.3)}' +
    '.rpl-t{font-size:17px;font-weight:800}.rpl-s{font-size:11px;opacity:.7;margin-top:2px}.rpl-note{margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(246,207,91,.14);border:1px solid rgba(246,207,91,.4);font-size:13px}' +
    '.rpl-stats{display:flex;align-items:center;gap:14px;margin:12px 0}.rpl-g{flex:1;display:flex;gap:8px}.rpl-g div{flex:1;background:rgba(255,255,255,.08);border-radius:12px;padding:9px 4px;text-align:center}.rpl-g b{display:block;font-size:17px;color:#f8e08e}.rpl-g small{font-size:11px;opacity:.8}' +
    '.rpl-h{font-size:12px;font-weight:700;color:#f8e08e;margin:12px 0 4px}.rpl-e{font-size:13px;opacity:.75;padding:6px 0}.rpl-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.1)}' +
    '.rpl-row.dn .rpl-tx b{text-decoration:line-through;opacity:.55}.rpl-tx{flex:1;min-width:0}.rpl-tx b{display:block;font-size:14px;word-break:break-word}.rpl-tx small{font-size:11px;opacity:.7}' +
    '.rpl-ck{width:26px;height:26px;border-radius:8px;border:2px solid #f6cf5b;background:transparent;color:#f6cf5b;font-weight:800;cursor:pointer;flex:none}.rpl-row.dn .rpl-ck{background:#f6cf5b;color:#0d1b3a}.rpl-x{background:none;border:0;color:#fff;opacity:.6;font-size:22px;cursor:pointer}.rpl-x.s{font-size:16px;opacity:.9}.rpl-cd{margin:12px 0 0;display:block;text-align:center;padding:13px 16px;border-radius:14px;background:linear-gradient(135deg,#f8e08e,#e0a82b);color:#0d1b3a;font-size:17px;font-weight:800;cursor:pointer;box-shadow:0 6px 18px rgba(224,168,43,.35)}.rpl-cd span{opacity:.75}.rpl-cd b{color:#0d1b3a;font-size:20px}.rpl-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.rpl-cl{border:0;border-radius:99px;padding:6px 12px;background:rgba(255,255,255,.12);color:#fff;font-weight:700;cursor:pointer;flex:none}#rvsPlanner.rpl-c{padding:0}.rpl-open{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:0;background:transparent;color:#fff;text-align:left;font:inherit;cursor:pointer}.rpl-oi{font-size:28px}.rpl-ot{flex:1;min-width:0}.rpl-ot b{display:block;font-size:16px}.rpl-ot small{display:block;font-size:12px;opacity:.85;margin-top:2px}.rpl-oa{font-size:30px;color:#f6cf5b}.rpl-sg{display:flex;align-items:center;gap:6px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.1);font-size:13px}.rpl-sg span{flex:1}.rpl-sg button{border:0;border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer;background:rgba(246,207,91,.2);color:#f8e08e}' +
    '.rpl-add{margin-top:14px}.rpl-add input,.rpl-bx select{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:inherit;margin-bottom:8px}' +
    '.rpl-f{display:flex;gap:8px}.rpl-f>*{flex:1;min-width:0}.rpl-b{border:0;border-radius:10px;padding:11px;font-weight:700;cursor:pointer;background:linear-gradient(135deg,#f8e08e,#d5a642);color:#0d1b3a}.rpl-b.g{background:rgba(255,255,255,.12);color:#fff}' +
    '.rpl-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(16,27,50,.6);display:flex;align-items:center;justify-content:center;padding:16px}.rpl-bx{background:#0d1b3a;color:#fff;border-radius:16px;padding:18px;max-width:340px;width:100%;border:1.5px solid #d5a642}';
  document.head.appendChild(s);
}
function mount() {
  css(); let box = $('rvsPlanner');
  if (!box) { const home = $('home'); if (!home) return;
    box = document.createElement('section'); box.id = 'rvsPlanner'; box.addEventListener('click', onClick);
    const ref = home.querySelector('.hp-grid'); if (ref) ref.insertAdjacentElement('afterend', box); else home.appendChild(box); }   /* systematic: Explore ke neeche */
  render();
}
function hidePopular() {     // home se "Popular Mock Tests" wala section hata do
  document.querySelectorAll('#home .hp-h').forEach((h) => { const t = h.querySelector('h3');
    if (t && /popular mock tests/i.test(t.textContent)) { h.style.display = 'none'; const n = h.nextElementSibling; if (n && n.classList.contains('hp-tests')) n.style.display = 'none'; } });
}
async function tick() {
  hidePopular();
  try {
    const w = await who();
    if (!w) { if (curId) { curId = null; S = null; const b = $('rvsPlanner'); if (b) b.remove(); } return; }
    if (w.id !== curId) { W = w; curId = w.id; await loadState(); const b = $('rvsPlanner'); if (b) b.remove(); }
    if (!$('rvsPlanner') && S) mount();
  } catch (e) {}
}
setInterval(tick, 3000); tick();
window.addEventListener('online', () => { if (dirty) push(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty) push(); });
