exec(open('wd.py').read().split('with sync_playwright')[0]); from PIL import ImageStat; import io
CON=open('dk.py').read().split('CON="""')[1].split('"""')[0].replace('\\\\','\\')
CON=CON.replace("if(c[3]>.6){b=c;break}","if(c[3]>.6){const u=document.documentElement.dataset.theme=='dark'?[70,64,56]:[150,146,128];b=[0,1,2].map(i=>c[i]*c[3]+u[i]*(1-c[3]));break}").replace("if(n.classList?.contains('wellness-quick-card')){b=[34,42,36];break}","").replace("if(!b)b=[45,42,36];","if(!b)continue;")
def go(g,tab=None):
    g.evaluate("document.querySelector('.wset').click()"); g.wait_for_timeout(350); g.click('.apcard'); g.wait_for_timeout(400)
    if tab: g.click(f'[data-ap-tab={tab}]'); g.wait_for_timeout(300)
with sync_playwright() as p:
    b=p.chromium.launch()
    def pg(w,h,init=None,**k):
        c=b.new_context(viewport={'width':w,'height':h},**k); g=c.new_page(); g.route('https://cdn.jsdelivr.net/**',cdn); g.on('pageerror',lambda e:E.append(str(e))); g.on('response',lambda r:M.append(r.url) if r.status==404 else None)
        if init: g.add_init_script(init)
        g.goto(U+'app.html#wellness'); g.wait_for_timeout(1500); return g
    V=lambda g,v:g.evaluate("v=>document.documentElement.style.getPropertyValue(v)",v); D=lambda g,k:g.evaluate("k=>document.documentElement.dataset[k]",k); P=lambda g:json.loads(g.evaluate("localStorage.getItem('cc.site.wap')")or'{}')
    g=pg(1440,900); ok('no old look button',g.locator('.lookb:visible').count()==0); go(g); ok('opens on Wallpaper',g.locator('.apwall button').count()==11 and g.locator('.apwall [aria-pressed=true]').inner_text()=='Garden Window')
    g.click('[data-ap-wall=rose-garden]'); g.wait_for_timeout(700); ok('picture at once','rose-garden' in V(g,'--pic') and g.locator('.apwall [aria-pressed=true]').inner_text()=='Rose Garden')
    g.focus('#apDim'); [g.keyboard.press('ArrowRight') for _ in range(4)]; ok('dim by keyboard, live',V(g,'--wdim')=='0.3' and P(g)['dim']==30,V(g,'--wdim'))
    g.click('[data-ap-plain=sage]'); g.wait_for_timeout(300); ok('plain colour',D(g,'wbg')=='sage' and g.evaluate("!document.documentElement.hasAttribute('data-pic')") and g.locator('.apwall [aria-pressed=true]').count()==0); g.screenshot(path='a1.png'); g.click('[data-ap-wall=rose-garden]'); g.wait_for_timeout(500); ok('picture back',D(g,'wbg')=='')
    g.click('[data-ap-tab=glass]'); g.wait_for_timeout(300)
    for s,op in(('frosted','84%'),('clear','78%'),('solid','100%'),('calm','96%')): g.click(f'[data-ap-surf={s}]'); g.wait_for_timeout(250); ok('style '+s,V(g,'--wopp')==op and g.input_value('#apOp')==op[:-1] and g.get_attribute(f'[data-ap-surf={s}]','aria-pressed')=='true',V(g,'--wopp'))
    for k,v in(('off','0px'),('full','22px'),('light','8px')): g.click(f'[data-ap-blur={k}]'); ok('blur '+k,V(g,'--blur')==v)
    g.focus('#apOp'); g.keyboard.press('ArrowLeft'); ok('strength live, style unpicked',V(g,'--wopp')=='94%' and g.locator('.apsurf [aria-pressed=true]').count()==0); g.click('[data-ap-tint=rose]'); ok('tint',D(g,'wtinted')=='rose')
    g.click('[data-ap-tab=comfort]'); g.wait_for_timeout(250); g.click('[data-ap-dark="1"]'); g.wait_for_timeout(900); ok('dark, switch agrees',D(g,'theme')=='dark' and g.get_attribute('.wdk','aria-checked')=='true'); g.click('.wdk'); g.wait_for_timeout(900); ok('top switch updates page',g.get_attribute('[data-ap-dark="0"]','aria-pressed')=='true')
    g.click('[data-ap-big="1"]'); g.click('[data-ap-calm="1"]'); g.click('[data-ap-soft="1"]'); g.click('[data-ap-font=serif]') if g.locator('[data-ap-font=serif]').count() else print('fonts',g.evaluate("[...document.querySelectorAll('[data-ap-font]')].map(x=>x.dataset.apFont)")); g.wait_for_timeout(300)
    ok('comfort at once',g.evaluate("document.documentElement.className").count('bigtext')==1 and 'calm' in g.evaluate("document.documentElement.className") and D(g,'soft')=='1')
    q=P(g); g.reload(); g.wait_for_timeout(1500); ok('all kept after refresh',P(g)==q and q['big']==1 and V(g,'--wopp')=='94%' and 'rose-garden' in V(g,'--pic') and g.evaluate("document.documentElement.classList.contains('bigtext')&&document.documentElement.classList.contains('calm')"),q)
    ok('only looks are stored',set(json.loads(g.evaluate("JSON.stringify(Object.keys(localStorage))")))<={'cc.site.wap','cc.site.wpic','cc.site.wdark','cc.site.wlook','cc.site.mode'},g.evaluate("Object.keys(localStorage)"))
    g.goto(U); g.wait_for_timeout(1200); ok('front page follows','rose-garden' in V(g,'--pic') and V(g,'--wopp')=='94%'); g.goto(U+'app.html#wellness'); g.wait_for_timeout(1300)
    go(g); g.click('[data-ap-reset]'); g.wait_for_timeout(900); ok('reset',P(g)['op']==96 and P(g)['big']==0 and 'garden-window' in V(g,'--pic') and D(g,'theme')=='light'); g.click('[data-ap-undo]'); g.wait_for_timeout(800); ok('undo reset',P(g)==q and 'rose-garden' in V(g,'--pic'),P(g)); g.click('[data-ap-reset]'); g.wait_for_timeout(500)
    Image.new('RGB',(900,600),(120,150,120)).save('/tmp/own.png'); g.set_input_files('#wbgFile','/tmp/own.png'); g.wait_for_timeout(1200); ok('own picture',D(g,'wbg')=='photo'); g.click('[data-ap-nophoto]'); g.wait_for_timeout(500); ok('own picture removed',D(g,'wbg')=='')
    g.click('[data-wback]'); g.wait_for_timeout(400); ok('Back goes to Settings',g.inner_text('#panel h1')=='Settings.'); g.screenshot(path='a2.png'); g.context.close()
    # bad saved values, legacy, no blur, device asks for no see-through
    g=pg(1440,900,"localStorage.setItem('cc.site.wap','{\"surf\":\"<b>\",\"op\":5,\"blur\":9,\"dim\":\"x\",\"font\":\"../\"}')"); ok('bad saved choices fall back',V(g,'--wopp')=='76%' and D(g,'ap')=='calm',V(g,'--wopp')); g.context.close()
    g=pg(1440,900,"localStorage.setItem('cc.site.wlook','glass')"); ok('old Glass becomes Frosted',D(g,'ap')=='frosted'); g.context.close()
    g=pg(1440,900,"const o=CSS.supports.bind(CSS);CSS.supports=(a,b)=>/backdrop/.test(a)?false:o(a,b);localStorage.setItem('cc.site.wap','{\"surf\":\"clear\",\"op\":72,\"blur\":\"light\"}')"); ok('no blur: thicker panels',V(g,'--wopp')=='86%',V(g,'--wopp')); g.context.close()
    # readable everywhere
    bad={}; T="i=>{let e=document.createElement('button');e.dataset.wtab=i;document.body.append(e);e.click();e.remove()}"
    g=pg(1440,900)
    for dark in(0,1):
        for s in('clear','frosted','solid'):
            for tint in('none','sage','rose'):
                g.evaluate("([d,s,t])=>{CCAp.set({surf:s,op:CCAp.SURF[s][1],blur:CCAp.SURF[s][2],tint:t});if(CCDark.on()!=!!d)CCDark.set(!!d)}",[dark,s,tint]); g.wait_for_timeout(450)
                for i in('appearance','laundry','meds','home'): 
                    g.evaluate(T,i); g.wait_for_timeout(700 if i=='home' else 330)
                    for t in g.evaluate(CON): 
                        if not re.search(r'tip\|',t): bad.setdefault(t,f'{dark}{s}/{tint}/{i}')
    print('low contrast',len(bad)); [print('  ',v,k) for k,v in list(bad.items())[:14]]
    # headline straight on each picture: darkest part behind it
    g.evaluate("CCAp.reset();CCDark.set(false)"); g.evaluate("CCAp.set({dim:0})"); g.evaluate(T,'home'); lo=[]
    for w in g.evaluate("CCLook.pics.map(x=>x[0])"):
        g.evaluate("w=>CCLook.wall(w)",w); g.wait_for_timeout(500); bx=g.evaluate("(()=>{let r=document.querySelector('.h2title').getBoundingClientRect();document.querySelector('.home2').style.visibility='hidden';return{x:r.x,y:r.y,width:r.width,height:r.height+60}})()"); im=Image.open(io.BytesIO(g.screenshot(clip=bx))).convert('L').resize((24,10)); g.evaluate("document.querySelector('.home2').style.visibility=''"); m=min(im.getdata()); L=((m/255+.055)/1.055)**2.4; r=(L+.05)/(.033+.05); lo.append((round(r,1),w))
    print('headline contrast at dim 0, lowest',sorted(lo)[:4])
    for w,h in((1440,900),(1024,768),(390,844),(320,640)):
        for big in(0,1):
            g=pg(w,h,f"localStorage.setItem('cc.site.wap','{{\"big\":{big}}}')"); go(g)
            for t in('wall','glass','comfort'):
                g.click(f'[data-ap-tab={t}]'); g.wait_for_timeout(250); x=g.evaluate("({o:document.documentElement.scrollWidth-innerWidth,p:(p=>p.scrollWidth-p.clientWidth)(document.querySelector('#panel')),s:[...document.querySelectorAll('.appage button')].filter(e=>e.getBoundingClientRect().height<43.5).map(e=>e.innerText)})")
                if x['o']>1 or x['p']>1 or x['s']: ok(f'{w} big{big} {t}',False,(x,g.evaluate("[...document.querySelectorAll('#panel *')].filter(e=>e.getBoundingClientRect().right>innerWidth).map(e=>e.className+e.innerText?.slice(0,20)).slice(0,6)")))
            if w==390: g.click('[data-ap-tab=glass]'); g.wait_for_timeout(200); g.evaluate("scrollTo(0,500)"); g.wait_for_timeout(300); g.screenshot(path=f'a3{big}.png')
            g.goto(U); g.wait_for_timeout(900); ok(f'{w} big{big} fits',g.evaluate("document.documentElement.scrollWidth<=innerWidth+1")); g.context.close()
    g=pg(1440,900); g.goto(U); g.wait_for_timeout(1000)
    for y in range(0,4200,300): g.mouse.wheel(0,300); g.wait_for_timeout(260)
    ok('front page: nothing left hidden',g.locator('.wait').count()==0,g.evaluate("[...document.querySelectorAll('.wait')].map(e=>e.className+e.innerText.slice(0,40))")); ok('five sections',g.evaluate("[...document.querySelectorAll('section[id]')].map(x=>x.id)")==['top','spaces','flare','privacy','feedback']); g.screenshot(path='land.png',full_page=True)
    g.evaluate("CCDark.set(true)"); g.wait_for_timeout(1200); g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(600); g.screenshot(path='a5.png'); g.goto(U+'app.html#wellness'); g.wait_for_timeout(1200); g.evaluate("CCAp.set({surf:'clear',op:72,blur:'light'})"); go(g,'glass'); g.wait_for_timeout(900); g.screenshot(path='a4.png')
    print('errors',set(E),'missing',set(M)); b.close()
I=Image.new('RGB',(2000,1860),'#888')
for f,x,y,z in(('a2',0,0,(990,620)),('a1',1000,0,(990,620)),('a4',0,625,(990,620)),('a5',1000,625,(990,620)),('a30',0,1250,(300,600)),('a31',300,1250,(300,600)),('land',700,1250,(600,600))): k=Image.open(f+'.png').convert('RGB');k.thumbnail(z);I.paste(k,(x,y))
I.save('at.png')
