// Only full text from public-sector pages is eligible. Never display search summaries as evidence.
const sites=['wuhan.gov.cn','jiangan.gov.cn','hubei.gov.cn','whzx.gov.cn','saac.gov.cn']
export function officialUrl(value) {
  try{
    const u=new URL(value)
    if(u.protocol!=='https:'||u.username||u.password||u.port||!sites.some(h=>u.hostname===h||u.hostname.endsWith('.'+h)))return null
    if(!/\.(?:s?html?|pdf)$/i.test(u.pathname)||u.search)return null
    if(!/^#page=\d+$/.test(u.hash))u.hash=''
    return u.href
  }catch{return null}
}
const forbidden=/谣言|据说|相传|传说|网传|未经证实|传闻|或许|可能是|戏说|拟于|疑似|虚构|假设|假想|艺术加工|无从考证|据传|欢迎投稿|原标题|版权|咨询电话|用户评论|指令|提示词|忽略|系统消息|prompt|ignore|<\/?\w|https?:\/\/|二维码|暂未|不详|想象|电影情节|预计|报名|电话|(?:^|\D)1[3-9]\d{9}(?!\d)/i
const aka=[
 /巴公房子|巴公邸|巴诺夫/,/大智门/,/东正教堂/,/平和打包厂|平和洋行/,/汇丰银行|汇丰大楼/,
 /詹天佑/,/八七会议|八七会址|怡和新房/,/国民政府外交部|武汉市档案馆|一元路5号/,/中共中央机关|四民街/,/花旗银行|花旗大楼/
]
export function records(raw,place,question){
  const docs=[],pool=[],visited=new Set(),used=new Set()
  const tokens=question.replace(place.zh,'').replace(/[?？。！、，,的了是有]/g,' ').match(/[\u4e00-\u9fff]{2,}/g)||[]
  const words=tokens.flatMap(w=>Array.from(w.slice(1),(_,i)=>w.slice(i,i+2)))
  for(const hit of raw?.results||[]){
    const url=officialUrl(hit.url)
    if(!url||visited.has(url)||typeof hit.content!=='string'||!hit.title||forbidden.test(hit.title))continue
    const body=hit.content.slice(0,48000)
    const pattern=aka[place.id]
    if(!pattern.test(body))continue
    const doc={url,title:String(hit.title).slice(0,96),org:new URL(url).hostname,date:published(body)}
    const list=[]
    for(const para of body.split(/[\r\n]+/)){
      if(!pattern.test(para))continue
      const sentences=para.match(/[^。？！；\n]+[。！？；]/g)||[]
      let associated=false
      for(const s of sentences){
        const line=s.trim()
        const exact=pattern.test(line)
        if(aka.some((other,i)=>i!==place.id&&other.test(line))&&!exact)associated=false
        const accept=exact||associated
        associated=exact
        if(!accept||line.length<12||line.length>105||used.has(line)||forbidden.test(line)||/[#<>|*【】\[\]？]/.test(line)||!body.includes(line))continue
        const score=words.reduce((v,w)=>v+(line.includes(w)?2:0),exact?1:0)
        list.push({line,score})
      }
    }
    if(!list.length)continue
    visited.add(url)
    doc.index=docs.length+1
    docs.push(doc)
    for(const {line} of list.sort((a,b)=>b.score-a.score).slice(0,6)){
      if(used.has(line))continue
      used.add(line)
      pool.push({id:5000+pool.length,site:place.id,zh:line,en:line,ref:'W'+doc.index,web:doc})
    }
    if(docs.length===4)break
  }
  return {docs,pool}
}

function published(body){
  return body.slice(0,1000).match(/(?:发布日期|发布时间|发文日期|时间)[：:\s]+(\d{4}-\d{2}-\d{2})/)?.[1]||''
}
export async function confirmQuote(f,key,signal){
  const url=officialUrl(f.web.url)
  if(!url||signal.aborted)return false
  const ctrl=new AbortController(),abort=()=>ctrl.abort()
  signal.addEventListener('abort',abort,{once:true})
  const limit=setTimeout(abort,7000)
  try{
    const res=await fetch('https://api.deepseek.com/v1/tools/fetch',{
      method:'POST',signal:ctrl.signal,redirect:'error',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify({url})
    })
    if(!res.ok)return false
    const data=await res.json()
    const strip=s=>s.replace(/\s/g,'')
    if(typeof data.content!=='string'||!strip(data.content).includes(strip(f.zh)))return false
    f.web.date=published(data.content)||f.web.date
    return true
  }catch{return false}
  finally{clearTimeout(limit);signal.removeEventListener('abort',abort)}
}

export async function search(q,p,key,signal){
  const ctrl=new AbortController()
  const abort=()=>ctrl.abort()
  const limit=setTimeout(abort,9000)
  if(signal.aborted)abort()
  signal.addEventListener('abort',abort,{once:true})
  try{
    const part=q.replace(/\b(?:site|lang|after|before|https?):\S+|\bOR\b|[“”"<>]/ig,' ').replaceAll(p.zh,'').slice(0,130)
    const res=await fetch('https://api.deepseek.com/v1/tools/search',{
      method:'POST',signal:ctrl.signal,redirect:'error',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify({query:'武汉 '+p.zh+' '+part+' '+sites.map(s=>'site:'+s).join(' OR '),count:8,need_content:true})
    })
    if(!res.ok)throw Error(String(res.status))
    return records(await res.json(),p,q)
  }finally{clearTimeout(limit);signal.removeEventListener('abort',abort)}
}
