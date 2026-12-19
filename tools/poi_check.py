"""Compare AMap POI names and positions with reference points. Never read GPS."""
import threading
from playwright.sync_api import sync_playwright,expect
from launch import preview
s,url,_=preview()
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 p=b.new_page()
 p.goto(url)
 p.locator('.start-walking').click()
 expect(p.locator('.map-canvas')).to_have_attribute('data-state','ready',timeout=30000)
 f=p.frames[1]
 print('marker',f.evaluate('''()=>[markers[0].getPosition().toString(),map.lngLatToContainer(markers[0].getPosition()).toString(),JSON.stringify(document.querySelector('.pin.current').getBoundingClientRect())]'''),flush=True)
 f.evaluate('''()=>new Promise(resolve=>AMap.plugin('AMap.PlaceSearch',resolve))''')
 for i,term in enumerate(['巴公房子','大智门火车站','汉口东正教堂','平和打包厂','汉口汇丰银行旧址','詹天佑故居','八七会议会址','汉口国民政府外交部旧址','武汉中共中央机关旧址','汉口花旗银行旧址']):
  print(i,term,f.evaluate('''([i,term])=>new Promise(resolve=>{
  const q=new AMap.PlaceSearch({city:"武汉",citylimit:true,pageSize:8})
  const pre=sites[i]
  q.search(term,(s,r)=>resolve([pre.toString(),s,s==='complete'?r.poiList.pois.slice(0,5).map(p=>[p.name,p.address,p.location.toString(),Math.round(p.location.distance(pre))]):r.info||'unavailable']))
  setTimeout(()=>resolve(['timeout']),8000)
  })''',[i,term]),flush=True)
  p.wait_for_timeout(340)
 b.close()
s.shutdown()
