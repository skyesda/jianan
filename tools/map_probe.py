"""Check mobile static deployment with and without a per-session AMap configuration."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from map_local import local_map
root=Path(__file__).resolve().parents[1]
class Local(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):super().__init__(*args,directory=str(root/'web'),**kw)
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Local)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge')
    p=b.new_page(is_mobile=True,has_touch=True,viewport={'width':375,'height':812})
    p.goto(f'http://127.0.0.1:{server.server_port}/')
    l=p.locator
    def labels():
        assert l('.mini-map button').count()==10
        assert p.evaluate("""()=>{const btns=[...document.querySelectorAll('.mini-map button')].map(b=>b.getBoundingClientRect())
            return btns.every((b,i)=>btns.every((a,j)=>i===j||a.right<=b.left||a.bottom<=b.top||a.left>=b.right||a.top>=b.bottom))
        }""")
    l('.sample').click()
    l('.map-button').click()
    expect(l('.map-canvas')).to_have_attribute('data-state','off')
    for w,h in [(320,665),(375,812)]:
        p.set_viewport_size({'width':w,'height':h})
        labels()
    p.screenshot(path=root/'output/playwright/offmap.png')
    pair=local_map()
    if pair:
        l('.map-settings').click()
        p.evaluate("""d=>{const a=document.querySelectorAll('.map-widget input');a[0].value=d.key;a[1].value=d.code;for(const n of a)n.dispatchEvent(new Event('input'))}""",pair)
        l('.map-widget button[type=submit]').click()
        expect(l('.map-canvas')).to_have_attribute('data-state','ready',timeout=30000)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        l('.map-settings').click()
        l('.map-widget button[type=button]').click()
        expect(l('.map-canvas')).to_have_attribute('data-state','off')
        print('Mobile map entry, AMap and clearing configuration passed',flush=True)
    l('.float-map .ico').click()
    l('.stop-live').click()
    l('.language').click()
    l('.chat-nav .simulate').click()
    l('.sim-picker button').nth(1).click()
    l('.map-button').click()
    expect(l('.map-canvas')).to_have_attribute('data-state','off')
    labels()
    l('.float-map .ico').click()
    expect(l('.listen-track').last).not_to_contain_text('00:00',timeout=18000)
    p.screenshot(path=root/'output/playwright/offmap-en.png')
    print("Mobile labels and offline English walk passed",flush=True)
    b.close()
server.shutdown()
server.server_close()
