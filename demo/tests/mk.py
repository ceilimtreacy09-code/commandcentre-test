exec(open('wd.py').read().split('with sync_playwright')[0]); import io
lum=lambda c:sum(k*((v/255/12.92) if v/255<=.03928 else ((v/255+.055)/1.055)**2.4) for k,v in zip((.2126,.7152,.0722),c))
S=1.5
def px(im,r,s=S):   # contrast of what is really drawn: the middle brightness (the panel) against the letters
    k=im.crop((int(r['x']*s),int(r['y']*s),int((r['x']+r['w'])*s),int((r['y']+r['h'])*s))); v=sorted(lum(c) for c in k.getdata()); bg=v[len(v)//2]; n=max(3,len(v)//250); return max((bg+.05)/(v[n]+.05),(v[-n]+.05)/(bg+.05))
B="""s=>[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>8&&r.top>70&&r.bottom<innerHeight-100}).map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return{x:b.x-1,y:b.y,w:b.width+2,h:b.height,t:(e.className||e.tagName)+' '+e.innerText.slice(0,18)}})"""
p=sync_playwright().start(); b=p.chromium.launch()
if 1:
    b=p.chromium.launch()
    def pg(w,h,init=''):
        global b; b.close(); b=p.chromium.launch()
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=S,accept_downloads=True); g=c.new_page(); g.route('https://cdn.jsdelivr.net/**',cdn); g.on('pageerror',lambda e:E.append(str(e))); g.add_init_script(init or '0'); g.goto(U+'app.html#wellness'); g.wait_for_timeout(1500); g.evaluate("document.querySelector('[data-wmeals]').click()"); g.wait_for_timeout(800); return g
    g=pg(1440,1000); T=lambda:g.inner_text('#panel'); seen=[]
    for c,n in(('b',6),('l',6),('d',8),('s',6)): g.click(f'[data-mcat={c}]'); g.wait_for_timeout(200); ids=g.evaluate("[...document.querySelectorAll('.mlist [data-meal]')].map(e=>e.dataset.meal)"); seen+=ids; ok(f'{c}: {n} meals',len(ids)==n,len(ids))
    ok('26, none twice, the first ten kept',len(seen)==len(set(seen))==26 and set('traybake salmon oats lentil chilli eggrice jacket pasta fajita pancakes'.split())<=set(seen))
    g.click('[data-mcat=d]')
    for m,n in((5,0),(15,2),(30,7),(0,8)): g.click(f'[data-mmax="{m}"]'); g.wait_for_timeout(150); ok(f'dinner within {m or "any"} min',g.locator('.mlist li').count()==n,g.locator('.mlist li').count())
    g.click('[data-mmax="5"]'); g.click('[data-mclear]'); ok('empty says so, Show all works',g.locator('.mlist li').count()==8); g.click('[data-mkind=comfort]'); ok('comfort filter',g.locator('.mlist li').count()==g.locator('.mlist em',has_text='Comfort').count()>0); g.click('[data-mkind=comfort]')
    g.focus('[data-mcat=b]'); g.keyboard.press('Enter'); g.wait_for_timeout(200); ok('keyboard, focus kept',g.evaluate("document.activeElement.dataset.mcat")=='b'); g.keyboard.press('Tab'); ok('focus shows',g.evaluate("getComputedStyle(document.activeElement).outlineWidth")=='3px')
    for i in seen:
        g.evaluate("i=>{const c={};document.querySelectorAll('[data-mcat]').length;}",i); 
    for c in 'blds':
        g.click(f'[data-mcat={c}]'); g.wait_for_timeout(120)
        for i in g.evaluate("[...document.querySelectorAll('.mlist [data-meal]')].map(e=>e.dataset.meal)"):
            g.click(f'.mlist [data-meal={i}]'); g.wait_for_timeout(110); t=T(); 
            if not all(x in t for x in('You need','What to do','Contains','Swaps','serves')) or re.search('undefined|treat|cure|calor|kcal|relie|inflam|guilt',t,re.I): ok('recipe '+i,False,re.findall('.{20}(?:undefined|treat|cure|calor|kcal|relie|inflam|guilt).{10}',t))
            g.click('#mealBack'); g.wait_for_timeout(90)
    ok('all recipes open and come back',g.locator('.mlist').count()==1); g.click('[data-mcat=s]'); g.click('.mlist [data-meal=crackers]'); g.click('[data-logmeal]'); g.wait_for_timeout(400); t=T(); ok('I ate this: logged as a snack, old entries kept','Crackers and cheese' in t and 'Snack · Sat well' in t and 'Porridge and banana' in t,t[-400:])
    g.evaluate("[...document.querySelectorAll('#panel button')].find(b=>b.innerText=='Week plan').click()"); g.wait_for_timeout(300); ok('week plan keeps its choices',g.input_value('[data-wweek=Mon]')=='traybake' and g.input_value('[data-wweek=Sun]')=='salmon' and g.locator('[data-wweek=Mon] optgroup').count()==4); g.select_option('[data-wweek=Mon]','pesto'); g.wait_for_timeout(200); g.locator('#panel [data-meal]').first.click(); g.wait_for_timeout(300); ok('opens the new choice','Pesto pasta' in T()); g.click('[data-shop]'); g.wait_for_timeout(300); ok('shopping list','added' in g.inner_text('#toast')); g.context.close()
    low=[]; n=0
    for d in(0,1):
        for s,o,bl in(('calm',96,'light'),('frosted',84,'full'),('clear',78,'light'),('solid',100,'off')):
            for w in(1440,390):
                g=pg(w,1000 if w>999 else 1200,f"localStorage.setItem('cc.site.wdark','{d}');localStorage.setItem('cc.site.wap','{{\"surf\":\"{s}\",\"op\":{o},\"blur\":\"{bl}\"}}')"); g.click('[data-mcat=d]'); g.mouse.move(2,2); g.evaluate("document.activeElement.blur()"); g.wait_for_timeout(500); im=Image.open(io.BytesIO(g.screenshot())).convert('RGB')
                for r in g.evaluate(B,'.mcats button,.mfil button,.mlist b,.mlist small,.mlist em,.mintro,.mnote'): n+=1; v=px(im,r); v<4.5 and low.append((d,s,w,r['t'],round(v,1)))
                if w==390 or s=='calm': g.screenshot(path=f'm{d}{s}{w}.png')
                g.click('.mlist [data-meal=chilli]'); g.wait_for_timeout(500); im=Image.open(io.BytesIO(g.screenshot())).convert('RGB')
                for r in g.evaluate(B,'.mrec h2,.mrec h3,.mmeta,.mwhy,.ming li,.mstep li,.minfo dt,.minfo dd,.mdo .btn'): n+=1; v=px(im,r); v<4.5 and low.append((d,s,w,r['t'],round(v,1)))
                if s=='calm': g.screenshot(path=f'mr{d}{w}.png')
                g.context.close()
    ok(f'{n} pieces of text measured from the picture, all 4.5 or more',not low,low[:12])
    for w in(390,320):
        for big in(0,1):
            g=pg(w,800,f"localStorage.setItem('cc.site.wap','{{\"big\":{big}}}')"); ok(f'{w} big{big} fits',g.evaluate("document.documentElement.scrollWidth<=innerWidth+1&&(p=>p.scrollWidth<=p.clientWidth+1)(document.querySelector('#panel'))&&[...document.querySelectorAll('.mlist button,.mcats button,.mfil button')].every(e=>e.getBoundingClientRect().height>=43.5)")); g.context.close()
    print('errors',set(E)); b.close()
I=Image.new('RGB',(2000,1500),'#888'); x=0
for f,z in(('m0calm1440',(700,700)),('m1calm1440',(700,700)),('m0calm390',(300,1150)),('m1calm390',(300,1150))): k=Image.open(f+'.png').convert('RGB');k.thumbnail(z);I.paste(k,(x,0));x+=k.width+5
x=0
for f in('mr01440','mr11440'): k=Image.open(f+'.png').convert('RGB');k.thumbnail((700,700));I.paste(k,(x,720));x+=k.width+5
k=Image.open('mr1390.png').convert('RGB');k.thumbnail((300,1150));I.paste(k,(1400+0,720)) if 0 else I.paste(k,(1680,0))
I.save('mk.png')
