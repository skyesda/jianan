"""Real AMap in Edge using simulated visitor locations; no personal GPS."""
from launch import preview
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import threading
out=Path(__file__).resolve().parents[1]/'output/playwright'
server,url,_=preview()
threading.Thread(target=server.serve_forever,daemon=True).start()
a=dict(latitude=30.58863,longitude=114.29439,accuracy=6)
b=dict(latitude=30.58906,longitude=114.29448,accuracy=6)
mid=dict(latitude=30.58884,longitude=114.29443,accuracy=20)
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='msedge')
 c=browser.new_context(geolocation=a,permissions=['geolocation'],viewport=dict(width=1440,height=900),locale='zh-CN')
 p=c.new_page()
 p.set_default_timeout(25000)
 errors=[]
 p.on('pageerror',lambda err:errors.append(type(err).__name__))
 p.on('request',lambda req:errors.append('Unexpected model request') if req.url.startswith('https://api.deepseek.com') else None)
 p.add_init_script("""window.__aud=[];window.Audio=new Proxy(window.Audio,{construct(C,args){let v=new C(...args);window.__aud.push(v);return v}})
 const geol=navigator.geolocation
 if(geol){const watch=geol.watchPosition.bind(geol),clear=geol.clearWatch.bind(geol)
 window.__active=0;geol.watchPosition=(...args)=>{window.__active++;return watch(...args)}
 geol.clearWatch=id=>{window.__active--;return clear(id)}}""")
 l=p.locator
 def snap(name):
  p.mouse.move(0,0)
  p.wait_for_timeout(900)
  p.screenshot(path=out/('live-'+name+'.png'))
 def mode(key):
  expect(l('.walk-banner')).to_have_attribute('data-mode',key,timeout=18000)
 def state(key):
  expect(l('.walk-banner')).to_have_attribute('data-phase',key)
 def playing(key):
  p.wait_for_function("key=>window.__aud.some(v=>v.currentSrc.includes(key)&&!v.paused&&v.currentTime>.12)",arg=key)
 def finish():
  p.evaluate("window.__aud.filter(v=>!v.paused).forEach(v=>v.currentTime=v.duration-.3)")
  p.wait_for_timeout(720)
 def fit(w,h):
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(300)
  for selector in ['.chat-main','.thread','.walk-banner','.conversation']:
   assert l(selector).evaluate('d=>d.scrollWidth<=d.clientWidth+1'),(w,selector)
 def no_gps():
  assert p.evaluate('window.__active')==0
 try:
  p.goto(url)
  no_gps()
  c.set_geolocation(a)
  l('.go-live').click()
  state('tracking')
  expect(l('.map-canvas')).to_have_attribute('data-state','ready',timeout=32000)
  frame=p.frame_locator('iframe')
  print('AMap loaded without leaving chat',flush=True)
  c.set_geolocation(dict(a,longitude=114.29440))
  mode('settling')
  p.wait_for_function("()=>window.__aud.some(v=>v.src.includes('/walk/')||v.src.includes('/story/'))")
  assert p.evaluate('window.__active')==1
  c.set_geolocation(dict(a,longitude=114.29440))
  playing('/story/zhs1-0-')
  mode('heard')
  l('.map-button').click();p.wait_for_timeout(1100);snap('map')
  expect(frame.locator('.me')).to_have_count(1,timeout=14000)
  expect(frame.locator('.pin.current')).to_have_count(1)
  l('.float-map .ico').click();state('tracking')
  print('Stable stop played the first story',flush=True)
  finish()
  c.set_geolocation(mid);mode('ambiguous')
  p.wait_for_timeout(4900)
  mode('ambiguous')
  assert p.evaluate('window.__aud.every(v=>v.paused)')
  snap('overlap')
  c.set_geolocation(b)
  mode('settling')
  playing('/walk/zhw1-')
  expect(l('.answer .lead').last).to_contain_text('红砖墙')
  expect(l('.chapter').last).to_contain_text('八七')
  snap('lead')
  print('Ambiguous held; second stop linked by cited voiceover',flush=True)
  finish();playing('/story/zhs7-0-')
  finish()
  l('.compose input').fill('这里以前叫什么？')
  c.set_geolocation(a);mode('heard')
  l('.compose input').fill('')
  p.wait_for_timeout(5000)
  assert p.evaluate('window.__aud.every(v=>v.paused)')
  l('.pause-live').click();no_gps()
  c.set_geolocation(b);state('paused')
  c.set_geolocation(b);l('.go-live').click();mode('heard')
  l('.stop-live').click();no_gps()
  l('.chat-nav .simulate').click();l('.sim-picker button').first.click()
  playing('/story/zhs1-0-');no_gps()
  finish()
  l('.demo-next').click();playing('/walk/zhw1-')
  for size in [(390,844),(320,670),(768,950),(1440,900)]:fit(*size)
  fit(390,844)
  snap('mobile')
  l('.stop-live').click()
  no_gps()
  print('Return, pause, resume and demo passed',flush=True)
  l('.more-menu').click();l('.new-chat').click()
  p.evaluate("()=>{navigator.geolocation.watchPosition=(s,e)=>{setTimeout(()=>e({code:1}),100);window.__active++;return 101}}")
  l('.go-live').click()
  expect(l('.live-status')).to_contain_text('没有定位权限')
  no_gps()
  l('.rescue .demo').click();playing('/story/zhs1-0-');no_gps()
  assert not errors, errors
  print('Close cleanup and permission denial passed; no model requests',flush=True)
 except:
  print('timeline',p.evaluate("window.__log?.slice(-30)"),flush=True)
  snap('debug')
  print('banner',l('.live-status').inner_text() if l('.live-status').count() else 'closed',flush=True)
  print('state',l('.map-canvas').get_attribute('data-state') if l('.map-canvas').count() else 'closed',errors,flush=True)
  raise
 finally:
  browser.close();server.shutdown()
