from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.lib.colors import HexColor
import json,subprocess,fitz,html,shutil

root=Path(__file__).resolve().parents[1]
docs=root/'docs'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {places,facts} from './src/places.js';import {sources} from './src/sources.js';import {films} from './src/films.js';console.log(JSON.stringify({places,facts,sources,films}))"],cwd=root))
quiz=json.loads((docs/'实测记录.json').read_text(encoding='utf8'))
match=sum(r['match'] for r in quiz)
online=sum(r['online'] for r in quiz)
assert len(quiz)==20
facts={f['id']:f for f in data['facts']}
sources=data['sources']
registry=['# 江岸听记 · 史料出处清单','','2026 年 12 月 18 日核对。页面角标对应下列出处编号。中英文讲稿均为据公开资料整理的解说，插画仅作示意。','','[逐条定位与史实核查记录](史实核查记录.md) · [22 张实景照片、拍摄信息及授权](../dist/PHOTO-CREDITS.md)','','## 公开资料索引','']
for s in sources:
    registry.append(f"{s['id']}. [{s['title']}]({s['url']})　{s['org']} ｜ {s['section']}")
registry+=['','## 视频出处','','内置 10 组中英文短片以 AI 示意插画、海星合成女声和双语字幕呈现。各片画面下方列出资料编号，视频馆点击章节右侧角标即可逐句核对。原始讲稿对应下表的条目编号。','']
for p in data['places']:
    ids='、'.join(str(f['id']) for f in p['tour'])
    registry.append(f"- {p['zh']}　[中文](../dist/films/zh-{p['id']+1:02d}.mp4) ｜ [English](../dist/films/en-{p['id']+1:02d}.mp4)　{ids}")
registry+=['','### 江岸官方影像','','以下是江岸区政府网站发布页。部分影片介绍整条街区，保留原站音画，能否播放取决于原站访问条件。','']
for film in data['films']:
    registry.append(f"- [{film['zh']}]({film['url']})　{film['org']} ｜ {film['date']}")
registry+=['','## 联网引用','','W 开头的编号只对应当次检索。网页检索限武汉市、江岸区、湖北省、武汉市政协和国家档案局的指定政府域名。点击回答内的 W 角标可查看所引原句、网址和可识别的正文发布日期。点击“联网资料”可看相关页面，未引用的搜索结果仅供进一步阅读。联网原句保留中文，可用复制按钮一并保存回答与链接。动态结果随原站更新，未计入下列 71 条固定讲稿。','','## 逐条对照表','']
for p in data['places']:
    registry+=['',f"### {p['zh']} · {p['en']}",'','| 编号 | 中文 | English | 出处 |','| --- | --- | --- | --- |']
    for f in p['facts']:
        s=sources[f['ref']-1]
        registry.append(f"| {f['id']} | {f['zh']} | {f['en']} | [{s['id']:02d}]({s['url']}) |")
registry.insert(4,'[30 个现场视角的中英故事、录音、逐段出处和五分钟演示](现场故事与五分钟演示.md)\n')
registry.insert(5,'[高德随行说明、12 组双语串场、录音与依据](随行讲解与串场.md)\n')
(docs/'出处清单.md').write_text('\n'.join(registry),encoding='utf8')
log=['# 二十问自测','','每栋建筑两问，含中英文。浏览器向页面提交问题，逐项检查回答是否含预先标注的目标史料。记录区分在线结果与本地模式。自测题与资料库一起编写，不能据此推断现场得分。','','| 测试问题 | 预期条目 | 实际条目 | 路径 | 命中 |','| --- | --- | --- | --- | --- |']
for q in quiz:
    log.append('| {} | {} | {} | {} | {} |'.format(q['question'],q['expected'],'、'.join(map(str,q['returned'])),'DeepSeek' if q['online'] else '本地','是' if q['match'] else '否'))
log+=['','另行实测了未收录的问题“当年第一位旅客的名字是什么？”，页面显示“暂无确切资料”。详见同目录的出处清单与实测记录。']
(docs/'二十问自测.md').write_text('\n'.join(log),encoding='utf8')
from reportlab.lib.utils import ImageReader
for name,file in [('Body','msyh.ttc'),('Bold','msyhbd.ttc'),('Title','STZHONGS.TTF')]:
    fm.registerFont(TTFont(name,'C:/Windows/Fonts/'+file))
path=docs/'江岸听记_一页说明.pdf'
c=Canvas(str(path),pagesize=A4)
c.setTitle('江岸听记 | 江岸老街故事讲解智能体 · 产品介绍')
c.setAuthor('江岸听记')
w,h=A4
green='#145844'
ink='#223f35'
muted='#586a62'
red='#aa5339'
def text(x,y,s,size=10.5,font='Body',color=ink,maxw=None):
    assert fm.stringWidth(s,font,size)+x<w-16,s
    if maxw is not None: assert fm.stringWidth(s,font,size)<=maxw,(s,fm.stringWidth(s,font,size),maxw)
    c.setFillColor(HexColor(color));c.setFont(font,size);c.drawString(x,h-y,s)
