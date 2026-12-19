<script setup>
import {ref,computed,onBeforeUnmount} from 'vue'
import {Crosshair,MapPin,ChevronRight,Search,ArrowUpRight} from 'lucide-vue-next'
import {places} from './places.js'
import {coordinateSource,nearby} from './onsite.js'
import {catalog,landmark} from './guide.js'
import {stories} from './stories.js'
const props=defineProps({lang:String,site:Number})
const emit=defineEmits(['select'])
const t=(a,b)=>props.lang==='en'?b:a
const state=ref('idle'),options=ref([]),accuracy=ref(0),term=ref(''),chosen=ref(null)
const list=computed(()=>{
 const filter=term.value.toLowerCase().replace(/\s/g,'')
 if(!filter&&state.value==='near')return options.value
 const target=landmark(filter)
 return places.filter(p=>!filter||p.id===target?.site||[p.street,p.address,...p.aliases].some(s=>s.toLowerCase().replace(/\s/g,'').includes(filter))).map(p=>({site:p.id}))
})
let token=0
function locate(){
 const req=++token
 chosen.value=null;term.value='';options.value=[]
 if(!window.isSecureContext||!navigator.geolocation){state.value='unavailable';return}
 state.value='pending'
 try{
  navigator.geolocation.getCurrentPosition(pos=>{
    if(req!==token)return
    const result=nearby(pos.coords)
    state.value=result.mode;options.value=result.choices;accuracy.value=result.accuracy
  },e=>{if(req===token)state.value=e.code===1?'denied':'failed'},{enableHighAccuracy:true,timeout:9500,maximumAge:0})
 }catch{state.value='failed'}
}
function manual(){token++;term.value='';state.value='idle';options.value=[];chosen.value=null}
const status=computed(()=>({
 idle:t('也可以直接输入门牌、建筑名或“四座塔堡”等线索。','You can also search by address, name or a clue such as four towers.'),
 denied:t('定位未获授权。请用门牌或照片选楼。','Permission denied. Choose by address or photograph.'),
 failed:t('暂时无法获取位置。请手动选择或稍后重试。','Position unavailable. Select manually or try again.'),
 far:t('附近未匹配到收录建筑。可以选一站，远程听故事。','No nearby matches. Choose a site for a virtual visit.'),
 weak:t('定位误差较大，无法判断附近建筑。请按门牌确认。','Accuracy is too low. Match a street number instead.'),
 unavailable:t('当前浏览器无法定位。请手动选楼，或用 HTTPS 打开。','Choose manually or open this page over HTTPS.'),
 pending:t('正在等待浏览器返回位置…','Waiting for the browser…'),
 near:t('定位精度约 '+accuracy.value+' 米。以下为直线距离估算，请核对楼名和门牌。','Reported accuracy about '+accuracy.value+' m. Straight-line estimates only. Check the address.')
})[state.value])
onBeforeUnmount(()=>{token++})
</script>
<template>
<div class="finder">
 <div class="find-head">
   <button class="primary request-geo" :disabled="state==='pending'" @click="locate"><Crosshair/>{{state==='pending'?t('定位中','Locating'):t('使用我的位置','Use my location')}}</button>
   <button @click="manual">{{t('手动选楼','Pick manually')}}</button>
 </div>
 <small>{{t('点击后仅定位一次。坐标只在本页用于估算距离，不保存，不发送给讲解模型。','One fix per tap. The app calculates distances here without saving your coordinates or sending them to the guide model.')}}</small>
 <div class="find-note" role="status">{{status}}</div>
 <div class="find-query"><Search/><input v-model="term" @input="chosen=null" :placeholder="t('输入街道、门牌、建筑名…','Street, number or building…')" :aria-label="t('找建筑','Find a building')"></div>
 <div class="choices-site">
  <article v-for="({site:i,meters}) in list" :key="i" :class="{pick:chosen===i}">
   <button class="site-title" @click="chosen=chosen===i?null:i" :aria-expanded="chosen===i">
    <span class="thumb"><img v-if="!catalog(i)[0].external" :src="catalog(i)[0].file" alt=""><MapPin v-else/></span>
    <span><b>{{places[i][lang]}}</b><small>{{t(places[i].street,places[i].address)}}</small><small v-if="!catalog(i)[0].external">© {{catalog(i)[0].author}} · {{catalog(i)[0].license}}</small></span>
    <strong v-if="meters!==undefined">{{meters<10?t('10 米内','<10 m'):t('约 ','~')+Math.round(meters/10)*10+' m'}}</strong><ChevronRight/>
   </button>
   <div class="pick-angle" v-if="chosen===i">
    <a :href="catalog(i)[0].url" target="_blank" rel="noreferrer">{{t('照片原页','Photo source')}} <ArrowUpRight/></a>
    <a v-if="catalog(i)[0].licenseUrl" :href="catalog(i)[0].licenseUrl" target="_blank" rel="noreferrer">{{catalog(i)[0].license}}</a>
    <b>{{t('选一个眼前的视角，开始听故事','Choose a view to start listening')}}</b>
    <button v-for="s in stories[i]" :key="s.id" @click="emit('select',s)">{{s.label[lang==='en'?1:0]}}</button>
   </div>
  </article>
 </div>
 <p v-if="!list.length">{{t('没有匹配到这处建筑。试试门牌号或简称。','No match. Try a street number or a shorter name.')}}</p>
 <small>{{t('定位只推荐候选建筑，无法识别楼层或朝向。','Location suggests buildings only. Choose the floor or view yourself.')}} <a :href="coordinateSource" target="_blank" rel="noreferrer">{{t('参考点来源','Reference coordinates')}} ↗</a></small>
