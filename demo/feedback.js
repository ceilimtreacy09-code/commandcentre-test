/* The feedback box. Sends only what the person types here. It never reads anything from the demo. */
(() => {
  const T0 = Date.now(), spot = document.querySelector('.top .foot') || document.getElementById('looks'), app = !!spot;
  const bar = document.createElement('div'); bar.className = 'fbk';
  bar.innerHTML = '<span>Demo with made-up entries</span><button type="button">Give feedback</button>'; document.body.append(bar);
  if (spot) { document.documentElement.classList.add('indemo'); const b = document.createElement('button'); b.type = 'button'; b.className = 'fbt'; b.dataset.feedback = ''; b.textContent = 'Give feedback'; spot.prepend(b); const nudge = () => dispatchEvent(new Event('resize')); nudge(); document.fonts?.ready.then(nudge); setTimeout(nudge, 1400); }
  let d;
  const form = `<h2 id="fbT">What do you think?</h2><p>Answer as much or as little as you like. Please leave out anything private.</p>
    <form novalidate><label>What stood out?<textarea name="good" maxlength="2000"></textarea></label><label>What was confusing, or what would you change?<textarea name="confusing" maxlength="2000"></textarea></label>
    <fieldset><legend>Would you use it, or recommend it?</legend><div class="opt">${[['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'No']].map(o => `<label><input type="radio" name="use" value="${o[0]}"><span>${o[1]}</span></label>`).join('')}</div></fieldset>
    <div class="two"><label>Your name <small>optional</small><input type="text" name="name" maxlength="80" autocomplete="name"></label><label>Email <small>if you’d like a reply</small><input type="email" name="email" maxlength="160" autocomplete="email"></label></div>
    <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    <p class="err" role="alert"></p><div class="act"><button type="button" data-x>Close</button><button class="go">Send feedback</button></div>
    <p style="margin:0;font-size:14px">This goes only to the person who built the Command Centre. Your name and email are used to reply to you and nothing else.</p></form>`;
  function open() {
    if (!d) { d = document.createElement('dialog'); d.className = 'fbd'; d.setAttribute('aria-labelledby', 'fbT'); d.innerHTML = form; document.body.append(d);
      d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); });
      d.addEventListener('keydown', e => e.stopPropagation());   // the demo has its own keyboard shortcuts
      d.addEventListener('submit', send); }
    else if (d.dataset.done) { d.innerHTML = form; delete d.dataset.done; }
    d.showModal();
  }
  async function send(e) {
    e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), er = f.querySelector('.err'), go = f.querySelector('.go'); er.textContent = '';
    if (!v.good.trim() && !v.confusing.trim() && !v.use) { er.textContent = 'Answer at least one question first.'; return f.good.focus(); }
    if (v.email && !f.email.checkValidity()) { er.textContent = 'That email doesn’t look right.'; return f.email.focus(); }
    go.disabled = true; go.textContent = 'Sending…';
    try {
      const r = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, use: v.use || '', page: app ? 'demo' : 'front page', ms: Date.now() - T0 }) });
      if (!r.ok) throw r.status;
      d.dataset.done = 1; d.innerHTML = '<h2 id="fbT">Thank you.</h2><p>Your feedback has been sent.</p><div class="act" style="margin-top:24px"><button type="button" class="go" data-x>Close</button></div>'; d.querySelector('button').focus();
    } catch (x) { go.disabled = false; go.textContent = 'Send feedback'; er.textContent = x === 429 ? 'A lot of feedback has come in just now. Please try again later.' : 'That didn’t send. Your answers are still here, so please try again.'; }
  }
  document.addEventListener('click', e => { if (e.target.closest('.fbk button,[data-feedback]')) { e.preventDefault(); open(); } });
})();
