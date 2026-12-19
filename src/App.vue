<script setup>
import {ref,computed,reactive,nextTick,onBeforeUnmount} from 'vue'
import {BookOpen,BookOpenText,Landmark,MapPin,CalendarDays,Settings2,Bookmark,ChevronRight,ChevronLeft,Compass,Play,Pause,ArrowUp,Volume2,Copy,Mic,Square,RotateCw,X,ArrowUpRight,Search,AudioLines,LoaderCircle,Trash2,Languages,MoveUpRight,ScrollText} from 'lucide-vue-next'
import {places,facts} from './places'
import {sources} from './sources'
import {answer,local,unknown} from './engine'
import {player,lengthOf,listen} from './audio'
import Art from './Art.vue'
import Guide from './Guide.vue'
import FilmRoom from './FilmRoom.vue'
import {Clapperboard,Globe,MonitorPlay,Images,CalendarClock,ScanSearch,Route,Stamp,Clock3} from 'lucide-vue-next'
import {fieldGuide,catalog,suggestionFor,resolvePlaces} from './guide'
import {spots,routes,shortNames} from './walk'
import {confirmQuote} from './research'
import {anchors} from './evidence'
import PhotoRoom from './PhotoRoom.vue'
import GuideCard from './GuideCard.vue'
import {LocateFixed,Eye} from 'lucide-vue-next'
import {stories} from './stories'
import {onsiteIntent,nextFact,backing,extraRefs} from './onsite'
import FindPlace from './FindPlace.vue'
import WalkMap from './WalkMap.vue'
import {useWalk} from './useWalk'
import {amapUri,rounded} from './trail'
import {welcome} from './links'
import {Menu,Headphones,Plus,Map,Navigation,ChevronDown,MoreHorizontal,AudioWaveform,Check} from 'lucide-vue-next'

const lang=ref('zh'), en=computed(()=>lang.value==='en'), t=(a,b)=>en.value?b:a
const key=ref(window.__localGuideKey||'')
const online=ref(Boolean(key.value))
const webDocs=ref([]),webTime=ref(0)
delete window.__localGuideKey
const pasted=ref(''),draft=ref(''),auto=ref(null),selected=ref(0),cursor=ref(0)
const current=computed(()=>places[selected.value])
const photoStart=ref(catalog(0)[0])
const photo=x=>{photoStart.value=x||relatedPhoto(scene.value);show('photos')}
function followPhoto(id){
  choose(id,true)
  nextTick(()=>panel.value?.querySelector('.compose input')?.focus({preventScroll:true}))
}
function review(){
  if(!messages.value.length)return ask(en.value?'Check the year: '+current.value.en+' '+['was built in 1901','opened in 1917','was listed in 2014','was built in 1910','was built in 1866','opened in 1993','was held in 1920','was built in 1905','moved in 1927','was built in 1917'][selected.value]+'?':suggestionFor(current.value))
  ask(t('核对上一条回答','Check last answer'))
}
const views=reactive(places.map(()=>0))
const scene=computed(()=>stories[selected.value][views[selected.value]])
const langIndex=computed(()=>en.value?1:0)
const relatedPhoto=s=>catalog(s.site).find(pic=>pic.id===s.photo)||catalog(s.site)[0]

const keysFor=f=>f.terms||anchors[f.base||f.id]

function solve(m){
  audio.stop()
  m.revealed=true
  play(m.id,m.rows)
  nextTick(()=>bottom())
}
function narrate(s,lead=null){
  if(!s)return
  cancel();audio.stop()
  if(!routing)endRoute()
  if(overlay.value)close()
  if(mapOpen.value)hideMap()
  selected.value=s.site;views[s.site]=s.view;cursor.value=s.view
  const m=reactive({id:'msg'+(++seq),site:s.site,kind:'stop',story:s,lead,q:'',rows:s.parts,done:true,state:'guide',docs:[],demo:walk.preview,near:walk.live})
  transcript.push(m)
  walk.remember(m.id,s)
  replay(m)
  nextTick(()=>{bottom();reveal(m)})
}
function reveal(m){
 const el=document.getElementById(m.id)
 if(!el||!scroll.value)return
 if(el.offsetHeight>scroll.value.clientHeight-50)scroll.value.scrollTop+=el.getBoundingClientRect().top-scroll.value.getBoundingClientRect().top-12
}
const tracks=m=>m.lead?[m.lead,m.story]:[m.story]
const duration=m=>lengthOf(tracks(m),lang.value)
const progress=m=>audio.token===m.id?Math.min(duration(m),audio.time):0
function replay(m){
 if(micState.value)return
 if(m.story)audio.play(m.id,tracks(m),lang.value)
 else play(m.id,m.rows)
}
function seekTurn(m,e){
 audio.play(m.id,tracks(m),lang.value,Math.min(+e.target.value,duration(m)-.05),audio.active===m.id)
}
function clipsFor(rows){
  const f=rows[0]
  if(f?.base&&rows.length===3){
    const s=stories[f.site].find(x=>x.parts[0].id===f.id)
    if(s)return [s]
  }
  return rows
}
const overlay=ref(''),query=ref(''),savedOnly=ref(false),focusFacts=ref([]),focusTitle=ref(''),toast=ref('')
const modal=ref(),scroll=ref(),panel=ref(),micStop=ref(),micState=ref('')
const bookmarks=ref([]),transcript=reactive([]),busy=ref(false)
const messages=computed(()=>transcript.filter(m=>m.site===selected.value))
const mapOpen=ref(false),mapArmed=ref(false),mapBox=ref(),inputEl=ref()
const latest=computed(()=>transcript.at(-1))
const landing=computed(()=>!transcript.length&&walk.phase==='idle'&&!walk.problem)
const activeStop=computed(()=>transcript.find(m=>m.id===audio.token&&m.story))
let request,recording,timer,seq=0
try{bookmarks.value=JSON.parse(localStorage.getItem('jiangan-marks')||'[]')}catch{}
function bookmark(id){
  const marked=bookmarks.value.includes(id)
  bookmarks.value=marked?bookmarks.value.filter(x=>x!==id):[...bookmarks.value,id]
  try{localStorage.setItem('jiangan-marks',JSON.stringify(bookmarks.value))}catch{}
  notice(marked?t('已取消收藏','Removed from saved places'):t('已收藏到建筑图鉴','Saved in Buildings'))
}
function notice(msg){toast.value=msg;clearTimeout(timer);timer=setTimeout(()=>toast.value='',3500)}
const stamps=ref([])
try{stamps.value=JSON.parse(localStorage.getItem('jiangan-stamps')||'[]')}catch{}
const stampFlash=ref(0)
let flashTimer
function collect(id=selected.value){
  if(stamps.value.includes(id)){notice(t('这栋建筑已经盖过章了','Already stamped'));return}
  stamps.value=[...stamps.value,id]
  try{localStorage.setItem('jiangan-stamps',JSON.stringify(stamps.value))}catch{}
  stampFlash.value=id+1
  clearTimeout(flashTimer);flashTimer=setTimeout(()=>stampFlash.value=0,1600)
  notice(t(`已盖章 · 第 ${stamps.value.length} / 10 站`,'Stamped · '+stamps.value.length+' of 10'))
}
const walkSpot=ref(0),routeIndex=ref(0),activeRoute=ref(null)
let routing=false
const route=computed(()=>routes[routeIndex.value])
const routeLine=computed(()=>route.value.stops.map(id=>spots[id].x+','+spots[id].y).join(' '))
const shortName=id=>shortNames[id][en.value?1:0]
function startRoute(){
  const r=routes[routeIndex.value]
  routing=true
  activeRoute.value={route:routeIndex.value,stop:0}
  close()
  if(liveMode.value)stopWalk()
  narrate(stories[r.stops[0]][views[r.stops[0]]])
  routing=false
  notice(t('漫游开始，点「下一站」继续','Walk started. Tap Next to continue.'))
}
function routeStep(step){
  if(!activeRoute.value)return
  const r=routes[activeRoute.value.route]
  if(step>0&&activeRoute.value.stop>=r.stops.length-1){
    notice(t('路线完成，印章已保存在漫游护照中','Route complete. Stamps saved in your passport.'))
    activeRoute.value=null;return
  }
  const next=Math.min(Math.max(0,activeRoute.value.stop+step),r.stops.length-1)
  activeRoute.value={route:activeRoute.value.route,stop:next}
  routing=true
  narrate(stories[r.stops[next]][views[r.stops[next]]])
  routing=false
}
function endRoute(){activeRoute.value=null}
const audio=reactive(player(()=>{
 if(audio.token==='welcome')audio.stop()
 notice(t('播放未开始，请点播放重试','Tap play to start the audio.'))
},id=>walk.finish(id)))
const walk=reactive(useWalk({lang,site:selected,voice:audio,arrive:narrate,
 blocked:()=>!!(busy.value||micState.value||draft.value.trim()||overlay.value||mapOpen.value)}))