</div>
</template>
<style scoped>
.find-head,.find-query,.site-title{display:flex;align-items:center;gap:12px}.find-head{margin-bottom:10px;flex-wrap:wrap;color:var(--green);font-size:14px}.find-head .primary{padding:12px 18px}.find-head button:disabled{opacity:.7}
.finder small{font-size:12px;line-height:1.6}.find-note{margin:13px 0;padding:11px 14px;border-radius:10px;background:#ebf4ec;color:#285741;font-size:14px;line-height:1.6}
.find-query{border:1px solid #dadfd5;border-radius:11px;padding:10px 14px;color:#5b756b}
.find-query input{border:0;flex:1;padding:0;background:none;min-width:0;font-size:15px}
.choices-site{margin:12px 0;display:grid;gap:8px}
.choices-site article{border:1px solid #e8e9df;border-radius:13px;overflow:hidden}
.choices-site .pick{border-color:#579e86;background:#f6f9f3}
.site-title{width:100%;padding:11px;text-align:left;justify-content:flex-start}
.site-title b{font-size:16px;color:var(--dark)}
.site-title small{display:block}.site-title small+small{font-size:10px}
.site-title strong{margin-left:auto;color:var(--green);white-space:nowrap;font-size:13px}
.site-title>span+span{flex:1;min-width:0;overflow-wrap:anywhere}
.thumb{display:grid;place-items:center;width:86px;height:65px;flex:none;background:#e6f0e7;border-radius:8px;overflow:hidden}
.thumb img{width:100%;height:100%;object-fit:cover}
.pick-angle{padding:0 13px 13px;color:#153f35;display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.pick-angle button{padding:9px 12px;background:#155e4a;color:white;border-radius:18px;font-size:13px}
.pick-angle b{width:100%;font-weight:500;font-size:14px;margin:4px auto}
.pick-angle a,.finder a{display:inline-flex;align-items:center;color:#48745e;font-size:12px;text-decoration:underline;text-underline-offset:3px}
.pick-angle a svg{width:14px}
@media(max-width:510px){.site-title{gap:7px;padding:9px}.site-title .thumb{width:55px;height:60px}.site-title b{font-size:14px}.site-title small{font-size:11px}.site-title>svg{display:none}.find-head{gap:10px;font-size:13px}.find-head .primary{padding:10px 12px}.pick-angle button{padding:8px 10px;font-size:12px}}
</style>
