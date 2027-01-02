// Builds the public Command Centre demo from the same files as the site. Every change it makes is checked: if a page has moved on and a piece is missing, the build stops.
import fs from 'fs';
const D = 'dist', read = f => fs.readFileSync(f, 'utf8'), write = (f, s) => { fs.mkdirSync(`${D}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(`${D}/${f}`, s); };
const edit = (f, L) => { let s = read(f); for (const [a, b, all] of L) { const has = a instanceof RegExp ? a.test(s) : s.includes(a); if (!has) throw new Error(`${f}: not found: ${a}`); s = all ? s.replaceAll(a, b) : s.replace(a, () => b); } return s; };
fs.rmSync(D, { recursive: true, force: true });
for (const f of ['css/look.css', 'css/home.css', 'css/app-look.css', 'css/styles.css', 'js/app-look.js']) write(f, read(f));
for (const f of ['demo.css', 'feedback.js', 'sample.js']) write('demo/' + f, read('demo/' + f));
fs.cpSync('fonts', D + '/fonts', { recursive: true }); fs.cpSync('images/rooms', D + '/images/rooms', { recursive: true });
for (const f of fs.readdirSync('images/brand')) if (/^cc-/.test(f)) fs.cpSync('images/brand/' + f, `${D}/images/brand/${f}`);
for (const f of fs.readdirSync('images/site')) if (/^(residence|bedroom-photo|kitchen-photo|gym-photo|foyer|simple-command)/.test(f)) fs.cpSync('images/site/' + f, `${D}/images/site/${f}`);
// pictures: the Command Centre's dark ones only
const dark = read('js/look.js').match(/dark: (\[[^\]]*\])/)[1], names = Function('return ' + dark)();
for (const n of names) for (const e of ['', '-t']) { const f = n.toLowerCase().replace(/[^a-z0-9]+/g, '-') + e + '.webp'; fs.cpSync('images/backgrounds/' + f, `${D}/images/backgrounds/${f}`); }
write('js/look.js', edit('js/look.js', [[/bright: \[[^\]]*\]/, 'bright: []'], [/\(well\(\) \? grp\('Bright', PICS\.bright\) \+ grp\('Dark', PICS\.dark\) : grp\('Dark', PICS\.dark\) \+ grp\('Bright', PICS\.bright\)\)|well\(\) \? grp\('Bright', PICS\.bright\) \+ grp\('Dark', PICS\.dark\) : grp\('Dark', PICS\.dark\) \+ grp\('Bright', PICS\.bright\)/, "grp('Dark', PICS.dark)"]]));
// the painted backdrop used the ids of the app's sleep and water sliders (slp, wat), which stopped those two working
write('js/scene.js', edit('js/scene.js', [[/\b(wat|slp)\b/g, 'sc$1', true]]));
write('js/home.js', edit('js/home.js', [[/  \/\* billing:[\s\S]*?(?=\n  \/\* adding something)/, ''], [/  \/\* adding something in a trial[\s\S]*?\}, true\);\n/, '']]));
write('js/app.js', edit('js/app.js', [['localStorage', 'demoStore', true], ["const KEY = UID ? `cc.test.v1.user.${UID}` : 'cc.test.v1.local';", "const KEY = 'cc.demo.command';"], ['Saved on this device only', 'Demo. Nothing you add is kept', true], ['Saved in this browser only.', 'Demo. Nothing you add is kept.', true], ['Start page</a>', 'About</a>', true],
  ['<button class="linkbtn" data-corner="exportBtn">Export</button> · <button class="linkbtn" data-corner="importBtn">Import</button> · ', '', true], [' · <a href="signout.html">Sign out</a></p>', '</p>', true], [/<a class="mi" href="signout\.html">Sign out<\/a>/, ''],
  ["document.title = w ? 'The Wellness Centre' : 'Command Centre'", "document.title = 'Command Centre demo'"], ['<small>All-new update</small>', '<small>Also in the demo</small>'], ['<b>Command OS is here</b>', '<b>Command OS</b>'], ['Switch to the new OS', 'Open Command OS'], ['Kept on this device only. Never uploaded, and not in Export.', 'Stays in this browser and is never uploaded. In the demo it’s gone when you refresh.']]));
const head = '<link rel="stylesheet" href="demo/demo.css">';
const noRail = id => new RegExp(`<a href="#${id}"[^>]*>(?:(?!</a>)[\\s\\S])*</a>`);
write('index.html', edit('home.html', [
  ['</head>', head + '\n</head>'], ['<script src="js/peek.js" defer></script>\n', ''], [/<meta name="claude:search"[^>]*>\n/, ''], ['<title>Command Centre — Everything in its place</title>', '<title>Command Centre demo</title>'],
  [noRail('wellbeing'), ''], [noRail('pricing'), ''], [/<a class="plus"[\s\S]*?<\/a>(?=<\/nav>)/, '<a class="plus" href="app.html" aria-label="Open the demo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg><span class="tip" aria-hidden="true">Open</span></a>'], ['href="home.html"', 'href="index.html"', true],
  [/<nav class="csw"[\s\S]*?<\/nav>/, ''], ['<a class="signin" href="signin.html">Sign in</a><a class="btn" href="paywall.html">Get started</a>', '<a class="btn" href="app.html">Open the demo</a>'],
  ['<a class="btn p" href="#residence">Explore the rooms</a><a class="btn g" href="tutorial.html">How it works</a>', '<a class="btn p" href="app.html">Open the demo</a><a class="btn g" href="#residence">See the rooms</a>'], ['<span>New for members</span> <a href="athlete.html">Command OS</a>', '<span>For training</span> <a href="athlete.html">Command OS</a>'],
  [/<button type="button" class="qc" data-rise data-try="wellness">[\s\S]*?<\/button>/, ''], [/<button type="button" class="qc" data-rise data-try="(\w+)">([\s\S]*?)<\/button>/g, '<a class="qc" data-rise href="app.html#$1">$2</a>', true],
  ['aria-label="Your Command Centre: try a room"', 'aria-label="Open a room"'], ['Tap a room to try it for 2 minutes. Made-up entries, no sign-in, nothing saved.', 'Tap a room to walk in. Made-up entries, no sign-in, nothing saved.'],
  ['The rooms open in the live app for members. It starts empty: anything you log stays on your device.', 'The demo is filled with made-up entries. Change anything you like: it resets when you refresh.'], [/<dialog class="demo" id="demo"[\s\S]*?<\/dialog>/, ''], [/<dialog class="demo" id="trDlg"[\s\S]*?<\/dialog>/, ''],
  ["${id === 'office' ? '<button type=\"button\" class=\"try\" data-demo>Try the Office</button>' : ''}", ''], [/  \/\* Office demo:[\s\S]*?(?=\}\n<\/script>)/, ''],
  [/<!-- Wellbeing -->[\s\S]*?(?=<!-- About -->)/, ''], [/<footer class="plainf">[\s\S]*?<\/footer>/, '<section class="sec dend" id="feedback"><div data-rise><h2>Have a look around. <i>Then tell us what you think.</i></h2><div class="act ctas"><a class="btn p" href="app.html">Open the demo</a><a class="btn g" href="#" data-feedback>Give feedback</a></div></div></section>\n<footer class="plainf"><div class="fw"><div class="base"><span>© 2027 Command Centre. Made in Ireland.</span><span>Demo for feedback. No accounts, and nothing you add is kept.</span></div></div></footer>'],
  ['<script src="js/plans.js"></script>\n', ''], ['<script src="js/tryrooms.js"></script>\n', ''], ['<script src="js/secret.js"></script>', '<script src="demo/feedback.js"></script>']
]));
write('app.html', edit('app.html', [
  ['</head>', head + '\n</head>'], ['<title>Command Centre</title>', '<title>Command Centre demo</title>'], [/<meta name="claude:search"[^>]*>\n/, ''], ['content="Your day, room by room. Data stays on your device."', 'content="A demo of the Command Centre with made-up entries."'],
  ['<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>\n', ''], ['<script src="js/peek.js" defer></script>\n', ''], [' class="gated"', ''], ['<span aria-hidden="true">·</span><a class="cbtn" href="signout.html">Sign out</a>', ''],
  ['<script src="js/access.js"></script>', '<script src="demo/sample.js"></script>\n<script src="js/app.js"></script>\n<script src="demo/feedback.js"></script>']
]));
write('athlete.html', edit('athlete.html', [
  ['</head>', head + '\n<script src="demo/sample.js"></script>\n</head>'], ['<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>\n', ''], ['localStorage', 'demoStore', true], ["const LS=LS0+(WHO?'.user.'+WHO:'.signed-out');", "const LS='cc.demo.os';"],
  ['mon:0,yr:null}', 'mon:0,yr:new Date().getMonth() < 2 ? new Date().getFullYear() - 1 : null}'],
  ['<script src="js/secret.js"></script>\n', ''], ['<script src="js/peek.js"></script>\n', ''], ['<script src="js/members.js"></script>', '<script src="demo/feedback.js"></script>'], [/ class="gated"/, '']
]));
write('_headers', '/*\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), geolocation=(), payment=(), microphone=()\n  X-Robots-Tag: noindex\n');
for (const f of ['index.html', 'app.html', 'athlete.html', 'js/app.js']) { const s = read(`${D}/${f}`), bad = s.match(/(?<![\w/])(home|signin|signout|paywall|legal|cookies|tutorial|wellness)\.html|supabase/); if (bad) console.log('CHECK', f, bad[0], s.slice(Math.max(0, bad.index - 80), bad.index + 60).replace(/\n/g, ' ')); for (const m of s.matchAll(/images\/[a-z0-9/-]+\.(?:webp|svg|png)/g)) if (!fs.existsSync(`${D}/${m[0]}`)) console.log('missing', f, m[0]); }
console.log('built');
