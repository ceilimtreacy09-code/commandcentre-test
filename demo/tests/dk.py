exec(open('wd.py').read().split('with sync_playwright')[0])
import sys
CON="""()=>{const P=c=>{const m=c.match(/[\\d.]+/g).map(Number);return c.startsWith('color(')?[m[0]*255,m[1]*255,m[2]*255,m[3]??1]:[m[0],m[1],m[2],m[3]??1]},L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])},out=[];
for(const e of document.querySelectorAll('body *')){if(![...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;const r=e.getBoundingClientRect();if(r.width<4)continue;let b=null,n=e;while(n){const s=getComputedStyle(n);if(n.classList?.contains('wellness-quick-card')){b=[34,42,36];break}const c=P(s.backgroundColor);if(c[3]>.6){b=c;break}n=n.parentElement}if(!b)b=[45,42,36];const c=P(getComputedStyle(e)[e.ownerSVGElement?'fill':'color']),k=c[3];const m=[0,1,2].map(i=>c[i]*k+b[i]*(1-k)),x=L(m),y=L(b),q=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(q<4.5&&!e.closest('[disabled]'))out.push(String(e.className.baseVal||e.className||e.tagName)+'|'+e.textContent.slice(0,22)+'|'+q.toFixed(1))}return[...new Set(out)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(); bad={}
    def pg(w,h,d=1):
        c=b.new_context(viewport={'width':w,'height':h}); g=c.new_page(); g.route('https://cdn.jsdelivr.net/**',cdn); g.on('pageerror',lambda e:E.append(str(e))); return g
    g=pg(1440,900); g.goto(U+'app.html#wellness'); g.wait_for_timeout(1800); th=lambda g:g.evaluate("document.documentElement.dataset.theme")
    ok('starts light',th(g)=='light'); g.focus('.wdk'); g.keyboard.press('Space'); g.wait_for_timeout(1500); ok('dark by keyboard',th(g)=='dark' and g.get_attribute('.wdk','aria-checked')=='true'); g.screenshot(path='k0.png')
    g.reload(); g.wait_for_timeout(2200); ok('kept after refresh',th(g)=='dark')
    def tour(g,tag):
        for i in ['home','today','energy','movement','garden','meds','nourish','journal','notes','cycle','insights','plan','water','pamper','laundry','privacy']:
            g.evaluate("i=>{let e=document.createElement('button');e.dataset.wtab=i;document.body.append(e);e.click();e.remove()}",i); g.wait_for_timeout(900); x=g.evaluate(CON)
            if i=='nourish':
                for q in('meals','week'): g.evaluate("q=>{[...document.querySelectorAll('#panel [data-tab]')].find(b=>b.dataset.tab.includes(q))?.click()}",q); g.wait_for_timeout(500); x+=g.evaluate(CON)
            for t in x: bad.setdefault(t,tag+i)
            if tag=='s' and i in('laundry','meds','today'): g.screenshot(path=f'k_{i}.png')
            if tag=='f' and i=='today': g.screenshot(path='k_f.png')
    tour(g,'s'); g.evaluate("document.querySelector('[data-view=full]')?.click()"); g.wait_for_timeout(1200); g.evaluate("(()=>{let e=document.createElement('button');e.dataset.wtab='home';document.body.append(e);e.click();e.remove()})()"); g.wait_for_timeout(1500); g.screenshot(path='k1.png'); tour(g,'f')
    g.goto(U); g.wait_for_timeout(2500); ok('front page follows',th(g)=='dark'); g.screenshot(path='k2.png'); [bad.setdefault(t,'front') for t in g.evaluate(CON)]
    g.click('.wdk'); g.wait_for_timeout(1200); ok('back to light',th(g)=='light'); g.goto(U+'app.html#wellness'); g.wait_for_timeout(1500); ok('app follows front page',th(g)=='light' and g.evaluate("document.documentElement.dataset.look")=='calm')
    for w in(390,320):
        m=pg(w,844); m.goto(U+'app.html#wellness'); m.wait_for_timeout(1600); m.click('.wdk'); m.wait_for_timeout(1600); ok(f'{w}px: app fits',m.evaluate("document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.wdk,.wset,.lookb')].every(e=>{let r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})")); m.screenshot(path=f'k{w}.png'); m.goto(U); m.wait_for_timeout(2000); ok(f'{w}px: front fits',m.evaluate("document.documentElement.scrollWidth<=innerWidth+1&&(r=>r.right<=innerWidth&&r.width>40)(document.querySelector('.wdk').getBoundingClientRect())")); m.screenshot(path=f'kf{w}.png')
    print('low contrast',len(bad)); [print(' ',v,k) for k,v in list(bad.items())[:40]]; print('errors',set(E)); b.close()
i=Image.new('RGB',(2000,1850),'#888')
for f,x,y,z in(('k0',0,0,(990,620)),('k1',1000,0,(990,620)),('k_laundry',0,625,(990,620)),('k2',1000,625,(990,620)),('k390',0,1250,(300,600)),('kf390',300,1250,(300,600)),('k320',600,1250,(300,600)),('k_f',1000,1250,(990,600))): k=Image.open(f+'.png').convert('RGB');k.thumbnail(z);i.paste(k,(x,y))
i.save('k.png')
