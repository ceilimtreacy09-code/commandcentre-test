import re,json,os
exec(open('wd.py').read().split('with sync_playwright')[0])
with sync_playwright() as p:
    b=p.chromium.launch()
    def pg(w,h,ls=None,**k):
        c=b.new_context(viewport={'width':w,'height':h},accept_downloads=True,**k); g=c.new_page(); g.route('https://cdn.jsdelivr.net/**',cdn)
        g.on('pageerror',lambda e:E.append(str(e))); g.on('response',lambda r:M.append(r.url) if r.status==404 else None)
        g.on('response',lambda r:OUT.append(r.url) if 'images/' in r.url else None)
        if ls: g.add_init_script(';'.join(f"localStorage.getItem('{x}')===null&&localStorage.setItem('{x}','{y}')" for x,y in ls.items()))
        g.goto(U+'app.html#wellness'); g.wait_for_timeout(1600); return g
    BG="getComputedStyle(document.body,'::before').backgroundImage+getComputedStyle(document.body).backgroundImage+document.body.outerHTML.match(/backgrounds\\/[a-z-]+/g)+document.documentElement.getAttribute('style')"
    for l,q in(('night','underground-garage'),('kinetic','none'),('editorial','mauve-rain'),('junk','../x'),('glass','rose-garden')):
        g=pg(1440,900,{'cc.site.wlook':l,'cc.site.wpic':q}); s=g.evaluate("[document.documentElement.dataset.look,document.documentElement.dataset.ap]"); bg=g.evaluate(BG)
        want='rose-garden' if q=='rose-garden' else 'garden-window'; ok(f'saved {l}/{q} -> light, {want}',s[0]=='calm' and s[1] in('frosted','calm') and want in str(bg),(s,str(bg)[:300])); g.context.close()
    for w,h in((1440,900),(1024,768),(390,844)):
        for view in('simple','full'):
            g=pg(w,h)
            if view=='full': g.evaluate("document.querySelector('[data-view=full],[data-view=\"full\"]')?.click()"); g.wait_for_timeout(700)
            ids=g.evaluate("[...new Set([...document.querySelectorAll('[data-wtab]')].map(x=>x.dataset.wtab))]"); bad=[]
            ids=sorted(set(ids)|{'appearance','today','energy','movement','garden','meds','nourish','journal','notes','cycle','insights','plan','water','pamper','privacy'})
            for i in ids:
                g.evaluate("i=>{let e=document.querySelector(`[data-wtab=\"${i}\"]`);if(!e){e=document.createElement('button');e.dataset.wtab=i;document.body.append(e);e.click();e.remove()}else e.click()}",i); g.wait_for_timeout(260)
                r=g.evaluate("""()=>({o:document.documentElement.scrollWidth-innerWidth,im:[...document.images].filter(x=>x.complete&&!x.naturalWidth&&x.loading!='lazy').map(x=>x.src),alt:[...document.images].filter(x=>x.src.includes('images/wellness')&&x.alt).length,t:document.body.innerText,s:(()=>{let e=document.querySelector('.wset'),r=e&&e.getBoundingClientRect();return !!r&&r.width>=44&&r.height>=43.5&&r.right<=innerWidth})()})""")
                if r['o']>1 or r['im'] or r['alt'] or not r['s'] or re.search(r'undefined|NaN|\[object|Command Centre',r['t']): bad.append((i,{k:v for k,v in r.items() if k!='t'}))
            ok(f'{w} {view}: {len(ids)} sections open, fit, Settings in reach',not bad,bad[:4]); g.context.close()
    # quick cards
    for w,view in((1440,'simple'),(390,'simple'),(1440,'full'),(390,'full')):
        g=pg(w,900); 
        if view=='full': g.evaluate("document.querySelector('[data-view=full]')?.click()"); g.wait_for_timeout(600)
        n=g.locator('.wellness-quick-card').count(); seen=[]
        sz=g.evaluate("[...document.querySelectorAll('.wellness-quick-card')].map(e=>{let r=e.getBoundingClientRect();return[r.width|0,r.height|0,e.scrollWidth-e.clientWidth]})")
        for i in range(n):
            e=g.locator('.wellness-quick-card').nth(i); nm=e.inner_text().split('\n')[0]; before=g.inner_text('body'); e.click(); g.wait_for_timeout(600); a=g.inner_text('body')
            if a==before: seen.append(nm)
            g.goto(U); g.goto(U+'app.html#wellness'); g.wait_for_timeout(1100)
            if view=='full': g.evaluate("document.querySelector('[data-view=full]')?.click()"); g.wait_for_timeout(500)
        ok(f'{w} {view}: {n} quick cards all do something',n>=5 and not seen,seen); ok('  big enough, text not cut',all(x[1]>=44 and x[2]<=1 for x in sz),sz); g.context.close()
    g=pg(1440,900); g.locator('.wellness-quick-card').first.focus(); g.keyboard.press('Shift+Tab'); g.keyboard.press('Tab'); ok('focus ring',g.evaluate("getComputedStyle(document.activeElement).outlineStyle+getComputedStyle(document.activeElement).outlineWidth")=='solid2px')
    g.focus('.wset'); g.keyboard.press('Enter'); g.wait_for_timeout(500); ok('Settings opens by keyboard','Appearance' in g.inner_text('#panel'))
    (g.click('.apcard'),g.wait_for_timeout(400),g.click('[data-ap-tab=comfort]'),g.click('[data-ap-big="1"]')); g.wait_for_timeout(400); ok('bigger text on, no overflow',g.evaluate("document.documentElement.classList.contains('bigtext')&&document.documentElement.scrollWidth<=innerWidth+1")); g.screenshot(path='r1.png')
    g.goto(U+'app.html#wellness'); g.wait_for_timeout(1300)
    g.locator('.h2flare').first.click() if g.locator('.h2flare').count() else print('no flare link'); g.wait_for_timeout(900); g.screenshot(path='r2.png'); print('flare text:',re.findall(r'[^\n]*[Ff]lare mode[^\n]*',g.inner_text('body'))[:4])
    g=pg(390,844,reduced_motion='reduce'); ok('reduced motion: cards still',g.evaluate("(()=>{let s=getComputedStyle(document.querySelector('.wellness-quick-card'));return s.animationName=='none'||parseFloat(s.animationDuration)<.02})()"))
    ld={x.split('/')[-1] for x in OUT if 'images/wellness' in x}; want=set(os.listdir('/home/claude/wellness-demo/images/wellness')); ok('all the room pictures load',ld>=want,want-ld)
    ok('only light backgrounds fetched',not [x for x in OUT if 'backgrounds/' in x and not any(k in x for k in ['garden-window','rose-garden']+os.listdir('/home/claude/wellness-demo/dist/images/backgrounds'))])
    print('errors',set(E),'missing',set(M)); b.close()
i=Image.new('RGB',(1940,1220),'#888')
for n,(x,y) in enumerate(((0,0),(970,0),(0,610),(970,610))):
    f=f'r{n+1}.png'
    if os.path.exists(f): k=Image.open(f).convert('RGB');k.thumbnail((960,600));i.paste(k,(x,y))
i.save('r.png')
