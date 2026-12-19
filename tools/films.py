"""Render the 20 original, cited audiovisual guides. No network or external footage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,json,sys,concurrent.futures
root=Path(__file__).resolve().parents[1]
out=root/'public/films'
out.mkdir(parents=True,exist_ok=True)
work=root/'output/frames'
work.mkdir(parents=True,exist_ok=True)
db=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {places} from './src/places.js';import {sources} from './src/sources.js';console.log(JSON.stringify({places,sources}))"],cwd=root))
audio=json.loads((root/'src/voice/catalog.json').read_text())
heads=[
 [('街角的三角形','A triangle at the corner'),('兄弟与公寓','Two brothers'),('尖角上的厅室','The corner hall')],
 [('四座塔堡','Four towers'),('1903 年启用','Opened in 1903'),('1917 年改建','Rebuilt in 1917')],
 [('鄱阳街 38 号','38 Poyang St'),('1892—1895','1892–1895'),('同在平和坊','Pinghe Block'),('2014 年列入省保','Listed in 2014')],
 [('1905 年落成','Built in 1905'),('沿长江远行','Along the Yangtze'),('厂房里的燕尾','Swallowtail beams')],
 [('分行先开业','The branch opens'),('1917 年落成','Built in 1917'),('路口的两家银行','Two banks')],
 [('洞庭街 65 号','65 Dongting St'),('工程师的家','An engineer’s home'),('1912—1919','1912–1919')],
 [('从旧门牌说起','An old address'),('后巷旁的二楼','The upstairs room'),('1927 年 8 月 7 日','August 7, 1927')],
 [('一元路 5 号','5 Yiyuan Rd'),('老楼里的办公地','Former offices'),('门廊与立柱','The portico')],
 [('四民街的门牌','Simin Street'),('“61 号”','Number 61'),('三处旧址','Three sites')],
 [('屋顶上的年份','A date in stone'),('设计与营造','Design and craft'),('八根立柱','Eight columns')]
]
def encode(job):
    stem,clips=job
    total=sum(c[2] for c in clips)
    spec=work/(stem+'.ffconcat')
    timeline='ffconcat version 1.0\n'
    for still,_,duration in clips:
        timeline+=f"file '{still.name}'\nduration {duration:.4f}\n"
    spec.write_text(timeline+f"file '{clips[-1][0].name}'\n",encoding='ascii')
    args=['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(spec)]
    for _,voice,_ in clips:args+=['-i',str(voice)]
    lines=[''.join(f'[{i+1}:a]' for i in range(len(clips)))+f'concat=n={len(clips)}:v=0:a=1[sound]']
    # Timeline and a waveform generated from the recorded narration.
    lines+=['[sound]asplit=2[track][meter]','[meter]showwaves=s=148x38:mode=cline:rate=20:colors=0xe5b77b[wave]',
            '[0:v]fps=20,format=yuv420p[base]','[base][wave]overlay=973:22:eof_action=pass[withwave]',
            f'color=c=0xc97b4e:s=1280x8:r=20:d={total:.4f}[line]',
            f'[withwave][line]overlay=x=-1280+1280*t/{total:.4f}:y=712:shortest=1[v]']
    dest=out/(stem+'.mp4')
    args+=['-filter_complex',';'.join(lines),'-map','[v]','-map','[track]','-c:v','libx264','-crf','20','-threads','3','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','80k','-movflags','+faststart','-metadata','comment=AI illustrated guide. DeepSeek Stella. See in-frame references.',str(dest)]
    subprocess.run(args,check=True)
    print(stem,round(total,2),round(dest.stat().st_size/1024),'KiB',flush=True)

with sync_playwright() as pw,concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    b=pw.chromium.launch(channel='msedge')
    page=b.new_page(viewport={'width':1280,'height':720})
    page.goto((root/'tools/film.html').as_uri())
    jobs=[]
    for p in db['places']:
        i=p['id']
        for lang in ['zh','en']:
            stem=f"{lang}-{i+1:02d}"
            if len(sys.argv)>1 and stem not in sys.argv[1:]:continue
            clips=[]
            for j,f in enumerate(p['tour']):
                ref=db['sources'][f['ref']-1]
                data={'en':lang=='en','j':j,'place':p[lang],'id':i,'head':heads[i][j][int(lang=='en')],'caption':f[lang],'ref':f['ref'],'source':ref['org']+'   /   '+ref['title'],'n':len(p['tour'])}
                page.evaluate('d=>show(d)',data)
                still=work/(stem+f'-{j}.png')
                page.screenshot(path=still)
                clip=audio[lang+str(f['id'])]
                voice=root/'src/voice'/(clip['name']+'.mp3')
                clips.append((still,voice,clip['sec']))
            jobs.append(pool.submit(encode,(stem,clips)))
    b.close()
    for j in jobs:j.result()
