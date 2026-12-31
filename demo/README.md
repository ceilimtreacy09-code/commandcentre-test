# Wellness Centre demo

The public demo for investors and feedback. Cloudflare Pages project `the-wellness-centre`, built from the branch `wellness-demo` of this repo.

- Build: `node demo/build.mjs`, output `dist`. It reuses `wellness.html`, `app.html`, `css` and `js`, takes out sign-in, prices and the Command Centre, and adds made-up entries (`demo/sample.js`).
- Entries live in memory only. Nothing people add is saved or sent. Only the feedback box sends anything.
- Feedback: `functions/api/feedback.js` saves to the D1 database `wellness-feedback` (binding `DB`, `demo/schema.sql`). With `BREVO_KEY`, `FEEDBACK_TO` and, if needed, `FEEDBACK_FROM` set on the project, it is emailed too.
- To bring in changes from `main`: merge `main` into `wellness-demo` and push. The build stops if a page has changed in a way it does not know.
