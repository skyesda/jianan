"""Full web and film checks. Use --online only with the authorized demo account."""
import pathlib,sys,threading
from playwright.sync_api import sync_playwright,expect
from launch import preview
base=pathlib.Path(__file__).resolve().parents[1]
out=base/'output/playwright'
out.mkdir(parents=True,exist_ok=True)
online='--online' in sys.argv
if online:
    server,url,has=preview()
    assert has
    threading.Thread(target=server.serve_forever,daemon=True).start()
else:url=(base/'dist/index.html').as_uri()
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge')
    p=b.new_page(viewport={'width':1440,'height':900},locale='zh-CN')
    p.set_default_timeout(30000)
    loc=p.locator
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)[:160]))
    p.on('response',lambda r:print('API',r.url.rsplit('/',1)[-1],r.status,flush=True) if r.url.startswith(('https://api.deepseek.com','https://www.jiangan.gov.cn/masvod')) else None)
    p.goto(url)
    def shot(name):
        p.wait_for_timeout(260)
        p.screenshot(path=out/(name+'.png'))
    def ask(q):
        loc('.compose input').fill(q)
        loc('.send').click()
        loc('.typing').wait_for(state='detached')
        print('Question',q,loc('.answer').last.inner_text(),flush=True)
    def checkFilm():
        for i in range(55):
            state=p.evaluate("""()=>{const v=document.querySelector('video');return v?[v.currentTime,v.error?.code,v.readyState]:[0,document.querySelector('.issue')?.textContent,0]}""")
            if state[0]>0.12:return True
            if state[1]:break
            p.wait_for_timeout(200)
        print('Movie error',state[1:],flush=True)
        return False
    print(loc('body').aria_snapshot()[:500],flush=True)
    shot('home-new')
    loc('.watch-film').click()
    assert checkFilm()
    loc('.segments .seek').nth(1).click()
    expect(loc('.segments .active')).to_contain_text('巴诺夫')
    p.mouse.move(3,3)
    p.wait_for_timeout(3200)
    shot('video')
    loc('.episodes button').nth(4).click()
    assert checkFilm()
    if online:
        loc('.kind button').last.click()
        loc('.archive-cover button').click()
        print('Official streamed',checkFilm(),flush=True)
        shot('official')
        for i in [0,1,2,3,4,5]:
            if loc('.episodes button').nth(i).get_attribute('aria-pressed')=='true':continue
            loc('.episodes button').nth(i).click()
            loc('.archive-cover button').click()
            print('Official',i,checkFilm(),flush=True)
    p.keyboard.press('Escape')
    expect(loc('video')).to_have_count(0)
    if not online:
        for language in ['zh','en']:
            if language=='en':loc('.language').click()
            loc('.watch-film').click()
            for idx in range(10):
                loc('.episodes button').nth(idx).click()
                assert loc('video').get_attribute('src').endswith(f'{language}-{idx+1:02d}.mp4')
                assert checkFilm()
            p.keyboard.press('Escape')
        loc('.language').click()
        print('All 20 MP4s work from file://',flush=True)
    if online:
        ask('请查一下巴公房子修缮时保留了多少座木质楼梯？')
        shot('web-result')
        if loc('.answer').last.locator('.ref').count():
            loc('.answer .ref').last.click()
            shot('web-proof')
            p.keyboard.press('Escape')
            loc('.answer .ico').last.click()
            p.wait_for_timeout(3700)
        ask('巴公房子改造后有多少间客房？')
        ask('请讲个巴公房子里虚构的故事。')
        assert '暂无确切资料' in loc('.answer').last.inner_text()
        loc('.web-toggle').click()
        ask('大智门车站何时停用？')
        assert '1991' in loc('.answer').last.inner_text()
    p.set_viewport_size({'width':390,'height':844})
    loc('.brand').click()
    loc('.language').click()
    loc('.watch-film').click()
    assert checkFilm()
    p.wait_for_timeout(3400)
    shot('mobile-video')
    for w in (320,375,390,768,834,1024,1280,1440):
        p.set_viewport_size({'width':w,'height':844})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert loc('dialog').evaluate('el=>el.scrollWidth<=el.clientWidth'),w
    p.keyboard.press('Escape')
    print('JS errors',errors,flush=True)
    b.close()
    assert not errors
if online:server.shutdown()
