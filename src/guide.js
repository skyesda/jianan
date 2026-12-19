import photos from './photos.json' with {type:'json'}
import {lookup,places} from './places.js'
import {named,restricted} from './engine.js'

// Event-specific years. Never decide the truth of an entire paragraph from one matching date.
export const dates=[
 [101,1901,'动工','Construction started',/动工|开工|始建|started|began/],
 [101,1910,'建成','Completion',/建成|建于|落成|完工|built|complet/],
 [107,2024,'酒店开业','Hotel opening',/酒店.*(?:开|营业)|开业|hotel.*open/],
 [106,2021,'省级文保','Provincial listing',/省保|省级/],
 [108,1993,'优秀历史建筑','Historic building designation',/优秀历史建筑/],
 [201,1898,'车站动工','Work started',/动工|开工|始建|began/],
 [201,1903,'车站启用','Station opening',/启用|投入使用|通车|开通|运营|opened|opening/],
 [203,1917,'现存站房改建','Station rebuilding',/改建|重建|现存站房.*(?:建成|落成)|rebuil/],
 [204,1991,'车站停用','Station closure',/停用|停运|关停|关闭|closed|closure/],
 [206,2001,'国家级文保','National listing',/国家级|国保|全国重点/],
 [303,2014,'省级文保','Provincial listing',/省保|省级|listed/],
 [401,1905,'厂房建成','Completion',/建成|建于|落成|built|complet/],
 [404,2017,'启动修缮','Restoration began',/启动修缮|开始修缮|修缮.*(?:启动|开始)/],
 [404,2024,'修缮完工','Restoration completed',/修缮.*完工|修复完工/],
 [405,2019,'获奖','Heritage award',/获奖|荣誉奖|获.*奖|award/],
 [501,1917,'大楼落成','Building completion',/建成|建于|落成|完工|built|complet/],
 [502,1866,'汉口分行开设','Branch opening',/开业|开设|开办|成立|opened/],
 [505,2006,'国家级文保','National listing',/国家级|国保|全国重点/],
 [604,1993,'陈列馆开放','Exhibition opening',/开放|开馆|opened/],
 [604,2016,'并入江汉关博物馆','Museum merger',/并入|merged/],
 [605,2001,'国家级文保','National listing',/国家级|国保|全国重点/],
 [701,1920,'公寓兴建','Apartments built',/兴建|建成|建于|建造|built/],
 [702,1927,'八七会议召开','Conference',/开会|召开|举行|held|took place/],
 [704,1978,'纪念馆开放','Museum opening',/开馆|开放|opened/],
 [706,1982,'国家级文保','National listing',/国家级|国保|全国重点/],
 [801,1905,'老楼建造','Construction',/建于|建成|落成|建造|built/],
 [804,1964,'武汉市档案馆开馆','Archives opening',/档案馆.*(?:开馆|开放)/],
 [805,2014,'省级文保','Provincial listing',/省保|省级/],
 [902,1927,'机关迁汉','Move to Wuhan',/迁汉|迁来|迁到|迁至|迁入|搬到|moved/],
 [1001,1921,'大楼落成','Building completion',/建于|建成|落成|建造|built|complet/],
 [1005,2019,'国家级文保','National listing',/国家级|国保|全国重点/]
]
export const catalog=site=>photos.filter(x=>x.site===site)
export const eventList=site=>dates.filter(d=>lookup.get(d[0]).site===site).sort((a,b)=>a[1]-b[1])
export const rowFor=id=>lookup.get(id)
const imageWords=/照片|图片|相片|实景|实拍|图像|原图|老图|旧照|图集|外景|找.{0,4}图|来.{0,4}图|看.{0,4}图|配图|再来一张|换一张|张图|张照|[看找]看.*(?:样子|外观)|photo|picture|image|show me (?:a view|what)|another (?:one|view)|next shot/i
const timeline=/时间线|时间轴|年表|按时间|大事记|编年|历史沿革|timeline|chronolog/i
const verify=/核实|查证|核对|辟谣|真假|真伪|事实核查|核查|编造|是真的吗|属实|对不对|对吗|确定吗|fact.?check|verify|is it true|really|correct\??$/i
const checkLast=/^(?:请|帮我|再|麻烦|我想|能否|你|一下|刚才|把|的|上[一句条]+|上个|刚刚|这个|刚才说的|有无|有|有没有|是否|回答|说法|内容|检查|核实|核对|查证|核查|事实|来源|出处|真实性|是真的吗|确定吗|编造|[ ？?，。！])+$/i
const more=/再来一张|换一张|下一张|还有.*[照图]|another (?:one|view|photo)|next (?:shot|photo)/i
// Only point to a candidate when there is a street number or a distinctive documented detail.
const clues=[
 [100,/洞庭街(?:与|和|、)鄱阳街(?:交|路口)|鄱阳街(?:与|和|、)洞庭街(?:交|路口)/],[102,/红砖.*三角|三角.*红砖/],[104,/俄国缠头尖|僧帽.*厅/],
 [200,/京汉大道.*车站路|车站路.*京汉大道/],[202,/四(?:个|座)?塔堡|四堡式|four towers/i],
 [300,/鄱阳街38号|(?<!\d)38poyang/i],[400,/青岛路(?:10|12|10[-至—]12)号|(?<!\d)(?:10|12)qingdao/i],[403,/燕子?尾.*钢梁/],
 [500,/沿江大道143号|(?<!\d)143yanjiang/i],[600,/洞庭街65号|鄂哈街9号|(?<!\d)65dongting/i],
 [700,/鄱阳街139号|三教街41号|(?<!\d)139poyang/i],[701,/怡和新房/],
 [800,/一元路5号|(?<!\d)5yiyuan/i],[900,/胜利街163号|(?<!\d)163shengli/i],
 [1000,/青岛路1号|沿江大道142号|(?<!\d)142yanjiang|(?<!\d)1qingdao/i],[1002,/(?:石塑|女儿墙|屋顶).*1921|1921.*(?:女儿墙|屋顶|石塑)/]
]
export function landmark(q){
 const text=q.replace(/\s/g,'')
 const matches=clues.filter(([,rule])=>rule.test(text)).map(([id])=>lookup.get(id))
 if(!matches.length||new Set(matches.map(x=>x.site)).size!==1)return null
 return matches[0]
}
export function resolvePlaces(q){
 const explicit=named(q),match=landmark(q)
 return explicit.length?explicit:match?[places[match.site]]:[]
}
export function fieldGuide(q,place,history=[]){
 const targets=resolvePlaces(q)
 const hint=landmark(q)
 const prior=history.filter(m=>m.done&&!m.stopped).at(-1)
 const verifyPrevious=(checkLast.test(q)&&(verify.test(q)||/出处|来源|检查/.test(q))||/^(?:sources?|check (?:that|last answer)|verify (?:it|that)|are you sure)\??$/i.test(q))
 if(verifyPrevious&&prior){
   const rows=prior?.rows||[]
   return {kind:'recheck',rows:rows.slice(),web:!!rows[0]?.web}
 }
 if(verifyPrevious)return {kind:'help',rows:[]}
 if(restricted(q))return null
 if(hint&&targets.length===1&&targets[0].id!==hint.site)return {kind:'conflict',rows:[hint,targets[0].facts[0]]}
 const list=targets.length?targets:[place]
 if(imageWords.test(q)||more.test(q)){
   if(!targets.length&&!more.test(q)&&!contextOnly(q))return {kind:'missing',rows:[]}
   // A requested period, interior or other view must really be present in metadata.
   const period=q.match(/\b(?:18|19|20)\d{2}\b/g)||[]
   const archive=/老照片|历史照片|旧照片|老图|旧照|历史影像|民国|百年前|旧时|黑白|当年|old (?:photo|picture)|historic (?:photo|picture)|archival/i.test(q)
   const inside=/室内|内部|内景|内饰|inside|interior/i.test(q)
   const plaque=/标志牌|文保牌|铭牌|碑牌|plaque/i.test(q)
   const overhead=/鸟瞰|俯瞰|俯视|航拍|aerial|overhead/i.test(q)
   const unknown=/夜景|夜晚|夜间|雪景|婚纱|复原图|效果图|平面图|设计图|手稿|施工图|游客照|自拍|合影|画像|肖像|人物照|故人|遗照|本人|人像|小时候|客房|楼梯|卧室|餐厅|施工现场|建造时|刚建成|修缮前|昨天|今天|现在的|实时|最新|逝世|night|snow|portrait|blueprint|bedroom|staircase|current|latest/i.test(q)
   if(/詹天佑的?(?:图片|照片|相片)|巴诺夫.*(?:照片|图片)|詹天佑(?!故居).*肖像|本人|毛泽东|邓小平|周恩来|1920年代|世纪|战时|清末|解放前|抗战|民初/.test(q))return {kind:'missing',rows:[]}
   if(unknown||period.length>1)return {kind:'missing',rows:[]}
   const prev=history.filter(m=>m.kind==='photos').at(-1)
   const selected=[]
   for(const p of list){
     let group=catalog(p.id)
     if(period.length)group=group.filter(x=>x.date.startsWith(period[0]))
     if(archive)group=group.filter(x=>x.date&&+x.date.slice(0,4)<1980)
     if(inside)group=group.filter(x=>x.id==='02-2')
     if(plaque)group=group.filter(x=>/标志牌/.test(x.zh))
     if(overhead)group=group.filter(x=>['05-1','07-1','07-2','09-1','10-1'].includes(x.id))
     if(/阜成砖|砖头特写/.test(q))group=group.filter(x=>x.id==='09-2')
     if(/尖阁|尖角|缠头尖|穹顶/.test(q)&&p.id===0)group=group.filter(x=>x.id==='01-3')
     if(/红砖立面|外墙/.test(q)&&p.id===0)group=group.filter(x=>x.id==='01-2')
     if(/塔堡|四堡式/.test(q)&&p.id===1)group=group.filter(x=>x.id==='02-3')
     if(/门牌|标牌/.test(q))group=group.filter(x=>/标志牌/.test(x.zh)&&!/门牌/.test(q))
     if(/庭院|院子|courtyard/i.test(q))group=group.filter(x=>x.id==='06-1')
     if(more.test(q)&&prev){
       const index=group.findIndex(x=>x.id===prev.pics[0]?.id)
       if(group.length===1&&index===0)return {kind:'missing',rows:[]}
       if(index>=0)group=[...group.slice(index+1),...group.slice(0,index+1)]
     }
     if(group.length)selected.push(...(list.length===1?group:group.slice(0,1)))
   }
   if(!selected.length)return {kind:'missing',archive:archive&&[1,4,9].includes(place.id)?(place.id===9?9:3):null,rows:[]}
   const pics=more.test(q)?selected.slice(0,1):selected.slice(0,4)
   return {kind:'photos',pics,rows:hint&&!named(q).length?[hint]:pics.slice(0,list.length).map(pic=>lookup.get(pic.fact))}
 }
 if(hint&&!named(q).length&&(/哪栋|哪座|哪幢|哪家|哪处|这是|什么楼|什么建筑|是什么|叫什么|认楼|在哪|which|what building/i.test(q)||/^[\u4e00-\u9fa5]+\s*\d+\s*号[？?]?$/.test(q)))return {kind:'identify',rows:[hint]}
 if(timeline.test(q)&&list.length===1&&(targets.length||contextOnly(q))){
   return {kind:'timeline',events:eventList(place.id),rows:[...new Set(eventList(place.id).map(d=>lookup.get(d[0])))]}
 }
 if(/看视频|看.*短片|播放.*视频|找.*视频|视频讲解|show.*video|play.*film/i.test(q)&&(targets.length||contextOnly(q)))return {kind:'film',rows:[place.tour[0]]}
 const years=q.match(/(?<!\d)[12]\d{3}(?!\d)/g)||[]
 if(list.length===1&&years.length===1&&(targets.length||/它|这栋|这里|这座|这幢|^(?:是|在|于)?\d{4}年|^was it|^it was/i.test(q))){
   const matched=eventList(place.id).filter(d=>d[4].test(q.toLowerCase()))
   if(matched.length===1&&!/不是|并非|并未|还没|没有|之前|以后|之后|以前|前后|早于|晚于|是否已|截至|年代|年\d|年[一二三四五六七八九十]+月|由于|由.+建|和|以及|同时|not |before|after|between|where|谁|哪国|原因|为何|为什么|哪个|怎么|如何|多大|面积|几层|什么人|谁|多少|how |who |when |why |which |what /i.test(q.replace(place.zh,'').replace('平和',''))){
     const event=matched[0]
     const rows=[lookup.get(event[0])]
     const other=eventList(place.id).find(d=>d[1]===Number(years[0])&&d[0]!==event[0])
     if(other)rows.push(lookup.get(other[0]))
     return {kind:'year',event,asked:Number(years[0]),rows}
   }
 }
 if(verifyPrevious||/^(?:事实核查|核查|核实|核对|查证|求证|fact.?check|verify)[：:\s]*$/i.test(q))return {kind:'help',rows:[]}
 return null
}
function contextOnly(q){
 q=q.replace(/\byou\b|这个|那个|帮忙|有没有|实物|我想知道|给我看一下|高清大图|能否|能不能|相关的|这边|本栋|那栋|显示|街景|外立面|鸟瞰|文保标志牌|文保牌|标牌|标志牌|还有|再|来点|想看下/gi,'')
 const s=q.toLowerCase().replace(/现在|是什么样子|是什么样|给点|展示|提供|相关|清晰|个|其它|其他|搜一下|一搜|百度|高清|随便|给出|关于|小岸|附近的/g,'').replace(/(?:请问|给我|麻烦|请|帮我|你|可以|能不能|能|我|想要|要|想|搜|找到|找|发|来|看看|看|查|一下|这里|此处|这个|这座|这栋|这幢|这处|这家|这所|当前|老房子|老建筑|建筑|房子|它|一张|几张|两张|一些|一组|一|下|张|幅|的|有|没有|吗|吧|呢|啊|呀|点|懂|给|更多|原始|真实|实拍|现场|历史|外观|旧照|老|旧|图片|照片|图像|相片|图集|原图|实景|外景|图|视频|短片|讲解|播放|时间线|时间轴|年表|大事记|沿革|按时间|整理|梳理|内部|室内|庭院|俯瞰|航拍|夜景|年|\d+|[，。！？、\s,.!?]|(?:may|could|can|please|show|give|find|look|up|me|a|an|some|the|any|old|real|of|this|it|here|building|house|historic|photos?|pictures?|images?|timeline|videos?|inside|exterior|interior|i|want|to|see)\b)/gi,'')
 return s.length===0
}
export const suggestionFor=p=>[
 '巴公房子是1901年建成的吗？','大智门车站是1917年启用的吗？','汉口东正教堂是2014年列入省保的吗？','平和打包厂于1910年建成，对吗？','汉口汇丰银行大楼是1866年落成的吗？','詹天佑故居陈列馆1993年对外开放，对吗？','八七会议是在1920年召开的吗？','汉口国民政府外交部旧址建于1905年吗？','中共中央机关是1927年迁汉的吗？','汉口花旗银行大楼是1917年建成的吗？'
][p.id]
