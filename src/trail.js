import {points} from './onsite.js'
import {places} from './places.js'
export const liveOptions={radius:42,accuracy:35,dwell:4500,expiry:16000}
// GCJ-02 [lng,lat] as returned by AMap PlaceSearch, Wuhan, 2026-12-18.
// POIs identify map stops only. Keep documentary addresses and history separate.
export const amapStops=[
 [114.299831,30.586141],[114.297131,30.594098],[114.298003,30.584019],
 [114.297772,30.582585],[114.299480,30.581206],[114.299357,30.585126],
 [114.299904,30.586637],[114.303389,30.592623],[114.298431,30.587918],[114.299440,30.580648]
]
export function amapUri(site,directions=false){
 const [lng,lat]=amapStops[site]
 const target=new URL('https://uri.amap.com/'+(directions?'navigation':'marker'))
 const p=target.searchParams
 if(directions){
   p.set('to',[lng,lat,places[site].zh].join(','))
   p.set('mode','walk')
 }else{
   p.set('position',lng+','+lat)
   p.set('name',places[site].zh)
 }
 p.set('src','JiangAnWalks')
 p.set('coordinate','gaode')
 p.set('callnative','1')
 return target.href
}
export function distances({latitude,longitude}){
 const r=Math.PI/180
 return points.map(([lat,lon],site)=>{
  const a=Math.sin((lat-latitude)*r/2)**2+Math.cos(lat*r)*Math.cos(latitude*r)*Math.sin((lon-longitude)*r/2)**2
  return {site,m:Math.round(12742000*Math.asin(Math.min(1,Math.sqrt(a))))}
 }).sort((a,b)=>a.m-b.m)
}
export const rounded=d=>d<10?'<10 m':d>=1000?(d/1000).toFixed(1)+' km':'≈ '+Math.round(d/10)*10+' m'
// The SDK reports metre distances after conversion. Offline fixes use WGS84 only.
export function makeTrail(){
 const heard=new Set()
 let pending=null,last=null,latestTime=0
 function reset(){pending=null;last=null;latestTime=0}
 function mark(site){heard.add(site);pending=null}
 function assess(now){
  if(!last||now-latestTime>liveOptions.expiry){pending=null;return {mode:'waiting',list:[]}}
  const list=last.meters?last.meters.map((m,site)=>({site,m:Math.round(m)})).sort((a,b)=>a.m-b.m):distances(last)
  const [a,b]=list
  const accuracy=Math.ceil(last.accuracy)
  const status={site:a.site,list,accuracy}
  if(accuracy>liveOptions.accuracy||last.speed>5.5){
   pending=null
   return {...status,mode:accuracy>liveOptions.accuracy?'weak':'moving'}
  }
  if(a.m>liveOptions.radius){
   pending=null
   return {...status,mode:a.m>500?'far':'approach'}
  }
  // Overlapping accuracy circles need a human street-number check.
  if(b.m-a.m<=Math.max(16,2*accuracy+6)){
   pending=null
   return {...status,mode:'ambiguous'}
  }
  if(heard.has(a.site)){pending=null;return {...status,mode:'heard'}}
  if(!pending||pending.site!==a.site)pending={site:a.site,since:now}
  const left=liveOptions.dwell-(now-pending.since)
  return {...status,mode:left>0?'settling':'arrived',seconds:Math.max(0,Math.ceil(left/1000))}
 }
 function update(coords,timestamp,now=Date.now(),meters=null){
  const {latitude,longitude,accuracy,speed}=coords||{}
  if(![latitude,longitude,accuracy,timestamp].every(Number.isFinite)||accuracy<0||Math.abs(latitude)>90||Math.abs(longitude)>180||timestamp>now+5000){reset();return {mode:'waiting',list:[]}}
  if(timestamp<latestTime)return assess(now)
  if(meters&&(!Array.isArray(meters)||meters.length!==points.length||!meters.every(m=>Number.isFinite(m)&&m>=0))){reset();return assess(now)}
  if(timestamp-latestTime>liveOptions.expiry||!!last?.meters!==!!meters)pending=null
  latestTime=timestamp
  last={latitude,longitude,accuracy,speed:speed??0,meters}
  return assess(now)
 }
 return {update,assess,mark,reset,heard}
}
// Purposefully not a route or a trace. These are fixed, labelled demonstration stops.
export const demoStops=[0,6,8,4,9,2,3,5,1,7]
