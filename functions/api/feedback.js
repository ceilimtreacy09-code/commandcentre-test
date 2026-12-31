// Takes feedback from the box on the demo. Saves it first, then emails it if email is set up, so nothing is lost if an email fails.
// Settings on the Cloudflare project: DB (database wellness-feedback). For email: BREVO_KEY (secret), FEEDBACK_TO (his address), FEEDBACK_FROM (a sender verified in Brevo, if different).
const CAP = { person: 5, day: 150 }; // a day
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const clean = (v, n) => typeof v == 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, n) : '';

export async function onRequestPost({ request: req, env, waitUntil }) {
  if (!env.DB) return json({ error: 'off' }, 503);
  if (req.headers.get('Origin') != new URL(req.url).origin || !/^application\/json/i.test(req.headers.get('Content-Type') || '')) return json({ error: 'bad request' }, 400);
  const raw = await req.text(); if (raw.length > 12000) return json({ error: 'too long' }, 413);
  let b; try { b = JSON.parse(raw); } catch (e) { return json({ error: 'bad request' }, 400); }
  if (!b || typeof b != 'object') return json({ error: 'bad request' }, 400);
  if (clean(b.website, 10) || !(b.ms > 1500)) return json({ ok: true }); // a bot: say thanks, keep nothing
  const f = { good: clean(b.good, 2000), confusing: clean(b.confusing, 2000), use: ['yes', 'maybe', 'no'].includes(b.use) ? b.use : '', name: clean(b.name, 80).replace(/\s+/g, ' '), email: clean(b.email, 160), page: b.page == 'demo' ? 'demo' : 'front page' };
  if (!f.good && !f.confusing && !f.use) return json({ error: 'empty' }, 400);
  if (f.email && !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(f.email)) return json({ error: 'email' }, 400);
  const now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
  // counts per visitor for today only, from a one-way code of their address. The address itself is never stored.
  const who = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + '|' + (req.headers.get('CF-Connecting-IP') || ''))))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
  const hit = (k, max) => env.DB.prepare('INSERT INTO hits (k, n) VALUES (?1, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 WHERE n < ?2 RETURNING n').bind(k, max).first();
  let id;
  try {
    if (!await hit(day + 'p' + who, CAP.person) || !await hit(day + 'all', CAP.day)) return json({ error: 'later' }, 429);
    id = (await env.DB.prepare('INSERT INTO feedback (at, good, confusing, use, name, email, page, sent) VALUES (?, ?, ?, ?, ?, ?, ?, 0) RETURNING id').bind(now, f.good, f.confusing, f.use, f.name, f.email, f.page).first()).id;
  } catch (e) { return json({ error: 'off' }, 503); }
  waitUntil(Promise.all([mail(env, f, id), env.DB.prepare('DELETE FROM hits WHERE k < ?').bind(day).run()]).catch(() => {}));
  return json({ ok: true });
}

async function mail(env, f, id) {
  if (!env.BREVO_KEY || !env.FEEDBACK_TO) return;
  const text = [`Would use or recommend it: ${f.use || 'not answered'}`, `What stood out:\n${f.good || 'not answered'}`, `Confusing, or would change:\n${f.confusing || 'not answered'}`, `From: ${f.name || 'no name given'}${f.email ? ' <' + f.email + '>' : ', no email given'}`, `Sent from the ${f.page}.`].join('\n\n');
  const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'api-key': env.BREVO_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ sender: { name: 'Wellness Centre feedback', email: env.FEEDBACK_FROM || env.FEEDBACK_TO }, to: [{ email: env.FEEDBACK_TO }], ...(f.email ? { replyTo: { email: f.email, ...(f.name ? { name: f.name } : {}) } } : {}), subject: 'Wellness Centre feedback' + (f.name ? ' from ' + f.name : ''), textContent: text }) });
  if (r.ok) await env.DB.prepare('UPDATE feedback SET sent = 1 WHERE id = ?').bind(id).run();
}
export const onRequest = () => json({ error: 'method' }, 405);
