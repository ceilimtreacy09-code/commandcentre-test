# Command Centre demo

One link to show people: the front page, the six rooms and Command OS, filled with one made-up person's entries. Nothing anyone adds is kept.

- Build: `node demo/build.mjs`, which writes `dist/`. It makes checked edits to copies of `home.html`, `app.html`, `athlete.html` and their scripts, so the real files stay as they are.
- `demo/sample.js`: the made-up records, worked out from today's date so it never looks old. Memory only.
- `demo/feedback.js`, `functions/api/feedback.js`, `demo/schema.sql`: the feedback box. Needs its own D1 database bound as `DB`. Never bind his own records here.
- Left out on purpose: prices, sign-in, membership, the Wellness Centre and the 2-minute room trials.
- Test: start `cd.mjs`, then run `ct.py` (`wd.py` beside it holds the helpers).
