import {ref,computed} from 'vue'
import catalog from './voice/catalog.json'
import narrated from './story-audio.json'
import walking from './walk-audio.json'
import {api} from './engine'
const mp3=import.meta.glob('./voice/*.mp3',{eager:true,query:'?url',import:'default'})
const track=(f,lang)=>walking[lang+f?.id]||narrated[lang+f?.id]||catalog[lang+(f?.id||0)]
export const lengthOf=(items,lang)=>items.reduce((sum,f)=>sum+(track(f,lang)?.sec||0),0)
export function player(onError,onFinish=()=>{}){
  const element=new Audio(), token=ref(''), playing=ref(false), time=ref(0), index=ref(0), rate=ref(1)
  let clips=[],version=0,tts=null,blobUrl=''
  function release(){
    tts?.abort();tts=null
    if(blobUrl)URL.revokeObjectURL(blobUrl)
    blobUrl=''
  }
  function pause(){element.pause();playing.value=false}
  function stop(){version++;pause();release();token.value='';time.value=0;index.value=0;clips=[];element.removeAttribute('src');element.load()}
  async function resume(){
    const v=version
    playing.value=true
    try{await element.play()}catch(e){if(v===version&&e.name!=='AbortError'){pause();onError()}}
  }
  function jump(t,autoplay){
    version++
    let i=0
    while(i<clips.length-1&&t>=clips[i+1].from)i++
    const clip=clips[i]
    if(!clip)return
    pause()
    if(element.src!==clip.url)element.src=clip.url
    index.value=i;time.value=t
    element.currentTime=Math.max(0,t-clip.from)
    element.playbackRate=rate.value
    if(autoplay)resume()
  }
  function play(id,items,lang,t=0,autoplay=true){
    if(id===token.value&&arguments.length===3){playing.value?pause():resume();return}
    release()
    let from=0
    clips=(items.length?items:[null]).map(f=>{
      const clip=track(f,lang)
      const entry={from,url:clip?.file||mp3['./voice/'+clip?.name+'.mp3']}
      from+=clip?.sec||0
      return entry
    })
    if(clips.some(clip=>!clip.url)){stop();onError();return}
    token.value=id;jump(t,autoplay)
  }
  async function readWeb(id,text,key){
    if(id===token.value){
      if(tts){stop();return}
      playing.value?pause():resume()
      return
    }
    stop()
    const ctrl=tts=new AbortController(),limit=setTimeout(()=>ctrl.abort(),15000)
    token.value=id;playing.value=true
    try{
      const res=await fetch(api+'/v1/tools/tts',{method:'POST',signal:ctrl.signal,redirect:'error',
        headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify({text,voice_id:'stella',format:'wav'})})
      if(!res.ok)throw Error('TTS')
      const data=await res.blob()
      if(tts!==ctrl)return
      blobUrl=URL.createObjectURL(data)
      clips=[{from:0,url:blobUrl}]
      jump(0,true)
    }catch{if(tts===ctrl){stop();onError()}}
    finally{clearTimeout(limit);if(tts===ctrl)tts=null}
  }
  element.ontimeupdate=()=>{const c=clips[index.value];if(c)time.value=c.from+element.currentTime}
  element.onended=()=>{
    const next=clips[index.value+1]
    if(next){jump(next.from,true);return}
    const id=token.value
    stop()
    onFinish(id)
  }
  element.onerror=()=>{if(token.value&&element.hasAttribute('src')){stop();onError()}}
  function speed(){rate.value=({1:1.25,1.25:1.5,1.5:0.8,0.8:1})[rate.value];element.playbackRate=rate.value}
  return {play,readWeb,pause,stop,speed,rate,token,index,time,playing,active:computed(()=>playing.value?token.value:'')}
}

export function pcmWav(samples,hz=16000){
  const ab=new ArrayBuffer(44+samples.length*2)
  const view=new DataView(ab)
  const put=(i,t)=>Array.from(t).forEach((ch,j)=>view.setUint8(i+j,ch.charCodeAt(0)))
  const u32=(i,v)=>view.setUint32(i,v,true),u16=(i,v)=>view.setUint16(i,v,true)
  put(0,'RIFF');u32(4,ab.byteLength-8);put(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1)
  u32(24,hz);u32(28,hz*2);u16(32,2);u16(34,16);put(36,'data');u32(40,samples.length*2)
  samples.forEach((s,i)=>view.setInt16(44+i*2,Math.max(-1,Math.min(s,1))*32767,true))
  return new Blob([ab],{type:'audio/wav'})
}
export async function listen(key,signal,started){
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true}})
  let timer,rec
  try{
    if(signal.aborted)throw new DOMException('Cancel','AbortError')
    rec=new MediaRecorder(stream)
    const chunks=[]
    const data=await new Promise((resolve,reject)=>{
      rec.ondataavailable=e=>chunks.push(e.data)
      rec.onstop=()=>resolve(new Blob(chunks,{type:rec.mimeType}))
      rec.onerror=()=>reject(Error('recording'))
      const stop=()=>{if(rec.state==='recording')rec.stop()}
      signal.addEventListener('abort',stop,{once:true})
      rec.start()
      timer=setTimeout(stop,30000)
      started(stop)
    })
    stream.getTracks().forEach(t=>t.stop())
    if(signal.aborted)throw new DOMException('Cancel','AbortError')
    started(null)
    const dec=new OfflineAudioContext(1,1,16000)
    const audio=await dec.decodeAudioData(await data.arrayBuffer())
    if(audio.duration<0.35)throw Error('short')
    const form=new FormData()
    form.append('file',pcmWav(audio.getChannelData(0)),'question.wav')
    const res=await fetch(api+'/v1/tools/asr',{method:'POST',headers:{Authorization:'Bearer '+key},body:form,signal,redirect:'error'})
    if(!res.ok)throw Error(String(res.status))
    const text=(await res.json()).text?.trim()
    if(!text)throw Error('empty')
    return text.replace(/[八巴]公房[子仔]/g,'巴公房子').replace(/([大小])八公/g,'$1巴公')
      .replace(/巴[宫工]房子/g,'巴公房子').replace(/大致门/g,'大智门')
      .replace(/平和打包场/g,'平和打包厂').replace(/瞻天佑/g,'詹天佑')
  }finally{
    clearTimeout(timer)
    stream.getTracks().forEach(t=>t.stop())
  }
}
