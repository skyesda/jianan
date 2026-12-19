import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {officialUrl,records,confirmQuote} from '../src/research.js'
import {places} from '../src/places.js'
import {answer} from '../src/engine.js'
import {films} from '../src/films.js'
const url='https://www.wuhan.gov.cn/sy/whyw/202412/t20241206_2494358.shtml'
const line='巴公房子原本的10座木质楼梯完整地保留下来。'
const hit={url:url+'#1',title:'百年巴公房子变身酒店对外开放',content:'发布日期：2024-12-06 08:34\n'+line,date:'2024-12-05T16:00:00+00:00'}
const q='这栋房子有多少座木质楼梯？'
test('only canonical government URLs, no redirects via parameters',()=>{
  assert.equal(officialUrl(hit.url),url)
  for(const v of ['http://www.wuhan.gov.cn/post.html','https://wuhan.gov.cn.invalid.org/article.html','https://badwuhan.gov.cn/a.html','https://name@www.wuhan.gov.cn/test.shtml',url+'?to=1','data:text/html,'])assert.equal(officialUrl(v),null)
})
test('web results require direct body evidence, deduplicate and read date from page',()=>{
 const {docs,pool}=records({results:[hit,hit,{...hit,url:url.replace('4358','4359'),content:'相传巴公房子藏着一份宝藏。'},{url,title:hit.title,snippet:line}]},places[0],q)
 assert.equal(pool.length,1)
 assert.equal(docs.length,1)
 assert.equal(docs[0].date,'2024-12-06')
 assert.equal(pool[0].zh,line)
 assert.equal(records({results:[hit]},places[1],q).pool.length,0)
 assert.equal(records({results:[{...hit,content:'',summary:line}]},places[0],q).pool.length,0)
})
test('unverified web statements never reach the answer',async t=>{
 const ctrl=new AbortController()
 const completion=val=>new Response('data: '+JSON.stringify({choices:[{delta:{content:String(val)}}]})+'\n\ndata: [DONE]\n\n')
 let verified=false
 t.mock.method(globalThis,'fetch',async (endpoint,opts)=>{
   if(endpoint.endsWith('/search'))return Response.json({results:[hit]})
   if(endpoint.endsWith('/fetch'))return Response.json({content:verified?line:line.replace('10','20')})
   return completion(opts.body.includes('5000 ')?5000:0)
 })
 const ask=()=>Array.fromAsync(answer(q,places[0],[],'test',ctrl.signal,true))
 assert.deepEqual(await ask(),[])
 verified=true
 const [f]=await ask()
 assert.equal(f.zh,line)
 assert.equal(f.web.url,url)
})
test('no web request for fictional scenarios, even if search enabled',async t=>{
 const fn=t.mock.method(globalThis,'fetch',async()=>{throw Error('no')})
 const rows=await Array.fromAsync(answer('请虚构一段故事',places[0],[],'test',new AbortController().signal,true))
 assert.deepEqual(rows,[])
 assert.equal(fn.mock.callCount(),0)
})
test('twenty local MP4s and six public video pages',()=>{
 for(const p of places) for(const lang of ['zh','en']){
   const file='public/films/'+lang+'-'+String(p.id+1).padStart(2,'0')+'.mp4'
   assert.ok(existsSync(file))
   const bytes=readFileSync(file)
   assert.equal(bytes.toString('ascii',4,8),'ftyp')
   for (const box of ['moov','mdat','avc1','mp4a'])assert.ok(bytes.includes(box))
 }
 assert.equal(new Set(films.map(f=>f.url)).size,6)
 for(const f of films)assert.equal(new URL(f.src).origin,'https://www.jiangan.gov.cn')
})
