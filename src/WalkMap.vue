<script>
let sessionMap=null
const configPath=window.__localMapUrl
delete window.__localMapUrl
</script>
<script setup>
import {ref,watch,onMounted,onBeforeUnmount} from 'vue'
import {Crosshair,Settings2,MapPinned} from 'lucide-vue-next'
import {places} from './places'
import {shortNames} from './walk'
import {amapUri,amapStops} from './trail'
const props=defineProps({site:Number,lang:String,fix:Object,played:Array})
// Label spacing on the small fallback diagram is illustrative, never used for distances.
const spots=[[79,39],[17,12],[16,56],[20,78],[79,64],[49,55],[50,32],[80,13],[17,34],[52,80]]
 .map(([x,y],id)=>({x,y,id}))
const emit=defineEmits(['select','state','position','failed'])
const t=(a,b)=>props.lang==='en'?b:a
const frame=ref(),mode=ref('pending'),settings=ref(false),k=ref(''),code=ref(''),invalid=ref(false),reload=ref(0),shift=ref(false),bad=ref(false)
let channel,timer,alive=true
const path=configPath?'http://localhost:'+location.port+'/amap-tour.html':'./amap-tour.html'
const post=(type,value)=>channel?.postMessage({type,value:JSON.parse(JSON.stringify(value))})
const focus=()=>({site:props.site,played:props.played})
function fail(){
 mode.value='error';closeMap()
}
function closeMap(){
 clearTimeout(timer);channel?.close();channel=null
}
function setup(pair){
 closeMap()
 bad.value=false
 if(!pair?.key||!pair.code){mode.value='off';return}
 sessionMap=pair
 mode.value='loading';reload.value++
 timer=setTimeout(fail,20000)
}
function attach(){
 if(!frame.value||!sessionMap)return
 const ch=new MessageChannel()
 channel=ch.port1
 channel.onmessage=({data})=>{
   if(!alive||channel!==ch.port1)return
   if(data.type==='failed')return fail()
   if(data.type==='ready'&&mode.value!=='ready'){
     clearTimeout(timer);mode.value='ready'
     post('focus',focus())
     if(props.fix)post('locate',props.fix)
   }
   if(data.type==='position'){bad.value=false;emit('position',data.value)}
   if(data.type==='fix-error'){bad.value=true;emit('failed',data.value)}
   if(data.type==='drag')shift.value=true
   if(data.type==='select'&&Number.isInteger(data.value)&&places[data.value]){shift.value=true;emit('select',data.value)}
 }
 const target=new URL(path,location.href).origin
 frame.value.contentWindow.postMessage('jiang-an-map',target==='null'?'*':target,[ch.port2])
 post('init',{...sessionMap,...focus(),stops:amapStops,names:places.map(p=>p[props.lang])})
}
watch(()=>[props.site,props.played],()=>{if(mode.value==='ready')post('focus',focus())},{deep:true})
watch(mode,v=>emit('state',v))
watch(()=>props.fix,v=>{if(mode.value==='ready')post('locate',v||null)})
function apply(){
 if(![k.value,code.value].every(v=>/^[a-z\d]{32}$/i.test(v.trim()))){invalid.value=true;return}
 settings.value=false;invalid.value=false
 setup({key:k.value.trim(),code:code.value.trim()})
 k.value='';code.value=''
}
function forget(){sessionMap=null;settings.value=false;setup(null)}
onMounted(async()=>{
 let pair=sessionMap
 if(!pair&&configPath){
  try{
   const res=await fetch(configPath,{headers:{'X-Guide-Map':'1'},cache:'no-store',redirect:'error'})
   if(res.ok)pair=await res.json()
  }catch{}
 }
 if(alive)setup(pair)
})
onBeforeUnmount(()=>{alive=false;closeMap()})
</script>
<template>
<div class="map-widget">
 <div class="map-canvas" :data-state="mode">
  <iframe v-if="mode==='loading'||mode==='ready'" ref="frame" :key="reload" :src="path" title="高德地图 · AMap" allow="geolocation 'none'; microphone 'none'; camera 'none'" referrerpolicy="no-referrer" @load="attach"/>
  <div v-else-if="mode==='off'||mode==='error'" class="mini-map">
    <button v-for="s in spots" :key="s.id" :style="{left:s.x+'%',top:s.y+'%'}" :class="{chosen:site===s.id,done:played.includes(s.id)}" @click="emit('select',s.id)"><b>{{String(s.id+1).padStart(2,'0')}}</b><span>{{shortNames[s.id][lang==='en'?1:0]}}</span></button>
    <small>{{t('点位示意 · 不作导航','Schematic · not to scale')}}</small>
  </div>
  <div v-if="mode==='pending'||mode==='loading'" class="map-loading"><MapPinned/>{{t('正在加载高德地图…','Loading AMap…')}}</div>
  <button v-if="mode==='ready'" class="center" @click="shift=false;post('center',true)" :aria-label="t('回到当前位置','Recenter map')"><Crosshair/></button>
 </div>
 <div class="attribution">
   <span v-if="mode==='ready'">{{bad?t('位置点转换失败','Marker unavailable'):shift?t('已移动地图 · 点准星跟随','Tap to recenter'):t('高德地图 · 点编号选楼','AMap · Tap a marker')}}</span>
   <span v-else>{{mode==='error'?t('地图未加载，随行讲解可用','Map offline. Audio still works.'):mode==='off'?t('未配置高德底图 · 可用定位讲解','No map key · Audio available'):t('正在连接地图','Connecting')}}</span>
   <div><button v-if="mode==='error'" @click="setup(sessionMap)">{{t('重试','Retry')}}</button>
   <a :href="amapUri(site)" target="_blank" rel="noreferrer">{{t('高德查看','AMap')}} ↗</a>
   <button class="map-settings" @click="settings=!settings;k='';code=''" :aria-label="t('配置高德地图','Map settings')"><Settings2/></button></div>
 </div>
 <form v-if="settings" @submit.prevent="apply">
   <p>{{t('仅供本人临时演示。填写高德 Web 端 JS API 密钥及安全密钥，两者在当前页面内存中使用。公开部署请通过受控代理保管安全密钥。','For private testing only. JS API credentials are in page memory. Use a secure proxy for public deployment.')}}</p>
   <input type="password" v-model="k" placeholder="Web JS API Key" aria-label="AMap Key" autocomplete="off">
   <input type="password" v-model="code" placeholder="securityJsCode" aria-label="securityJsCode" autocomplete="off">
   <p v-if="invalid">{{t('请检查两项配置','Check both entries')}}</p>
   <button type="submit">{{t('启用高德地图','Load AMap')}}</button>
   <button v-if="mode!=='off'" type="button" @click="forget">{{t('关闭底图','Turn map off')}}</button>
 </form>
