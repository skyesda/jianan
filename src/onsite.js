import {stories} from './stories.js'
import {places,lookup} from './places.js'
import {resolvePlaces,landmark} from './guide.js'
import {restricted,named} from './engine.js'
// WGS84 reference points for a shortlist, never infer a facade, user heading or entrance.
export const coordinateSource='https://zh.wikipedia.org/wiki/江岸区各级文物保护单位列表'
export const points=[
 [30.588944,114.294778],[30.596528,114.291806],[30.586472,114.292528],
 [30.584361,114.292694],[30.583472,114.294194],[30.587583,114.294139],
 [30.588861,114.294278],[30.595000,114.298028],[30.590278,114.293000],[30.58296,114.293856]
]
export function nearby({latitude,longitude,accuracy}){
 if(![latitude,longitude,accuracy].every(Number.isFinite)||Math.abs(latitude)>90||Math.abs(longitude)>180||accuracy<0||accuracy>300)return {mode:'weak',choices:[]}
 const rad=Math.PI/180
 const choices=points.map(([lat,lon],site)=>{
   const h=Math.sin((lat-latitude)*rad/2)**2+Math.cos(lat*rad)*Math.cos(latitude*rad)*Math.sin((lon-longitude)*rad/2)**2
   const meters=12742000*Math.asin(Math.sqrt(Math.min(1,h)))
   return {site,meters:Math.round(meters)}
 }).filter(x=>x.meters<=350+accuracy).sort((a,b)=>a.meters-b.meters).slice(0,5)
 return {mode:choices.length?'near':'far',accuracy:Math.ceil(accuracy),choices}
}
export const extraRefs={'s5-0-2':[502]}
export function backing(part){
 return [part.base,...(extraRefs[part.id]||[])].map(n=>lookup.get(n))
}
export function storyCues(s){return [...new Set(s.parts.flatMap(backing))]}
const more=/再(?:来|讲|听|说|换)|换(?:个|一|另)|另一段|接着讲|继续讲|换个视角|^继续[吧呀。！ ]*$|下一个角度|another story|next story|tell me more/i
const tell=/讲(?:讲|个|一|段|故|给|下|解)|听听|听个|想听|说说|故事|带我看|怎么逛|从哪看|看什么|看哪|带孩子|亲子|story|stories|tell me about|show me around|what should i look/i
const here=/我(?:现在|就|正|已经|刚刚|刚)?(?:走到|来到|到了|到|站在|站在了|在|看到|看见|面对|正对)|眼前|就在|站在|走到|就在|看到了|往上看|身边|i(?:'m| am|’m) (?:at|by|near|outside|in|looking|standing)|i (?:can )?see|in front of/i
const unsupported=/别墅|大学|小学|书店街|公园|江汉路|寺庙|教堂街|长江大桥|北京天安门|小学|机场|地铁站|学校|学校门口|博物院|欢乐谷|故宫|外滩|木兰山|江汉关大楼|图书馆|植物园|游乐场|体育场|动物园|武昌站|火车站广场|黄山|长城|餐厅|火锅店|动物|外国人|昨天的故事|王府|商场|足球场|tiananmen|palace|university|school|library|airport/i
const address=/[\u4e00-\u9fa5](街|路|道|巷)\s*\d{1,4}\s*号|\d+ (?:poyang|qingdao|yanjiang|dongting|sanjiao|yiyuan|shengli)/i
const otherTask=/照片|图片|找图|相册|资料来源|查证|核实|时间线|视频|哪年|几年|什么时候|多少|哪一年|谁|是不是|是真的吗|怎么修|为何|为什么|哪个|哪里|在哪|什么时间|几层|几楼|什么风格|多高|哪天|换一张|photo|picture|video|timeline|verify|who |when |why |how many|what year/i
export function onsiteIntent(q,p,view=0){
 const text=q.trim()
 const targets=resolvePlaces(text)
 const hasSubject=!!targets.length
 const cue=landmark(text)
 const askHere=here.test(text)
 if(restricted(text)||targets.length>1||(cue&&named(text).length&&cue.site!==p.id))return null
 if(/随行讲解|边走边听|高德地图|随位置讲解|自动导览|跟着我走|一路走一路讲|live walk|follow my location|amap/i.test(text))return {kind:'locate',rows:[]}
 if(/我在哪(?:里|儿)?[？?]?$|我的位置|我的定位|定位附近|用定位|附近有(?:什么|哪些|哪栋)|离我最近|当前位置|附近的老|周围有|near me|where am i|locate me|around me/i.test(text)&&!hasSubject)return {kind:'locate',rows:[]}
 if(unsupported.test(text)||(address.test(text)&&!cue&&!hasSubject))return {kind:'unclear',rows:[]}
 if(/哪栋|哪座|哪幢|哪家|叫什么|是啥楼|是什么建筑|哪一座|which building/i.test(text)&&!(tell.test(text)&&askHere))return null
 if(!familySignal.test(text)&&!quickSignal.test(text)&&otherTask.test(text)&&!(tell.test(text)&&/讲|想听|story/i.test(text)&&!/照片|图片|视频|核对|查证|时间线|photo|picture|video|timeline/i.test(text)))return null
 const group=stories[p.id]
 const matches=group.filter(s=>s.clue.test(text)).sort((a,b)=>text.search(a.clue)-text.search(b.clue))
 let detail=matches.at(-1)
 if(!detail&&/在外面|大门外|在门外|外面看|楼前|正对着|outside/i.test(text))detail=group[0]
 if(p.id===9&&/柱廊|立柱|柱子|门斗|columns?|portico/i.test(text))detail=group[1]
 if(p.id===9&&/屋顶|楼顶|女儿墙|parapet|roof/i.test(text))detail=group[0]
 if(p.id===0&&/红砖墙|砖墙边|修砖|砖缝|brick wall/i.test(text))detail=group[1]
 const again=more.test(text)
 if(familySignal.test(text)&&(hasSubject||!askHere||detail))return familyAction(p.id)
 if(quickSignal.test(text))return quickAction(detail||group[view])
 const generic=/^(?:小岸[，, ]*)?(?:帮我|请|能不能|能|可以|想|我|就|给|带|这处|这栋|这座|这个|这里|眼前|房子|建筑|楼|老街|屋|这|有|个|段|一|下|些|有趣|点|好听|小|的|故事|说说|听|看|讲|解|老|历史|来|吗|呢|吧|呀|啊|[，。！？、\s,.!?])+$/i
 const relaxed=/^(?:tell me |please |can you |a |the |story|stories|another |of |this |building|house|here|about |it|more|[ .!?])+$/i
 if(!hasSubject&&/我在这栋楼前|站在老房子前|我在老房子前|我在楼前|我站在一栋老房子前|我到现场了|我眼前是.*老房子/.test(text))return {kind:'locate',rows:[]}
 if(!hasSubject&&!detail&&!again&&!(text.length<48&&generic.test(text.replace(/讲讲/g,'讲').replace(/一段/g,'段')))&&!relaxed.test(text)){
   if(askHere&&tell.test(text))return {kind:'locate',rows:[]}
   if(askHere)return {kind:'unclear',rows:[]}
   return null
 }
 if(!again&&!tell.test(text)&&!(askHere&&(detail||hasSubject)))return null
 if(!hasSubject&&!detail&&askHere&&!again)return {kind:'locate',rows:[]}
 if(askHere&&!hasSubject&&detail&&/(?:大楼|公寓|楼房|银行|车站|大厦|宾馆|饭店|故居|火车站|电影院|公司|教堂|学校|寺|博物馆|纪念馆)(?:的)?(?:门前|门口|旁|前|里|附近)/.test(text)&&!/这(?:座|家|栋|个)|老车站|这边/.test(text))return {kind:'locate',rows:[]}
 const shot=detail||group[again?(view+1)%3:view]
 return {kind:'story',story:shot,rows:shot.parts}
}
const familySignal=/亲子|带娃|带.*孩子|带.*小朋友|考考我|小朋友听|和孩子|给小孩|family challenge|with (?:my )?(?:kids|child)|for kids/i
const quickSignal=/赶时间|只有.{0,4}秒|简短点|简单点|短一点|速听|路过.*讲|十秒|10秒|quick story|in a hurry|short version/i
const shortIds=[[104,105,101],[202,205,204],[301,302,303],[402,403,404],[502,503,504],[600,603,604],[700,701,705],[803,802,804],[903,901,904],[1002,1003,1000]]
export const quickAction=s=>({kind:'brief',view:s.view,rows:[lookup.get(shortIds[s.site][s.view])]})
export const family=[
 [104,'沿着两面砖墙找到最尖的地方。尖角的三楼，藏着一间像什么帽子的厅？','Where the walls meet, look up to the third floor. Whose hat does the corner hall resemble?'],
 [202,'把中间的大拱窗当作分界线。两个人各数一边，合起来有几座塔堡？','Use the big arch as a dividing line. Count one side each. How many towers altogether?'],
 [300,'在街边找教堂的门牌。十位上的数加五，能不能得到个位上的数？','Find the church number. Add five to its first digit. Do you get the second digit?'],
 [402,'假如一包松软的棉花要坐船去欧洲，怎样才能让它少占地方？','How could you make fluffy cotton take up less space on a ship to Europe?'],
 [504,'找找这两家银行的门牌。号码大一点的那家叫什么？','Compare the two street numbers. Which bank has the larger one?'],
 [603,'看小楼一楼正门的上方。匾上写着谁的家？写字的又是谁？','Look over the door. Whose house is named there, and who wrote the inscription?'],
 [705,'纪念馆的两件藏品，一件能演奏，一件能装墨。你能猜到它们吗？','One museum object can play a tune. Another can hold ink. Can you name them both?'],
 [803,'把这栋楼从正中间想象着对折。门廊下两边各有几根柱子？','Imagine folding the façade down the middle. How many portico columns would be on each side?'],
 [903,'这次玩猜数字。哪个老门牌，后来成了当时中共中央机关的代称？','Which old street number came to stand for the central offices?'],
 [1002,'把视线从门廊往上移。楼顶有四个数字，把它们连起来读是哪一年？','Look from the doorway up to the roof. What year do the four digits spell?']
]
export const prompts=family.map(([,zh,en],site)=>({id:'s'+(site+1)+'-3',zh,en}))
export const familyAction=site=>({kind:'family',prompt:prompts[site],rows:[lookup.get(family[site][0])]})
// Scene cues for questions which otherwise have an ambiguous referent.
export function nextFact(q,story){
 if(!story||restricted(q)||/照片|视频|图片|核对|时间线|photo|video/i.test(q))return null
 if(story.site===0&&story.view===2&&/楼梯.*(几|多少)|(?:几|多少).*楼梯|how many.*stairs/i.test(q))return story.parts[2]
 if(story.site===9&&story.view===1&&/几根|多少根|how many columns/i.test(q))return /一楼|门口|门斗|入口|ground floor|entrance/i.test(q)?story.parts[0]:/楼上|二楼|二层|高的|upper|second floor/i.test(q)?story.parts[1]:null
 return null
}
