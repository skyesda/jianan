import {writeFileSync} from 'node:fs'
import {places} from '../src/places.js'
import {sources} from '../src/sources.js'
import {walkClips} from '../src/links.js'
import {amapUri} from '../src/trail.js'
import audio from '../src/walk-audio.json' with {type:'json'}
const lines=['# 江岸听记 · 随行讲解与串场','',
 '在江岸现场，点首页“边走边听”，同意设备定位，保持页面在前台。在答辩室，点击右上角“模拟位置”，十栋楼中任选一处。首站选巴公房子，听完尖角故事再点“下一站”，听见小岸把视线从高处的尖阁引向鄱阳街的门牌。未听完上一段或直接从第二站开始，讲解就从本站讲起。','',
 '## 现场操作','',
 '1. 位置到达后先抬头核对实景照片和门牌。默认听第一个视角，也可按眼前细节选另两个。点数字查原文。在底部输入框直接追问当前建筑，或点麦克风提问。讲解和问答共用一个播放器。点顶部“模拟位置”可直接跳到另一栋楼，点“地图”可以在地图上选楼。点“结束”可停止随行并保留对话。',
 '2. 保持安全距离，停下再操作。靠近参考点约 42 米，精度在 35 米内、速度未超过每秒 5.5 米，候选明确并持续约 4.5 秒后才开始自动播放。手机未提供速度时只使用距离、精度与持续时间。上段尚未结束则等待，届时仍需满足位置条件。每栋楼每次随行只自动介绍一次。可以手动重播。',
 '3. 若最近两栋楼的距离差不超过 16 米，或不超过定位误差的两倍加 6 米，按门牌或实景手动确认。过旧的定位样本不触发讲解。设备没有定位权限时仍能手选。锁屏、切到后台会暂停随行，回到网页后点继续，关闭讲解页则结束。部分手机限制自动播放，遇到提示时点播放。',
 '4. 高德地图和网页授权相互独立。高德地图在线时，附近的位置通过[高德坐标转换](https://lbs.amap.com/api/javascript-api-v2/guide/transform/convertfrom)转换为地图坐标，在地图组件内计算到各站的直线距离。游客距离收录区域过远或精度不足时，网页不把该点交给地图。点击“高德步行”时链接只带目的地，由高德处理实际路线和权限。应用不保存轨迹，讲解模型不接收设备坐标。互动问答时请勿主动输入私人位置。','',
 '## 位置参考与资料范围','',
 '2026 年 12 月 18 日通过[高德地图 JS API 地点搜索](https://lbs.amap.com/api/javascript-api-v2/guide/services/autocomplete)在武汉市逐栋核对同名旧址。下表仅供找楼。地图兴趣点可能位于建筑内部或院落中，和入口有距离。花旗银行和东正教堂的地图地址与文物资料门牌有差异，讲解依照[出处清单](出处清单.md)第 2 项，现场请结合楼名、保护标志和实景确认。','',
 '未配置或无法连接高德时，按[公开文保点列表](https://zh.wikipedia.org/wiki/江岸区各级文物保护单位列表)的 WGS84 参考点估算，配合点位示意图。公开点与高德标注可能相差数十米，尤其是巴公房子和平和打包厂。不能据此判断楼层、朝向或是否可以进入。','',
 '| 建筑 | 资料所列位置 | 地图核对 |','| --- | --- | --- |']
for(const p of places)lines.push('| '+p.zh+' | '+p.street+' | [高德查看]('+amapUri(p.id)+') |')
lines.push('','## 开场与 12 组衔接','',
 '串场只承接本次已听完的第一视角故事。提问和观察提示为原创导览语，具体史实按编号回查原文。每组下方附中英文女声。','')
for(const clip of walkClips){
 const title=clip.refs?places[clip.from].zh+' → '+places[clip.to].zh:'安全提示'
 const refs=[...new Set((clip.refs||[]).map(f=>f.ref))].map(n=>'['+n+' · '+sources[n-1].title+']('+sources[n-1].url+')')
 const link=(lang,label)=>'['+label+'](../dist/'+audio[lang+clip.id].file.slice(2)+')'
 lines.push('### '+title,'',clip.zh,'',clip.en,'',[link('zh','中文录音'),link('en','English audio'),...refs].join(' · '),'')
}
writeFileSync('docs/随行讲解与串场.md',lines.join('\n'))
console.log('Walk clips',walkClips.length*2)
