"""Fetch the registered public documents for a local text check. Needs requests, beautifulsoup4 and pymupdf."""
import json,subprocess,pathlib,requests,fitz,bs4,time,sys
from urllib.parse import urlsplit
base=pathlib.Path(__file__).resolve().parents[1]
out=base/'output/evidence'
out.mkdir(exist_ok=True,parents=True)
sources=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {sources} from './src/sources.js';console.log(JSON.stringify(sources))"],cwd=base))
failed=[]
for s in sources:
 dest=out/(str(s['id'])+'.txt')
 if dest.exists() and '--refresh' not in sys.argv:continue
 u=urlsplit(s['url'])
 assert u.scheme=='https' and u.hostname.endswith('.gov.cn')
 try:
  res=requests.get(s['url'],timeout=30,headers={'User-Agent':'JiangAnWalks/1.0 (education; public archive link check)'})
  res.raise_for_status()
  if res.content.startswith(b'%PDF'):
   with fitz.open(stream=res.content,filetype='pdf') as doc:
    body='\n'.join(f'PAGE {j+1}\n'+p.get_text() for j,p in enumerate(doc))
  else:
   soup=bs4.BeautifulSoup(res.content.decode('utf8',errors='replace'),'html.parser')
   for x in soup.select('script,style,iframe'):x.decompose()
   body='\n'.join(' '.join(y.get_text(strip=True) for y in x.find_all(['td','th'])) if x.name=='tr' else x.get_text(' ',strip=True) for x in soup.select('p,tr,h1,h2') if not x.find_parent(['tr','p']))
   if len(body)<180:body=soup.get_text(' ',strip=True)
  if len(body)<100:raise ValueError('no text')
  dest.write_text(body,'utf8')
  print(s['id'],len(body))
 except Exception as e:
  print(s['id'],str(e)[:120])
  failed.append(s['id'])
 time.sleep(1)
if failed:raise SystemExit('Unavailable sources: '+str(failed))
