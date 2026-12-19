<script setup>
import {computed,ref,watch,nextTick,onBeforeUnmount} from 'vue'
import {ArrowUpRight,Clapperboard,Radio,Play,ChevronRight} from 'lucide-vue-next'
import {films,related} from './films.js'
import {places} from './places.js'
import {lengthOf} from './audio.js'
import {sources} from './sources.js'
const props=defineProps({site:Number,lang:String})
const emit=defineEmits(['visit','cite'])
const t=(zh,en)=>props.lang==='en'?en:zh
const localId=ref(props.site),onlineId=ref(related[props.site]),official=ref(false)
const current=computed(()=>places[localId.value])
const item=computed(()=>films[onlineId.value])
const player=ref(),error=ref(false),at=ref(0),attempt=ref(false)
const pad=x=>String(x).padStart(2,'0')
const media=computed(()=>official.value?item.value.src:'./films/'+props.lang+'-'+pad(localId.value+1)+'.mp4')
const chapters=computed(()=>current.value.tour.map((fact,i,list)=>({
  fact,time:lengthOf(list.slice(0,i),props.lang)
})))
function segment(time){
  if(!player.value)return
  player.value.currentTime=time
  player.value.play().catch(()=>{})
}
function switchMovie(i){
  if(official.value)onlineId.value=i
  else {localId.value=i;onlineId.value=related[i]}
}
watch(media,async()=>{
  at.value=0;error.value=false;attempt.value=false
  await nextTick()
  const el=player.value
  if(el){el.closest('dialog').scrollTop=0;el.play().catch(()=>{})}
})
onBeforeUnmount(()=>{if(player.value){player.value.pause();player.value.removeAttribute('src');player.value.load()}})
</script>
<template>
<div class="room">
  <div class="kind">
    <button :aria-pressed="!official" @click="official=false"><Clapperboard/>{{t('双语短片','Guides')}} · 10</button>
    <button :aria-pressed="official" @click="official=true"><Radio/>{{t('江岸官方影像','District videos')}} · 6</button>
  </div>
  <video v-if="!official||(attempt&&!error)" ref="player" :key="media" :src="media" :aria-label="(official?item:current)[lang]" controls playsinline preload="metadata" autoplay
    @timeupdate="at=$event.target.currentTime" @error="error=true"></video>
  <div v-else class="archive-cover">
    <div>{{t('江岸区人民政府 · 江岸视频','Jiang’an District · Video archive')}}</div>
    <h3>{{item[lang]}}</h3>
    <button v-if="!error" @click="attempt=true"><Play fill="currentColor"/>{{t('在线播放','Play online')}}</button>
    <button v-else @click="error=false;attempt=true">{{t('重新连接','Reconnect')}}</button>
  </div>
  <div v-if="error" class="issue">{{official?t('未能连接原站视频，可尝试打开原始发布页或观看内置双语短片。','The original stream is unavailable. Try its page or the offline guides.'):t('视频文件不可用，请保留网页旁的 films 文件夹。','Keep the films folder beside the page.')}}</div>
  <template v-if="!official">
    <div class="room-head">
      <strong>{{current[lang]}}</strong>
      <button @click="emit('visit',localId)">{{t('去提问','Ask')}}<ChevronRight/></button>
    </div>
    <small>{{t('海星女声 · AI 插画讲解，非历史实拍。点击时间跳转，点击角标查证。','Stella · AI illustrations and voice. Tap a timestamp to seek or a citation for sources.')}}</small>
    <div class="segments">
      <div v-for="({fact,time},i) in chapters" :key="fact.id" :class="{active:at>=time&&at<(chapters[i+1]?.time??Infinity)}">
        <button class="seek" @click="segment(time)"><span>00:{{pad(Math.floor(time))}}</span>{{fact[lang]}}</button>
        <button class="ref" @click="emit('cite',[fact])" :title="sources[fact.ref-1].title">{{fact.ref}}</button>
      </div>
    </div>
  </template>
  <template v-else>
    <div class="room-head">
      <strong>{{item[lang]}}</strong>
      <a :href="item.url" target="_blank" rel="noreferrer noopener">{{t('原始发布页','Publisher')}} <ArrowUpRight/></a>
    </div>
    <small>{{item.org}} · {{item.date}} · {{t('原站播放，保留原声。部分影片介绍街区整体。','Streamed from the original publisher in Chinese. Some films cover the wider district.')}}</small>
  </template>
  <div class="episode-title">{{official?t('官方片单','District collection'):t('选集','Episodes')}}</div>
  <div class="episodes">
    <button v-for="v in (official?films:places)" :key="v.id" @click="switchMovie(v.id)" :aria-pressed="v.id===(official?onlineId:localId)">
      <span>{{pad(v.id+1)}}</span>{{v[lang]}}
    </button>
  </div>
</div>
</template>
<style scoped>
.kind,.room-head,.segments>div,.seek,.episodes button,.room-head a{display:flex;align-items:center}
.kind{margin-bottom:14px;padding:4px;background:#f1f2eb;border-radius:13px}
.kind button{width:50%;padding:9px 0;border-radius:10px;font-size:14px;color:#55655c}
.kind button[aria-pressed=true]{background:white;box-shadow:0 1px 6px #244b3520;color:var(--green);font-weight:600}
video{display:block;width:100%;aspect-ratio:16/9;object-fit:contain;background:#102b24;border-radius:13px;max-height:49vh}
.room-head{justify-content:space-between;gap:12px;margin-top:15px;margin-bottom:4px}
.room-head strong{font:700 21px var(--serif);color:var(--dark)}
.room-head button,.room-head a{color:var(--green);font-size:14px;white-space:nowrap;gap:3px}
small{font-size:12px}
.segments{margin:13px 0}
.segments>div{border-radius:9px;padding:7px 8px;gap:6px;color:#63716a}
.segments>div.active{background:#edf4ed;color:#164f42}
.seek{flex:1;text-align:left;font-size:14px;line-height:1.6;justify-content:flex-start;align-items:flex-start;gap:14px}
.seek span{font:13px/1.7 Arial;color:#9c5137}
.episode-title{margin:19px 0 10px;font-weight:600}
.episodes{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.episodes button{border-radius:9px;justify-content:flex-start;padding:12px;text-align:left;border:1px solid var(--line);font-size:14px}
.episodes span{color:#a35f45;font:14px Georgia}
.episodes [aria-pressed=true]{border-color:var(--green);background:#edf4ed}
.issue{padding-top:10px;font-size:13px;color:#9b4327}
.archive-cover{background:linear-gradient(115deg,#0f4035,#296251);color:#e9dfc3;padding:clamp(26px,5vw,56px) 26px;border-radius:12px;text-align:center;letter-spacing:1px;font-size:14px}
.archive-cover h3{font:700 clamp(22px,3vw,35px) var(--serif);color:#fffcf3;margin:23px 0 30px}
.archive-cover button{background:#f8f6ee;color:#184f42;border-radius:24px;font-size:15px;padding:12px 20px}
@media(max-width:540px){.kind button,.seek,.episodes button{font-size:12px}.room-head strong{font-size:17px}.kind button{gap:3px}.kind button svg{width:15px}.episodes button{padding:8px}.room-head a{font-size:12px}.segments>div{padding:6px}.seek{gap:7px}.seek span{font-size:11px}}
</style>
