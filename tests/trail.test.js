import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {amapStops,amapUri,makeTrail,distances,demoStops,liveOptions} from '../src/trail.js'
import {places} from '../src/places.js'
import {points,onsiteIntent} from '../src/onsite.js'
import {sources} from '../src/sources.js'
import {transitions,walkClips} from '../src/links.js'
import album from '../src/walk-audio.json' with {type:'json'}
const now=1780000000000
function sample(site,accuracy=6){const [latitude,longitude]=points[site];return {latitude,longitude,accuracy}}
test('ten sites start only after dwelling within the radius, once per session',()=>{
 assert.equal(new Set(demoStops).size,10)
 for(const id of demoStops){
  const path=makeTrail()
  assert.equal(path.update(sample(id),now,now).mode,'settling')
  assert.equal(path.assess(now+liveOptions.dwell-1).mode,'settling')
  const r=path.assess(now+liveOptions.dwell)
  assert.equal(r.mode,'arrived')
  assert.equal(r.site,id)
  path.mark(id)
  path.reset()
  assert.equal(path.update(sample(id),now+9000,now+9000).mode,'heard')
 }
})
test('drift and late fixes do not fire an old story',()=>{
 const path=makeTrail()
 const update=(id,t)=>path.update(sample(id),now+t,now+t)
 update(0,0)
 update(6,3200)
 assert.equal(path.assess(now+5100).mode,'settling')
 assert.equal(path.update(sample(0),now+2000,now+5700).site,6)
 assert.equal(path.assess(now+9000).site,6)
 assert.equal(path.assess(now+25000).mode,'waiting')
 assert.equal(update(6,27000).mode,'settling')
 assert.equal(path.update(sample(6),now+35000,now+28000).mode,'waiting')
})
test('ambiguity, speeding, invalid, weak, and distant fixes suppress automation',()=>{
 const path=makeTrail()
 const inputs=[[sample(0,25),'ambiguous'],[sample(1,80),'weak'],[{...sample(3),speed:6},'moving'],[{...sample(0),accuracy:-1},'waiting'],[{...sample(1),latitude:39},'far'],[{...sample(1),longitude:NaN},'waiting']]
 for(const [v,mode] of inputs){
  assert.equal(path.update(v,now,now).mode,mode)
  assert.equal(path.assess(now+7000).mode,mode)
 }
})
test('metre distances from AMap take precedence and changing data source resets the timer',()=>{
 const path=makeTrail()
 const meters=points.map((_,i)=>i===6?4:180)
 assert.equal(path.update(sample(0),now,now,meters).site,6)
 assert.equal(path.assess(now+5000).mode,'arrived')
 assert.equal(path.update(sample(0),now+5200,now+5200).mode,'settling')
 assert.equal(path.update(sample(0),now+5300,now+5300,[0]).mode,'waiting')
 meters[0]=15
 assert.equal(path.update(sample(0),now+5400,now+5400,meters).mode,'ambiguous')
 assert.equal(distances(sample(0))[0].m,0)
})
test('AMap links use the destination only and official POI coordinates',()=>{
 for(const id of demoStops){
  const url=new URL(amapUri(id,true))
  assert.equal(url.origin,'https://uri.amap.com')
  assert.equal(url.searchParams.get('mode'),'walk')
  assert.equal(url.searchParams.has('from'),false)
  assert.equal(url.searchParams.get('to'),[...amapStops[id],places[id].zh].join(','))
  assert.equal(new URL(amapUri(id)).searchParams.get('position'),amapStops[id].join(','))
 }
})
test('all transitions link both sites to named records and playable voice files',()=>{
 assert.equal(transitions.length,12)
 assert.equal(new Set(transitions.map(x=>x.from+'-'+x.to)).size,12)
 for(const item of transitions){
  const sites=new Set(item.refs.map(f=>f.site))
  assert.ok(sites.has(item.from)&&sites.has(item.to))
  assert.ok(item.refs.every(f=>sources[f.ref-1].url.startsWith('http')))
 }
 for(const item of walkClips)for(const lang of ['zh','en']){
  const clip=album[lang+item.id]
  assert.ok(item[lang]&&clip.sec>1&&existsSync('public/'+clip.file))
 }
 for(const q of ['边走边听','高德地图','随行讲解','live walk'])assert.equal(onsiteIntent(q,places[0]).kind,'locate')
})
