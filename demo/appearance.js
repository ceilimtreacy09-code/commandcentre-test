/* ================= Appearance (his brief, 31 Dec 2026) =================
   demo/build.mjs puts this inside js/app.js. Opened from the card in Settings. Three groups, one at a time.
   Everything changes at once, with nothing to save. The choices live in CCAp (demo/theme.js). */
let APWAS = null;
const apSeed = () => { const p = CCAp.get(); W.big = !!p.big; W.calm = !!p.calm; W.soft = p.soft; W.cust.font = WFONTS[p.font] ? p.font : 'geist'; if (W.cust.bg !== 'photo') W.cust.bg = WBGS[p.bg] ? p.bg : 'default'; };
const apKeep = () => CCAp.set({ big: W.big, calm: W.calm, soft: W.soft || 0, font: W.cust.font || 'geist', bg: W.cust.bg || 'default' });
function appearanceView() {
  const p = CCAp.get(), t = OPEN.apt || 'wall', plain = Object.entries(WBGS).filter(([k]) => k !== 'default');
  const seg = (key, L, now, label) => `<div class="apseg" role="group" aria-label="${label}">${L.map(([v, l]) => `<button type="button" data-ap-${key}="${v}" aria-pressed="${String(v) === String(now)}">${l}</button>`).join('')}</div>`;
  const wall = () => `<section class="apg" aria-labelledby="apH"><h2 id="apH">Wallpaper</h2><div class="apwall" role="group" aria-label="Pictures">${CCLook.pics.map(([s, n]) => `<button type="button" data-ap-wall="${s}" aria-pressed="false"><img src="images/backgrounds/${s}-t.webp" width="420" height="236" loading="lazy" alt=""><span>${n}</span></button>`).join('')}</div>
      <h3>Background dim</h3><p class="sub">Fades the picture so words stand out.</p>${pill({ id: 'apDim', min: 0, max: 90, step: 5, value: p.dim, fmt: v => `${v}<small>%</small>`, label: 'Dim', ticks: ['Clear', '', 'Faint'] })}
      <h3>Plain colour</h3><p class="sub">No picture, just a calm colour.</p><div class="apsw" role="group" aria-label="Plain colour">${plain.map(([k, b]) => `<button type="button" data-ap-plain="${k}" aria-pressed="false"><i style="background:${b[1]}"></i>${b[0]}</button>`).join('')}</div>
      <h3>Your picture</h3><p class="sub">${window.demoStore ? 'Stays on this device. In the demo it’s gone when you refresh.' : 'Stays on this device. It isn’t in Export.'}</p><input type="file" id="wbgFile" accept="image/*" hidden><div class="apbtn"><button type="button" class="btn line" data-ap-photo>${W.cust.bg === 'photo' ? 'Change picture' : 'Choose a picture'}</button>${W.cust.bg === 'photo' ? '<button type="button" class="linkbtn" data-ap-nophoto>Remove it</button>' : ''}</div></section>`;
  const glass = () => `<section class="apg" aria-labelledby="apH"><h2 id="apH">Glass</h2><h3>Style</h3><div class="apsurf" role="group" aria-label="Style">${Object.entries(CCAp.SURF).map(([k, s]) => `<button type="button" data-ap-surf="${k}" aria-pressed="${p.surf === k}"><i class="aps-${k}" aria-hidden="true"></i><span><b>${s[0]}</b><small>${s[3]}</small></span></button>`).join('')}</div>
      <h3>Blur</h3>${seg('blur', Object.entries(CCAp.BLUR).map(([k, b]) => [k, b[0]]), p.blur, 'Blur')}
      <h3>Panel strength</h3><p class="sub">Lower shows more of the picture.</p>${pill({ id: 'apOp', min: 76, max: 100, step: 2, value: p.op, fmt: v => `${v}<small>%</small>`, label: 'Strength', ticks: ['Lighter', '', 'Solid'] })}
      <h3>Panel tint</h3><div class="apsw" role="group" aria-label="Panel tint">${Object.entries(CCAp.TINT).map(([k, c]) => `<button type="button" data-ap-tint="${k}" aria-pressed="${p.tint === k}"><i style="background:${c[1] || 'var(--wpan)'}"></i>${c[0]}</button>`).join('')}</div></section>`;
  const comfort = () => `<section class="apg" aria-labelledby="apH"><h2 id="apH">Comfort</h2><h3>Light or dark</h3>${seg('dark', [[0, 'Light'], [1, 'Dark']], CCDark.on() ? 1 : 0, 'Light or dark')}
      <h3>Text size</h3>${seg('big', [[0, 'Normal'], [1, 'Larger']], W.big ? 1 : 0, 'Text size')}
      <h3>Letters</h3><div class="apseg wrap" role="group" aria-label="Letters">${Object.entries(WFONTS).map(([k, f]) => `<button type="button" data-ap-font="${k}" aria-pressed="${(W.cust.font || 'geist') === k}" style="font-family:${f[1]}">${f[0]}</button>`).join('')}</div>
      <h3>Movement</h3><p class="sub">Reduced stops the slides and fades. It’s always off if your device asks for less.</p>${seg('calm', [[0, 'Gentle'], [1, 'Reduced']], W.calm ? 1 : 0, 'Movement')}
      <h3>Screen brightness</h3>${seg('soft', [[0, 'Normal'], [1, 'Softer'], [2, 'Softest']], W.soft || 0, 'Screen brightness')}</section>`;
  return `<div class="appage"><div class="appv" aria-hidden="true"><div class="appw"></div><div class="appc"><b>Take your time.</b><small>This is how your pages look.</small><span>Log energy</span></div></div>
    <div class="aptabs" role="group" aria-label="Appearance groups">${[['wall', 'Wallpaper', 'image'], ['glass', 'Glass', 'square-half'], ['comfort', 'Comfort', 'hand-heart']].map(([k, l, i]) => `<button type="button" data-ap-tab="${k}" aria-pressed="${t === k}"><i class="ph-light ph-${i}" aria-hidden="true"></i>${l}</button>`).join('')}</div>
    ${t === 'glass' ? glass() : t === 'comfort' ? comfort() : wall()}
    <div class="apfoot"><p class="sub">Changes save by themselves on this device. Only how it looks is kept, never your entries.</p><div class="apbtn"><button type="button" class="btn line" data-ap-reset>Reset to defaults</button>${APWAS ? '<button type="button" class="linkbtn" data-ap-undo>Undo reset</button>' : ''}</div></div></div>`;
}
const apMark = () => { const bg = W.cust.bg || 'default', p = CCAp.get(), m = (k, v) => $$(`#panel [data-ap-${k}]`).forEach(b => b.setAttribute('aria-pressed', b.getAttribute(`data-ap-${k}`) === String(v)));
  m('wall', bg === 'default' ? CCLook.pic() : ''); m('plain', bg); m('surf', p.surf); m('blur', p.blur); m('tint', p.tint); m('dark', CCDark.on() ? 1 : 0); m('big', W.big ? 1 : 0); m('font', W.cust.font || 'geist'); m('calm', W.calm ? 1 : 0); m('soft', W.soft || 0); };
