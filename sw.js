/* RVS Vidyapeeth service worker.
   Network first: students always get the latest version when online.
   If the internet is slow or off, the last saved copy opens instead (app shell, CSS, JS, tests already opened once).
   Only this website's own files are saved; Firebase, YouTube and Google requests are never touched. */
const CACHE = 'rvs-v20270101c';
const OFFLINE = 'rvs-offline-v1';   // js/15-offline.js ka download; naye version par bhi nahi hatta
const SHELL = ["./", "index.html", "css/app.css?v=20261226c", "data/vocab-quiz.js?v=20261226a", "js/01-keymap.js?v=20261226a", "js/02-kbchart.js?v=20261226a", "js/03-tuition.js?v=20261226a", "js/04-guard.js?v=20261226a", "js/05-core.js?v=20261226a", "js/06-home.js?v=20270101a", "js/07-login.js?v=20261226a", "js/08-motion.js?v=20261228a", "js/09-profile.js?v=20261226a", "js/10-typing.js?v=20261226a", "js/11-firebase-init.js?v=20261226a", "js/12-firebase-auth.js?v=20270101c", "js/13-daily.js?v=20270101c", "js/14-speed.js?v=20270101b", "js/15-offline.js?v=20270101c", "pwa-init.js", "mock-loader.js", "cms-loader.js", "rvs-tabs.js", "rvs-nav.js", "rvs-sync.js", "rvs-testi.js", "rvs-planner.js", "rvs-pause.js", "rvs-rank.js", "assets/logo.webp", "manifest.json", "favicon.png", "icon-192.png"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== OFFLINE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.href.startsWith('https://www.gstatic.com/firebasejs/')) {          // Firebase ki version wali files: offline download me hon to wahin se
    e.respondWith(caches.has(OFFLINE).then((y) => (y ? caches.open(OFFLINE).then((c) => c.match(url.href, { ignoreVary: true })) : null)).catch(() => null).then((hit) => hit || fetch(req)));
    return;
  }
  if (url.origin !== self.location.origin) return;            // Firebase / YouTube / fonts: browser handles them
  if (url.pathname.endsWith('/admin.html')) return;           // admin always live
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic' && !req.headers.has('range')) cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: req.mode !== 'navigate' ? false : true });
      if (hit) return hit;
      const off = (await caches.has(OFFLINE)) ? await caches.open(OFFLINE) : null;
      const saved = off && await (await off.match(req, { ignoreVary: true }) || await off.match(req, { ignoreSearch: true, ignoreVary: true }));
      if (saved) return saved;
      if (req.mode === 'navigate') { const home = await cache.match('index.html') || await cache.match('./'); if (home) return home; const h2 = off && await off.match('index.html'); if (h2) return h2; }
      throw err;
    }
  })());
});
