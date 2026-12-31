// Builds the public Wellness Centre demo from the same files as the site. Every change it makes is checked: if a page has moved on and a piece is missing, the build stops.
import fs from 'fs';
const D = 'dist', read = f => fs.readFileSync(f, 'utf8'), write = (f, s) => { fs.mkdirSync(`${D}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(`${D}/${f}`, s); };
const edit = (f, L) => { let s = read(f); for (const [a, b, all] of L) { const has = a instanceof RegExp ? a.test(s) : s.includes(a); if (!has) throw new Error(`${f}: not found: ${a}`); s = all ? s.replaceAll(a, b) : s.replace(a, () => b); } return s; };
fs.rmSync(D, { recursive: true, force: true });
for (const f of ['css/look.css', 'css/pages-look.css', 'css/app-look.css', 'css/styles.css', 'js/scene.js', 'js/pdf.js']) write(f, read(f));
for (const f of ['demo.css', 'feedback.js', 'sample.js']) write('demo/' + f, read('demo/' + f));
fs.cpSync('fonts', D + '/fonts', { recursive: true }); fs.cpSync('images/backgrounds', D + '/images/backgrounds', { recursive: true });
for (const f of fs.readdirSync('images/brand')) if (/^(wc-|wellness|cc-peak)/.test(f)) fs.cpSync('images/brand/' + f, `${D}/images/brand/${f}`);
for (const f of fs.readdirSync('images/site')) if (/^(wellbeing|wellness|space|simple-wellness)/.test(f)) fs.cpSync('images/site/' + f, `${D}/images/site/${f}`);
write('js/look.js', edit('js/look.js', [["|| 'index.html')", "|| 'wellness.html')"]]));
write('js/app-look.js', edit('js/app-look.js', [['images/brand/cc-peak-onlight.svg', 'images/brand/wc-mark-ondark.webp']]));
write('js/app.js', edit('js/app.js', [['localStorage', 'demoStore', true], ["'cc.wellness.test'", "'cc.wellness.demo'"], ["const KEY = UID ? `cc.test.v1.user.${UID}` : 'cc.test.v1.local';", "const KEY = 'cc.demo.wellness';"], ['Saved on this device only', 'Demo. Nothing you add is kept', true], ['Start page</a>', 'About</a>', true], ['document.title = `Command Centre — ${r.name}`', "document.title = 'The Wellness Centre demo'"], ['Command Centre does not diagnose', 'The Wellness Centre does not diagnose'], ['Command Centre (self-recorded)', 'The Wellness Centre (self-recorded)'], ['<button class="linkbtn" data-corner="exportBtn">Export</button> · <button class="linkbtn" data-corner="importBtn">Import</button> · ', '', true], [' · <a href="signout.html">Sign out</a></p>', '</p>', true]]));
const head = '<link rel="stylesheet" href="demo/demo.css">';
write('index.html', edit('wellness.html', [
  ['</head>', head + '\n</head>'], ['<script src="js/peek.js" defer></script>\n', ''], ['<script src="js/secret.js"></script>', '<script src="demo/feedback.js"></script>'],
  [/<meta name="claude:search"[^>]*>\n/, ''], ['class="mark" href="home.html"', 'class="mark" href="/"'], [/<nav class="csw"[\s\S]*?<\/nav>/, ''],
  ['<a href="home.html#pricing">Pricing</a><a href="signin.html?next=app.html%23wellness">Sign in</a><a class="btn" href="app.html#wellness">Enter</a>', '<a class="btn" href="app.html#wellness">Open the demo</a>'],
  ['<a class="btn sage" href="#spaces">Explore Wellness</a><a class="tlink" href="home.html#try">Try the demo</a>', '<a class="btn sage" href="app.html#wellness">Open the demo</a><a class="tlink" href="#spaces">See what’s inside</a>'],
  ['A tool for everyday tracking. Not a medical treatment.', 'This is a demo with made-up entries. Nothing you add is kept. A tool for everyday tracking, not a medical treatment.'],
  [/\s*<dt>Plans<\/dt><dd>[\s\S]*?<\/dd>/, ''],
  [/<details><summary>Can I try it first\?[\s\S]*?<\/details>/, '<details><summary>What is this demo?</summary><p>It’s the Wellness Centre with made-up entries, so you can see how it works when it’s in use. Try anything you like. What you add stays in this tab and disappears when you refresh or close it, so there’s no need to enter real health details.</p></details>'],
  ['<p>It starts empty. Nothing is shared.</p>', '<p>Look around, then tell us what you think.</p>'], ['>Enter the Wellness Centre</a><a class="tlink" href="home.html#try">Try it for two minutes, no account</a>', '>Open the demo</a><a class="tlink" href="#" data-feedback>Give feedback</a>'],
  [/<footer>[\s\S]*?<\/footer>/, '<footer><div class="wrap"><span>© 2026 The Wellness Centre. Made in Ireland.</span><span>Demo for feedback. No cookies, no accounts, no health information collected.</span></div></footer>']
]));
write('app.html', edit('app.html', [
  ['</head>', head + '\n</head>'], ['<title>Command Centre</title>', '<title>The Wellness Centre demo</title>'], [/<meta name="claude:search"[^>]*>\n/, ''], ['content="Your day, room by room. Data stays on your device."', 'content="A demo of the Wellness Centre with made-up entries."'], ['images/brand/cc-peak-64.png', 'images/brand/wc-icon-64.png'], ['images/brand/cc-peak-180.png', 'images/brand/wc-icon-180.png'],
  ['<link rel="preload" as="image" href="images/rooms/gym.webp">\n', ''], ['src="images/rooms/gym.webp"', 'src="images/site/wellbeing-lounge-900.webp"'], ['<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>\n', ''], ['<script src="js/peek.js" defer></script>\n', ''], [' class="gated"', ''], ['<span aria-hidden="true">·</span><a class="cbtn" href="signout.html">Sign out</a>', ''],
  ['<script src="js/access.js"></script>', '<script src="demo/sample.js"></script>\n<script src="js/app.js"></script>\n<script src="demo/feedback.js"></script>']
]));
write('_headers', '/*\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), geolocation=(), payment=()\n  X-Robots-Tag: noindex\n');
for (const f of ['index.html', 'app.html']) { const bad = read(`${D}/${f}`).match(/(home|signin|signout|paywall|athlete|legal|cookies)\.html|supabase/); if (bad) throw new Error(`${f} still links to ${bad[0]}`); }
console.log('built');
