/* ================= Laundry Day (his brief and reference, 31 Dec 2026) =================
   demo/build.mjs puts this inside js/app.js. The queue lives in W.laundry, so it is saved, exported and
   deleted with the other Wellness records (in the demo: memory only). No names, ages or health details. */
const LTYPES = ['Wet bedding', 'Wet clothes', 'Everyday clothes', 'Towels', 'Other laundry'], LSTAGE = ['waiting', 'washing', 'drying', 'done'];
const LDEF = () => ({ loads: [], energy: 'steady', target: 2, seq: 0 });
const LDAY = (n = 0) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return dk(d); };
const LEXAMPLE = () => ({ ...LDEF(), seq: 4, loads: [['Wet bedding', 1], ['Wet clothes', 1], ['Everyday clothes', 0], ['Towels', 0]].map(([name, u], i) => ({ id: i + 1, name, urgent: !!u, date: LDAY(), stage: 'waiting' })) });
let LEX = window.demoStore ? LEXAMPLE() : null, LUNDO = null, LSEEN = LDAY();   // LEX = the made-up example, kept apart from the person's own list
function laundry() {
  if (LEX) return LEX;
  const l = isObj(W.laundry) ? W.laundry : LDEF(), day = /^\d{4}-\d\d-\d\d$/;
  l.loads = (Array.isArray(l.loads) ? l.loads : []).filter(x => isObj(x) && Number.isInteger(x.id) && LTYPES.includes(x.name) && LSTAGE.includes(x.stage) && day.test(x.date) && (x.stage !== 'done' || x.done === LDAY()));   // finished loads are only kept for today's count
  l.seq = Math.max(0, ...l.loads.map(x => x.id)); if (!['low', 'steady', 'good'].includes(l.energy)) l.energy = 'steady'; if (![0, 1, 2, 3, 4, 5].includes(l.target)) l.target = 2;
  return W.laundry = l;
}
const lRank = x => x.stage === 'drying' ? 0 : x.stage === 'washing' ? 1 : x.urgent ? 2 : 3;
const lQueue = () => laundry().loads.filter(x => x.stage !== 'done' && (x.date <= LDAY() || x.urgent || x.stage !== 'waiting')).sort((a, b) => lRank(a) - lRank(b) || a.id - b.id);
const lNext = x => !x ? null : x.stage === 'drying' ? ['done', 'Dry and put away', `Dry the ${x.name.toLowerCase()}`, 'Tap when it’s dry and put away.'] : x.stage === 'washing' ? ['dry', 'Wash finished', 'Finish the wash that’s on', `${x.name} in the machine. Tap when it’s ready to dry.`]
  : ['start', 'Start this wash', `Wash the ${x.name.toLowerCase()}`, x.urgent ? 'This one needs doing today.' : 'If today is too much, this can wait.'];
