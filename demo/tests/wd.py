import json,re,urllib.request as u
from playwright.sync_api import sync_playwright
from PIL import Image
U='http://localhost:8791/';op=u.build_opener(u.ProxyHandler({}));ctl=lambda **k:json.loads(op.open(u.Request(U+'ctl',data=json.dumps(k).encode())).read());E=[];M=[];OUT=[]
def ok(n,c,x=''):print('PASS' if c else 'FAIL',n,x if not c else '')
import os
def cdn(r):
    f='/tmp/cdn'+r.request.url.split('jsdelivr.net')[1].split('?')[0]
    r.fulfill(path=f,headers={'Access-Control-Allow-Origin':'*','Content-Type':'text/css' if f.endswith('css') else 'font/woff2'}) if os.path.isfile(f) else r.abort()
with sync_playwright() as p:
    b=p.chromium.launch()
    def pg(w,h):
        c=b.new_context(viewport={'width':w,'height':h}); g=c.new_page(); g.route('https://cdn.jsdelivr.net/**',cdn); g.on('pageerror',lambda e:E.append(str(e))); g.on('response',lambda r:M.append(r.url) if r.status==404 else None); g.on('request',lambda r:OUT.append(re.sub(r'^https?://([^/]+).*',r'\1',r.url)) if 'localhost' not in r.url else None); return g
    a=pg(1440,900); a.goto(U); a.wait_for_timeout(2500); a.screenshot(path='d1.png'); t=a.inner_text('body'); ok('no prices, sign in or Command on the front page',not re.search(r'€|Sign in|Command|Pricing|membership',t),re.findall(r'.{20}(?:€|Sign in|Command|Pricing|membership).{20}',t)); ok('page fits',not a.evaluate('document.documentElement.scrollWidth>innerWidth'))
    hr=a.evaluate("[...document.querySelectorAll('a')].map(x=>x.getAttribute('href'))"); ok('links only go inside the demo',all(h in('/','#','#spaces','#flare','#privacy','#feedback','app.html#wellness') for h in hr),set(hr))
    a.click('.hero .btn'); a.wait_for_timeout(2500); a.screenshot(path='d2.png'); t=a.inner_text('body'); ok('demo opens with sample entries',a.evaluate("document.body.classList.contains('wellmode')")); ok('no Command Centre in the app',not re.search(r'Command|Sign out|€',t),re.findall(r'.{20}(?:Command|Sign out|€).{20}',t))
    ids=a.evaluate("[...new Set([...document.querySelectorAll('[data-wtab]')].map(x=>x.dataset.wtab))]"); print(ids)
    for i in ids:
        e=a.locator(f'[data-wtab="{i}"]:visible').first
        if e.count(): e.click(); a.wait_for_timeout(500); x=a.inner_text('body'); 
        if re.search(r'undefined|NaN|\[object|Command Centre',x): print('ODD',i,re.findall(r'.{30}(?:undefined|NaN|\[object|Command Centre).{20}',x)[:3])
    a.goto(U+'app.html#wellness'); a.wait_for_timeout(1500); a.evaluate("document.querySelector('[data-wtab=insights],[data-wtab=today]')?.click()"); a.wait_for_timeout(900); a.screenshot(path='d3.png')
    ls=a.evaluate("JSON.stringify(localStorage)+JSON.stringify(sessionStorage)"); ok('no entries kept in the browser','flares' not in ls,ls[:200])
    a.click('.fbk button'); a.wait_for_timeout(300); a.wait_for_timeout(1500); a.click('.fbd .go'); ok('asks for at least one answer','at least one' in a.inner_text('.err'))
    a.fill('[name=good]','The body map <b>is lovely</b>'); a.fill('[name=confusing]','Too many rooms'); a.check('.opt input >> nth=1'); a.fill('[name=name]','Dummy Person'); a.fill('[name=email]','nope'); a.click('.fbd .go'); ok('catches a bad email','doesn’t look right' in a.inner_text('.err')); a.fill('[name=email]','d@x.ie'); a.screenshot(path='d4.png'); a.click('.fbd .go'); a.wait_for_selector('.fbd >> text=Thank you.'); r=ctl(); ok('saved, without the email set up',len(r['rows'])==1 and r['rows'][0]['use']=='maybe' and r['rows'][0]['sent']==0 and not r['mails'],r); a.click('.fbd .go')
    P="""async([b,h])=>{const r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json',...h},body:typeof b=='string'?b:JSON.stringify(b)});return r.status}"""; B=dict(good='ok',confusing='',use='',name='A\nBcc: x',email='d@x.ie',page='demo',ms=9000)
    ctl(key='K'); ok('emails him once set up',a.evaluate(P,[B,{'x-ip':'9'}])==200); m=ctl()['mails'][-1]; ok('email goes only to him, reply goes to them',m['b']['to']==[{'email':'owner@x.ie'}] and m['b']['replyTo']['email']=='d@x.ie' and '\n' not in m['b']['subject'],m); ctl(bad=1); ok('email fails: still saved',a.evaluate(P,[{**B,'good':'second'},{'x-ip':'9'}])==200 and ctl()['rows'][-1]['good']=='second' and ctl()['rows'][-1]['sent']==0); ctl(bad=0)
    n=len(ctl()['rows']); ok('bots kept out',a.evaluate(P,[{**B,'website':'x'},{'x-ip':'9'}])==200 and a.evaluate(P,[{**B,'ms':10},{'x-ip':'9'}])==200 and len(ctl()['rows'])==n); ok('bad input refused',[a.evaluate(P,[x,{'x-ip':'9'}]) for x in({**B,'good':'  '},{**B,'email':'a@b.c,d@e.f'},'nope','x'*13000)]==[400,400,400,413])
    q=u.Request(U+'api/feedback',data=json.dumps(B).encode(),headers={'Content-Type':'application/json','Origin':'https://evil.example'})
    try: op.open(q); s=200
    except Exception as e: s=e.code
    ok('other websites refused',s==400,s); ctl(sql='delete from hits'); L=[a.evaluate(P,[B,{'x-ip':'7'}]) for _ in range(7)]; ok('5 a day each',L==[200]*5+[429]*2,L); ok('no address stored',not any('7' == h['k'][-1:] and len(h['k'])<20 for h in ctl()['hits'] if 'p' in h['k']))
    m=pg(390,844); m.goto(U); m.wait_for_timeout(2000); m.screenshot(path='d5.png'); ok('phone front fits',not m.evaluate('document.documentElement.scrollWidth>innerWidth')); m.goto(U+'app.html#wellness'); m.wait_for_timeout(2500); m.screenshot(path='d6.png'); ok('phone demo fits',not m.evaluate('document.documentElement.scrollWidth>innerWidth')); m.click('.fbk button'); m.wait_for_timeout(400); m.screenshot(path='d7.png')
    print('errors',E,'missing',set(M),'outside',set(OUT)); b.close()
i=Image.new('RGB',(1960,1240),'#888')
for f,x,y,z in(('d1',0,0,(970,610)),('d2',980,0,(970,610)),('d3',0,615,(700,440)),('d4',705,615,(440,280)),('d5',1155,615,(265,600)),('d6',1425,615,(265,600)),('d7',1695,615,(265,600))): k=Image.open(f+'.png').convert('RGB');k.thumbnail(z);i.paste(k,(x,y))
i.save('d.png')
