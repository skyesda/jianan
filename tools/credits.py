from pathlib import Path
import json,subprocess
base=Path(__file__).resolve().parents[1]
photos=json.loads((base/'src/photos.json').read_text('utf8'))
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {places} from './src/places.js';import {sources} from './src/sources.js';console.log(JSON.stringify({places,sources}))"],cwd=base))
report=json.loads((base/'output/audit.json').read_text('utf8'))
assert len(report)==71 and all(i['ok'] for i in report)
lines=['# 江岸听记 · 实景摄影署名','',
 '相册按原始图片说明选图。日期取自图片页的拍摄日期栏，图片可用于辨认外观。建筑讲稿和年代判断另见各条政府及文史资料。','',
 '其中 21 张图使用 Wikimedia Commons 提供的 960 像素预览文件。保留原文件内容，页面上的缩略图由浏览器按显示区域缩放或裁切。每张照片沿用下列原许可，许可不延伸至其他作者的作品。外部档案照片只连接原站，拍摄日期未载。','',
 '| 建筑 | 画面 | 原始文件与出处 | 作者 | 日期 | 许可 |','| --- | --- | --- | --- | --- | --- |']
for p in photos:
 title=data['places'][p['site']]['zh']
 external=p.get('external',False)
 if external:license='国家档案局原页，未附文件'
 else:
  assert (base/'public'/p['file']).is_file()
  license=f"[{p['license']}]({p['licenseUrl']})"
 page=p['url'].replace('(','%28').replace(')','%29')
 lines.append(f"| {title} | [{p['zh']}]({p['file']}) | [{p['title']}]({page}) | {p['author']} | {p['date'] or '未载'} | {license} |")
for dst in ['public','dist','web']:
 if (base/dst).is_dir():(base/dst/'PHOTO-CREDITS.md').write_text('\n'.join(lines)+'\n','utf8')
audit=['# 史实核查记录','','本次复核覆盖 10 处建筑、23 项公开资料和 71 条固定双语讲稿。下表列出可在中文原文定位的词。页面上的数字角标也可查到它们。','',
 '## 怎么复核','',
 '按每条中文讲稿的事实选择定位词，逐项检查正文。文保名录按同一行查找，比较两个相邻门牌时核对两行。PDF 只检查引用指定页。71 条均找到全部定位词。关键词命中只用于定位，无法单独验证因果、翻译、语义或原始资料本身是否准确。联网引用按当次回答回查，未计入本表。','',
 '## 容易混淆的地方','',
 '- 大智门车站的启用与现存站房改建按两件事记录。比较第 201 和 203 条。区文保名录中的年代无法单独说明现存站房的改建年份。',
 '- 汇丰汉口分行开设与银行大楼落成分开记录。比较第 501 和 502 条。两家银行的门牌可分别查第 500 和 1000 条。',
 '- 第 9 项资料的老照片说明仍使用花旗银行旧的保护级别。本项目只用它说明两座银行的位置和建成年份，保护级别按江岸区文保名录第 2 项核对。',
 '- 不将詹天佑的居住时间当作建房年份。图源限定为武汉汉口故居。汉口国民政府外交部旧址照片使用国家档案局介绍一元路 5 号旧档案馆的原页。',
 '- 现场的营业、开放安排和个人轶事没有可靠对照时不作答。照片标注的是拍摄日期，不能据照片推断建造时间。','',
 '## 逐条定位','','| 讲稿编号 | 建筑 | 来源 | 原文检索词 |','| --- | --- | --- | --- |']
for r in report:
 s=data['sources'][r['source']-1]
 place=data['places'][r['id']//100-1]['zh']
 page=' · PDF '+str(r['page']) if 'page' in r else ''
 audit.append(f"| {r['id']} | {place} | [{s['id']:02d}{page}]({s['url']}) | {'、'.join(r['keys'])} |")
(base/'docs/史实核查记录.md').write_text('\n'.join(audit)+'\n','utf8')
print(len(photos),'photo credits,',len(report),'facts')
