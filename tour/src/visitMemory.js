// A deliberate save on this browser. Keep the bookmark separate from the
// temporary "Return to tour" action, which only lasts while exploring a stop.
import {byId,byTour} from './stops.mjs'
import {durations} from './guide.js'
const storageKey='sacred-atlas.holy-sepulchre.bookmark.1'
let local=null,sessionOnly=false
// Share a lighting choice, never an instruction to use WebGPU. Preserve
// the existing form of plain stops and all their time and tour fields.
const hours=['day','sun','lamps']
export function lightAt(args){
 const light=args.get('light')
 const ev=args.get('ev')
 const mood=hours.indexOf(light)
 if(ev!==null&&!/^-?[01](?:\.\d)?$/.test(ev))return null
 if(args.getAll('ev').length>1||args.getAll('light').length!==1)return null
 const adjust=Number(ev)
 if(mood<0||Math.abs(adjust)>1.5)return null
 return {mood,adjust}
}
function cleanLighting(data){
 const {mood,adjust}=data
 if(!Number.isInteger(mood)||!hours[mood]||!Number.isFinite(adjust)||Math.abs(adjust)>1.5)return {}
 return {mood,adjust:Math.round(adjust*10)/10}
}
function clean(record){
 if(!record||typeof record.id!=='string'||!Object.hasOwn(byId,record.id))return null
 const {id,tour}=record
 const validTour=typeof tour==='string'&&Object.hasOwn(byTour,tour)&&byTour[tour].stops.includes(id)
 const t=record.time
 return {id,tour:validTour?tour:null,time:isFiniteTime(id,t)?Math.floor(t*1000)/1000:0,...cleanLighting(record)}
}
function isFiniteTime(id,t){
 return Number.isFinite(t)&&t>=0&&t<(durations[id]||0)-.065
}
export function timeAt(id,query){
 const raw=query.get('at')
 if(!raw||!/^\d{1,4}(?:\.\d{1,3})?$/.test(raw))return 0
 const t=Number(raw)
 return isFiniteTime(id,t)?t:0
}
export function stopFragment(id,tour,time=0,settings){
 const params=new URLSearchParams()
 if(tour)params.set('tour',tour)
 if(time&&isFiniteTime(id,time))params.set('at',String(Math.floor(time*1000)/1000))
 const {mood,adjust}=cleanLighting(settings||{})
 if(mood||adjust){
   params.set('light',hours[mood])
   if(adjust)params.set('ev',String(adjust))
 }
 const suffix=params.toString()
 return '#'+id+(suffix?'?'+suffix:'')
}
export function bookmark(){
 if(!sessionOnly)try{
   const raw=localStorage.getItem(storageKey)
   local=raw&&raw.length<320?clean(JSON.parse(raw)):null
 }catch{
   // Do not rely on a storage grant. Some file viewers restrict Web Storage.
 }
 return local
}
export function savePlace(data){
 local=clean(data)
 try{
   if(local)localStorage.setItem(storageKey,JSON.stringify(local))
   else localStorage.removeItem(storageKey)
   sessionOnly=false
 }catch{sessionOnly=true}
 return !sessionOnly
}
