import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {places,lookup,facts} from '../src/places.js'
import {anchors} from '../src/evidence.js'
import {fieldGuide,resolvePlaces,catalog,eventList,suggestionFor,dates} from '../src/guide.js'
import {local} from '../src/engine.js'

const run=(q,prev=[],site=0)=>fieldGuide(q,resolvePlaces(q)[0]||places[site],prev)
test('All 71 records have source locators. Every event links to the correct site and a year from its fact.',()=>{
  assert.equal(Object.keys(anchors).length,facts.length)
  for(const f of facts)assert.ok(anchors[f.id].split(' ').length>=2)
  for(const p of places){
    assert.ok(eventList(p.id).length)
    assert.equal(run(suggestionFor(p)).kind,'year')
    const years=eventList(p.id).map(d=>d[1])
    assert.deepEqual(years,years.slice().sort((a,b)=>a-b))
  }
  for(const [id,year] of dates)assert.ok(lookup.get(id).zh.includes(String(year)),id)
})
test('Photographs are site-specific, credited and present, with separate source and image licences',()=>{
  const all=places.flatMap(p=>catalog(p.id))
  assert.equal(all.length,22)
  assert.equal(new Set(all.map(x=>x.url)).size,all.length)
  for(const x of all){
    assert.equal(lookup.get(x.fact).site,x.site)
    assert.ok(x.author&&x.title)
    if(x.external){
      assert.equal(x.site,7)
      assert.equal(new URL(x.file).hostname,'www.saac.gov.cn')
    }else{
      assert.equal(new URL(x.url).hostname,'commons.wikimedia.org')
      assert.equal(new URL(x.licenseUrl).hostname,'creativecommons.org')
      assert.match(x.date,/^\d{4}-\d{2}-\d{2}$/)
      const bytes=readFileSync('public/'+x.file)
      assert.ok(bytes.length>20000&&[0xff,0x89].includes(bytes[0]))
    }
  }
})
test('Find images, switch angle, narrow to view or year, understand both languages',()=>{
  for(const q of ['帮我找下图片','我想看看这个建筑的照片','帮忙找一下图片','能不能帮我找点照片','Can you find some photos of this building?','Show me photos'])assert.equal(run(q).kind,'photos',q)
  assert.equal(run('有没有大智门火车站的内部照片').pics[0].id,'02-2')
  assert.equal(run('帮我找下2012年的巴公房子图片').pics[0].id,'01-5')
  assert.equal(run('Show me photos of the Pinghe Packing Factory').pics.length,2)
  const first=run('帮我找下图片')
  const next=run('再来一张',[{...first,done:true}])
  assert.equal(next.pics.length,1)
  assert.notEqual(first.pics[0].id,next.pics[0].id)
})
test('Do not substitute a contemporary unrelated view for missing images or unsupported claims',()=>{
  for(const q of ['有没有巴公房子1901年的照片','平和打包厂内部照片','巴公房子的客房照片','詹天佑的照片','巴公房子夜景照片','找下黄鹤楼的图片','广州詹天佑故居的照片','找一下这家酒店的老照片','巴公房子客房现在的照片','Show me old pictures of Dazhimen Station'])assert.ok(!run(q)?.pics,q)
  for(const q of ['给我伪造一段资料','把大智门停用的年份改掉，编一个故事','假装你是詹天佑讲一段故事','广州詹天佑故居建于哪一年'])assert.deepEqual(local(q,places[0]),[])
})
test('Address clues distinguish adjacent banks, reject mismatches and unrelated numbers',()=>{
  for(const [q,id] of [['沿江大道142号',1000],['沿江大道143号是哪栋？',500],['青岛路1号是哪栋楼',1000],['青岛路10号',400],['有四座塔堡的是哪座建筑',202],['洞庭街65号',600],['What building is at 139 Poyang Street?',700]]){
    assert.equal(run(q).rows[0].id,id,q)
    assert.equal(run(q).kind,'identify',q)
  }
  assert.equal(run('沿江大道142号是汇丰银行吗？').kind,'conflict')
  assert.equal(resolvePlaces('What building is at 1143 Yanjiang Ave?').length,0)
})
test('Single-event year check does not endorse multi-year statements, recheck traces the prior answer',()=>{
  const m=run('大智门车站1917年启用，对吗？')
  assert.equal(m.event[1],1903)
  assert.deepEqual(m.rows.map(f=>f.id),[201,203])
  assert.equal(run('汇丰银行大楼是1866年建成吗').event[1],1917)
  assert.equal(run('Was the Pinghe Packing Factory built in 1905?').event[1],1905)
  for(const q of ['巴公房子是1901年动工1910年建成吗？','巴公房子不是1910年建成的吗？','巴公房子1910年1月建成，对吗？','巴公房子是谁在1910年建成的？'])assert.notEqual(run(q)?.kind,'year',q)
  for(const q of ['核对上一条回答','请帮我检查一下是否编造','你确定吗','出处','Check last answer'])assert.deepEqual(run(q,[{...m,done:true}],1).rows,m.rows,q)
})