def wrap(s,font,size,maxw):
    lines=[];cur=''
    for ch in s:
        if cur and fm.stringWidth(cur+ch,font,size)>maxw:
            lines.append(cur);cur=ch
        else:cur+=ch
    if cur:lines.append(cur)
    return lines
def rule(y):
    c.setStrokeColor(HexColor('#d4dcd4'));c.setLineWidth(.7);c.line(38,h-y,w-38,h-y)
def title(y,n,s):
    text(38,y,n,11,'Bold',red)
    text(65,y,s,15.5,'Title',green)
def para(y,lines):
    for j,line in enumerate(lines):text(65,y+j*17,line,10.2)
def photo(name,x,y,ww,hh,caption):
    img=root/'output/playwright'/name
    c.drawImage(ImageReader(str(img)),x,h-y-hh,ww,hh,preserveAspectRatio=True,anchor='c')
    c.setStrokeColor(HexColor('#d5ddd4'));c.setLineWidth(.6);c.rect(x,h-y-hh,ww,hh,stroke=1,fill=0)
    text(x,y+hh+12,caption,8.3,'Body',muted)
c.setFillColor(HexColor('#fbfaf4'));c.rect(0,0,w,h,fill=1,stroke=0)
c.setFillColor(HexColor(green));c.rect(0,h-6,w,6,fill=1,stroke=0)
text(38,36,'SAIG 2026     /     订单 23     /     T04 文化创意与内容',9.6,'Bold',green)
text(430,36,'江岸区墨以文化',9.6,'Body',muted)
rule(50)
text(38,92,'江岸听记',34,'Title',green)
text(38,119,'江岸老街故事讲解智能体',14.5,'Bold',ink)
text(38,142,'站在老房子前，听一段有出处的故事。',10.8,'Body',muted)
intro=['站在巴公房子的街角，抬头看三楼的尖阁。走到墙边，听听红砖原来的颜色是怎么找回来的。来到酒店门前，再问问小岸，那些木楼梯还在吗？']
for i,line in enumerate(wrap(intro[0],'Body',10.1,286)):text(38,164+i*16,line,10.1,'Body',ink,maxw=286)
photo('chat-home.png',348,62,209,131,'一个对话框 · 选楼或随行')
rule(220)
for x,v,l in [(38,'10 栋','江岸历史建筑'),(168,'3 条','主题漫游路线'),(298,'30 个','现场故事视角'),(428,'60 段','中英文故事录音')]:
    text(x,246,v,18.5,'Bold',green);text(x,263,l,9.2,'Body',muted)
rule(278)
title(304,'01','产品定位')
para(328,['打开 dist/index.html，沿 3 条主题路线逐站漫游、盖章，或现场“边走边听”。',
          '同一对话框可追问、切换地点；高德地图与 DeepSeek 联网需各自配置。'])
title(376,'02','核心功能')
features=[
 ('故事从眼前开始','每栋楼三个视角，支持听重点与亲子观察题；也能直接说出眼前的建筑细节。'),
 ('漫步地图与路线','手绘漫步地图呈现 10 处建筑；3 条主题路线支持逐站切换建筑并连续听讲解。'),
 ('漫游护照盖章','到访建筑可在建筑页或地图内盖章，10 枚漫游护照印章与进度保存在本机。'),
 ('高德随行与问答','楼前停留自动开讲，12 组双语串场衔接两站；支持语音提问、流式问答与海星女声。'),
 ('实景相册与视频馆','22 张实景照片、看图猜建筑互动、20 部中英双语短片与 6 条官方影像链接。'),
 ('资料核验工具','71 条基础讲稿与现场故事均可点角标核对。联网引文回查政府网页原句。')]
for i,(t,d) in enumerate(features):
    col=i%2;row=i//2
    x=38 if col==0 else 302
    y=402+row*50
    c.setFillColor(HexColor(red));c.setFont('Bold',8.5);c.drawString(x,h-y-3,f'{i+1:02d}')
    text(x+18,y,t,10.1,'Bold',ink,maxw=238)
    for j,line in enumerate(wrap(d,'Body',8.7,238)[:2]):text(x+18,y+13+j*11.5,line,8.7,'Body',muted,maxw=238)
title(558,'03','产品界面')
photo('walk-map.png',38,576,150,94,'漫步地图 · 三条主题路线')
photo('walk-route.png',222.5,576,150,94,'逐站漫游 · 巴公房子')
photo('walk-mobile.png',407,576,150,94,'手机端 · 漫步地图')
photo('chat-web.png',38,690,150,94,'联网回答与出处')
photo('live-map.png',222.5,690,150,94,'高德随行 · 模拟坐标')
photo('chat-lead.png',407,690,150,94,'从红砖讲到门牌')
rule(808)
text(38,826,'江岸听记     /     武汉 · 江岸',8.8,'Bold',green)
text(448,826,'产品介绍      01 / 01',8.8,'Body',muted)
c.showPage();c.save()
doc=fitz.open(path)
assert len(doc)==1 and '产品定位' in doc[0].get_text() and '核心功能' in doc[0].get_text()
out=root/'output/playwright/handout.png';out.parent.mkdir(parents=True,exist_ok=True)
doc[0].get_pixmap().save(str(out))
print('pages',len(doc),'sources',len(sources),'facts',len(facts))
