/* RVS: home page par students ke asli reviews (rating ke saath). Student review likhta hai -> admin panel se Approve -> home page par dikhta hai.
   Ye file cms-loader.js se load hoti hai (index.html me kuch badalna nahi padta). Fail hone par site normal chalti hai. */
const FS = 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const ms = (t) => (t && t.toMillis ? t.toMillis() : 0);

async function fb() { let w = 0; while (!window.rvsFirebase && w++ < 100) await sleep(100); return window.rvsFirebase || null; }
function say(m) { try { if (window.rvsToast) return window.rvsToast(m); } catch (e) {} alert(m); }

function avgOf(list) { return list.length ? Math.round(list.reduce((a, x) => a + (x.rating | 0), 0) / list.length * 10) / 10 : 0; }
function cardsHtml(list) {
  return list.slice(0, 12).map((x) =>
    '<div class="rvs-t-card"><div class="rvs-t-st">' + stars(Math.max(1, Math.min(5, x.rating | 0))) + '</div><p>' + esc(x.text) + '</p><b>— ' + esc(x.name) + '</b></div>').join('');
}

function css() {
  if (document.getElementById('rvsTestiCss')) return;
  const st = document.createElement('style'); st.id = 'rvsTestiCss';
  st.textContent = '#rvsTesti{margin:22px 0}#rvsTesti h3{margin:0 0 4px}#rvsTesti .rvs-t-sub{font-size:13px;opacity:.75;margin-bottom:10px}' +
    '.rvs-t-row{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}' +
    '.rvs-t-card{flex:0 0 min(280px,80%);scroll-snap-align:start;background:var(--card,#fff);border:1px solid var(--line,#e0e5ed);border-radius:14px;padding:14px}' +
    '.rvs-t-card p{margin:6px 0 10px;font-size:14px;line-height:1.45}.rvs-t-card b{font-size:13px}.rvs-t-st{color:#d5a642;letter-spacing:2px}' +
    '#rvsTesti .rvs-t-btn{margin-top:8px;border:1px solid var(--line,#cfd6e4);background:var(--card,#fff);color:inherit;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer}' +
    '.rvs-t-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(16,27,50,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.rvs-t-box{background:var(--card,#fff);color:inherit;border-radius:16px;padding:18px;max-width:420px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.35)}' +
    '.rvs-t-box input,.rvs-t-box textarea{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid var(--line,#cfd6e4);background:transparent;color:inherit;font:inherit;margin:4px 0 10px}' +
    '.rvs-t-pick{display:flex;gap:6px;margin:4px 0 10px}.rvs-t-pick button{font-size:26px;background:none;border:0;color:#c9ced8;cursor:pointer;padding:0}.rvs-t-pick button.on{color:#d5a642}' +
    '.rvs-t-act{display:flex;gap:8px;justify-content:flex-end}.rvs-t-act button{border:0;border-radius:10px;padding:10px 18px;font-weight:700;cursor:pointer}';
  st.textContent += '#rvsTop{position:relative;overflow:hidden;margin:14px 0;border-radius:18px;padding:14px 16px 12px;color:#fff;cursor:pointer;' +
    'border:1.5px solid transparent;background:linear-gradient(135deg,#0d1b3a,#17305f) padding-box,linear-gradient(135deg,#f8e08e,#b98a1e 45%,#f8e08e) border-box;' +
    'box-shadow:0 10px 28px rgba(13,27,58,.35),0 0 0 1px rgba(248,224,142,.12) inset}' +
    '#rvsTop::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.22),transparent);transform:skewX(-20deg);animation:rvsShine 4.5s ease-in-out infinite;pointer-events:none}' +
    '@keyframes rvsShine{0%,55%{left:-60%}100%{left:130%}}' +
    '.rvs-top-head{display:flex;align-items:center;gap:12px}.rvs-top-score{display:flex;align-items:baseline;gap:8px}' +
    '.rvs-top-score b{font-size:38px;line-height:1;font-weight:800;background:linear-gradient(180deg,#fff3c4,#e2b53c);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.rvs-stars{font-size:20px;letter-spacing:2px;background:linear-gradient(90deg,#f6cf5b var(--p,100%),#5b6b8c var(--p,100%));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 6px rgba(246,207,91,.55))}' +
    '.rvs-top-meta{margin-left:auto;text-align:right;font-size:12px;line-height:1.35;opacity:.9}.rvs-top-meta b{display:block;font-size:13px;color:#f8e08e}' +
    '.rvs-top-view{overflow:hidden;margin-top:10px}.rvs-top-track{display:flex;transition:transform .55s cubic-bezier(.22,.8,.3,1)}' +
    '.rvs-top-slide{flex:0 0 100%;box-sizing:border-box;padding-right:2px}.rvs-top-slide p{margin:0 0 6px;font-size:14px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '.rvs-top-slide small{opacity:.85;font-size:12px}.rvs-top-slide small i{font-style:normal;color:#f6cf5b;letter-spacing:1px;margin-left:6px}' +
    '.rvs-top-dots{display:flex;justify-content:center;gap:6px;margin-top:8px}.rvs-top-dots span{width:6px;height:6px;border-radius:99px;background:rgba(255,255,255,.35);transition:all .3s}.rvs-top-dots span.on{width:18px;background:#f6cf5b}' +
    '@media (prefers-reduced-motion:reduce){#rvsTop::after{animation:none}.rvs-top-track{transition:none}}';
  document.head.appendChild(st);
}

/* ---- Home ke sabse upar premium rating banner (sirf asli, approved reviews se) ---- */
let topTimer = null;
function topHtml(list) {
  const avg = avgOf(list), p = Math.max(0, Math.min(100, Math.round(avg / 5 * 100)));
  const slides = list.slice(0, 10).map((x) => '<div class="rvs-top-slide"><p>“' + esc(x.text) + '”</p><small>— ' + esc(x.name) + '<i>' + stars(Math.max(1, Math.min(5, x.rating | 0))) + '</i></small></div>').join('');
  const dots = list.length > 1 ? '<div class="rvs-top-dots">' + list.slice(0, 10).map((_, i) => '<span class="' + (i ? '' : 'on') + '"></span>').join('') + '</div>' : '';
  return '<div class="rvs-top-head"><div class="rvs-top-score"><b>' + avg.toFixed(1) + '</b><span class="rvs-stars" style="--p:' + p + '%">★★★★★</span></div>' +
    '<div class="rvs-top-meta"><b>Loved by students</b>' + list.length + ' review' + (list.length > 1 ? 's' : '') + '</div></div>' +
    '<div class="rvs-top-view"><div class="rvs-top-track">' + slides + '</div></div>' + dots;
}
function buildTop(list) {
  clearInterval(topTimer);
  let box = document.getElementById('rvsTop');
  const anchor = document.querySelector('#home .hp-search') || document.querySelector('#home .hp-top');
  if (!list.length || !anchor) { if (box) box.remove(); return; }       // review na ho to kuch nahi dikhta
  if (!box) { box = document.createElement('div'); box.id = 'rvsTop'; anchor.insertAdjacentElement('afterend', box); }
  box.innerHTML = topHtml(list);
  box.onclick = () => { const t = document.getElementById('rvsTesti'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const track = box.querySelector('.rvs-top-track'), dots = box.querySelectorAll('.rvs-top-dots span'), n = Math.min(list.length, 10);
  let i = 0, x0 = null;
  const go = (k) => { i = (k + n) % n; track.style.transform = 'translateX(-' + (i * 100) + '%)'; dots.forEach((d, j) => d.classList.toggle('on', j === i)); };
  const run = () => { clearInterval(topTimer); if (n > 1 && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) topTimer = setInterval(() => go(i + 1), 4500); };
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; clearInterval(topTimer); }, { passive: true });
  box.addEventListener('touchend', (e) => { if (x0 != null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); } x0 = null; setTimeout(run, 6000); }, { passive: true });
  run();
}