const apLook = () => { apKeep(); applyLook(); applyComfort(); save(); CCLook.refresh(); apMark(); };
function appearanceWire() {
  const f = v => `${v}<small>%</small>`;
  wirePill('apDim', f, v => CCAp.set({ dim: v })); wirePill('apOp', f, v => { CCAp.set({ op: v, surf: 'own' }); apMark(); }); apMark();
  const F = $('#wbgFile'); if (F) F.onchange = async e => { const x = e.target.files[0]; if (!x) return; if (!x.type.startsWith('image/')) return toast('That isn’t a picture');
    try { await bgPut(await shrinkImage(x)); W.cust.bg = 'photo'; document.documentElement.dataset.wbg = 'photo'; applyLook(); save(); CCLook.wall(''); renderPanel(); toast('Your picture is on'); } catch { toast('Couldn’t use that picture. Try another one.'); } };
}
document.addEventListener('click', async e => {
  const b = e.target.closest('#panel .appage button'); if (!b) return; const g = k => b.getAttribute('data-ap-' + k); let v;
  if ((v = g('tab')) !== null) { OPEN.apt = v; renderPanel(); $(`[data-ap-tab="${v}"]`)?.focus({ preventScroll: true }); return; }
  if ((v = g('wall')) !== null) { W.cust.bg = 'default'; apKeep(); applyLook(); save(); CCLook.wall(v, b); return apMark(); }
  if ((v = g('plain')) !== null) { W.cust.bg = v; apKeep(); applyLook(); save(); CCLook.wall('', b); return apMark(); }
  if (b.hasAttribute('data-ap-photo')) return $('#wbgFile').click();
  if (b.hasAttribute('data-ap-nophoto')) { await bgDel(); W.cust.bg = 'default'; applyLook(); CCLook.wall('garden-window'); apLook(); renderPanel(); $('[data-ap-photo]')?.focus({ preventScroll: true }); return; }
  if ((v = g('surf')) !== null) { const s = CCAp.SURF[v]; CCAp.set({ surf: v, op: s[1], blur: s[2] }); renderPanel(); $(`[data-ap-surf="${v}"]`)?.focus({ preventScroll: true }); return; }
  if ((v = g('blur')) !== null) { const s = CCAp.SURF[CCAp.get().surf]; CCAp.set({ blur: v, ...(s && s[2] !== v ? { surf: 'own' } : {}) }); return apMark(); }
  if ((v = g('tint')) !== null) { CCAp.set({ tint: v }); return apMark(); }
  if ((v = g('dark')) !== null) { CCDark.set(v === '1', b); return apMark(); }
  if ((v = g('big')) !== null) { W.big = v === '1'; return apLook(); }
  if ((v = g('font')) !== null) { W.cust.font = v; return apLook(); }
  if ((v = g('calm')) !== null) { W.calm = v === '1'; return apLook(); }
  if ((v = g('soft')) !== null) { W.soft = +v; return apLook(); }
  const back = (p, dark, pic) => { CCAp.set(p); W.cust.bg = p.bg; apSeed(); applyLook(); applyComfort(); save(); CCLook.wall(p.bg === 'default' ? pic || 'garden-window' : ''); if (CCDark.on() !== dark) CCDark.set(dark); renderPanel(); };
  if (b.hasAttribute('data-ap-reset')) { APWAS = [CCAp.get(), CCDark.on(), CCLook.pic()]; CCAp.reset(); back(CCAp.get(), false, 'garden-window'); $('[data-ap-undo]')?.focus({ preventScroll: true }); return toast('Back to how it started'); }
  if (b.hasAttribute('data-ap-undo') && APWAS) { const w = APWAS; APWAS = null; back(w[0], w[1], w[2]); $('[data-ap-reset]')?.focus({ preventScroll: true }); return toast('Your choices are back'); }
});
addEventListener('ccdark', () => { if ($('#panel .appage')) apMark(); });
