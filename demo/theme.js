/* Light and dark, and the Appearance choices, for the Wellness demo (his ask, 31 Dec 2026).
   Loaded in <head>, before js/look.js, so the page never flashes the wrong one. Only how things look is kept on this device, never an entry. */
window.CCDark = (() => {
  const K = 'cc.site.wdark', H = document.documentElement; let d = false; try { d = localStorage.getItem(K) === '1'; } catch {}
  const paint = () => { H.dataset.theme = d ? 'dark' : 'light'; document.querySelectorAll('.wdk').forEach(b => b.setAttribute('aria-checked', d)); document.querySelector('meta[name=theme-color]')?.setAttribute('content', d ? '#151a16' : '#f4f1e8'); };
  const set = (v, from) => { d = v; try { localStorage.setItem(K, d ? '1' : '0'); } catch {} window.CCLook ? window.CCLook.shade(from) : paint(); };
  document.addEventListener('click', e => { const b = e.target.closest('.wdk'); if (b) set(!d, b); });
  document.addEventListener('DOMContentLoaded', paint); addEventListener('storage', e => { if (e.key === K) { d = e.newValue === '1'; window.CCLook?.shade(); } });
  paint(); return { on: () => d, paint, set };
})();
window.CCAp = (() => {
  const K = 'cc.site.wap', H = document.documentElement;
  const SURF = { frosted: ['Frosted', 84, 'full', 'Soft and see-through'], clear: ['Clear', 78, 'light', 'More of the picture'], calm: ['Calm', 96, 'light', 'Quiet and easy to read'], solid: ['Solid', 100, 'off', 'No see-through at all'] };
  const BLUR = { off: ['Off', 0], light: ['Light', 8], full: ['Full', 22] };
  const TINT = { none: ['None', ''], sage: ['Sage', '#8fae86'], sand: ['Sand', '#d3b27c'], rose: ['Rose', '#d39a9a'], sky: ['Sky', '#8fb0c9'] };
  const DEF = { surf: 'calm', op: 96, blur: 'light', tint: 'none', dim: 10, big: 0, calm: 0, soft: 0, font: 'geist', bg: 'default' };
  const clean = o => { const n = (v, a, b, d) => Number.isFinite(+v) && v !== null ? Math.min(b, Math.max(a, +v)) : d, own = (m, v, d) => typeof v === 'string' && Object.hasOwn(m, v) ? v : d, word = (v, d) => typeof v === 'string' && /^[a-z]{1,12}$/.test(v) && v !== 'photo' ? v : d;
    return { surf: o.surf === 'own' ? 'own' : own(SURF, o.surf, DEF.surf), op: n(o.op, 76, 100, DEF.op), blur: own(BLUR, o.blur, DEF.blur), tint: own(TINT, o.tint, DEF.tint), dim: n(o.dim, 0, 90, DEF.dim), big: o.big ? 1 : 0, calm: o.calm ? 1 : 0, soft: n(o.soft, 0, 2, 0) | 0, font: word(o.font, DEF.font), bg: word(o.bg, DEF.bg) }; };
  let p = { ...DEF };
  try { const s = localStorage.getItem(K); if (s) p = clean(JSON.parse(s) || {}); else if (localStorage.getItem('cc.site.wlook') === 'glass') p = { ...DEF, surf: 'frosted', op: 84, blur: 'full' }; } catch {}
  const can = CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'), less = matchMedia('(prefers-reduced-transparency:reduce)');
  const paint = () => { const s = H.style, solid = less.matches, op = solid ? 100 : can && p.blur !== 'off' ? p.op : Math.max(p.op, p.surf === 'solid' ? 100 : 86);   // without blur behind it, glass is kept thicker so words stay readable
    H.dataset.ap = p.surf; H.dataset.wtinted = p.tint; s.setProperty('--wopp', op + '%'); s.setProperty('--wrail', Math.max(op, 84) + '%'); s.setProperty('--blur', (solid ? 0 : BLUR[p.blur][1]) + 'px'); s.setProperty('--wdim', p.dim / 100); s.setProperty('--wtc', TINT[p.tint][1] || 'transparent');
    H.classList.toggle('bigtext', !!p.big); H.classList.toggle('calm', !!p.calm); H.dataset.soft = p.soft; };
  if (/\/app(\.html)?$/.test(location.pathname) && p.bg !== 'default') H.dataset.wbg = p.bg;   // a plain colour: no picture is fetched first
  const save = () => { try { localStorage.setItem(K, JSON.stringify(p)); } catch {} };
  const set = o => { p = clean({ ...p, ...o }); save(); paint(); };
  less.addEventListener?.('change', paint); addEventListener('storage', e => { if (e.key === K && e.newValue) try { p = clean(JSON.parse(e.newValue)); paint(); } catch {} });
  paint(); return { get: () => ({ ...p }), set, reset: () => set(DEF), SURF, BLUR, TINT };
})();