async function openForm() {
  const F0 = await fb(), u = F0 && F0.auth.currentUser;
  if (!u) return say('Please log in with email or Google to write a review.');
  const F = await import(FS), ref = F.doc(F0.db, 'testimonials', u.uid);
  let old = null;
  try { const sn = await F.getDoc(ref); old = sn.exists() ? sn.data() : null; } catch (e) {}
  const ov = document.createElement('div'); ov.className = 'rvs-t-ov';
  const close = () => ov.remove();
  if (old && old.status === 'approved') {
    ov.innerHTML = '<div class="rvs-t-box"><h3 style="margin:0 0 8px">Thank you! 🙏</h3><p>Your review is already published on the home page.</p><div class="rvs-t-act"><button style="background:#244b87;color:#fff">OK</button></div></div>';
    ov.querySelector('button').onclick = close; document.body.appendChild(ov); return;
  }
  let rating = (old && old.rating) || 5;
  const nm = (old && old.name) || u.displayName || (u.email || '').split('@')[0] || '';
  ov.innerHTML = '<div class="rvs-t-box"><h3 style="margin:0 0 4px">Write a review</h3>' +
    (old ? '<div style="font-size:12px;opacity:.75;margin-bottom:8px">Your earlier review is waiting for approval. You can edit it here.</div>' : '') +
    '<label style="font-size:13px;font-weight:700">Your rating</label><div class="rvs-t-pick"></div>' +
    '<label style="font-size:13px;font-weight:700">Name shown on the website</label><input id="rtN" maxlength="60">' +
    '<label style="font-size:13px;font-weight:700">Your experience (max 300 characters)</label><textarea id="rtT" rows="4" maxlength="300"></textarea>' +
    '<div class="rvs-t-act"><button id="rtC" style="background:#eef1f7;color:#14213d">Cancel</button><button id="rtS" style="background:#244b87;color:#fff">Submit</button></div></div>';
  const pick = ov.querySelector('.rvs-t-pick');
  const draw = () => { pick.innerHTML = [1, 2, 3, 4, 5].map((i) => '<button type="button" data-i="' + i + '" class="' + (i <= rating ? 'on' : '') + '">★</button>').join(''); };
  draw(); pick.onclick = (e) => { const b = e.target.closest('button'); if (b) { rating = +b.dataset.i; draw(); } };
  ov.querySelector('#rtN').value = nm; ov.querySelector('#rtT').value = (old && old.text) || '';
  ov.querySelector('#rtC').onclick = close;
  ov.querySelector('#rtS').onclick = async () => {
    const name = ov.querySelector('#rtN').value.trim().slice(0, 60), text = ov.querySelector('#rtT').value.trim().slice(0, 300);
    if (!name) return say('Please enter your name.');
    if (text.length < 5) return say('Please write at least a few words about your experience.');
    try {
      await F.setDoc(ref, { uid: u.uid, name: name, rating: rating, text: text, status: 'pending', createdAt: F.serverTimestamp() });
      close(); say('Thank you! Your review will appear on the home page after approval.');
    } catch (e) { console.error('[RVS review]', e && e.code); say('Could not submit your review. Please try again.'); }
  };
  document.body.appendChild(ov);
}

