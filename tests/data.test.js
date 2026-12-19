import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {facts,lookup,places} from '../src/places.js'
import {sources} from '../src/sources.js'
import {local,sse,unknown} from '../src/engine.js'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const clips=read('src/voice/catalog.json')
test('10 sites, unique fact IDs, direct sources and speech for each language',()=>{
  assert.equal(places.length,10)
  assert.equal(lookup.size,facts.length)
  assert.equal(new Set(facts.map(f=>f.ref)).size,sources.length)
  for(const f of [...facts,{...unknown,id:0}]){
    if(f.id){
      const source=sources[f.ref-1]
      assert.equal(source.id,f.ref)
      assert.ok(/^https:\/\/[a-z0-9.]+\.gov\.cn\//.test(source.url))
    }
    for(const lang of ['zh','en']){
      const clip=clips[lang+f.id]
      assert.equal(clip.name,createHash('sha256').update('stella-v1'+f[lang]).digest('hex').slice(0,16))
      assert.ok(clip.sec>0.5)
      assert.ok(readFileSync('src/voice/'+clip.name+'.mp3').length>4000)
    }
  }
})
test('built-in bilingual prompts reference the expected facts',()=>{
  for(const p of places)for(const [zh,en,...ids] of p.questions)for(const q of [zh,en])
    assert.deepEqual(local(q,p),ids.map(i=>p.facts[i]),q)
})
for(const [q,id] of read('tests/questions.json')){
  test(q,()=>assert.ok(local(q,places[0]).some(f=>f.id===id),local(q,places[0]).map(f=>f.id).join(' ')))
}
test('20 additional phrasings retrieve the expected cited detail offline',()=>{
  for(const [question,id] of read('tests/phrasing.json')){
    const place=places[lookup.get(id).site]
    assert.ok(local(question,place).some(f=>f.id===id),question)
  }
})
test('declines speculation, unsupported claims and unrelated landmarks',()=>{
  for(const q of ['巴公房子今天几点开放？','编造詹天佑的爱情故事','这栋房子的第一位租客叫什么名字？','黄鹤楼哪年建成？','Who was its first resident?','巴公房子的设计师叫什么名字？','大智门火车站第一位旅客叫什么名字？'])
    assert.deepEqual(local(q,places[0]),[],q)
})
test('offline answers must not substitute nearby information for unknown names or measurements',()=>{
  for(const q of ['修缮时保留了多少座木质楼梯？','这所小学是哪年建成的？','巴公房子高多少米？','巴公房子改造后有多少间客房？','大智门火车站有多少层？','詹天佑在哪里出生？','When was the library built?','How many staircases survived the restoration?'])
    assert.deepEqual(local(q,places[0]),[],q)
})
test('SSE includes split UTF-8, CRLF, keep-alives and multiple data events',async()=>{
 const text=': ping\r\ndata: {"choices":[{"delta":{"content":"街"}}]}\r\n\r\ndata: {"choices":[{"delta":{"content":"102"}}]}\n\ndata: [DONE]\n'
 const chunks=new ReadableStream({start(c){for(const n of new TextEncoder().encode(text)) c.enqueue(Uint8Array.of(n));c.close()}})
 assert.deepEqual(await Array.fromAsync(sse(chunks)),['街','102'])
})
