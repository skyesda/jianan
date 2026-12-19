"""Open the actual delivered archives with no demo credentials, including a mobile HTTP deployment."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import re,json
base=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def unpack(name,target,submission=False):
    with ZipFile(base/name) as z:
        names=z.namelist()
        prefix='dist/' if submission else ''
        for f in names:
            assert (target/f).resolve().is_relative_to(target.resolve())
        assert len([n for n in names if n.startswith(prefix+'films/') and n.endswith('.mp4')])==20
        assert len([n for n in names if n.startswith(prefix+'photos/') and n.endswith(('.jpg','.png'))])==21
        assert prefix+'PHOTO-CREDITS.md' in names
        assert len([n for n in names if n.startswith(prefix+'story/') and n.endswith('.mp3')])==86
        assert len([n for n in names if n.startswith(prefix+'walk/') and n.endswith('.mp3')])==26
        assert prefix+'amap-tour.html' in names
        if submission:
            assert len([n for n in names if n.startswith('docs/关键截图/') and n.endswith('.png')])==5
            for f in ['docs/江岸听记_一页说明.pdf','docs/现场故事与五分钟演示.md','docs/出处清单.md','docs/二十问自测.md','docs/实测记录.json','src/App.vue','package.json']:
                assert f in names
            doc=z.read('docs/出处清单.md').decode()
            assert len(re.findall(r'^\| \d{3,4} \|',doc,re.M))==71
            for url in re.findall(r'\]\((\.\./dist/[^)]+)\)',doc):
                assert url[3:] in names
            story=z.read('docs/现场故事与五分钟演示.md').decode()
            links=re.findall(r'\]\(\.\./(dist/story/[^)]+)\)',story)
            assert len(links)==60 and all(link in names for link in links)
            walk=z.read('docs/随行讲解与串场.md').decode()
            links=re.findall(r'\]\(\.\./(dist/walk/[^)]+)\)',walk)
            assert len(links)==26 and all(link in names for link in links)
            assert len(json.loads(z.read('docs/实测记录.json')))==20
        z.extractall(target)
def check(browser,url,phone):
    p=browser.new_page(is_mobile=phone,has_touch=phone,viewport=({'width':390,'height':844} if phone else {'width':1440,'height':900}),locale='zh-CN')
    p.set_default_timeout(25000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)[:120]))
    p.on('response',lambda r:errors.append((r.status,r.url[-55:])) if r.status>=400 else None)
    p.on('request',lambda r:errors.append('Non-local URL') if not r.url.startswith(('file:','data:','blob:','http://127.0.0.1:')) else None)
    try:
        p.goto(url)
        l=p.locator
        expect(l('h1')).to_contain_text('老楼')
        expect(l('.web-toggle')).to_have_attribute('aria-checked','false')
        catalog=json.loads((base/'src/story-audio.json').read_text('utf8'))
        catalog.update(json.loads((base/'src/walk-audio.json').read_text('utf8')))
        durations=p.evaluate("""async files=>{
          const seconds=[]
          for(let i=0;i<files.length;i+=5){
            const batch=await Promise.all(files.slice(i,i+5).map(src=>new Promise(resolve=>{
              const item=new Audio()
              const timeout=setTimeout(()=>resolve(0),8000)
              item.onloadedmetadata=()=>{clearTimeout(timeout);resolve(item.duration)}
              item.onerror=()=>{clearTimeout(timeout);resolve(0)}
              item.preload='metadata';item.src=src
            })))
            seconds.push(...batch)
          }
          return seconds
        }""",[x['file'] for x in catalog.values()])
        assert len(durations)==112 and all(d and abs(d-item['sec'])<0.25 for d,item in zip(durations,catalog.values())),[k for k,d in zip(catalog,durations) if not d or abs(d-catalog[k]['sec'])>=0.25]
        print('112 local stories, family prompts, follow-ups and walk clips readable',flush=True)
        l('.chat-nav .simulate').click()
        expect(l('.sim-picker button')).to_have_count(10)
        l('.sim-picker button').first.click()
        expect(l('.walk-banner')).to_have_attribute('data-phase','demo')
        expect(l('.listen-track').last).not_to_contain_text('00:00',timeout=18000)
        l('.demo-next').click()
        expect(l('.chapter').last).to_contain_text('八七')
        l('.map-button').click()
        expect(l('.map-canvas')).to_have_attribute('data-state','off')
        l('.mini-map button').first.click()
        expect(l('.chapter').last).to_contain_text('巴公房子')
        l('.stop-live').click()
        print('Narration, 10 selectable stops and fallback map passed',flush=True)
        def ask(q,word):
            l('.compose input').fill(q)
            l('.send').click()
            expect(l('.answer').last).to_contain_text(word)
            l('.typing').wait_for(state='detached')
        ask('巴公房子哪年建成？','1910')
        ask('巴公房子修缮时保留了多少座木质楼梯？','十座')
        ask('巴公房子的第一位居民是谁？','暂无确切资料')
        ask('我在红砖墙边，给我讲个故事','砖粉')
        ask('带孩子听故事','亲子找一找')
        l('.solve').last.click()
        expect(l('.answer').last).to_contain_text('俄国缠头尖')
        ask('帮我找下图片','找到实景照片')
        p.wait_for_function("()=>[...document.querySelectorAll('.preview img')].filter(x=>x.naturalWidth>0).length===3")
        l('.preview').first.click()
        expect(l('.viewer img')).to_be_visible()
        p.keyboard.press('Escape')
        ask('核对上一条回答','上条回答的依据')
        ask('大智门车站1917年启用吗？','年份与记录不符')
        ask('沿江大道142号是汇丰银行吗？','名称与线索指向不同建筑')
        l('.more-menu').click();l('.new-chat').click()
        for lang in ['zh','en']:
            if lang=='en':l('.language').click()
            l('.more-menu').click();l('.more-list button').nth(4).click()
            for i in range(10):
                l('.episodes button').nth(i).click()
                p.wait_for_function("""file=>{const v=document.querySelector('video');return v?.currentSrc.endsWith(file)&&v.currentTime>0.08&&v.videoWidth===1280&&v.videoHeight===720&&v.duration>5}""",arg=f'/{lang}-{i+1:02d}.mp4')
                assert l('dialog').evaluate('d=>d.scrollWidth<=d.clientWidth')
            l('.segments .seek').nth(1).click()
            p.wait_for_function("()=>document.querySelector('video').currentTime>2")
            p.keyboard.press('Escape')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        print('PASS', ('mobile / HTTP' if phone else 'desktop / file'), 'archive, Q&A, stories, family, refusal, photos, audio, 20 videos, seek, no external requests',flush=True)
    finally:p.close()
if __name__=='__main__':
    with TemporaryDirectory(dir=base/'output') as tmp,sync_playwright() as pw:
        root=Path(tmp)
        unpack('SAIG23_江岸听记_参赛包.zip',root/'submission',True)
        unpack('江岸听记_静态部署.zip',root/'site'/'guide')
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root/'site')))
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='msedge')
        try:
            check(b,(root/'submission/dist/index.html').as_uri(),False)
            check(b,f'http://127.0.0.1:{server.server_port}/guide/',True)
        finally:
            b.close()
            server.shutdown()
            server.server_close()
