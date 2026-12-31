import datetime
exec(open('rf.py').read().split('    for l,q in')[0].replace('with sync_playwright() as p:\n','with sync_playwright() as p:\n',1)+'''
    go=lambda g:(g.evaluate("(()=>{let e=document.querySelector('[data-wtab=laundry]');e.click()})()"),g.wait_for_timeout(700))
    T=lambda g:g.inner_text('#panel'); H=lambda g:g.inner_text('#lNextT')
    g=pg(1440,900); ok('card on Simple home','Laundry Day' in g.inner_text('body')); g.locator('.wone').scroll_into_view_if_needed(); g.screenshot(path='l0.png'); go(g); ok('example labelled','Example loads' in T(g)); ok('urgent bedding first',H(g)=='Wash the wet bedding',H(g)); g.screenshot(path='l1.png')
    A=lambda t:(g.get_by_role('button',name=t,exact=True).first.click(),g.wait_for_timeout(250))
    A('Start this wash'); ok('washing is next step','Finish the wash' in H(g)); ok('no second wash offered',g.locator('[data-la=start]').count()==0); ok('focus kept',g.evaluate("document.activeElement.id")=='lNextT')
    A('Wash finished'); ok('drying next','Dry the' in H(g)); ok('can start another while drying',g.locator('[data-la=start]').count()==3); A('Dry and put away'); ok('counted','1 load finished' in T(g),T(g)[:300]); ok('next urgent',H(g)=='Wash the wet clothes'); A('Undo'); ok('undo','Dry the' in H(g))
    ok('urgent has no Tomorrow',g.locator('[data-la=later]').count()==2)
    A('Start my own list'); ok('own list empty, untouched by example','Nothing waiting' in H(g)); 
    g.select_option('[data-lform] [name=type]','Towels'); ok('towels can wait',g.input_value('[name=when]')=='0'); g.click('[data-lform] .btn'); g.wait_for_timeout(250); g.select_option('[data-lform] [name=type]','Wet bedding'); g.click('[data-lform] .btn'); g.wait_for_timeout(250); ok('urgent jumps the queue',H(g)=='Wash the wet bedding')
    g.click('[data-la=later]'); g.wait_for_timeout(250); ok('tomorrow in one tap','Comes back tomorrow' in T(g)); g.select_option('[data-ltarget]','0'); g.wait_for_timeout(200); ok('no target kept',g.input_value('[data-ltarget]')=='0')
    g.click('[data-lenergy=low]'); g.wait_for_timeout(300); ok('low energy tucks the rest away',g.locator('.lrest').count()==1 and 'Keep it small' in T(g)); g.screenshot(path='l2.png')
    with g.expect_download() as d: g.evaluate("(document.querySelector('#exportBtn')||document.querySelector('[data-corner=exportBtn]')).click()")
    f=d.value.path(); j=json.load(open(f)); ok('in the backup',len(j['well']['laundry']['loads'])==2,j['well'].get('laundry')); d.value.save_as('/tmp/lx.json')
    ok('nothing in browser storage','Towels' not in g.evaluate("JSON.stringify(localStorage)+JSON.stringify(sessionStorage)"))
    g.goto(U); g.goto(U+'app.html#wellness'); g.wait_for_timeout(1300); go(g); ok('gone on refresh, example back','Example loads' in T(g))
    inp=g.locator('input[type=file]').first; g.on('dialog',lambda d:d.accept()); inp.set_input_files('/tmp/lx.json'); g.wait_for_timeout(1500); print(g.evaluate("[...document.querySelectorAll('dialog.ask button')].map(x=>x.innerText)")); g.locator('dialog.ask .btn').last.click(); g.wait_for_timeout(1500); 
    if 'laundry' in g.evaluate("document.querySelector('#panel').innerHTML"): go(g); g.locator('[data-lex="0"]').count() and g.click('[data-lex="0"]'); g.wait_for_timeout(300); ok('import brings the list back',H(g)=='Wash the wet bedding',H(g))
    # rollover
    c=b.new_context(viewport={'width':390,'height':844}); g=c.new_page(); g.route('https://cdn.jsdelivr.net/**',cdn); g.on('pageerror',lambda e:E.append(str(e))); g.clock.install(time=datetime.datetime(2026,12,31,23,50)); g.goto(U+'app.html#wellness'); g.clock.run_for(2500); g.wait_for_timeout(600)
    g.evaluate("document.querySelector('[data-wtab=laundry]').click()"); g.clock.run_for(900); g.click('[data-lex="0"]'); g.select_option('[name=type]','Towels'); g.click('[data-lform] .btn'); g.click('[data-la=later]'); ok('deferred on New Year’s Eve','Nothing waiting' in H(g)); g.clock.fast_forward(20*60*1000); g.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); ok('back after midnight',H(g)=='Wash the towels',H(g)); c.close()
    for w,h in((1440,900),(1024,768),(390,844),(320,640)):
        g=pg(w,h); go(g); g.click('[data-la=start]'); g.wait_for_timeout(200); bad=g.evaluate("[...document.querySelectorAll('#panel button,#panel select,#panel summary')].map(e=>[e.innerText.slice(0,18),e.getBoundingClientRect()]).filter(([t,r])=>r.height<43.5&&r.height>0).map(([t,r])=>t+' '+r.height)"); ok(f'{w}: fits, 44px targets',g.evaluate("document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('#panel').scrollWidth<=document.querySelector('#panel').clientWidth+1") and not bad,bad)
        if w==390:
            g.wait_for_timeout(1800); g.evaluate('scrollTo(0,0)')
            g.screenshot(path='l3.png'); g.evaluate("document.querySelector('[data-wbig]')?.click()"); 
        g.context.close()
    g=pg(390,844); g.evaluate("document.querySelector('[data-wbig]').click()"); g.wait_for_timeout(300); go(g); g.wait_for_timeout(1800); ok('bigger text fits',g.evaluate("document.documentElement.classList.contains('bigtext')&&document.documentElement.scrollWidth<=innerWidth+1")); g.screenshot(path='l4.png'); g.context.close()
    g=pg(390,844); g.locator('[data-flarequick]').first.click(); g.wait_for_timeout(700); ok('flare mode on',g.evaluate("document.body.classList.contains('flare')")); go(g); ok('flare: one step, rest folded',g.locator('#panel .lrest:not([open])').count()==2 and g.locator('#panel .lrow:visible').count()==0 and 'Just the next step' in T(g)); g.wait_for_timeout(1800); g.screenshot(path='l5.png'); g.locator('.lrest summary').last.focus(); g.keyboard.press('Enter'); g.wait_for_timeout(200); ok('opens by keyboard',g.locator('[data-lform]').is_visible()); g.context.close()
    g=pg(1440,900); g.evaluate("document.querySelector('[data-view=full]')?.click()"); g.wait_for_timeout(1900); g.screenshot(path='l6.png'); ok('in Full view sidebar',g.locator('#wside [data-wtab=laundry]').count()==1); go(g); g.wait_for_timeout(700); g.screenshot(path='l7.png')
    print('errors',set(E),'missing',set(M)); b.close()
i=Image.new('RGB',(2000,1850),'#888')
for f,x,y,z in(('l0',0,0,(990,620)),('l1',1000,0,(990,620)),('l6',0,625,(990,620)),('l7',1000,625,(990,620)),('l3',0,1250,(300,600)),('l4',310,1250,(300,600)),('l5',620,1250,(300,600)),('l2',1000,1250,(990,600))): k=Image.open(f+'.png').convert('RGB');k.thumbnail(z);i.paste(k,(x,y))
i.save('l.png')
''')
