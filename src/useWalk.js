import {ref,computed,onMounted,onBeforeUnmount} from 'vue'
import {places} from './places'
import {stories} from './stories'
import {welcome,transitions} from './links'
import {makeTrail,demoStops,distances,liveOptions} from './trail'

// The walk owns the location subscription. The conversation owns all audio and turns.
export function useWalk({lang,site,voice,blocked,arrive}){
const t=(a,b)=>lang.value==='en'?b:a
const phase=ref('idle'),problem=ref(''),position=ref(null),report=ref({mode:'idle',list:[]})
const played=ref([]),demoIndex=ref(0)
const demoSite=computed(()=>demoStops[demoIndex.value])
const preview=computed(()=>phase.value==='demo')
const live=computed(()=>phase.value==='tracking')
const paused=computed(()=>phase.value==='paused')
const mapMode=ref('pending'),signalLost=ref(false)
const options=computed(()=>report.value.list.slice(0,3))

let sequence=0,latest=null,accepted=null
const awaiting=new Map()
let track=makeTrail(),watchId=null,interval=0,serial=0,lastFinished=null,closed=false,delay=0

let currentTurn=null,continueVoice=false
const status=computed(()=>{const r=report.value
 const name=r.list.length?places[r.list[0].site][lang.value]:''
 if(problem.value)return ({
   denied:t('没有定位权限，可手动选楼或模拟漫步。','Location permission denied. Pick a site or try demo mode.'),
   insecure:t('定位需要 HTTPS 或本机网页。仍可手动听故事。','Use HTTPS or localhost for location. Manual stories still work.'),
   failed:t('暂时获取不到位置，请重试或手动选楼。','No location fix. Try again or pick a building.')
 })[problem.value]
 if(phase.value==='idle')return t('沿街慢慢走，到了楼前停一停。','Pause by a building to hear its story.')
 if(paused.value)return t('定位和讲解已暂停','Tracking and audio paused')
 if(preview.value)return t('模拟位置 · 不读取真实定位','Demo stop · No live location')
 if(signalLost.value)return t('定位信号中断，正在等待新位置…','Signal lost. Waiting for a fresh fix…')
 if(r.mode==='heard'&&site.value===r.site&&voice.playing&&voice.token===currentTurn?.id)return t('正在为你讲述 · ','Now playing · ')+name
 return ({
   waiting:t('正在获取当前位置…','Waiting for a fresh location…'),
   weak:t('定位精度较低，暂不自动开讲','Low accuracy. Automatic playback is on hold.'),
   moving:t('移动较快，停稳再听','Moving fast. Pause safely to listen.'),
   far:t('离收录建筑较远，可手动选楼。','Outside the area. Choose a building manually.'),
   approach:t('离你最近的是','Nearest stop · ')+name,
   ambiguous:t('这里有两栋楼很近，请核对门牌。','Two buildings are close. Check the street number.'),
   settling:t('靠近'+name+'，约 '+r.seconds+' 秒后讲解','Near '+name+' · '+r.seconds+' s'),
   arrived:t('已靠近'+name+'，稍后开讲','Near '+name+' · Waiting for the current story'),
   heard:t('靠近 '+name+' · 已讲过',name+' · Already introduced on this walk')
 })[r.mode]||''
})

function finish(id){
 if(id===currentTurn?.id)lastFinished=currentTurn
}
function remember(id,story){
 if(!live.value&&!preview.value)return
 if(preview.value&&story.site!==demoSite.value){
   demoIndex.value=demoStops.indexOf(story.site)
   position.value={sim:story.site}
 }
 track.mark(story.site)
 if(!played.value.includes(story.site))played.value=[...played.value,story.site]
 currentTurn={id,site:story.site,view:story.view}
 lastFinished=null
}
function startStory(id,v=0,arrival=false){
 const prior=lastFinished
 const link=arrival&&prior?.view===0&&v===0?transitions.find(x=>x.from===prior.site&&x.to===id):null
 arrive(stories[id][v],link)
}
function process(r){
 if(!live.value)return
 report.value=r
 if(latest&&Date.now()-latest.timestamp>liveOptions.expiry)clearFix()
 if(r.mode==='arrived'&&Date.now()>=delay&&!blocked()&&!voice.playing&&document.visibilityState==='visible'){
    startStory(r.site,0,true)
    report.value=track.assess(Date.now())
 }
}
function clearFix(){
 latest=null;accepted=null;position.value=null;awaiting.clear();track.reset()
 report.value={mode:'waiting',list:[]}
}
function changedMap(mode){
 mapMode.value=mode
 if(!live.value)return
 track.reset();accepted=null
 report.value={mode:'waiting',list:[]}
 if(latest&&['off','error'].includes(mode))process(track.update(latest.coords,latest.timestamp))
}
function converted({ticket,meters}){
 const fix=awaiting.get(ticket)
 if(!live.value||mapMode.value!=='ready'||!fix||!latest||Date.now()-fix.timestamp>liveOptions.expiry)return
 for(const id of awaiting.keys())if(id<=ticket)awaiting.delete(id)
 if(Math.hypot(latest.coords.latitude-fix.coords.latitude,latest.coords.longitude-fix.coords.longitude)>.00013)return
 accepted=fix.coords
 signalLost.value=false
 process(track.update(fix.coords,fix.timestamp,Date.now(),meters))
}
function lost(ticket){
 if(!live.value||(ticket&&!awaiting.has(ticket)))return
 clearFix();signalLost.value=true
}
function updateFix(pos){
 const {latitude,longitude,accuracy,speed}=pos.coords
 const timestamp=pos.timestamp,coords={latitude,longitude,accuracy,speed}
 if(![timestamp,latitude,longitude,accuracy].every(Number.isFinite)||accuracy<0||timestamp>Date.now()+5000||Date.now()-timestamp>liveOptions.expiry||timestamp<latest?.timestamp)return
 signalLost.value=false
 latest={timestamp,coords}
 const inArea=distances(coords)[0].m<=1500&&accuracy<=100
 if(!inArea||['off','error'].includes(mapMode.value)){
   awaiting.clear();accepted=null
   position.value=null
   process(track.update(coords,timestamp));return
 }
 if(!accepted||Math.hypot(accepted.latitude-latitude,accepted.longitude-longitude)>.00013||accuracy>liveOptions.accuracy||speed>5.5){
   track.reset();report.value={mode:'waiting',list:[]}
 }
 const ticket=++sequence
 awaiting.set(ticket,latest)
 for(const [id,fix] of awaiting)if(timestamp-fix.timestamp>liveOptions.expiry||awaiting.size>25)awaiting.delete(id)
 position.value={latitude,longitude,ticket}
}
function detach(){
 ++serial
 if(watchId!==null)navigator.geolocation?.clearWatch(watchId)
 clearInterval(interval);watchId=null;interval=0
 clearFix();signalLost.value=false
}
function stop(){
 detach();voice.stop();phase.value='idle';currentTurn=null;problem.value=''
 track=makeTrail();played.value=[];lastFinished=null;continueVoice=false;delay=0
}
function pause(){
 if(!live.value)return
 continueVoice=voice.playing;detach();voice.pause();phase.value='paused'
}
function start(){
 const resume=paused.value
 if(!resume)stop()
 if(!window.isSecureContext||!navigator.geolocation){problem.value='insecure';return}
 phase.value='tracking';problem.value='';delay=0
 if(resume&&voice.token){
   if(continueVoice&&!voice.playing)voice.play(voice.token,[],lang.value)
 }else {voice.stop();voice.play('welcome',[welcome],lang.value)}
 const ticket=++serial
 const failure=reason=>{
   if(closed||ticket!==serial)return
   detach();voice.stop();phase.value='paused';problem.value=reason
 }
 let generation=0,refreshAt=0
 function subscribe(){
   const generationId=++generation
   if(watchId!==null)navigator.geolocation.clearWatch(watchId)
   watchId=null;refreshAt=0
   try{
    watchId=navigator.geolocation.watchPosition(pos=>{
      if(ticket!==serial||generationId!==generation||closed||!live.value)return
      updateFix(pos)
      // Some mobile browsers stop reporting when stationary. Reacquire a fresh sample.
      refreshAt=Date.now()+Math.max(3500,10000-Math.max(0,Date.now()-pos.timestamp))
    },e=>{
      if(ticket!==serial||generationId!==generation||closed)return
      if(e.code===1)failure('denied')
      else {lost();refreshAt=Date.now()+6000}
    },{enableHighAccuracy:true,maximumAge:0,timeout:20000})
   }catch{failure('failed')}
 }
 interval=setInterval(()=>{
   if(ticket!==serial||!live.value)return
   if(refreshAt&&Date.now()>=refreshAt)subscribe()
   process(track.assess(Date.now()))
 },500)
 subscribe()
}
function demo(first=false,chosen=null){
 if(!preview.value||first){stop();phase.value='demo';demoIndex.value=0}
 else if(chosen===null)demoIndex.value=(demoIndex.value+1)%demoStops.length
 if(demoStops.includes(chosen))demoIndex.value=demoStops.indexOf(chosen)
 const id=demoStops[demoIndex.value]
 position.value={sim:id}
 report.value={mode:'demo',list:[]}
 startStory(id,0,true)
}
function visibility(){if(document.hidden&&live.value)pause()}
function exit(){if(live.value)pause()}
onMounted(()=>{document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',exit)})
onBeforeUnmount(()=>{closed=true;stop();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',exit)})

return {phase,problem,position,report,played,preview,live,paused,mapMode,options,status,start,pause,stop,demo,demoSite,remember,finish,changedMap,converted,lost,startStory}
}
