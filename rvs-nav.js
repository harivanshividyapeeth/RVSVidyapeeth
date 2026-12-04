/* RVS: in-app buttons (Back / Home / breadcrumb) ab history me naye page nahi jodte.
   Kisi bhi pichli screen par jane par history utne kadam peeche chali jati hai, isliye phone ka back button
   un folders me wapas nahi le jata jo pehle hi chhod diye. index.html me kuch badalna nahi padta. */
(function () {
  if (typeof window.show !== 'function') return;
  const orig = window.show;
  const trail = [(history.state && history.state.rvsScreen) || 'home'];   // screens ka raasta; aakhri = abhi wali screen
  window.show = function (id) {
    if (!window.__rvsMockActive && !window.__rvsVocabActive) {
      const i = trail.lastIndexOf(id);
      if (i >= 0 && i < trail.length - 1) { history.go(-(trail.length - 1 - i)); return; }   // pichli screen: sab beech ki entries hata do
    }
    trail.push(id);
    return orig.apply(this, arguments);
  };
  window.addEventListener('popstate', function (e) {
    if (window.__rvsMockActive || window.__rvsVocabActive) return;       // test chalte waqt site apna guard sambhalti hai
    const id = (e.state && e.state.rvsScreen) || 'home';
    const i = trail.lastIndexOf(id);
    if (i >= 0) trail.length = i + 1; else { trail.length = 0; trail.push(id); }
  });
})();