</div>
</template>
<style scoped>
.map-canvas{position:relative;background:#eaf0e8;border-radius:16px;overflow:hidden;height:clamp(225px,38dvh,407px);isolation:isolate}
iframe,.map-loading,.mini-map{width:100%;height:100%;position:absolute;inset:0;border:0}
.center{position:absolute;right:10px;bottom:28px;width:33px;height:33px;color:#105d4c;background:white;border-radius:10px;box-shadow:0 1px 8px #102f392a}
.map-loading{display:grid;place-content:center;justify-items:center;gap:8px;background:#edf3eb;color:#355e4c;font-size:14px}
.attribution,.attribution>div{display:flex;align-items:center;gap:8px;font-size:12px;justify-content:space-between;color:#526a5c;margin:3px 0}
.attribution a,.attribution button{color:#165c49;white-space:nowrap}
.attribution svg{width:16px}.attribution button{min-height:28px}
.mini-map{background:linear-gradient(118deg,transparent 0 81%,#e2f4f1 81% 82%,#bcded7 82% 100%),repeating-linear-gradient(38deg,transparent 0 41px,#ffffffa3 41px 45px),repeating-linear-gradient(128deg,#e8eee1 0 78px,#fffefa 78px 82px)}
.mini-map button{position:absolute;transform:translate(-50%,-50%);display:grid;gap:1px;justify-items:center;color:#185644;font-size:12px;white-space:nowrap;min-height:40px;min-width:48px;align-content:center}
.mini-map button b{border:1px solid #549282;background:#fff;border-radius:50%;width:24px;height:24px;display:grid;place-items:center}
.mini-map button.done b{background:#155d48;color:white;border-color:white}
.mini-map button.chosen b{background:#a14c29;color:white;border-color:#a14c29}
.mini-map button span{background:#ffffffce;border-radius:4px;padding:0 3px}
.mini-map small{position:absolute;bottom:6px;left:9px;font-size:10px}
form{padding:12px;border:1px solid #d8e3d9;border-radius:12px}
form p{font-size:12px;line-height:1.6;margin-bottom:8px}
form input{background:white;width:100%;border:1px solid #d8e3d9;border-radius:8px;padding:8px;margin-bottom:6px;font-size:14px}
form button{color:#155e4a;font-size:14px;margin-right:12px}
@media(max-width:740px){.map-canvas{height:clamp(210px,29dvh,285px)}.attribution,.attribution>div{font-size:11px;gap:5px}.mini-map button span{font-size:11px}.mini-map button b{width:20px;height:20px}}
@media(min-width:741px) and (max-height:715px){.mini-map button span{font-size:11px}.mini-map button b{width:21px;height:21px}}
</style>
