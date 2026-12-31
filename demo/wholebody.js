/* ================= Everywhere / whole body (his ask, 31 Dec 2026) =================
   demo/build.mjs puts this inside js/app.js. One tap fills "where" with the whole body, front and back. It is saved as areas: ['whole'],
   the value the list already used, so older entries, Export, Restore and the GP summary all understand it. It says where, never which symptom or why. */
let FPREV = [];   // areas picked before Everywhere, so they can come back
const wholeOn = () => !!OPEN.flare && OPEN.flare.areas.includes(WHOLE);
const wholeBtn = place => { const on = wholeOn(), n = on ? FPREV.length : 0, away = place === 'onhome' || place === 'inflare';
  return `<div class="wball ${place}"><button type="button" class="wbbtn" data-fwhole="${place}" aria-pressed="${on}"><i class="ph-light ph-${on ? 'check-circle' : 'person'}" aria-hidden="true"></i><span><b>${on ? 'Whole body selected' : away ? 'Everywhere hurts' : 'Everywhere'}</b><small>${on ? 'Front and back. Tap to clear.' : away ? 'Log a whole-body flare-up' : 'Whole body, front and back'}</small></span></button>${n ? `<button type="button" class="wbback" data-fwback="${place}">Go back to my ${n} area${n > 1 ? 's' : ''}</button>` : ''}</div>`; };
function wholeSet(on) { const f = OPEN.flare; if (on) { FPREV = f.areas.filter(a => a !== WHOLE); f.areas = [WHOLE]; } else f.areas = []; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fwhole],[data-fwback]'); if (!b) return; if (!W.enabled) return toast('Turn on Wellbeing first');
  const back = b.hasAttribute('data-fwback'), place = b.dataset.fwhole ?? b.dataset.fwback;
  if (!OPEN.flare) { openFlare({ ...freshFlare(), areas: [WHOLE] }); toast('Whole body selected'); return $('#panel [data-fwhole]')?.focus({ preventScroll: true }); }
  if (back) { OPEN.flare.areas = [...FPREV]; FPREV = []; } else wholeSet(!wholeOn());
  renderStage(); reflow(); ($(`.wball.${place} [data-fwhole]`) || $('[data-fwhole]'))?.focus({ preventScroll: true });
});
