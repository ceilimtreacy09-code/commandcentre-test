/* A joke for nosy people (founder, 28 Dec 2026): the inspect shortcuts open a certain music video in a new tab.
   It protects nothing: the browser's own menu still opens the inspector. Right-click is left alone on purpose, people need it to paste.
   Only runs on the test site; take the first check out to use it on the real one. */
(() => {
  if (!/^\/commandcentre-test\//.test(location.pathname)) return;
  addEventListener('keydown', e => {
    const k = e.code, combo = /^Key[IJCK]$/.test(k) && (e.ctrlKey && e.shiftKey || e.metaKey && e.altKey);
    if (k !== 'F12' && !combo) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank', 'noopener');
  }, true);
  console.log('%cNosy, are we?', 'font:700 28px system-ui;color:#f58250');
  console.log('%cYou got past the video. Fair play. Now go train.', 'font:15px system-ui');
})();
