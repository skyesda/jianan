<script setup>
import {ref} from 'vue'
import {ArrowUpRight,CalendarClock,ScanSearch,MonitorPlay,Images,Expand} from 'lucide-vue-next'
import {sources} from './sources'
import {places} from './places'
import {rowFor,catalog} from './guide'
import {anchors} from './evidence'
const props=defineProps({m:Object,lang:String})
const emit=defineEmits(['photo','film','cite'])
const t=(a,b)=>props.lang==='en'?b:a
const error=ref({})
</script>
<template>
<div class="result">
  <button class="result-title" v-if="m.kind==='identify'" @click="emit('photo',catalog(m.rows[0].site)[0])"><Images/>{{t('线索指向','Possible match')}} · {{places[m.rows[0].site][lang]}} <Expand/></button>
  <template v-if="m.kind==='conflict'">
    <div class="result-title different"><ScanSearch/>{{t('名称与线索指向不同建筑','The clues point to different buildings')}}</div>
    <button v-for="f in m.rows" :key="f.id" class="date-row" @click="emit('photo',catalog(f.site)[0])"><Images/>{{places[f.site][lang]}} <span class="ref">{{f.ref}}</span></button>
  </template>
  <small v-if="m.kind==='help'">{{t('请给出要核实的具体说法，或在回答下方点“核对上条”。','Enter a specific claim or select Evidence after a response.')}}</small>
  <template v-if="m.kind==='photos'">
    <div class="result-title"><Images/>{{t('找到实景照片','Photographs')}} · {{m.pics.length}} <small>{{t('点图放大与查看授权','Open for details and licence')}}</small></div>
    <div class="results" :class="{single:m.pics.length===1}">
      <div v-for="p in m.pics" :key="p.id">
        <button @click="emit('photo',p)" class="preview" :aria-label="p[lang]">
          <img v-if="!error[p.id]" :src="p.file" alt="" referrerpolicy="no-referrer" @error="error[p.id]=true"/>
          <span v-else>{{t('查看来源','View source')}}</span><Expand/>
        </button>
        <b>{{m.pics.some(x=>x.site!==p.site)?places[p.site][lang]:p[lang]}}</b>
        <a :href="p.url" target="_blank" rel="noreferrer noopener">{{p.date.slice(0,4)}} {{p.author}} <ArrowUpRight/></a>
        <a v-if="p.license" :href="p.licenseUrl" target="_blank" rel="noreferrer noopener">{{p.license}}</a>
      </div>
    </div>
  </template>
  <template v-if="m.kind==='missing'">
    <div class="result-title"><ScanSearch/>{{t('暂无可核实的对应照片','No verified matching photo')}}</div>
    <a v-if="m.archive" class="article" target="_blank" rel="noopener noreferrer" :href="sources[m.archive-1].url">{{t('查阅政府网站的历史影像报道','Explore historical images at the official source')}} <ArrowUpRight/></a>
  </template>
  <template v-if="m.kind==='timeline'">
    <div class="result-title"><CalendarClock/>{{t('有据可查的时间线','Documented timeline')}}</div>
    <button class="date-row" v-for="d in m.events" :key="d[1]" @click="emit('cite',[rowFor(d[0])])"><strong>{{d[1]}}</strong><span>{{d[lang==='en'?3:2]}}</span><span class="ref">{{rowFor(d[0]).ref}}</span></button>
  </template>
  <template v-if="m.kind==='year'">
    <div class="result-title" :class="{different:m.asked!==m.event[1]}"><ScanSearch/>{{m.asked===m.event[1]?t('年份与记录一致','Year matches the record'):t('年份与记录不符','Year differs from the record')}}</div>
    <div class="check-line">{{m.event[lang==='en'?3:2]}} <strong>{{m.event[1]}}</strong><button class="ref" @click="emit('cite',[rowFor(m.event[0])])">{{rowFor(m.event[0]).ref}}</button> <small>{{t('仅核对这项年份','Year checked only')}}</small></div>
  </template>
  <template v-if="m.kind==='recheck'">
    <div class="result-title"><ScanSearch/>{{t('上条回答的依据','Evidence for the last answer')}}</div>
    <small v-if="!m.rows.length">{{t('没有可追溯的回答，请提供具体说法。','Provide a specific claim to check.')}}</small>
    <small v-else-if="m.web">{{m.verified?t('已再次回查原页，找到相同原句。','Matched against the page again.'):t('未能重新核实原页，请直接查阅发布页。','Could not verify again. Check the original page.')}}</small>
    <template v-else>
      <small>{{t('下列词可用于在原文中定位。出处匹配不代表所有推论成立。','Search these terms in the cited texts. Check interpretations separately.')}}</small>
      <button v-for="f in m.rows" class="locator" :key="f.id" @click="emit('cite',[f])"><b>{{f.ref}} · {{sources[f.ref-1].title}}</b><span>{{f.terms||anchors[f.base||f.id]}}</span></button>
    </template>
  </template>
  <button v-if="m.kind==='film'" class="result-title" @click="emit('film',m.rows[0]?.site)"><MonitorPlay/>{{t('打开这栋建筑的讲解短片','Play this video guide')}} <ArrowUpRight/></button>
</div>
</template>
<style scoped>
.result{margin:10px 0 7px}
.result-title,.date-row,.check-line,.article{display:flex;align-items:center;gap:7px;color:var(--green);font-size:14px;margin:7px 0;font-weight:600}
.result-title small,.check-line small{margin-left:auto;font-size:11px;font-weight:400}
.results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,92px),1fr));gap:9px;margin-bottom:14px}
.results>div{min-width:0}
.preview{display:block;position:relative;overflow:hidden;border-radius:10px;background:#edece3;width:100%;height:clamp(82px,8vw,119px)}
.preview img{display:block;width:100%;height:100%;object-fit:cover}
.preview svg{position:absolute;bottom:5px;right:5px;color:white;width:20px;height:20px;padding:4px;background:#143d38bc;border-radius:6px}
.results.single .preview{height:174px}
.results.single img{object-fit:contain}
.results b,.results a{display:block;font-size:12px;color:var(--dark);overflow-wrap:anywhere;line-height:1.4}
.results b{margin:5px 0 1px}
.results a{color:#497568;font-size:11px}
.results a:hover,.article:hover{text-decoration:underline}
.results a svg{width:10px;height:10px;vertical-align:middle}
.date-row,.check-line,.locator{width:100%;text-align:left;background:#f2f5ee;padding:8px 12px;border-radius:9px;font-weight:400;justify-content:flex-start}
.date-row strong,.check-line strong{color:#934229;font-family:Georgia,serif;font-size:18px;margin-right:7px}
.date-row .ref{margin-left:auto}
.different{color:#a45136}
.locator{display:grid;gap:3px;font-size:13px;margin-top:7px}
.locator span{color:#61776d;font-size:12px;white-space:normal}
@media(max-width:430px){.results{gap:6px;grid-template-columns:repeat(auto-fit,minmax(78px,1fr))}.result-title{font-size:13px}.result-title small{max-width:46%;text-align:right}.results b{font-size:11px}.results a{font-size:10px}.check-line{flex-wrap:wrap}}
</style>
