"""Browser acceptance run. Pass --online for billed Flash / ASR tests on the demo machine."""
import sys,threading,pathlib,json,subprocess,time
from launch import preview
from playwright.sync_api import sync_playwright,expect
base=pathlib.Path(__file__).resolve().parents[1]
out=base/'output/playwright'
out.mkdir(exist_ok=True,parents=True)
online='--online' in sys.argv
if online:
    server,url,has=preview()
    assert has
    threading.Thread(target=server.serve_forever,daemon=True).start()
else:
    url=(base/'dist/index.html').as_uri()
args=[]
if online:
    data=json.loads((base/'src/voice/catalog.json').read_text())
    sample=base/'src/voice'/(data['zh101']['name']+'.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(sample),'-ar','44100',str(out/'sample.wav')],check=True)
    args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+str(out/'sample.wav')]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=args)
    p=browser.new_page(viewport={'width':1440,'height':900},locale='zh-CN')
    p.set_default_timeout(23000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)[:100]))
    p.on('response',lambda r: print('API',r.status,r.headers.get('content-type'),flush=True) if 'api.deepseek.com' in r.url else None)
    p.on('requestfailed',lambda r: print('Request failed',r.failure,flush=True) if 'api.deepseek.com' in r.url else None)
    p.goto(url)
    loc=p.locator
    def shot(name,full=False):
        p.wait_for_timeout(280)
        p.screenshot(path=out/(name+'.png'),full_page=full)
    def question(question):
        loc('.compose input').fill(question)
        loc('.send').click()
        loc('.typing').wait_for(state='detached')
        print('Answer',loc('.answer').last.inner_text(),flush=True)
    def size(w,h):
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(160)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
    print(loc('body').aria_snapshot()[:520],flush=True)
    loc('.start').click()
    expect(loc('.track small').first).not_to_have_text('00:00')
    shot('01-home')
    loc('.start').click()
    loc('.track button').first.click()
    assert loc('.track button').first.inner_text()=='1.25×'
    loc('.toggle').click()
    question('巴公房子的外墙红砖是怎么修复的？')
    shot('02-answer')
    loc('.answer .bubble-tools button').first.click()
    shot('03-citation')
    p.keyboard.press('Escape')
    loc('.toggle').click()
    loc('.mark').click()
    loc('nav button').nth(1).click()
    assert loc('.grid button').count()==10
    loc('.filters button').click()
    assert loc('.grid button').count()==1
    loc('.filters button').click()
    p.wait_for_timeout(3200)
    shot('04-gallery')
    loc('.grid button').nth(1).click()
    question('这座车站是什么时候停用的？')
    question('当年第一位旅客的名字是什么？')
    assert '暂无确切资料' in loc('.answer').last.inner_text()
    loc('.brand').click()
    for w,h in [(320,650),(375,812),(390,844),(768,1024),(834,1112),(1024,768),(1280,720),(1366,768)]:
        size(w,h)
        if w in [390,834,1366]:shot(str(w),True)
    size(390,844)
    loc('.language').click()
    loc('nav button').nth(1).click()
    loc('.grid button').nth(3).click()
    shot('05-mobile')
    question('What did the workers pack for export?')
    assert 'cotton' in loc('.answer').last.inner_text()
    shot('mobile-chat')
    if online:
        size(1280,800)
        loc('.language').click()
        loc('.mic').click()
        loc('.recording').wait_for(timeout=6000)
        p.wait_for_timeout(7200)
        loc('.recording').click()
        loc('.compose input').wait_for()
        transcript=loc('.compose input').input_value()
        print('Dictation',transcript,flush=True)
        assert transcript
    browser.close()
    print('JS errors',errors)
    assert not errors
if online: server.shutdown()