const simulated=computed(()=>walk.demoSite??selected.value)
const liveMode=computed(()=>walk.phase!=='idle'||walk.problem)
const readAloud=computed(()=>auto.value??(walk.live||walk.preview))
const closeBy=computed(()=>walk.live&&['ambiguous','weak'].includes(walk.report.mode)&&walk.options.length)
function begin(demo=false){
 cancel();endRoute();close()
 if(demo)walk.demo(true)
 else {mapArmed.value=true;walk.start()}
 nextTick(()=>bottom())
}
function stopWalk(){walk.stop();mapArmed.value=false;mapOpen.value=false}
function openMap(){
 if(overlay.value)close()
 mapArmed.value=true;mapOpen.value=true
 nextTick(()=>mapBox.value?.focus())
}
function hideMap(){
 mapOpen.value=false
 if(!walk.live&&!walk.paused)mapArmed.value=false
}
function simulate(id){
 if(busy.value||micState.value)return
 close();endRoute();hideMap()
 walk.demo(false,id)
}
function pickSite(id){
 if(walk.preview)return simulate(id)
 hideMap();walk.startStory(id,0,true)
}
function toolAsk(q,read=false){close();ask(q,null,read)}
function goHome(){
 cancel();stopWalk();endRoute();close()
 selected.value=0;views.fill(0);draft.value='';cursor.value=0;transcript.splice(0)
}
function toggleWalk(){
 if(walk.live)walk.pause()
 else {mapArmed.value=true;walk.start()}
}
const number=x=>String(x).padStart(2,'0')
const seconds=s=>number(Math.floor(s/60))+':'+number(Math.floor(s%60))
const wave=Array.from({length:105},(_,i)=>Math.round(4+Math.abs(Math.sin(i*47)*Math.cos(i/8))*21+Math.abs(Math.sin(i/2))*6))
const suggested=computed(()=>{
  const p=current.value
  const pool=[...p.questions,
    ['它在江岸的什么位置？','Where can I find it?',0],
    ['带我听听这栋建筑的故事','Tell me the story of this place.',...p.tour.map(f=>p.facts.indexOf(f))],
    p.id===5?['他在这里住了多久？','When did he live here?',1]:['它的年代是什么？','What period is it from?',1]]
  const offset=messages.value.length?cursor.value%6:cursor.value%2*3
  return pool.slice(offset,offset+(messages.value.length?1:3))
})
const matches=v=>v.toLowerCase().includes(query.value.trim().toLowerCase())
const listed=computed(()=>places.filter(p=>(!savedOnly.value||bookmarks.value.includes(p.id))&&[...p.aliases,p.street,p.address,p.year].some(matches)))
const citations=computed(()=>sources.filter(s=>focusFacts.value.some(f=>f.ref===s.id)||(!focusFacts.value.length&&[s.title,s.org,s.section,String(s.id),...facts.filter(f=>f.ref===s.id).map(f=>places[f.site].zh+' '+places[f.site].en+' '+f.zh+' '+f.en)].some(matches))))
function show(type){
  if(type==='video'||type==='photos'||type==='walk'||type==='nearby'||type==='live'){cancel();audio.stop()}
  if(type==='map'){openMap();return}
  query.value='';savedOnly.value=false;pasted.value='';overlay.value=type
  if(type==='walk')walkSpot.value=selected.value
  nextTick(()=>{if(!modal.value.open)modal.value.showModal();modal.value.scrollTop=0})
}
function close(){modal.value?.close();overlay.value='';pasted.value=''}
function cite(list=[],name=''){
  if(list.some(f=>f.web)){webDocs.value=list.filter(f=>f.web).map(f=>({...f.web,quote:f.zh}));webTime.value=0;show('web');return}
  focusFacts.value=[...list,...list.flatMap(f=>extraRefs[f.id]?backing(f).slice(1):[])];focusTitle.value=name;show('source')
}
function openDocs(m){
  webDocs.value=m.docs.map(doc=>({...doc,quote:m.rows.find(f=>f.web?.url===doc.url)?.zh}))
  webTime.value=m.checked;show('web')
}
function network(){
  if(!key.value){show('settings');notice(t('请先填写 DeepSeek 密钥以启用网页搜索','Enter your DeepSeek key to enable web search.'));return}
  online.value=!online.value
  notice(online.value?t('已启用政府网站搜索','Official web search is on'):t('已关闭网页搜索，保留库内问答','Web search is off. Using the archive.'))
}
const webLabel=m=>({
  guide:t('资料库核对','Archive'),media:t('实景图源','Photo credits'),
  searching:t('联网查证中…','Searching…'),ready:t('联网资料','Web sources')+' · '+m.docs.length,
  empty:t('网页未找到补充资料','No additional sources'),failed:t('网页搜索不可用','Search unavailable'),
  limited:t('超出资料范围','Outside scope'),unverified:t('原文未能核实','Not verified')
}[m.state]||(m.local?t('本地资料','Local'):t('库内检索','Archive')))
function setKey(val){
  if(val&&!/^sk-[a-z0-9_-]{12,}$/i.test(val)){notice(t('请输入有效的 DeepSeek API Key','Enter a valid DeepSeek API key.'));return}
  cancel();audio.stop();key.value=val;online.value=Boolean(val);close();notice(val?t('已启用 DeepSeek 联网，限当前页面使用','DeepSeek and web search enabled'):t('已切换到本地资料库','Local archive enabled'))
}
function switchLang(){
  if(overlay.value)close()
  cancel();audio.stop();lang.value=t('en','zh')
  document.documentElement.lang=t('zh-CN','en')
  nextTick(()=>bottom())
}
function choose(id,keep=false){
 if(!keep)return narrate(stories[id][views[id]])
 if(activeRoute.value&&!routing)endRoute()
 if(overlay.value)close()
 selected.value=id;cursor.value=0
}
function bottom(force=true){const el=scroll.value;if(el&&(force||el.scrollHeight-el.scrollTop-el.clientHeight<110))el.scrollTop=el.scrollHeight}
function play(id,items){
  if(micState.value)return
  if(items[0]?.web){
    if(!key.value){show('settings');return}
    return audio.readWeb(id,items[0].zh,key.value)
  }
  audio.play(id,clipsFor(items),lang.value)
}
async function copy(m){
  try{
    const src=m.rows.flatMap(f=>f.base?backing(f):[f]).map(f=>'['+f.ref+'] '+(f.web||sources[f.ref-1]).url)
    const credits=(m.pics||[]).map(p=>[p.title,p.author,p.date,p.url,p.license,p.licenseUrl].filter(Boolean).join(' · '))
    await navigator.clipboard.writeText([...(m.rows.length?m.rows.map(f=>f[lang.value]+' ['+f.ref+']'):[unknown[lang.value]]),...new Set(src),...credits].join('\n'))
    notice(t('已复制回答与出处','Answer and sources copied'))
  }
  catch{notice(t('无法访问剪贴板，请长按文字复制','Select the text to copy.'))}
}
function cancel(){
  request?.abort();request=null;busy.value=false
  recording?.abort();recording=null;micState.value='';micStop.value=null
}
function clearChat(){goHome()}
function refresh(){cursor.value++;nextTick(()=>bottom())}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function ask(q=draft.value,preset,listenNow=false){
  q=q.trim().slice(0,300)
  if(!q||busy.value||micState.value)return
  if(/^(模拟位置|模拟漫步|模拟走到|simulate|demo)[。！! ]*$/i.test(q)){draft.value='';show('simulator');return}
  if(walk.preview&&/^(下一站|去下一站|模拟下一站|next stop)[。！! ]*$/i.test(q)){draft.value='';walk.demo(false);return}
  if(/^(?:结束随行|结束导览|stop walk)[。！! ]*$/i.test(q)&&liveMode.value){draft.value='';stopWalk();return}
  if(/^(?:暂停随行|恢复随行|继续随行|pause walk|resume walk)[。！! ]*$/i.test(q)&&(walk.live||walk.paused)){
    draft.value='';if(walk.live===/暂停|pause/i.test(q))toggleWalk();return
  }
  const targets=preset?[]:resolvePlaces(q)
  if(targets.length===1&&/^(模拟位置|模拟走到|模拟到达|模拟来到|simulate (?:arrival at )?)/i.test(q)){
    draft.value='';simulate(targets[0].id);return
  }
  audio.stop()
  if(targets.length===1&&targets[0].id!==selected.value)choose(targets[0].id,true)
  const p=current.value
  const intent=preset?null:onsiteIntent(q,p,views[p.id])
  const detail=preset||intent?null:nextFact(q,scene.value)||(!key.value&&p.id===0?nextFact(q,stories[0][2]):null)
  const noSite=!transcript.some(m=>m.rows.length)&&!targets.length&&!preset&&
    !/编造|虚构|杜撰|传说|杜编|make up|fiction/i.test(q)&&
    (intent?.story||/这里|这座|这栋|眼前|这儿|这个楼|这个房|它是|它的|这幢|this building|this place/i.test(q))
  const action=noSite?{kind:'locate',rows:[]}:preset?(preset[0].includes('故事')?{kind:'story',story:scene.value,rows:scene.value.parts}:null):intent||(detail?{kind:'detail',rows:[detail]}:fieldGuide(q,p,messages.value))
  if(action?.story){
    views[p.id]=action.story.view
  }
  if(action?.kind==='brief')views[p.id]=action.view
  const recent=messages.value.filter(m=>m.rows.length).slice(-2).map(m=>({q:m.q,ids:m.rows.map(f=>f.web?f.zh:(f.base||f.id))}))
  if(!targets.length)recent.push({view:scene.value.label[0],ids:scene.value.parts.map(f=>f.base)})
  const withWeb=online.value&&Boolean(key.value)
  const m=reactive({id:'msg'+(++seq),site:p.id,q,rows:[],typing:'',done:false,stopped:false,local:!key.value,state:withWeb?'searching':'',docs:[]})
  transcript.push(m)
  draft.value='';busy.value=true
  const ctrl=request=new AbortController()
  const timeout=setTimeout(()=>ctrl.abort('timeout'),withWeb?23000:15000)
  await nextTick();bottom()
  if(window.innerWidth<=820){document.activeElement?.blur();}
  const typing=async f=>{
    if(m.rows.includes(f))return
    const line=f[lang.value],n=en.value?6:3
    for(let i=n;i<line.length;i+=n){
      if(ctrl!==request)return
      m.typing=line.slice(0,i);await nextTick();bottom(false);await wait(28)
    }
    if(ctrl!==request)return
    m.typing='';m.rows.push(f);await nextTick();bottom(false)
  }
  const cached=()=>preset?preset.slice(2).map(i=>p.facts[i]):local(q,p)
  try{
    if(action){
      const {rows,...meta}=action
      if(action.web&&withWeb&&rows.length){
        meta.verified=await confirmQuote(rows[0],key.value,ctrl.signal)
      }
      if(ctrl!==request)return
      Object.assign(m,meta,{state:action.pics?'media':'guide'})
      if(action.kind==='family'){
        m.rows=rows.slice()
        if(listenNow||(auto.value??(walk.live||walk.preview)))play(m.id+'q',[m.prompt])
      }else if(!action.web||meta.verified)for(const f of rows)await typing(f)
    }
    else if(!key.value){for(const f of cached())await typing(f)}
    else for await(const f of answer(q,p,recent,key.value,ctrl.signal,withWeb,data=>{if(request===ctrl)Object.assign(m,data)})){
      if(ctrl!==request)return
      await typing(f)
    }
    if(preset&&!m.rows.length)for(const f of cached())await typing(f)
  }catch(e){
    if(ctrl!==request)return
    m.local=true;m.state=withWeb?'failed':''
    notice(t('在线检索暂不可用，已查本地史料','Connection unavailable. Using the local archive.'))
    if(!m.rows.length)for(const f of cached())await typing(f)
  }finally{
    clearTimeout(timeout)
    if(!m.rows.length&&ctrl===request&&m.kind!=='locate'){
      const line=unknown[lang.value]
      for(let i=3;i<line.length&&ctrl===request;i+=en.value?6:3){
        m.typing=line.slice(0,i);await nextTick();bottom(false);await wait(25)
      }
    }
    m.stopped=ctrl!==request;m.typing='';m.done=true
    if(m.state==='searching')m.state=m.stopped?'':'failed'
    if(!m.stopped){
      busy.value=false;request=null;cursor.value++
      await nextTick();bottom(false)
      if(m.kind&&scroll.value){
        const el=scroll.value.querySelector('.turn:last-of-type')||[...scroll.value.querySelectorAll('.turn')].at(-1)
        if(el&&el.offsetHeight>scroll.value.clientHeight-110)scroll.value.scrollTop+=el.getBoundingClientRect().top-scroll.value.getBoundingClientRect().top-12
      }
      if((listenNow||readAloud.value)&&!audio.playing&&!overlay.value&&m.kind!=='locate'&&m.kind!=='family')play(m.id,m.rows)
    }
  }
}
async function record(){
  if(micState.value){micStop.value?micStop.value():cancel();return}
  if(!key.value){show('settings');notice(t('语音输入需连接 DeepSeek，请先填写密钥','Add a DeepSeek key for dictation.'));return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notice(t('录音需要 HTTPS 或本机浏览器支持','Use HTTPS or localhost with a compatible browser.'));return}
  audio.stop()
  const ctrl=recording=new AbortController()
  micState.value='wait'
  const timeout=setTimeout(()=>ctrl.abort('timeout'),55000)
  try{
    const text=await listen(key.value,ctrl.signal,stop=>{
      if(recording!==ctrl)return
      micStop.value=stop;micState.value=stop?'on':'transcribe'
    })
    if(recording===ctrl){draft.value=(draft.value+text).slice(0,300);notice(t('已转成文字，确认后发送','Review the transcript before sending.'))}
  }catch(e){
    if(recording===ctrl)notice(e.name==='NotAllowedError'?t('麦克风权限未开启','Please allow microphone access.'):t('没有识别成功，请重试或打字提问','Could not transcribe. Please retry or type.'))
  }finally{
    clearTimeout(timeout)
    if(recording===ctrl){recording=null;micStop.value=null;micState.value=''}
  }
}
onBeforeUnmount(()=>{cancel();audio.stop();clearTimeout(timer);clearTimeout(flashTimer)})
</script>
<template>
<div class="page chat-only" :class="{en}">
 <div class="chat-shell" :inert="mapOpen">
  <header class="chat-header">
    <button class="brand" @click="show('more')" :aria-label="t('江岸听记 · 菜单','Jiang’an Walks · Menu')">
      <svg viewBox="0 0 54 49" width="51" height="46" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 36V19L17 13V9L22 7V4L27 2L32 4V7L37 9V13L50 19V36M17 13V36M37 13V36M4 24L17 18M50 24L37 18M17 13L27 10L37 13M22 35V30A5 5 0 0 1 32 30V35M23 21V17M31 21V17M10 28V33M44 28V33"/>
        <path d="M2 40Q8 37 15 40T28 40T41 40T52 40M9 45Q14 43 20 45T32 45T45 45"/>
      </svg>
      <span>{{t('江岸听记','Jiang’an Walks')}}</span>
    </button>
    
    <div class="chat-nav">
     <button v-if="!liveMode" class="simulate" @click="show('simulator')"><MapPin/>{{t('模拟位置','Simulate')}}</button>
     <button v-if="!landing&&!liveMode" class="start-walking" @click="show('live')"><Route/>{{t('边走边听','Live walk')}}</button>
     <button v-if="liveMode" class="map-button" @click="openMap"><Map/>{{t('地图','Map')}}</button>
     <button class="language" @click="switchLang" :aria-label="t('Switch to English','切换中文')"><Languages/>{{t('EN','中文')}}</button>
     <button class="more-menu ico" @click="show('more')" :aria-label="t('更多功能','Menu')"><Menu/></button>
    </div>
  </header>
  <main class="chat-main" ref="panel" :class="{fresh:landing}">
   <div v-if="liveMode" class="walk-banner" :data-phase="walk.phase" :data-mode="walk.report.mode">
    <div class="walk-main">
     <button class="live-status" @click="walk.preview?show('simulator'):openMap()" aria-live="polite"><span class="status-led" :class="{sim:walk.preview,off:!walk.live}"/><span>{{walk.preview?t('模拟位置','Demo')+' · '+places[simulated][lang]:walk.status}}</span><ChevronDown v-if="walk.preview"/></button>
     <div class="live-controls">
      <button v-if="walk.preview" class="demo-next" :disabled="busy||!!micState||!!draft.trim()" @click="walk.demo(false)">{{t('下一站','Next')}}<ChevronRight/></button>
      <button v-else-if="!walk.problem" :class="walk.live?'pause-live':'go-live'" @click="toggleWalk" :disabled="busy||!!micState"><component :is="walk.live?Pause:Play"/>{{walk.live?t('暂停','Pause'):t('继续','Resume')}}</button>
      <button class="stop-live" @click="stopWalk">{{t('结束','End')}}</button>
     </div>
    </div>
    <div v-if="closeBy" class="candidate-list">
     <button v-for="opt in walk.options.slice(0,2)" :key="opt.site" @click="pickSite(opt.site)"><b>{{places[opt.site][lang]}}</b><small>{{t(places[opt.site].street,places[opt.site].address)}} · {{rounded(opt.m)}}</small></button>
    </div>
    <div v-else-if="walk.problem||walk.report.mode==='far'" class="rescue">
     <button @click="show('nearby')">{{t('手动选楼','Pick a site')}}</button><button class="demo" @click="begin(true)">{{t('模拟漫步','Try demo')}}</button><button v-if="walk.problem" @click="begin()">{{t('重试','Retry')}}</button>
    </div>
   </div>
   <div class="conversation" ref="scroll" tabindex="0" :aria-label="t('讲解对话','Guide conversation')">
    <section class="welcome-screen" v-if="landing">
      <div class="welcome-inner">
       <div class="sketch" :aria-label="t('巴公房子 · AI 示意插画','Bagong House · AI illustration')" role="img"><Art :id="0"/></div>
       <h1>{{t('你站在哪栋老楼前？','Which building is in front of you?')}}</h1>
       <p>{{t('我是小岸。告诉我眼前的门牌，或让我陪你边走边听。','I’m Xiao’an. Tell me the street number, or let me guide you as you walk.')}}</p>
       <div class="welcome-actions">
        <button class="start-walking go-live" @click="begin()"><LocateFixed/>{{t('边走边听','Start walk')}}</button>
        <button class="find-me" @click="show('nearby')"><Landmark/>{{t('选一栋楼','Pick a site')}}</button>
       </div>
       <small>{{t('开启随行后仅在前台定位，附近位置用于高德测距。','Live walk uses foreground location. AMap measures nearby distances.')}}</small>
       <button class="sample demo" @click="begin(true)"><span><Play fill="currentColor"/></span>{{t('先试听','Try a story')}}<i/>{{t('巴公房子 · 尖角里藏着什么？','Bagong House · What fits in a corner?')}}<em>{{seconds(lengthOf([stories[0][0]],lang))}}</em></button>
      </div>
    </section>
    <div v-else class="thread">
     <div class="waiting-intro" v-if="!transcript.length&&liveMode">
      <div class="byline"><span><Guide/></span>{{t('小岸','Xiao’an')}}</div>
      <p v-if="walk.problem||walk.report.mode==='far'">{{t('可以把你看见的楼名或门牌发给我。也可以从巴公房子开始，远程逛一段老街。','Send me a name or street number, or start a virtual walk at Bagong House.')}}</p>
      <p v-else>{{welcome[lang]}}</p>
      <button v-if="audio.token==='welcome'" @click="audio.stop()"><Volume2/>{{t('跳过开场','Skip intro')}}</button>
      <button v-else-if="!walk.problem&&walk.report.mode!=='far'" @click="show('nearby')"><Landmark/>{{t('我来选楼','Choose manually')}}</button>
     </div>
     <article v-for="m in transcript" :key="m.id" class="turn" :id="m.id">
       <div v-if="m.q" class="question">{{m.q}}</div>
       <div v-if="m.kind==='stop'" class="chapter"><MapPin/>{{m.demo?t('模拟漫步','Demo'):m.near?t('随行讲解','Live walk'):t('选听','Story')}} · {{places[m.site][lang]}}</div>
       <div class="byline"><span><Guide/></span>{{t('小岸','Xiao’an')}}<small v-if="m.q&&m.rows.length">{{places[m.site][lang]}}</small></div>
       <div class="answer" aria-live="polite">
         <template v-if="m.story">
          <div class="story-heading">
            <div><span>{{m.story.label[langIndex]}} · {{t(places[m.site].street,places[m.site].address)}}</span><h2>{{m.story.title[langIndex]}}</h2></div>
            <button class="view-photo" @click="photo(relatedPhoto(m.story))"><Images/>{{t('实景','Photo')}}</button>
          </div>
          <div class="voice-row" v-if="m.done&&!m.stopped">
           <button class="live-play" @click="replay(m)" :aria-label="t('播放或暂停讲解','Play or pause')"><component :is="audio.active===m.id?Pause:Play" fill="currentColor"/></button>
           <div class="wave"><i v-for="(v,j) in wave" :key="j" :class="{played:j/wave.length<progress(m)/duration(m)}" :style="{height:v+'px'}"/><input type="range" :aria-label="t('讲解进度','Seek')" :max="duration(m)" step=".05" min="0" :value="progress(m)" @input="seekTurn(m,$event)"></div>
           <small class="listen-track">{{seconds(progress(m))}} / {{seconds(duration(m))}}</small>
           <button class="rate" @click="audio.speed()" :aria-label="t('调整语速','Speed')">{{audio.rate}}×</button>
          </div>
          <p class="lead" v-if="m.lead">{{m.lead[lang]}}<button v-for="ref in [...new Set(m.lead.refs.map(f=>f.ref))]" :key="ref" class="ref" @click="cite(m.lead.refs)">{{ref}}</button></p>
         </template>
