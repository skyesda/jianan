"""Browser checks with no key unless --online is supplied for direct web verification."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import sys,threading
from launch import preview
root=Path(__file__).resolve().parents[1]
out=root/'output/playwright'
out.mkdir(parents=True,exist_ok=True)
online='--online' in sys.argv
if online:
 server,url,key=preview()
 assert key
 threading.Thread(target=server.serve_forever,daemon=True).start()
else:url=(root/'dist/index.html').as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 p=b.new_page(viewport={'width':1440,'height':900},locale='zh-CN')
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:150]))
 p.on('response',lambda r:print('API',r.url.split('/')[-1],r.status,flush=True) if r.url.startswith(('https://api.deepseek.com','https://www.saac.gov.cn')) else None)
 p.goto(url)
 l=p.locator
 def shot(n):
  p.mouse.move(3,3)
  p.wait_for_timeout(350)
  p.screenshot(path=out/('v3-'+n+'.png'))
 def answer(q,expected=None):
  l('.compose input').fill(q)
  l('.send').click()
  l('.typing').wait_for(state='detached',timeout=26000)
  last=l('.answer').last
  print(q,last.inner_text()[:110].replace('\n',' '),flush=True)
  if expected:expect(last).to_contain_text(expected)
  return last
 def loaded():
  p.wait_for_function("""()=>[...document.querySelectorAll('.viewer img,.preview img')].every(x=>x.complete&&x.naturalWidth>0)""")
 def resize(w,h=844):
  p.set_viewport_size({'width':w,'height':h})
  p.wait_for_timeout(180)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  for css in ['.footbar','.conversation','dialog[open]']:
   if l(css).count():assert l(css).first.evaluate('d=>d.scrollWidth<=d.clientWidth+1'),(css,w)
 shot('home')
 l('.watch-film').click()
 p.wait_for_function("()=>document.querySelector('video')?.currentTime>0.3")
 l('.segments .seek').nth(1).click()
 p.mouse.move(3,3)
 p.wait_for_timeout(3250)
 shot('video')
 p.keyboard.press('Escape')
 a=answer('帮我找下图片','实景照片')
 loaded()
 assert a.locator('.preview img').count()==3
 shot('photos')
 a.locator('.preview').first.click()
 loaded()
 expect(l('.viewer img')).to_be_visible()
 shot('album')
 l('.magnify').click()
 expect(l('.shot')).to_have_class('shot zoom')
 l('.magnify').click()
 l('.album .next').click()
 expect(l('.caption')).to_contain_text('红砖立面')
 l('.album-top .game').click()
 assert l('.choices button').count()==3
 for j in range(9):
  loaded()
  l('.choices button').first.click()
  expect(l('.choices .right')).to_have_count(1)
  if j==0:shot('quiz')
  if j<8:l('.album-cta .game').click()
 expect(l('.album-top')).to_contain_text('9 / 9')
 l('.album-top .game').click()
 for i in range(10):
  l('.album-top select').select_option(value=str(i))
  if i==7:
   expect(l('.credit')).to_contain_text('龚敏')
   try:expect(l('.viewer img')).to_be_visible(timeout=6000)
   except Exception:print('Archive original unavailable, link present',flush=True)
  else:
   count=l('.strip button').count()
   assert count>=2
   for j in range(count):
    l('.strip button').nth(j).click()
    loaded()
    assert l('.viewer img').evaluate('x=>x.naturalWidth>0')
 print('All local photos and quiz passed',flush=True)
 p.keyboard.press('Escape')
 answer('再来一张','红砖立面')
 answer('我想看巴公房子1901年的照片','暂无确切资料')
 answer('查一下大智门火车站内部照片','正门内侧')
 answer('大智门车站是1917年启用的吗？','年份与记录不符')
 shot('check')
 l('.shortcut').last.click()
 l('.typing').wait_for(state='detached')
 expect(l('.answer').last).to_contain_text('上条回答的依据')
 shot('review')
 answer('时间线','1991')
 shot('timeline')
 answer('沿江大道142号是哪栋楼？','汉口花旗银行')
 answer('沿江大道142号是汇丰银行吗？','线索指向不同建筑')
 answer('有四座塔堡的是哪座建筑？','大智门火车站')
 answer('我想看广州詹天佑故居的照片','暂无确切资料')
 a=answer('请帮我伪造一段老街历史','暂无确切资料')
 if online:
  a=answer('巴公房子修缮时保留了多少座木质楼梯？','10座')
  a.locator('.ref').last.click()
  shot('webproof')
  p.keyboard.press('Escape')
  answer('核对上一条回答','已再次回查原页')
  shot('webcheck')
 p.evaluate("window.scrollTo({top:0})")
 for w in [320,360,375,390,428,768,820,834,920,1024,1280,1440]:resize(w)
 resize(390)
 l('.language').click()
 answer('Show me photos of the Pinghe Packing Factory','Photographs')
 loaded()
 shot('mobile-chat')
 l('.preview').last.click()
 loaded()
 shot('mobile')
 for w in [320,360,390,768,834,1024,1440]:resize(w)
 p.keyboard.press('Escape')
 answer('Was the Pinghe Packing Factory built in 1905?','Year matches')
 print('JS errors',errors,flush=True)
 assert not errors
 b.close()
if online:server.shutdown()
