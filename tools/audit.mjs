import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {anchors} from '../src/evidence.js'
import {sources} from '../src/sources.js'
import {facts} from '../src/places.js'
const reports=[]
for (const f of facts){
  const s=sources[f.ref-1]
  const page=Number(s.url.split('#page=')[1])
  const raw=readFileSync('output/evidence/'+s.id+'.txt','utf8').replaceAll('\r\n','\n')
  const body=page?raw.split('PAGE '+page+'\n')[1]?.split('\nPAGE ')[0]:raw
  const keys=anchors[f.id].split(' ')
  const normal=x=>x.normalize('NFKC').replace(/\s/g,'')
  const rows=body.split('\n')
  const pass=x=>keys.every(k=>normal(x).includes(normal(k)))
  const ok=s.id===2&&f.id!==504?rows.some(pass):pass(body)
  const missing=keys.filter(k=>!normal(body).includes(normal(k)))
  if(!ok)console.log(f.id,s.id,missing)
  reports.push({id:f.id,source:f.ref,ok,keys,page:page||undefined,hash:createHash('sha256').update(raw).digest('hex')})
}
console.log('Sources',sources.length,'matched',reports.filter(f=>f.ok).length,'of',facts.length)
if(reports.some(f=>!f.ok))process.exitCode=1
else writeFileSync('output/audit.json',JSON.stringify(reports,null,2))