<GuideCard v-if="m.kind&&m.kind!=='stop'" :m="m" :lang="lang" @photo="photo" @cite="cite($event)" @film="selected=m.site;show('video')"/>
            <div class="riddle" v-if="m.kind==='family'">
              <div><b>{{t('亲子找一找','Family challenge')}}</b><button @click="play(m.id+'q',[m.prompt])"><component :is="audio.active===m.id+'q'?Pause:Volume2"/>{{t('听题','Listen')}}</button></div>
              <p>{{m.prompt[lang]}}<button v-if="m.rows.length" class="ref" @click="cite(m.rows)">{{m.rows[0].ref}}</button></p>
              <button class="solve" v-if="!m.revealed" @click="solve(m)">{{t('想好了，听答案','Hear the answer')}}<ChevronRight/></button>
            </div>
            <small v-if="m.kind==='brief'">{{t('速听','Quick listen')}} · {{stories[m.site][m.view].label[langIndex]}}</small>
            <div v-if="m.kind==='locate'||m.kind==='unclear'" class="offer-location">
              <p>{{t('能看到门牌或建筑名称吗？选好建筑，再点你站的位置，我从那里讲起。','Look for a street number or name. Choose a building and the view in front of you.')}}</p>
              <button @click="show('nearby')"><LocateFixed/>{{t('找附近建筑或手动选楼','Find nearby or pick a site')}}</button>
              <button class="enter-live" @click="show('live')"><Route/>{{t('边走边听','Live walk')}}</button>
              <button class="simulate" @click="show('simulator')"><MapPin/>{{t('模拟位置','Simulate')}}</button>
            </div>
            <p v-if="m.kind!=='family'||m.revealed" v-for="f in m.rows" :key="f.id"><small v-if="f.web" class="quote-label">{{t('政府网站原文','Original Chinese source')}} · {{f.web.org}} {{f.web.date}}</small>{{f[lang]}}<button class="ref" @click="cite([f])">{{f.ref}}</button><button v-if="extraRefs[f.id]" class="ref" @click="cite([f])">{{backing(f)[1].ref}}</button></p>
            <p v-if="!m.done" class="typing">{{m.typing||(m.state==='searching'?t('正在检索政府网站','Searching government sites'):!m.rows.length?t('正在核对史料','Checking records'):'')}}<i/></p>
            <p v-if="m.stopped">{{t('已停止回答','Stopped')}}</p>
            <p v-if="m.done&&!m.rows.length&&!m.stopped&&m.kind!=='locate'">{{unknown[lang]}}</p>
            <div v-if="m.done&&m.kind!=='locate'&&(m.kind!=='family'||m.revealed)&&(!m.stopped||m.rows.length)" class="bubble-tools">
              <button v-if="m.rows.length" @click="cite(m.lead?[...m.lead.refs,...m.rows]:m.rows)"><BookOpenText/>{{t('查看出处','Sources')}}<ChevronRight/></button>
              <button v-if="m.state==='ready'" class="web-links" @click="openDocs(m)"><Globe/>{{webLabel(m)}}</button>
              <small v-else-if="!m.story">{{webLabel(m)}}</small>
              <button class="ico" @click="copy(m)" :aria-label="t('复制','Copy')"><Copy/></button>
              <button v-if="!m.story&&(!m.stopped||!m.rows.some(f=>f.base))" class="ico" @click="play(m.id,m.rows)" :aria-label="t('朗读回答','Read answer')"><component :is="audio.active===m.id?Pause:Volume2"/></button>
            </div>
          </div>
             </article>
     <div class="idea-row" v-if="!busy&&latest&&latest.kind!=='locate'&&latest.kind!=='unclear'">
       <button v-if="latest.story" @click="narrate(stories[selected][(scene.view+1)%3])"><Headphones/>{{t('换到','Next')}} · {{stories[selected][(scene.view+1)%3].label[langIndex]}}</button>
       <button v-if="suggested[0]" @click="ask(suggested[0][langIndex],suggested[0])">{{suggested[0][langIndex]}}<MoveUpRight/></button>
       <button v-if="latest.story" class="watch-film" @click="show('video')"><Clapperboard/>{{t('看视频','Watch')}}</button>
     </div>
    </div>
   </div>
     <div v-if="activeRoute" class="route-bar" role="status">
    <div class="rb-info"><small>{{t('正在漫游','Now walking')}} · {{t(routes[activeRoute.route].zh,routes[activeRoute.route].en)}}</small><strong>{{activeRoute.stop+1}} / {{routes[activeRoute.route].stops.length}} · {{current[lang]}}</strong></div>
    <div class="rb-dots" aria-hidden="true"><i v-for="(id,i) in routes[activeRoute.route].stops" :key="id" :class="{on:i<=activeRoute.stop}"/></div>
    <div class="rb-actions">
      <button @click="routeStep(-1)" :disabled="activeRoute.stop===0" :aria-label="t('上一站','Previous stop')"><ChevronLeft/></button>
      <button class="rb-next" @click="routeStep(1)">{{activeRoute.stop===routes[activeRoute.route].stops.length-1?t('完成','Finish'):t('下一站','Next')}}<ChevronRight/></button>
      <button @click="endRoute" :aria-label="t('结束漫游','End walk')"><X/></button>
    </div>
  </div>

   <div class="compose-area">
     <button v-if="audio.playing&&!activeStop&&audio.token!=='welcome'" class="quiet-voice" @click="audio.stop()"><AudioWaveform/>{{t('停止朗读','Stop reading')}}<Square/></button>
     <form class="compose" @submit.prevent="busy?cancel():ask()">
          <button type="button" class="ico add" @click="show('tools')" :aria-label="t('更多提问方式','More tools')"><Plus/></button>
          <button type="button" class="ico mic" :disabled="busy" :class="{recording:micState==='on'}" @click="record" :aria-label="t('语音输入','Dictate')"><component :is="micState==='on'?Square:micState?LoaderCircle:Mic"/></button>
          <input ref="inputEl" v-if="!micState" v-model="draft" maxlength="300" :placeholder="t('说说你看见的，或问小岸…','Describe what you see or ask Xiao’an…')" :aria-label="t('输入问题','Question')"/>
          <button v-else class="dictation" @click="record" type="button">{{micState==='on'?t('正在听，点此结束','Listening, tap to finish'):micState==='wait'?t('正在打开麦克风…','Opening microphone…'):t('语音识别中…','Transcribing…')}}</button>
          <button v-if="micState" type="button" class="send ico" @click="cancel" :aria-label="t('取消','Cancel')"><X/></button>
          <button v-else type="submit" class="send ico" :disabled="!busy&&!draft.trim()" :aria-label="busy?t('停止回答','Stop'):t('发送问题','Send')"><component :is="busy?Square:ArrowUp"/></button>
        </form>
        
     <div class="compose-note">
       <button class="web-toggle" role="switch" :aria-checked="online" :disabled="busy||!!micState" @click="network"><Globe/>{{online?t('联网查证','Web on'):t('开启联网','Web off')}}</button>
       <span>·</span>
       <button @click="cite()">{{t('史料出处','Sources')}}</button>
       <span v-if="landing">·</span><small v-if="landing">{{t('封面为 AI 示意图','AI illustration')}}</small>
       <template v-else><span>·</span><button class="toggle" role="switch" :aria-checked="readAloud" @click="auto=!readAloud" :class="{on:readAloud}">{{t('回答朗读','Read aloud')}}<i/></button></template>
     </div>
   </div>
  </main>
 </div>
 <div v-if="mapArmed" class="float-map" :class="{visible:mapOpen}" :inert="!mapOpen" @click.self="hideMap" @keydown.esc="hideMap">
  <section ref="mapBox" tabindex="-1" role="dialog" aria-modal="true" :aria-label="t('高德地图','AMap')">
   <div class="dtitle"><h2>{{t('江岸老街 · 地图','Jiang’an · Map')}}</h2><button class="ico" @click="hideMap" :aria-label="t('收起地图','Close map')"><X/></button></div>
   <WalkMap :lang="lang" :site="selected" :played="walk.played" :fix="walk.position" @select="pickSite" @state="walk.changedMap" @position="walk.converted" @failed="walk.lost"/>
   <div class="map-destination"><button class="choose-map" @click="hideMap();show('nearby')"><MapPin/>{{current[lang]}}<ChevronDown/></button><a :href="amapUri(selected,true)" target="_blank" rel="noreferrer noopener"><Navigation/>{{t('高德步行','Walk')}} ↗</a></div>
   <div class="map-near" v-if="walk.live&&walk.options.length&&walk.report.mode!=='far'">
    <button v-for="opt in walk.options" :key="opt.site" @click="pickSite(opt.site)"><Headphones/>{{places[opt.site][lang]}}<small>{{rounded(opt.m)}}</small></button>
   </div>
   <p>{{t('点编号听故事。距离为直线估算，门牌可能与文保资料不同，请对照现场确认。','Tap a marker to listen. Distances are estimates. Verify addresses on site.')}}</p>
  </section>
 </div>
  <dialog ref="modal" :class="overlay" @cancel.prevent="close" @click.self="close">
    <div class="dialog-inner">
      <div class="dtitle"><h2>{{overlay==='simulator'?t('模拟位置','Simulate a stop'):overlay==='more'?t('江岸听记','Jiang’an Walks'):overlay==='tools'?t('和小岸聊一聊','Ask Xiao’an'):overlay==='live'?t('边走边听 · 江岸老街','Live walk · Jiang’an'):overlay==='nearby'?t('我在哪栋楼前？','Find my building'):overlay==='photos'?t('街景相册','Photo archive'):overlay==='gallery'?t('建筑图鉴','Buildings'):overlay==='walk'?t('漫步地图与路线','Walks & routes'):overlay==='settings'?t('讲解设置','Settings'):overlay==='video'?t('江岸视频馆','Video gallery'):overlay==='web'?t('联网资料','Web sources'):focusTitle||t('史料出处','Sources')}}</h2>
        <button class="ico" @click="close" :aria-label="t('关闭','Close')"><X/></button>
      </div>
      <template v-if="overlay==='simulator'">
       <p>{{t('点一栋楼，模拟走到楼前。小岸会在对话里接着讲，不读取真实位置。','Tap a building to hear its story in the chat. No GPS is used.')}}</p>
       <div class="sim-picker">
        <button v-for="p in places" :key="p.id" :class="{here:walk.preview&&simulated===p.id}" :disabled="busy||!!micState" @click="simulate(p.id)">
          <b>{{number(p.id+1)}}</b><span><strong>{{p[lang]}}</strong><small>{{t(p.street,p.address)}}</small></span>
        </button>
       </div>
      </template>
      <template v-if="overlay==='more'">
       <div v-if="liveMode" class="sim-entry"><button class="simulate" @click="show('simulator')"><MapPin/>{{t('模拟位置','Simulate')}}</button></div>
       <div class="more-list">
        <button @click="show('live')"><Route/>{{t('边走边听','Live walk')}}</button>
        <button @click="openMap"><Map/>{{t('高德地图','AMap')}}</button>
        <button @click="show('gallery')"><Landmark/>{{t('建筑图鉴','Buildings')}}</button>
        <button @click="show('walk')"><Compass/>{{t('主题路线','Routes')}}</button>
        <button @click="show('video')"><Clapperboard/>{{t('视频馆','Videos')}}</button>
        <button @click="photo()"><Images/>{{t('实景相册','Photos')}}</button>
        <button @click="cite()"><BookOpen/>{{t('史料出处','Sources')}}</button>
        <button @click="show('settings')"><Settings2/>{{t('讲解设置','Settings')}}</button>
       </div>
       <button v-if="transcript.length||liveMode" class="new-chat" @click="goHome"><Plus/>{{t('结束本次导览，开始新对话','End tour and start a new chat')}}</button>
      </template>
      <template v-if="overlay==='tools'">
       <button class="current-building" @click="show('nearby')"><MapPin/>{{transcript.length?current[lang]:t('按位置或门牌选楼','Find a site')}}<ChevronDown/></button>
       <div class="more-list">
        <button @click="show('live')"><Route/>{{t('边走边听','Live walk')}}</button>
        <button @click="show('video')"><Clapperboard/>{{t('看视频','Videos')}}</button>
        <button @click="toolAsk(t('帮我找下图片','Show me photos'))"><Images/>{{t('找图片','Photos')}}</button>
        <button @click="toolAsk(t('时间线','Timeline'))"><CalendarClock/>{{t('时间线','Timeline')}}</button>
        <button @click="toolAsk(t('我赶时间，速听这一处','A quick story please'),true)"><Clock3/>{{t('听重点','Quick listen')}}</button>
        <button @click="toolAsk(t('亲子找一找，考考我','Family challenge'),true)"><Eye/>{{t('亲子找一找','Family challenge')}}</button>
        <button @click="close();review()"><ScanSearch/>{{t('核对史实','Check facts')}}</button>
        <button @click="openMap"><Map/>{{t('看地图','Map')}}</button>
        <button v-if="transcript.length" @click="bookmark(selected)"><Bookmark :fill="bookmarks.includes(selected)?'currentColor':'none'"/>{{bookmarks.includes(selected)?t('取消收藏','Unsave'):t('收藏建筑','Save site')}}</button>
        <button v-if="transcript.length" @click="collect()"><Stamp/>{{stamps.includes(selected)?t('已盖章','Stamped'):t('打卡盖章','Stamp')}}</button>
       </div>
       <div class="angles" v-if="transcript.length"><button v-for="s in stories[selected]" :key="s.id" :aria-pressed="s.id===scene.id" @click="narrate(s)">{{s.label[langIndex]}}</button></div>
      </template>
      <template v-if="overlay==='live'">
       <p>{{t('经过收录的老楼，在安全处停一停，小岸会接着为你讲故事。两栋楼离得太近时，请先核对门牌。','Pause near a building to hear its story. Where two are close, check the street number.')}}</p>
       <p>{{t('开启后仅在前台定位。附近位置用于高德测距和显示。应用不保存轨迹，也不向讲解模型发送坐标。','Location is used in the foreground. AMap measures nearby distances. The guide does not store a route or send GPS to the language model.')}}</p>
       <div class="welcome-actions">
        <button class="go-live" @click="begin()"><LocateFixed/>{{t('开始随行','Start walk')}}</button>
        <button class="demo" @click="begin(true)">{{t('模拟漫步','Try demo')}}<ChevronRight/></button>
       </div>
      </template>
      <button v-if="overlay==='nearby'||overlay==='walk'" class="walk-locate enter-live" @click="show('live')"><Route/>{{t('高德地图 · 边走边听','AMap · Live walk')}}<ChevronRight/></button>
      <FindPlace v-if="overlay==='nearby'" :site="selected" :lang="lang" @select="narrate"/>
      <template v-if="overlay==='walk'">
        <button class="walk-locate" @click="show('nearby')"><LocateFixed/>{{t('用当前位置找建筑','Find sites near me')}}</button>
        <div class="walk-layout">
          <div class="map-stage">
            <svg class="map-base" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path class="river" d="M84 0 C80 22 88 44 81 66 C77 82 84 92 82 100 L100 100 L100 0 Z"/>
              <path class="road" d="M6 30 H78"/><path class="road" d="M10 74 H78"/><path class="road" d="M30 6 V96"/><path class="road" d="M52 4 V96"/><path class="road" d="M70 8 V92"/>
              <polyline v-if="route.stops.length>1" class="trail" :points="routeLine"/>
            </svg>
            <span class="river-label">{{t('长江','Yangtze')}}</span>
            <span class="map-note">{{t('手绘示意图 · 非精确比例','Illustrated map · not to scale')}}</span>
            <button v-for="s in spots" :key="s.id" class="pin" :class="{active:walkSpot===s.id,onroute:route.stops.includes(s.id),stamped:stamps.includes(s.id)}" :style="{left:s.x+'%',top:s.y+'%'}" @click="walkSpot=s.id" :aria-label="places[s.id][lang]" :aria-pressed="walkSpot===s.id">
              <span class="pin-dot">{{number(s.id+1)}}</span>
              <span class="pin-label">{{shortName(s.id)}}</span>
            </button>
          </div>
          <div class="walk-side">
            <div class="walk-tabs">
              <button v-for="(r,i) in routes" :key="r.id" :class="{on:i===routeIndex}" @click="routeIndex=i">{{t(r.zh,r.en)}}</button>
            </div>
            <div class="route-card">
              <div class="route-meta"><Clock3/>{{t('建议预留 ','Allow ')}}{{t(route.time[0],route.time[1])}} <i/> {{route.stops.length}}{{t(' 站 · 顺序示意',' stops · overview')}}</div>
              <p>{{t(route.intro[0],route.intro[1])}}</p>
              <ol class="stops">
                <li v-for="(id,i) in route.stops" :key="id">
                  <button class="stop-btn" :class="{on:walkSpot===id}" @click="walkSpot=id"><span>{{i+1}}</span>{{places[id][lang]}}</button>
                  <button class="mini-stamp" :class="{got:stamps.includes(id)}" @click="collect(id)" :aria-label="t('打卡盖章','Stamp')"><Stamp/></button>
                </li>
              </ol>
              <div class="route-actions">
                <button class="primary" @click="startRoute"><Play fill="currentColor"/>{{t('开始漫游','Start walk')}}</button>
                <button class="ghost" @click="narrate(stories[walkSpot][views[walkSpot]])">{{t('先听这栋','Listen first')}}</button>
              </div>
            </div>
            <div class="spot-card">
              <div class="spot-main"><strong>{{places[walkSpot][lang]}}</strong><small>{{t(places[walkSpot].street,places[walkSpot].address)}} · {{t(places[walkSpot].year,places[walkSpot].era)}}</small></div>
              <button class="spot-stamp" :class="{done:stamps.includes(walkSpot)}" @click="collect(walkSpot)"><Stamp/>{{stamps.includes(walkSpot)?t('已盖章','Stamped'):t('打卡盖章','Stamp')}}</button>
            </div>
          </div>
        </div>
        <div class="passport">
          <div class="passport-head">
            <div><Stamp/><b>{{t('漫游护照','Walk passport')}}</b><span>{{stamps.length}} / 10</span></div>
            <div class="passport-bar"><i :style="{width:(stamps.length*10)+'%'}"/></div>
          </div>
          <div class="stamp-grid">
            <button v-for="p in places" :key="p.id" :class="{got:stamps.includes(p.id),cur:walkSpot===p.id}" @click="walkSpot=p.id" :aria-label="p[lang]">
              <span class="seal-mark">{{number(p.id+1)}}</span><small>{{shortName(p.id)}}</small>
            </button>
          </div>
          <small class="passport-note">{{t('到访建筑即可收集一枚印章，记录仅保存在本机浏览器。','Collect a stamp for each building you visit. Saved in this browser only.')}}</small>
        </div>
      </template>
      <FilmRoom v-if="overlay==='video'" :site="selected" :lang="lang" @visit="choose($event)" @cite="cite($event)"/>
      <PhotoRoom v-if="overlay==='photos'" :start="photoStart" :lang="lang" @ask="followPhoto" @cite="cite($event)"/>
      <template v-if="overlay==='web'">
        <p v-if="webTime">{{t('检索时间','Checked')}} {{new Date(webTime).toLocaleString()}}</p>
        <p>{{t('带引文的条目已回查网页正文，其余链接供延伸阅读。','Quoted passages were matched against their source pages. Other links are for further reading.')}}</p>
        <div v-for="doc in webDocs" :key="doc.url" class="citation">
          <p class="web-quote" v-if="doc.quote">{{doc.quote}}</p>
          <a :href="doc.url" target="_blank" rel="noopener noreferrer"><span>{{doc.quote?'W'+doc.index:'↗'}}</span>{{doc.title}}<ArrowUpRight/></a>
          <small>{{doc.org}}　{{doc.date}}</small>
        </div>
      </template>
      <template v-if="overlay==='gallery'">
        <div class="filters"><label><Search/><input v-model="query" :placeholder="t('搜索建筑、街道或年代','Search places, streets or years')"></label>
          <button @click="savedOnly=!savedOnly" :class="{filled:savedOnly}"><Bookmark/>{{t('我的收藏','Saved')}} {{bookmarks.length}}</button></div>
        <div class="grid">
          <button v-for="p in listed" :key="p.id" @click="choose(p.id)">
            <div><Art :id="p.id"/><Bookmark v-if="bookmarks.includes(p.id)" fill="currentColor"/></div>
            <strong>{{p[lang]}}</strong><small>{{t(p.street,p.address)}}</small>
          </button>
        </div>
        <p v-if="!listed.length">{{t('没有符合条件的建筑，可以换个关键词或取消收藏筛选。','No matches. Try a new search or clear the Saved filter.')}}</p>
        <small>{{t('AI 生成示意图，建筑细节请以史料为准。','AI illustrations. See the sources for architectural details.')}}</small>
      </template>
      <template v-if="overlay==='source'">
        <template v-if="focusFacts.length">
          <p class="excerpt" v-for="f in focusFacts" :key="f.id"><span class="ref">{{f.ref}}</span>{{f[lang]}}<small class="locate">{{t('原文检索词','Find in source')}} · {{keysFor(f)}}</small></p>
          <button class="link" @click="cite()">{{t('全部史料','All sources')}} · {{sources.length}} <ChevronRight/></button>
        </template>
        <div v-else class="filters"><label><Search/><input v-model="query" :placeholder="t('搜索史实、建筑、出处或编号','Search records, buildings or numbers')"></label><span>{{citations.length}} {{t('条','sources')}}</span></div>
        <div v-for="s in citations" :key="s.id" class="citation">
          <a :href="s.url" target="_blank" rel="noopener noreferrer"><span>{{number(s.id)}}</span>{{s.title}}<ArrowUpRight/></a>
          <small>{{s.org}} · {{s.section}}</small>
          <details v-if="!focusFacts.length"><summary>{{t('相关史实','Related records')}} · {{[...new Set(facts.filter(f=>f.ref===s.id).map(f=>places[f.site][lang]))].join(' / ')}}</summary>
            <p v-for="f in facts.filter(f=>f.ref===s.id)" :key="f.id">{{f[lang]}}</p>
          </details>
        </div>
        <p v-if="!citations.length">{{t('没有找到对应史料。','No matching sources.')}}</p>
      </template>
      <template v-if="overlay==='settings'">
        <p><b>{{key?t('DeepSeek · 已配置','DeepSeek · Configured'):t('本地资料模式','Local archive')}}</b></p>
        <p>{{t('启用后默认联网查证。提问及最近两轮上下文发往 DeepSeek Flash，网页搜索只查政府网站。可在输入栏下方关闭搜索。','Web search starts enabled. Questions and two recent turns go to DeepSeek Flash. Search is limited to government websites. Toggle it below the input.')}}</p>
        <p>{{t('录音结束后由官方 ASR 转写。内置讲解使用海星女声，联网原句按需合成。官方影像在原站播放，保留原声。','DeepSeek ASR transcribes recordings. Stella narrates the archive and reads original Chinese web passages on demand. Publisher videos use their original audio.')}}</p>
        <form @submit.prevent="setKey(pasted.trim())">
          <label>DeepSeek API Key<input autocomplete="off" type="password" v-model="pasted" :placeholder="key?t('已配置，输入新密钥可更换','Configured. Enter a key to replace it.'):'sk-…'"></label>
          <small>{{t('仅在当前页面内存中使用。请勿在公共设备输入。','Held in page memory. Use only on a trusted device.')}}</small>
          <div class="actions"><button type="submit" class="primary" :disabled="!pasted.trim()">{{t('启用','Enable')}}</button>
            <button v-if="key" @click="setKey('')" type="button">{{t('本页断开','Disconnect')}}</button></div>
        </form>
        <button v-if="transcript.length" class="link" @click="clearChat"><Trash2/>{{t('结束随行并清空对话','Clear this conversation')}}</button>
      </template>
    </div>
    <div class="toast" v-if="toast" role="status">{{toast}}</div>
  </dialog>
  <div class="toast" v-if="toast&&!overlay" role="status">{{toast}}</div>
</div>
</template>
