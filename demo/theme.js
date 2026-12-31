/* Light and dark for the Wellness demo (his ask, 31 Dec 2026). Loaded in <head>, before js/look.js, so the page never flashes the wrong one.
   Starts light. The choice is kept on this device. js/look.js and js/app.js ask CCDark.on(). */
window.CCDark = (() => {
  const K = 'cc.site.wdark', H = document.documentElement; let d = false; try { d = localStorage.getItem(K) === '1'; } catch {}
  const paint = () => { H.dataset.theme = d ? 'dark' : 'light'; document.querySelectorAll('.wdk').forEach(b => b.setAttribute('aria-checked', d)); document.querySelector('meta[name=theme-color]')?.setAttribute('content', d ? '#151a16' : '#f4f1e8'); };
  const set = (v, from) => { d = v; try { localStorage.setItem(K, d ? '1' : '0'); } catch {} window.CCLook ? window.CCLook.shade(from) : paint(); };
  document.addEventListener('click', e => { const b = e.target.closest('.wdk'); if (b) set(!d, b); });
  document.addEventListener('DOMContentLoaded', paint); addEventListener('storage', e => { if (e.key === K) { d = e.newValue === '1'; window.CCLook?.shade(); } });
  paint(); return { on: () => d, paint };
})();
