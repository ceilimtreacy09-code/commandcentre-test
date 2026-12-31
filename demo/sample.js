/* The demo's records: made up, kept in memory only, gone on refresh. js/app.js uses this in place of the browser's storage. */
window.CC_ACCESS = 'wellness';
window.demoStore = (() => {
  const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const at = (n, h) => new Date(day(n) + 'T' + h + ':00').toISOString();
  const F = (n, time, areas, pain, energy, harder, tags, what, helped) => ({ id: 'f' + n, date: day(n), time, approx: '', areas, pain, energy, harder, tags, what, helped, loggedAt: at(n, time) });
  const mood = {}, days = {}, taken = {}, water = {}, sleep = {}, spoons = {};
  [2, 1, 2, 3, 3, 1, 2, 2, 3, 3, 1, 2, 3, 2, 2, 1, 3, 3, 2, 1, 2, 3, 1, 2, 3, 3, 1, 2].forEach((m, i) => { const n = i + 1, k = day(n); mood[k] = m; if (i % 6 == 4) return; // some days are left empty, the way real ones are
    days[k] = { pain: [0, 7, 5, 3][m], fatigue: [0, 8, 5, 3][m], fog: [0, 6, 4, 2][m], stiff: [0, 6, 5, 3][m], sleepq: [0, 3, 5, 7][m], stress: [0, 7, 4, 3][m] }; taken[k] = i % 5 ? ['m1', 'm2'] : ['m1']; water[k] = m > 1 ? [250, 500, 250, 250] : [250, 250]; sleep[k] = { h: [0, 5.5, 6.5, 7.5][m] };
    spoons[k] = { avail: 10, acts: [{ id: 'a' + n, name: ['', 'Shower', 'Food shop', 'Lunch with family'][m], cost: [0, 3, 5, 4][m], done: true }], rests: [] }; });
  taken[day(0)] = ['m1']; water[day(0)] = [250, 250];
  spoons[day(0)] = { avail: 10, acts: [{ id: 'a1', name: 'Shower and get dressed', cost: 2, done: true }, { id: 'a2', name: 'Short walk', cost: 3, done: false }, { id: 'a3', name: 'Cook dinner', cost: 3, done: false }], rests: [] };
  const state = { mode: 'wellness', chosen: true, csimple: true, sleep, workouts: [],
    journal: { [day(1)]: { text: 'Slower morning. Sat in the garden with tea and felt better for it.', well: 'Asked for help with the shopping.' }, [day(4)]: { text: 'A good day. Met a friend for an hour and stopped before I was tired.', well: 'Stopped in time.' } },
    well: { enabled: true, consentAt: at(20, '10:00'), introSeen: true, flareDays: [day(2), day(6), day(16), day(23)], simple: true, mood, days, taken, water, spoons,
      flares: [F(2, '08:30', ['b-lower', 'b-hips', 'f-kneeL'], 6, 3, ['Getting up', 'Walking'], ['Poor sleep', 'Damp or rain'], 'Stiff from waking, eased by lunchtime.', 'Heat pack and a slow start'), F(6, '15:10', ['b-neck', 'b-shoulderL', 'b-shoulderR'], 7, 2, ['Concentrating', 'Cooking'], ['Overdid it'], 'Came on the day after a busy one.', 'Lying down in a quiet room'), F(11, '19:40', ['b-lower', 'f-handL', 'f-handR'], 7, 3, ['Cooking', 'Sleeping'], ['Cold weather', 'Stress'], 'Hands sore opening jars.', 'Warm bath'), F(16, '09:00', ['b-shoulderR', 'b-upper'], 5, 4, ['Getting dressed'], ['Poor sleep'], '', 'Gentle stretching'), F(23, '14:00', ['b-lower'], 6, 3, ['Going out'], ['Weather change'], '', 'Rest')],
      energyLog: [[0, '09:15', 5, 'Slept a bit better'], [1, '13:00', 4, ''], [2, '10:00', 3, 'Heavy legs'], [3, '11:30', 6, ''], [5, '16:00', 6, 'Good morning, tired by four'], [6, '17:00', 2, '']].map(([n, time, level, note]) => ({ id: 'e' + n, date: day(n), time, approx: '', level, note, loggedAt: at(n, time) })),
      meds: [{ id: 'm1', name: 'Morning tablet', time: '08:30', start: day(60), end: null }, { id: 'm2', name: 'Evening tablet', time: '21:00', start: day(60), end: null }],
      appts: [{ id: 'p1', who: 'GP review', date: day(-6), time: '10:20' }, { id: 'p2', who: 'Physiotherapist', date: day(-15), time: '14:00' }],
      questions: [{ id: 'q1', text: 'Mornings are the hardest. What could help?' }, { id: 'q2', text: 'Is there a pain management group near me?' }],
      food: [{ id: 'g1', day: day(0), at: Date.now() - 36e5, name: 'Porridge and banana', when: 'Breakfast', feel: 'Sat well' }, { id: 'g2', day: day(1), at: Date.now() - 9e7, name: 'Vegetable soup and toast', when: 'Lunch', feel: 'Sat well' }],
      moves: [{ id: 'v1', day: day(1), type: 'Gentle stretching', mins: 10 }, { id: 'v2', day: day(3), type: 'Walk', mins: 15 }, { id: 'v3', day: day(4), type: 'Yoga', mins: 20 }, { id: 'v4', day: day(9), type: 'Walk', mins: 35 }, { id: 'v5', day: day(13), type: 'Swim', mins: 30 }, { id: 'v6', day: day(17), type: 'Walk', mins: 40 }, { id: 'v7', day: day(21), type: 'Swim', mins: 30 }],
      plan: { helps: 'Heat pack, blackout blind, phone on silent.', who: 'Text my sister. She knows not to ring.', meals: 'Soup in the freezer, crackers, bananas.', kind: 'Rest is not giving up. This passes.' } } };
  const m = new Map(), first = JSON.stringify(state);
  try { indexedDB.deleteDatabase('cc.wellness.demo'); } catch {}
  return { getItem: k => m.has(k) ? m.get(k) : /^cc\.demo\.wellness/.test(k) ? first : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } };
})();
