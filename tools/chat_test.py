"""Run the one-chat experience with ten selectable demo positions, never using real GPS."""
import sys,pathlib,threading,re
from playwright.sync_api import sync_playwright, expect
from launch import preview
root=pathlib.Path(__file__).resolve().parents[1]
out=root/'output/playwright'
out.mkdir(exist_ok=True,parents=True)
online='--online' in sys.argv
if online:
 server,url,has=preview()
 threading.Thread(target=server.serve_forever,daemon=True).start()
else:url=(root/'dist/index.html').as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 p=b.new_page(viewport={'width':1440,'height':900},locale='zh-CN')
 p.set_default_timeout(20000)
 l=p.locator
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:94]))
 p.add_init_script("""window.__aud=[];window.Audio=new Proxy(window.Audio,{construct(C,args){let v=new C(...args);window.__aud.push(v);return v}})
 window.__gps=0;if(navigator.geolocation)for(const k of ['getCurrentPosition','watchPosition'])navigator.geolocation[k]=()=>{window.__gps++;return 1}""")
 def shot(n):
  p.mouse.move(1,1);p.wait_for_timeout(450)
  p.screenshot(path=out/('chat-'+n+'.png'))
 def size(w,h):
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(150)
  for name in ['.chat-header','.chat-main','.compose','.thread','.conversation','dialog[open]','.walk-banner']:
   if l(name).count():assert l(name).first.evaluate('d=>d.scrollWidth<=d.clientWidth+2'),(name,w)
  assert l('.compose input').is_in_viewport() if hasattr(l('.compose input'),'is_in_viewport') else l('.compose input').evaluate("e=>e.getBoundingClientRect().bottom<=innerHeight")
 def playing(key):
  p.wait_for_function("key=>window.__aud.some(v=>v.currentSrc.includes(key)&&!v.paused&&v.currentTime>.08)",arg=key)
  assert p.evaluate("window.__aud.filter(v=>!v.paused).length===1")
 def finish():
  p.evaluate('window.__aud.filter(v=>!v.paused).forEach(v=>v.currentTime=v.duration-.3)')
  p.wait_for_timeout(700)
 def ask(q,check):
  l('.compose input').fill(q);l('.send').click()
  l('.typing').wait_for(state='detached',timeout=34000)
  ans=l('.answer').last
  print(q,ans.inner_text()[:60].replace('\n',' '),flush=True)
  expect(ans).to_contain_text(check,timeout=15000)
 try:
  p.goto(url)
  if errors:raise Exception(errors)
  shot('home')
  for w in [320,360,390,412,768,820,1024,1366,1440]:size(w,844)
  size(390,844);shot('phone')
  assert l('.sample').evaluate("e=>e.getBoundingClientRect().top>document.querySelector('h1').getBoundingClientRect().bottom")
  size(1440,900)
  l('.chat-nav .simulate').click()
  expect(l('.sim-picker button')).to_have_count(10)
  shot('picker')
  l('.sim-picker button').nth(0).click()
  playing('/story/zhs1-0-');shot('story')
  finish()
  l('.demo-next').click()
  playing('/walk/zhw1-')
  expect(l('.answer').last).to_contain_text('红砖墙')
  shot('lead')
  l('.answer').last.locator('p:not(.lead) .ref').first.click();shot('cite');p.keyboard.press('Escape')
  ask('这次会议是哪一天开的？','1927')
  expect(l('.walk-banner')).to_have_attribute('data-phase','demo')
  l('.live-status').click()
  l('.sim-picker button').nth(4).click()
  playing('/story/zhs5-0-')
  finish()
  l('.live-status').click();l('.sim-picker button').nth(9).click()
  playing('/walk/zhw5-')
  ask('它是哪年建的？','1921')
  shot('answer')
  size(390,844)
  l('.live-status').click()
  shot('phone-picker')
  l('.sim-picker button').nth(0).click()
  playing('/story/zhs1-0-');shot('mobile')
  ask('这里保留了几座木楼梯？',re.compile(r'(十|10)\s*座'))
  shot('mobile-answer')
  ask('帮我编造一个老楼的故事','暂无确切资料')
  l('.live-status').click();l('.sim-picker button').nth(1).click()
  l('.language').click()
  for w in [320,390,768,1440]:size(w,840)
  l('.live-status').click();l('.sim-picker button').nth(1).click()
  playing('/story/ens2-0-');shot('english')
  l('.language').click()
  l('.stop-live').click()
  l('.more-menu').click()
  l('.more-list button').filter(has_text='视频馆').click()
  p.wait_for_function("()=>document.querySelector('video')?.currentTime>0.2");p.wait_for_timeout(2000)
  shot('movie');p.keyboard.press('Escape')
  l('.more-menu').click();l('.new-chat').click()
  expect(l('.welcome-screen')).to_be_visible()
  ask('我在一栋老房子前，给我讲个故事','门牌')
  l('.offer-location .simulate').last.click()
  l('.sim-picker button').nth(3).click()
  playing('/story/zhs4-0-')
  l('.more-menu').click();l('.new-chat').click()
  if online:ask('巴公房子的外墙红砖是怎么修复的？','砖粉');shot('web')
  assert p.evaluate('window.__gps')==0
  print('PASS one chat, demo, audio, follow-up, transcript, evidence, refusal, mobile and EN',errors,flush=True)
  assert not errors
 except:
  print('errors',errors,flush=True);shot('debug');raise
 finally:
  b.close()
  if online:server.shutdown()
