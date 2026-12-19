import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {places} from '../src/places.js'
import {sources} from '../src/sources.js'
import {stories} from '../src/stories.js'
import {backing,quickAction,familyAction,coordinateSource} from '../src/onsite.js'
import {anchors} from '../src/evidence.js'
import audio from '../src/story-audio.json' with {type:'json'}

const lines=['# 在老楼前听故事','','打开首页，选楼后点一个观察位置，或用中文、英文描述自己看见的细节。讲稿为基于公开史料的导览改写。开头的提问、数数和观察建议用于引导游客。讲解不会从定位推断朝向、楼层或能否入内。','',
 '## 找到眼前的建筑','',
 '“边走边听”支持现场连续定位，也可用模拟漫步演示。请看[高德随行说明、12 组双语衔接和录音](随行讲解与串场.md)。','',
 '“选一栋楼”允许手动选楼，或按一次定位找附近候选。经纬度仅在浏览器中计算直线距离，由游客核对门牌与照片。定位精度超过 300 米时转为手动选择。地理参考点取自[江岸区各级文物保护单位列表]('+coordinateSource+')，仅用于推荐，建筑史实按下文政府和文史资料引用。','','## 五分钟现场演示','',
 '1. 00:00–01:00　首页右上角点“模拟位置”，选巴公房子。听完尖角故事点“下一站”，听小岸从红砖引出八七会议会址的门牌。打开角标看原文。','2. 01:00–02:00　在同一对话框追问“这次会议是哪一天开的？”。点顶部模拟位置换到巴公房子。用输入框旁的加号选“红砖墙边”，点“实景”对照照片。','3. 02:00–03:00　语音问“这里保留了几座木楼梯？”，展示出处。点上方“地图”看高德点位。未配置高德时显示示意图。说明现场模式须授权定位。','4. 03:00–04:00　模拟走到汉口汇丰银行，听完后按“下一站”到花旗银行。追问“它是哪年建的？”，点加号查看视频或找图。','5. 04:00–05:00　模拟走到大智门火车站。点加号选亲子找一找，揭晓答案后切英文。最后问第一位旅客姓名，展示证据不足时的回应。','',
 '## 中英文视角讲稿','','每组都附有两种语言的录音。段后链接对应《出处清单》的资料编号。原文检索词按段列出，补充细节回查同一来源。速听和亲子题答案使用已有讲稿编号。','']
let count=0
for(const p of places){
 lines.push('## '+p.zh+' · '+p.en,'')
 for(const s of stories[p.id]){
  const z=audio['zh'+s.id],e=audio['en'+s.id]
  lines.push('### '+s.label[0]+' · '+s.title[0],'',s.label[1]+' · '+s.title[1],'','[听中文 · '+Math.round(z.sec)+' 秒](../dist/'+z.file.slice(2)+')　[English · '+Math.round(e.sec)+' s](../dist/'+e.file.slice(2)+')　速听条目 '+quickAction(s).rows[0].id,'')
  for(const part of s.parts){
   const refs=backing(part).map(r=>{
    const source=sources[r.ref-1]
    const keys=part.base===r.id&&part.terms?part.terms:anchors[r.id]
    const path='output/evidence/'+r.ref+'.txt'
    const raw=readFileSync(path,'utf8').replaceAll('\r','')
    const page=Number(source.url.split('#page=')[1])
    const body=(page?raw.split('PAGE '+page+'\n')[1].split('\nPAGE ')[0]:raw).normalize('NFKC').replace(/\s/g,'')
    for(const k of keys.split(' '))assert.ok(body.includes(k.normalize('NFKC')),part.id+' '+k)
    return '['+r.ref+' · '+source.org+']('+source.url+')　'+keys
   })
   lines.push(part.zh,'',part.en,'',refs.join(' / '),'')
   count++
  }
 }
 const task=familyAction(p.id)
 lines.push('**亲子找一找**　'+task.prompt.zh,'',task.prompt.en,'','[核对答案 · 讲稿 '+task.rows[0].id+']('+sources[task.rows[0].ref-1].url+')','')
}
assert.equal(count,90)
writeFileSync('docs/现场故事与五分钟演示.md',lines.join('\n'))
console.log('Matched all',count,'story segments to source search terms.')
