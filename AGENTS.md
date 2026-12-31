# Handover for Codex, ChatGPT or any other coding agent

Owner: CJ. Call him "Sir". Short, plain answers. Read this first, then `CLAUDE.md` (the full history and design decisions).

## What this is
The Wellness Centre demo: a calm tracking app for people with fibromyalgia, chronic pain and fatigue, shown to investors with made-up entries. Plain HTML, CSS and JavaScript. No framework, no packages to install.

## Where things run
| What | Branch | Address |
|---|---|---|
| Preview (work here) | `wellness-preview` | https://wellness-preview.the-wellness-centre.pages.dev |
| Live investor demo | `wellness-demo` | https://the-wellness-centre.pages.dev |

Cloudflare Pages builds each branch by itself on push. **Pushing `wellness-demo` goes live, so only do it when CJ says yes.** To go live: merge `wellness-preview` into `wellness-demo` and push.

## How it is built
`node demo/build.mjs` writes the finished site to `dist/`. Never edit `dist/`.
The shared files (`wellness.html`, `app.html`, `js/`, `css/`) also belong to the Command Centre. **Do not edit them for the demo.** `demo/build.mjs` makes checked text edits to copies of them, and stops if a piece it expects has moved.

| File | Job |
|---|---|
| `demo/build.mjs` | the edits, and what gets copied to `dist/` |
| `demo/refresh.css` | all demo styling, loaded last |
| `demo/theme.js` | light/dark (`CCDark`) and Appearance choices (`CCAp`), kept in localStorage |
| `demo/appearance.js` | the Appearance page: Wallpaper, Glass, Comfort |
| `demo/laundry.js` | Laundry Day |
| `demo/meals.js` | the 26 easy meals in four groups, with filters and recipes |
| `demo/wholebody.js` | the Everywhere / whole body button for flare-ups (`areas: ['whole']`) |
| `demo/sample.js` | the made-up entries, in memory only |
| `demo/feedback.js`, `functions/api/feedback.js` | the feedback box and its endpoint (D1 database, binding `DB`) |
| `images/wellness/` | his room photos |

## Run and test
```
node demo/build.mjs
npx serve dist
```
Browser tests are in `demo/tests/` (Python and Playwright). Start `node --no-warnings wd.mjs` in that folder, then run `python3 at.py` (Appearance), `bm.py` (body map), `mk.py` (Kitchen, and text contrast measured from the picture), `ld.py` (Laundry Day), `dk.py` (dark mode), `rf.py` (every section and button) or `wd.py` (feedback and privacy). `wd.mjs` holds the path to the project at the top.
Always check at 1440, 1024 and 390 wide, light and dark, Simple and Full view, larger text, keyboard only.

## Rules that must not break
- Preview first, live only on his yes.
- Demo entries stay in memory. Never put an entry in browser storage, never add tracking, never use real records.
- No diagnosis, treatment, dose or medication advice. Insights are patterns, never causes. Rest is never failure. No streaks, guilt or scores in flare mode.
- Text contrast at least 4.5 to 1. Touch targets at least 44px. Respect reduced motion and reduced transparency.
- Light by default. No car, city or dark photo backgrounds.
- This repo is public: no keys, passwords or personal details in it. The feedback settings live in Cloudflare.
- Never change prices. Never touch the Command Centre or Command OS from this branch.
- It should look designed, not generated: no rows of identical boxes, glow, neon or emoji.
- Commits: author `C_Treacy <242872510+ceilimtreacy09-code@users.noreply.github.com>`. Credit the assistant that wrote the change with a co-author line.

## Still open
1. CJ to approve the preview, then make it live.
2. Feedback by email: he adds `BREVO_KEY` and `FEEDBACK_TO` in Cloudflare (Pages, the-wellness-centre, Settings), then test it.
3. Laundry Day borrows the Pamper photo. Swap it if he sends one (`WPIC` in `demo/build.mjs`).
4. Maybe: a "Turn into text" button for Journal voice notes. Ask first.
5. None of this is in the members' Wellness Centre yet.
