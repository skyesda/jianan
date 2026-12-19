<script setup>
import {computed,ref} from 'vue'
import {ArrowUpRight,ChevronLeft,ChevronRight,MessageCircleQuestion,ScanLine,ZoomIn,ZoomOut,Shuffle} from 'lucide-vue-next'
import {catalog,rowFor} from './guide'
import {places} from './places'
import {sources} from './sources'
const props=defineProps({start:Object,lang:String})
const emit=defineEmits(['ask','cite'])
const t=(a,b)=>props.lang==='en'?b:a
const pic=ref(props.start),error=ref(false),zoom=ref(false)
const pool=computed(()=>catalog(pic.value.site)),place=computed(()=>places[pic.value.site])
const idx=computed(()=>pool.value.findIndex(x=>x.id===pic.value.id))
const fact=computed(()=>rowFor(pic.value.fact))
const quiz=ref(false),choice=ref(-1),choices=ref([]),deck=ref([]),score=ref(0),round=ref(0)
const hidden=computed(()=>quiz.value&&choice.value===-1)
const counter=n=>String(n).padStart(2,'0')
const shuffle=list=>{
  const copy=list.slice()
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
function select(x){error.value=false;zoom.value=false;pic.value=x}
function move(step){select(pool.value[(idx.value+step+pool.value.length)%pool.value.length])}
function startGame(){
  deck.value=shuffle(places.filter(p=>!catalog(p.id)[0].external).map(p=>p.id))
  score.value=0;round.value=0;quiz.value=true;next()
}
function next(){
  const id=deck.value[round.value++]
  select(catalog(id)[0]);choice.value=-1
  choices.value=shuffle([id,...shuffle(places.map(p=>p.id).filter(v=>v!==id)).slice(0,2)])
}
function pick(i){
  if(choice.value!==-1)return
  choice.value=i
  if(pic.value.site===i)score.value++
}
function browse(){quiz.value=false;choice.value=-1;select(props.start)}
</script>
<template>
<section class="album">
  <div class="album-top">
    <select v-if="!quiz" :value="pic.site" @change="select(catalog(+$event.target.value)[0])" :aria-label="t('选择建筑','Choose a building')">
      <option v-for="p in places" :key="p.id" :value="p.id">{{p[lang]}}</option>
    </select>
    <b v-else>{{round}} / {{deck.length}} · {{t('答对','Correct')}} {{score}}</b>
    <button class="game" @click="quiz?browse():startGame()"><ScanLine/>{{quiz?t('回相册','Album'):t('看图猜建筑','Photo quiz')}}</button>
  </div>
  <div class="shot" :class="{zoom}" :key="pic.id">
    <button v-if="!error" class="viewer" @click="zoom=!zoom" :aria-label="t('缩放照片','Zoom photo')">
      <img :src="pic.file" :alt="hidden?t('建筑辨认题','Identify this site'):place[lang]+' · '+pic[lang]" referrerpolicy="no-referrer" @error="error=true"/>
    </button>
    <a v-else class="failure" :href="pic.url" target="_blank" rel="noreferrer">{{t('图片未加载，打开原始图页','Open the photograph at its source')}} <ArrowUpRight/></a>
    <button class="magnify" v-if="!error" @click="zoom=!zoom" :aria-label="t('切换原图大小','Toggle zoom')"><component :is="zoom?ZoomOut:ZoomIn"/></button>
    <template v-if="!quiz&&pool.length>1&&!zoom">
      <button class="prev" @click="move(-1)" :aria-label="t('上一张','Previous')"><ChevronLeft/></button>
      <button class="next" @click="move(1)" :aria-label="t('下一张','Next')"><ChevronRight/></button>
    </template>
  </div>
  <div class="caption">
    <strong>{{hidden?t('这是哪栋建筑？','Which building is this?'):quiz?place[lang]:pic[lang]}}</strong>
    <span v-if="pic.date">{{pic.date}}</span><span v-else>{{t('拍摄日期未标明','Date not given')}}</span>
    <span v-if="!quiz">{{idx+1}} / {{pool.length}}</span>
  </div>
  <div class="credit">
    <span>© {{pic.author}}</span>
    <a :href="pic.url" target="_blank" rel="noopener noreferrer" :title="hidden?'':pic.title">{{pic.external?t('国家档案局原页','Archives'):t('维基共享资源','Wikimedia Commons')}} <ArrowUpRight/></a>
    <a v-if="pic.license" :href="pic.licenseUrl" target="_blank" rel="noopener noreferrer">{{pic.license}}</a>
  </div>
  <div v-if="!quiz&&pool.length>1" class="strip">
    <button v-for="x in pool" :key="x.id" @click="select(x)" :aria-label="x[lang]" :aria-pressed="x.id===pic.id"><img :src="x.file" alt=""/></button>
  </div>
  <div class="choices" v-if="quiz">
    <button v-for="i in choices" :key="i" :disabled="!hidden" @click="pick(i)" :class="{right:!hidden&&i===pic.site,wrong:choice===i&&i!==pic.site}">{{places[i][lang]}}</button>
  </div>
  <template v-if="!hidden">
    <div class="observation"><b v-if="quiz">{{choice===pic.site?t('答对了。','Correct. '):t('再看看这处线索。','Here’s a clue. ')}}</b>{{fact[lang]}}<button class="ref" @click="emit('cite',[fact])" :title="sources[fact.ref-1].title">{{fact.ref}}</button></div>
    <div class="album-cta">
      <button @click="emit('ask',pic.site)"><MessageCircleQuestion/>{{t('追问这栋建筑','Ask about it')}}</button>
      <button v-if="quiz" class="game" @click="round===deck.length?startGame():next()"><Shuffle/>{{round===deck.length?t('再玩一轮','Play again'):t('下一题','Next')}}</button>
      <small v-else>{{pic.external?t('联网查看原站影像','Online source'):t('实景摄影 · 仅供辨认外观','Photograph · Visual reference')}}</small>
    </div>
  </template>
</section>
</template>
<style scoped>
.album-top,.caption,.credit,.album-cta,.strip,.choices{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.album-top,.album-cta{justify-content:space-between;font-size:14px;color:var(--green)}
.album-top{margin-bottom:14px;flex-wrap:nowrap}
select{font:inherit;color:var(--green);background:#faf9f2;border:1px solid #dce2d7;border-radius:10px;min-width:0;padding:9px;max-width:65%}
.game{padding:10px 13px;border-radius:12px;background:#e9f2eb;white-space:nowrap}
.shot{position:relative;display:grid;place-items:center;background:#172924;border-radius:14px;isolation:isolate;overflow:hidden}
.viewer{overflow:auto;display:block;width:100%;height:min(41dvh,410px);text-align:center}
.viewer img{width:100%;height:100%;object-fit:contain;display:block;cursor:zoom-in}
.zoom .viewer img{width:max(135%,960px);height:auto;max-width:none;cursor:zoom-out}
.shot>button:not(.viewer){position:absolute;color:white;background:#132820bd;border:1px solid #ffffff45;border-radius:50%;height:36px;width:36px}
.prev{left:12px}.next{right:12px}.magnify{right:12px;bottom:10px}
.failure{color:#fff;display:flex;align-items:center;min-height:180px;font-size:14px}
.caption{margin-top:12px;font-size:13px;color:#667970}
.caption strong{font-size:18px;color:var(--dark);margin-right:auto}
.credit,.credit a{font-size:12px;color:#4f7367}
.credit{margin-top:5px;gap:3px 12px}
.credit a{display:inline-flex;align-items:center;text-decoration:underline;text-underline-offset:3px}
.credit svg{width:14px}
.strip,.choices,.album-cta{margin-top:13px}
.strip button{padding:3px;border:2px solid transparent;border-radius:10px}
.strip button[aria-pressed=true]{border-color:var(--green)}
.strip img{width:76px;height:49px;object-fit:cover;border-radius:5px}
.choices button{flex:1 0 26%;border:1px solid #d9e1d6;border-radius:10px;padding:11px 5px;font-size:14px}
.choices .right{background:#176451;color:white}.choices .wrong{background:#f7e5dd;color:#a04d32}
.observation{font-size:15px;line-height:1.75;margin-top:14px;background:#f5f4ec;border-radius:12px;padding:12px 16px}
@media(max-width:600px){.viewer{height:clamp(205px,31dvh,318px)}.album-top,.album-cta{font-size:13px}.game{padding:9px;gap:4px}.album-cta small{font-size:11px}.strip{gap:4px}.strip img{width:67px;height:44px}.observation{font-size:14px}.caption strong{font-size:16px}.choices{flex-direction:column;align-items:stretch;gap:6px}.choices button{padding:8px}.shot>button:not(.viewer){width:30px;height:30px}.prev{left:4px}.next{right:4px}}
</style>