const DEBUG = /[?&]rvsdebug=1/.test(location.search);
function chip(msg, ok) {
  if (!DEBUG) return;
  let c = document.getElementById('rvsTestiDbg');
  if (!c) { c = document.createElement('div'); c.id = 'rvsTestiDbg'; c.style.cssText = 'margin:8px 0;padding:8px 12px;border-radius:10px;font:700 12px Arial,sans-serif;color:#fff'; const a = document.querySelector('#home .hp-search') || document.querySelector('#home'); a.insertAdjacentElement(a.id === 'home' ? 'afterbegin' : 'afterend', c); }
  c.style.background = ok ? '#0a7a3d' : '#b42318'; c.textContent = 'Reviews: ' + msg;
}

async function build(host) {
  css();
  let list = [];
  try {
    /* COST FIX: approved reviews (100 tak) har student ke har visit par padhe jate the = 100 reads. Ab 3 ghante tak phone me save rehte hain. */
    let cached = null;
    try { const c = JSON.parse(localStorage.getItem('RVS_TESTI_CACHE') || 'null'); if (c && Array.isArray(c.l) && Date.now() - c.t < 3 * 60 * 60 * 1000) cached = c.l; } catch (e) {}
    if (cached) { list = cached.map((x) => Object.assign({}, x, { createdAt: { toMillis: () => x.createdAt || 0 } })); }
    else {
      const F0 = await fb(), F = await import(FS);
      const sn = await F.getDocs(F.query(F.collection(F0.db, 'testimonials'), F.where('status', '==', 'approved'), F.limit(100)));
      sn.forEach((d) => list.push(d.data()));
      try { localStorage.setItem('RVS_TESTI_CACHE', JSON.stringify({ t: Date.now(), l: list.map((x) => Object.assign({}, x, { createdAt: ms(x.createdAt) })) })); } catch (e) {}
    }
    list.sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
    chip(list.length ? 'loaded ' + list.length + ' approved review(s) - banner should show' : 'connected OK but 0 approved reviews found. Approve a review in admin > Reviews.', !!list.length);
  } catch (e) {
    console.warn('[RVS reviews]', e && e.code, e && e.message);
    chip('READ FAILED (' + (e && e.code || 'error') + ')' + (e && e.code === 'permission-denied' ? ' - publish firestore_final.rules in Firebase' : ''), false);
  }
  buildTop(list);
  if (!list.length) { const old = document.getElementById('rvsTesti'); if (old) old.remove(); return; }   /* khali 'Be the first' block home par nahi; review menu se likha jata hai */
  const sec = document.getElementById('rvsTesti') || document.createElement('section');
  sec.id = 'rvsTesti';
  const avg = avgOf(list);
  sec.innerHTML = '<h3>What students say</h3>' +
    (list.length ? '<div class="rvs-t-sub"><span style="color:#d5a642">★</span> <b>' + avg + '</b> average rating • ' + list.length + ' review' + (list.length > 1 ? 's' : '') + '</div><div class="rvs-t-row">' + cardsHtml(list) + '</div>'
                 : '<div class="rvs-t-sub">Be the first to share your experience.</div>') +
    '<button class="rvs-t-btn" type="button">✍ Write a review</button>';
  sec.querySelector('.rvs-t-btn').onclick = openForm;
  if (!sec.parentNode) host.parentNode.insertBefore(sec, host);
}

(async function boot() {
  for (let i = 0; i < 60; i++) {
    const host = document.querySelector('#home .hp-join');
    if (host) { build(host); return; }
    await sleep(500);
  }
})();
window.rvsWriteReview = openForm;
window.rvsTestiRefresh = () => { const h = document.querySelector('#home .hp-join'); if (h) build(h); };