const lLine = () => { const x = lQueue()[0]; return (LEX ? 'Example: ' : '') + (x ? lNext(x)[2].toLowerCase() : 'one load at a time'); };
function laundryView() {
  const l = laundry(), q = lQueue(), now = q[0], nx = lNext(now), busy = l.loads.some(x => x.stage === 'washing'), later = l.loads.filter(x => x.stage === 'waiting' && !q.includes(x)), done = l.loads.filter(x => x.stage === 'done').length;
  const b = (a, id, t, name, cls = 'btn line') => `<button type="button" class="${cls}" data-la="${a}" data-lid="${id}" aria-label="${t}: ${name}">${t}</button>`;
  const item = x => `<li class="lrow"><span class="lname"><b>${x.name}</b><small class="${x.urgent && x.stage === 'waiting' ? 'lu' : ''}">${x.stage === 'washing' ? 'Washing' : x.stage === 'drying' ? 'Drying' : x.urgent ? 'Needs doing today' : 'Can wait'}</small></span><span class="lact">${x.stage !== 'waiting' ? b(lNext(x)[0], x.id, lNext(x)[1], x.name)
    : (busy ? '' : b('start', x.id, 'Start', x.name)) + (x.urgent ? '' : b('later', x.id, 'Tomorrow', x.name)) + b('remove', x.id, 'Remove', x.name, 'linkbtn')}</span></li>`;
  const rest = q.slice(1), n = rest.length + later.length;
  const lists = `${rest.length ? `<h2>After that</h2>${busy ? '<p class="sub">One wash at a time. The next can start when this one is out.</p>' : ''}<ul class="llist">${rest.map(item).join('')}</ul>` : ''}
    ${later.length ? `<h2>Saved for later</h2><ul class="llist">${later.map(x => `<li class="lrow"><span class="lname"><b>${x.name}</b><small>Comes back ${x.date === LDAY(1) ? 'tomorrow' : shortDate(x.date)}</small></span><span class="lact">${b('today', x.id, 'Do today', x.name)}</span></li>`).join('')}</ul>` : ''}`;
  const add = `<form class="ladd" data-lform><h2>Add a load</h2><label>What needs washing?<select class="field" name="type">${LTYPES.map(t => `<option>${t}</option>`).join('')}</select></label>
      <label>When?<select class="field" name="when"><option value="1">Needs doing today</option><option value="0">Can wait</option></select></label><button class="btn">Add load</button></form>`;
  const pace = `<div class="lpace"><h2>How much energy today?</h2><div class="lseg" role="group" aria-label="Energy today">${[['low', 'Low'], ['steady', 'Okay'], ['good', 'Good']].map(([k, t]) => `<button type="button" data-lenergy="${k}" aria-pressed="${l.energy === k}">${t}</button>`).join('')}</div>
      <label>Loads I’d like to do<select class="field" data-ltarget>${[1, 2, 3, 4, 5, 0].map(v => `<option value="${v}" ${l.target === v ? 'selected' : ''}>${v ? `${v} load${v > 1 ? 's' : ''}` : 'No target'}</option>`).join('')}</select></label>
      <p class="sub">${l.target && done >= l.target ? 'That’s what you wanted to do today. Anything that can wait, can wait.' : l.energy === 'low' ? 'Keep it small. Do what needs doing today and leave the rest.' : 'A guide, not a rule. Change it any time.'}</p></div>`;
  const quiet = W.flare || l.energy === 'low';
  return `${LEX ? '<div class="lex"><span><b>Example loads</b>, made up.</span><button type="button" class="linkbtn" data-lex="0">Start my own list</button></div>' : ''}
    <section class="lnext" aria-labelledby="lNextT"><div><p class="sub">Next useful step</p><h2 id="lNextT" tabindex="-1">${nx ? nx[2] : done ? 'All done. Take a breather.' : 'Nothing waiting.'}</h2><p>${nx ? nx[3] : 'Add a load whenever you need to.'}</p></div>
      ${nx ? `<div class="lgo"><button type="button" class="btn" data-la="${nx[0]}" data-lid="${now.id}">${nx[1]}</button>${now.stage === 'waiting' ? (now.urgent ? '' : b('later', now.id, 'Tomorrow', now.name)) + b('remove', now.id, 'Remove', now.name, 'linkbtn') : ''}</div>` : ''}</section>
    <p class="ldone"><span>${done ? `${done} load${done > 1 ? 's' : ''} finished today.` : ''}</span>${LUNDO ? '<button type="button" class="linkbtn" data-lundo>Undo</button>' : ''}</p>
    ${quiet && n ? `<details class="lrest" ${OPEN.lrest ? 'open' : ''}><summary>${n} other load${n > 1 ? 's' : ''}, when you’re ready</summary>${lists}</details>` : `<div>${lists}</div>`}
    ${W.flare ? `<details class="lrest" ${OPEN.lmore ? 'open' : ''} data-lm><summary>Add a load or change today’s pace</summary><div class="lcols">${add}${pace}</div></details>` : `<div class="lcols">${add}${pace}</div>`}
    <p class="sub lfoot">${LEX ? 'Nothing here is saved.' : window.demoStore ? 'This is a demo, so your list is gone when you refresh.' : 'Saved on this device only, with your other Wellness records.'} ${LEX ? '' : '<button type="button" class="linkbtn" data-lex="1">See an example</button>'}</p>`;
}
function lDone(msg, focus = '#lNextT') { LEX ? toast(msg) : commit(msg); renderPanel(); if (focus) $(focus)?.focus({ preventScroll: true }); }
document.addEventListener('click', e => {
  const q = s => e.target.closest(`#panel [${s}]`), l = () => laundry(), keep = () => { LUNDO = JSON.stringify(l().loads); }; let x;
  if (x = q('data-la')) {
    const a = x.dataset.la, o = l().loads.find(y => y.id === +x.dataset.lid); if (!o) return renderPanel();
    if (a === 'start' && l().loads.some(y => y.stage === 'washing')) return toast('One wash at a time. Finish the one that’s on.');
    keep();
    const did = a === 'start' && o.stage === 'waiting' ? (o.stage = 'washing', 'Wash started') : a === 'dry' && o.stage === 'washing' ? (o.stage = 'drying', 'Ready to dry') : a === 'done' && o.stage === 'drying' ? (o.stage = 'done', o.done = LDAY(), 'Load finished')
      : a === 'later' && o.stage === 'waiting' && !o.urgent ? (o.date = LDAY(1), 'Moved to tomorrow') : a === 'today' ? (o.date = LDAY(), 'Back in today’s list') : a === 'remove' && o.stage === 'waiting' ? (l().loads = l().loads.filter(y => y !== o), 'Load removed') : '';
    return did ? lDone(did) : renderPanel();
  }
  if (q('data-lundo') && LUNDO) { l().loads = JSON.parse(LUNDO); LUNDO = null; return lDone('Undone'); }
  if (x = q('data-lenergy')) { l().energy = x.dataset.lenergy; return lDone('Noted', `[data-lenergy="${x.dataset.lenergy}"]`); }
  if (x = q('data-lex')) { LEX = x.dataset.lex === '1' ? LEXAMPLE() : null; LUNDO = null; renderPanel(); renderStage(); $('#lNextT')?.focus({ preventScroll: true }); }
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-lform]'); if (!f) return; e.preventDefault(); const l = laundry(), name = LTYPES.includes(f.type.value) ? f.type.value : 'Other laundry'; LUNDO = JSON.stringify(l.loads); l.loads.push({ id: ++l.seq, name, urgent: f.when.value === '1', date: LDAY(), stage: 'waiting' }); lDone('Load added', '[data-lform] select'); });
document.addEventListener('change', e => { if (e.target.matches('[data-lform] [name=type]')) e.target.form.when.value = e.target.value.startsWith('Wet') ? '1' : '0'; if (e.target.matches('[data-ltarget]')) { laundry().target = +e.target.value; lDone('Noted', '[data-ltarget]'); } });
document.addEventListener('toggle', e => { if (e.target.matches?.('.lrest')) OPEN[e.target.hasAttribute('data-lm') ? 'lmore' : 'lrest'] = e.target.open; }, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden && LSEEN !== LDAY()) { LSEEN = LDAY(); LUNDO = null; if (TAB.well === 'laundry' && WELL()) renderPanel(); } });   // a new day: loads moved to tomorrow come back
