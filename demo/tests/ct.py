exec(open('wd.py').read().split('with sync_playwright')[0]); U='http://localhost:8793/'; BAD=r'undefined|NaN|\[object|Infinity|Invalid Date'
with sync_playwright() as p:
    b=p.chromium.launch()
    def pg(w,h,u='app.html'):
        c=b.new_context(viewport={'width':w,'height':h},accept_downloads=True); g=c.new_page(); g.route('https://cdn.jsdelivr.net/**',cdn); g.on('pageerror',lambda e:E.append(u+' '+str(e))); g.on('response',lambda r:M.append(r.url) if r.status==404 else None); g.on('request',lambda r:OUT.append(r.url.split('/')[2]) if not r.url.startswith((U,'data:','blob:')) else None); g.goto(U+u); g.wait_for_timeout(1800); return g
    SP={'kitchen':None}
    for w,h in((1440,900),(390,844)):
        g=pg(w,h); bad=[]; n=0
        for r in('kitchen','gym','bedroom','office','journal','hallway'):
            g.goto(U+'app.html?x#'+r) if 0 else g.evaluate("r=>{let e=document.createElement('button');e.dataset.cgo=r+':';document.body.append(e);e.click();e.remove()}",r); g.wait_for_timeout(500)
            ids=g.evaluate("[...document.querySelectorAll('#spots button')].map(e=>e.dataset.spot||e.dataset.s||'')")
            for s in['']+[x for x in ids if x]:
                if s: g.evaluate("([r,s])=>{let e=document.createElement('button');e.dataset.cgo=r+':'+s;document.body.append(e);e.click();e.remove()}",[r,s]); g.wait_for_timeout(350)
                tabs=g.evaluate("[...document.querySelectorAll('#panel [data-tab]')].length")
                for t in range(max(1,tabs)):
                    if tabs: g.evaluate("t=>document.querySelectorAll('#panel [data-tab]')[t]?.click()",t); g.wait_for_timeout(200)
                    x=g.inner_text('#panel'); n+=1
                    if re.search(BAD,x) or g.evaluate("document.documentElement.scrollWidth>innerWidth+1") or len(x)<40 or re.search(r'Sign in|membership|Start empty',x): bad.append((r,s,t,x[:80]))
        ok(f'{w}: {n} room views, all filled and fitting',n>30 and not bad,bad[:5]); g.context.close()
    g=pg(1440,900); g.evaluate("r=>{let e=document.createElement('button');e.dataset.cgo=r;document.body.append(e);e.click();e.remove()}",'hallway:keys'); g.wait_for_timeout(500); hb=g.evaluate("demoStore.getItem('cc.demo.command')"); g.evaluate("[...document.querySelectorAll('#panel .check:not(.done)')].forEach(e=>e.click())"); g.wait_for_timeout(300)
    g.evaluate("r=>{let e=document.createElement('button');e.dataset.cgo=r;document.body.append(e);e.click();e.remove()}",'office:laptop'); g.wait_for_timeout(500); g.evaluate("(()=>{let i=document.querySelector('#panel input[type=number]');i.value='12.5';i.dispatchEvent(new Event('input'))})()"); g.fill('#txNote','Zebra test'); g.locator('#panel .btn').first.click(); g.wait_for_timeout(500); ok('an entry can be added','Zebra test' in g.evaluate("demoStore.getItem('cc.demo.command')"))
    sto=g.evaluate("JSON.stringify(localStorage)+JSON.stringify(sessionStorage)"); ok('nothing you add is in browser storage','Zebra' not in sto and 'Wages' not in sto,sto[:300]); g.reload(); g.wait_for_timeout(1500); ok('gone on refresh','Zebra' not in str(g.evaluate("demoStore.getItem('cc.demo.command')")))
    t=g.inner_text('body'); ok('no sign-in, members or Wellness switch',not re.search(r'Sign (in|out)|Members|Wellness',t),re.findall(r'.{20}(?:Sign (?:in|out)|Members|Wellness).{10}',t)); g.evaluate("document.querySelector('[data-view=full]').click()"); g.wait_for_timeout(900); ok('Full view',g.locator('#spots button').count()>2); g.screenshot(path='c1.png')
    g.click('.fbt'); g.fill('.fbd [name=good]','Test only'); g.wait_for_timeout(1700); g.click('.fbd .go'); g.wait_for_timeout(600); ok('feedback sends','Thank you' in g.inner_text('.fbd')); g.context.close()
    for w,h in((1440,900),(390,844)):
        g=pg(w,h,'athlete.html'); bad=[]
        for k in('today','health','workouts','nutrition','strength','analysis','plan','race','year','brain','sources'):
            g.evaluate("k=>{let e=document.createElement('button');e.dataset.go=k;document.body.append(e);e.click();e.remove()}",k); g.wait_for_timeout(1300); x=g.inner_text('body')
            if re.search(BAD,x) or g.evaluate("document.documentElement.scrollWidth>innerWidth+1"): bad.append((k,re.findall('.{20}(?:'+BAD+').{10}',x)[:2]))
            if w==1440 and k in('analysis','year','sources','strength'): g.screenshot(path=f'c_{k}.png')
            if w==390 and k=='race': g.screenshot(path='c390.png')
        ok(f'{w}: 11 Command OS pages',not bad,bad); print(g.evaluate("[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')))]")); g.context.close()
    g=pg(1440,900,''); [(g.mouse.wheel(0,500),g.wait_for_timeout(250)) for _ in range(14)]; L=g.evaluate("[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')))]"); print(L); g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(700); g.screenshot(path='c2.png',full_page=True); ok('front page hides nothing',not re.search(r'Sign in|Membership|€\d',g.inner_text('body')))
    g.locator('a.qc').nth(1).click(); g.wait_for_timeout(1800); ok('room card opens that room','Train.' in g.inner_text('#panel'))
    print('errors',set(E),'404',set(M),'outside',set(OUT)); b.close()
I=Image.new('RGB',(2200,1500),'#888')
for f,x,y,z in(('c1',0,0,(790,495)),('c_analysis',800,0,(790,495)),('c_year',0,500,(790,495)),('c_strength',800,500,(790,495)),('c2',1600,0,(600,1500)),('c390',0,1000,(250,495))): k=Image.open(f+'.png').convert('RGB');k.thumbnail(z);I.paste(k,(x,y))
I.save('ct.png')
