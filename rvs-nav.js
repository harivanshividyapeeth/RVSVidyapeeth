/* RVS: in-app "Back" button ab history me naya page nahi jodta - pichli screen par seedha wapas jata hai.
   Isse phone ka back button result page par wapas nahi le jata. index.html me kuch badalna nahi padta. */
(function () {
  if (typeof window.show !== 'function') return;
  const orig = window.show;
  const trail = [(history.state && history.state.rvsScreen) || 'home'];   // screens ka raasta; aakhri = abhi wali screen
  window.show = function (id) {
    // agar id wahi screen hai jisse hum aaye the -> naya entry mat jodo, history me ek kadam peeche jao
    if (trail.length >= 2 && trail[trail.length - 2] === id) { history.back(); return; }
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
