"""Runs 20 billed browser requests against DeepSeek, using the Windows demo account."""
import pathlib,json,threading,subprocess,concurrent.futures
from playwright.sync_api import sync_playwright
from launch import preview
root=pathlib.Path(__file__).resolve().parents[1]
cases=json.loads((root/'tests/questions.json').read_text('utf8'))
facts=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {facts} from './src/places.js';console.log(JSON.stringify(facts))"],cwd=root))
server,url,ready=preview()
assert ready
threading.Thread(target=server.serve_forever,daemon=True).start()
def run(batch):
    data=[]
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(channel='msedge')
        page=browser.new_page(viewport={'width':1440,'height':900})
        page.goto(url)
        page.set_default_timeout(25500)
        loc=page.locator
        en=False
        for q,wanted in batch:
            if q.isascii()!=en:
                loc('.language').click()
                en=not en
            loc('.compose input').fill(q)
            loc('.send').click()
            loc('.typing').wait_for(state='detached')
            msg=loc('.answer').last
            text=msg.inner_text()
            ids=[f['id'] for f in facts if f['en' if en else 'zh'] in text]
            offline='本地资料' in text or 'Local' in text
            row={'question':q,'expected':wanted,'returned':ids,'match':wanted in ids,'online':not offline}
            print(row,flush=True)
            data.append(row)
        browser.close()
    return data
try:
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        rows=sum(pool.map(run,[cases[:10],cases[10:]]),[])
    print('Match',sum(r['match'] for r in rows),'Online',sum(r['online'] for r in rows))
    (root/'docs/实测记录.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
finally:
    server.shutdown()
