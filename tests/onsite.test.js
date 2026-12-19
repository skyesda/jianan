import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {stories} from '../src/stories.js'
import {familyAction,quickAction,nearby,points,onsiteIntent,nextFact,prompts,backing} from '../src/onsite.js'
import {places} from '../src/places.js'
import {anchors} from '../src/evidence.js'
import {catalog,resolvePlaces} from '../src/guide.js'
import audio from '../src/story-audio.json' with {type:'json'}
const ask=(q,id=0,index=0)=>onsiteIntent(q,resolvePlaces(q)[0]||places[id],index)
test('three original view stories at each of ten buildings, all grounded in records',()=>{
 assert.equal(stories.length,10)
 stories.forEach((group,i)=>{
   assert.equal(group.length,3)
   assert.equal(new Set(group.map(s=>s.title[0])).size,3)
   for(const s of group){
     assert.ok(catalog(i).some(pic=>pic.id===s.photo))
     assert.equal(s.parts.length,3)
     for(const part of s.parts){
       assert.ok(part.zh&&part.en)
       assert.equal(backing(part)[0].ref,part.ref)
       assert.ok(anchors[part.base])
     }
     assert.equal(quickAction(s).rows[0].site,i)
   }
   assert.equal(familyAction(i).rows[0].site,i)
 })
})
test('all read-aloud recordings match the approved bilingual text',()=>{
 const clips=[...stories.flat(),...prompts,stories[0][2].parts[2],...stories[9][1].parts.slice(0,2)]
 assert.equal(Object.keys(audio).length,clips.length*2)
 for(const s of clips)for(const lang of ['zh','en']){
   const item=audio[lang+s.id]
   const hash=createHash('sha256').update('stella-walk-1'+s[lang]).digest('hex').slice(0,14)
   assert.ok(item.file.endsWith('-'+hash+'.mp3'))
   assert.ok(item.sec>1&&readFileSync('public/'+item.file).length>8000)
 }
})
test('location returns nearby possibilities, never guesses in another city or with poor accuracy',()=>{
 for(const [i,[latitude,longitude]] of points.entries()){
  const result=nearby({latitude,longitude,accuracy:25})
  assert.equal(result.choices[0].site,i)
  assert.equal(result.choices[0].meters,0)
  if(i===4||i===9)assert.ok(result.choices.find(x=>x.site===(i===4?9:4)))
 }
 assert.equal(nearby({latitude:40,longitude:116,accuracy:30}).mode,'far')
 assert.equal(nearby({latitude:30.58,longitude:114.29,accuracy:900}).mode,'weak')
 assert.equal(nearby({}).mode,'weak')
})
test('stories follow the closest described feature and distinguish address from viewing angle',()=>{
 for(const [q,id] of [['我站在巴公房子街角，讲个故事','s1-0'],['我走到了巴公房子的红砖墙边','s1-1'],['我到了酒店门口','s1-2'],['I am by the brick wall of Bagong House. Tell me a story.','s1-1'],['我在沿江大道142号的花旗银行柱廊下，讲个故事','s10-1'],['站在大智门火车站正面讲个故事','s2-0'],['我在八七会议会址二楼','s7-1'],['我在洞庭街65号，讲个故事','s6-0']]){
  assert.equal(ask(q)?.story?.id,id,q)
 }
 assert.equal(ask('再讲一段',0,1).story.view,2)
 assert.equal(ask('我赶时间，速听这一处').kind,'brief')
 assert.equal(ask('带孩子听故事').kind,'family')
 assert.equal(ask('我在哪儿？').kind,'locate')
 assert.equal(ask('站在老房子前想听一个靠谱的故事').kind,'locate')
 assert.equal(nextFact('一楼有几根？',stories[9][1]).base,1003)
 assert.equal(nextFact('这里保留了多少座木楼梯？',stories[0][2]).ref,22)
})
test('directions and made-up anecdotes never enter the storytelling path, existing factual questions remain factual',()=>{
 for(const q of ['请编一个虚构的故事','我在黄鹤楼，给我讲个故事','我在某某街556号讲个故事','广州詹天佑故居的故事','讲讲历史人物的爱情故事','我在巴公房子门前，今天几点开门？'])assert.ok(!ask(q)?.story,q)
 for(const file of ['questions','phrasing'])for(const [q] of JSON.parse(readFileSync('tests/'+file+'.json')))assert.ok(!ask(q),q)
})
