// All stored picks are references to their sources. On reopening a link
// we reconstruct the ray or recover the control, never accept world XYZ.
import catalogue from '../../bake/doorway/cameras.json' with {type:'json'}
import sources from '../lowdoor.json' with {type:'json'}
import {chapelDatum,shrineWest} from '../../model/measures.mjs'
import {sightlines} from '../planReadings.mjs'
import {imagePoint,length} from '../landmarkData.mjs'
import {cellAt,readCell,span} from '../landmarkSurface.mjs'
import {inspectSurface,localFromWorld,worldFromLocal} from './marble.mjs'

export const {views,controls,tracks,features}=catalogue
export const keys=Object.keys(views)
const titles=['Facing the arch','Upper carving','Across the jamb','From the right','The pedestal','Both doorways']
const notes=[
 'Find the red cross just above the opening. The three women are on the left jamb. A visitor masks part of the opposite side.',
 'The higher frame shows the figure and the fan of leaves above the arch. The crown of the opening is close to the lower edge.',
 'From this angle the folded scroll stands clear of the red jamb. Compare the edge of the carving against the wall behind it.',
 'The oblique view separates the central figure from the foliage. The two birds are difficult to place consistently between views.',
 'The pedestal stands between the entrance and the low doorway. Parts of the wall behind the visitors are hidden from the camera.',
 'Looking west from the Rotunda, the two openings overlap. This separate view shows the approach. It did not contribute to the five depth maps.'
]
export const cameras=keys.map((k,index)=>{
 const [key,file,author,year,url,licence,terms]=sources.sources.find(r=>r[0]===k)
 return {key,index,title:titles[index],note:notes[index],file,author,year,url,licence,terms}
})
export const licence=sources.license
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const round=t=>Number(t.toFixed(7))
export const norm=v=>v.map(round)
export const metric=v=>v==null?'—':v===0?'0 mm':v<.001?'< 1 mm':v<.1?Math.round(v*1000)+' mm':v<1?(v*100).toFixed(1)+' cm':v.toFixed(3)+' m'
export const number=(n,places=1)=>Number(n.toFixed(places)).toString()
export const signed=v=>(v<0?'−':v>0?'+':'')+number(Math.abs(v))
export const width=pair=>pair?pair[1]-pair[0]:null
export const cameraOf=id=>cameras.find(c=>c.key===id)
export const examples=[
 ['Cross to crown',0,11],['Winged head to cross',1,0],['Plinth to winged head',2,1],
 ['Figures on the left',12,8],['From vessel to vessel',6,7],['Between the birds',4,5],
 ['Top of the figure to plinth',3,2],['Above the left jamb',9,10]
]
export function controlPoint(id){
 const m=controls[id]
 if(!m)return null
 const shifts=Object.fromEntries(Object.entries(m.rays).map(([k,r])=>[k,round(length(m.fit,r.without))]))
 return {type:'control',name:m.label,xyz:m.xyz,code:'p'+id,id,
    measurement:m,shifts,drift:Math.max(...Object.values(shifts)),deltaFit:length(m.fit,m.xyz)}
}
export function featurePoint(id){
 const t=tracks[id]
 if(!t)return null
 const [x,y,z,mask,medianPx]=t
 return {type:'feature',name:'Photo match '+(id+1),id,xyz:[x,y,z],code:'f'+id,medianPx,
   seen:keys.slice(0,5).filter((_,i)=>mask&(1<<i))}
}
export function photoPoint(key,grid,index){
 const result=readCell(grid,index)
 if(!result)return null
 return {type:'camera',name:'Model in view '+(keys.indexOf(key)+1),key,
    code:'s'+keys.indexOf(key)+'.'+index,...result}
}
export function modelPoint(view,hit){
 if(!hit)return null
 const {w,h,center,az,tilt,scale,height,cut}=view
 const params=[w,h,...center,az,tilt,scale,height,Number(cut),...hit.pixel]
 return {type:'marble',name:'Carved surround',code:'r'+params.join(','),...hit,
   orthographic:{w,h,center,az,tilt,scale,height,cut}}
}
export function sectionPoint(section,part,side){
 const interval=section?.[part]
 if(!interval||!['lip','through'].includes(part)||![0,1].includes(side))return null
 // Bracket at the front of the projected span, as in planReadings.mjs.
 const local=[-interval[side],chapelDatum+section.mm/1000,sightlines[part][1]]
 return {type:'bracket',name:part==='lip'?'Under the lip':'Through both ends',xyz:worldFromLocal(local),
   code:'b'+(part==='lip'?'l':'t')+section.mm+'.'+side,part,mm:section.mm,side,local}
}
export function locationOnPhoto(key,p,grid){
 const cam=views[key]
 const px=imagePoint(cam,p.xyz)
 if(!px||px.some((v,i)=>v<0||v>=cam.size[i]))return null
 const predicted=length(p.xyz,cam.eye)
 const observed=p.measurement?.rays[key]?.uv
 const seen=p.type==='feature'?p.seen.includes(key):!!observed
 const cell=grid?readCell(grid,cellAt(grid,...px)):null
 const offset=cell?predicted-cell.distance:null
 const tolerance=cell?Math.max(.012,3.25*cell.spacing):0
 const state=p.type==='bracket'?'bracket':!cell?'unknown':cell.edge?'edge':
   offset>tolerance?'behind':offset< -tolerance?'ahead':'near'
 return {px,observed,seen,cell,state,offset}
}
export function labelAt(p,grid){
 if(!p||p.type==='bracket')return null
 return inspectSurface(grid,localFromWorld(p.xyz))
}
export function sensitivity(points){
 if(points.length!==2||!points.every(p=>p.type==='control'))return null
 const [a,b]=points.map(p=>p.measurement)
 const fit=length(a.fit,b.fit)
 const leave={}
 for(const k of keys)if(a.rays[k]||b.rays[k]){
   const d=length(a.rays[k]?.without||a.fit,b.rays[k]?.without||b.fit)
   leave[k]={metres:round(d),shift:round(d-fit)}
 }
 return {fit:round(fit),leave,max:Math.max(...Object.values(leave).map(t=>Math.abs(t.shift)))}
}
export const pages=['relief','photos','section']
export const modes=['colour','stone','support','difference']
export const layers=['model','threert']
export const flips=['compare','photo','model']
export const heights=Array.from({length:71},(_,i)=>960+5*i)
const choice=(v,options,otherwise=options[0])=>options.includes(v)?v:otherwise
// Shared links preserve the drawing independently of the sampled points.
// Constrain cameras to the same domain as interactive pan and orbit.
export const overlays=['outlines','marks','tracks']
const level=(q,k,n,hi)=>{
 const s=q.get(k),v=Number(s)
 return s!==null&&/^\d{1,3}$/.test(s)&&v<=hi?v:n
}
function readFrame(s,page){
 if(!s||s.length>180||!/^[\d,.e+-]+$/.test(s))return null
 const values=s.split(',').map(v=>v===''?NaN:Number(v))
 const limits=page==='photos'?[[0,1],[0,1],[1,15],[.02,.98]]:
   [[-1.32,1.25],[-.12,2.66],[-.6,.65],[-1.16,1.16],[-1.25,1.29],[.55,8]]
 if(values.length!==limits.length||!values.every((n,i)=>n>=limits[i][0]&&n<=limits[i][1]))return null
 return values
}
const pickCode=/^(?:[pf]\d{1,3}|s[0-5]\.\d{1,6}|b[lt]\d{3,4}\.[01]|r[-\d.,e+]{21,248})$/
export function doorRequest(q=new URLSearchParams()){
 const key=choice(q.get('view'),keys),page=choice(q.get('page'),pages)
 const mm=choice(Number(q.get('mm')),heights,1200)
 const marks=(q.get('pick')||'').split('~')
 const codes=marks.length<=2&&marks.every(m=>pickCode.test(m))&&new Set(marks).size===marks.length?marks:[]
 return {key,page,mm,detail:level(q,'detail',0,6),light:level(q,'light',133,360),
   flags:level(q,'overlay',0,7),frame:readFrame(q.get('frame'),page),mode:choice(q.get('mode'),modes),layer:choice(q.get('layer'),layers),
   flip:choice(q.get('show'),flips),cut:q.get('cut')==='1',codes,launch:q.get('ruler')==='1'&&codes.length===2}
}
export function doorLink(state,points,auto=false){
 const {page,key,mm,mode,layer,flip,cut}=state
 const query=new URLSearchParams({page,view:key})
 if(state.detail)query.set('detail',state.detail)
 if(state.light!=null&&state.light!==133)query.set('light',state.light)
 if(state.flags)query.set('overlay',state.flags)
 if(state.frame)query.set('frame',state.frame.join(','))
 if(mode!=='colour')query.set('mode',mode)
 if(layer!=='model')query.set('layer',layer)
 if(flip!=='compare')query.set('show',flip)
 if(mm!==1200)query.set('mm',mm)
 if(cut)query.set('cut','1')
 if(points.length)query.set('pick',points.map(p=>p.code).join('~'))
 if(points.length===2&&auto)query.set('ruler','1')
 return '#doorway?'+query
}

// Restore a selection from trusted packet data at the original pixel.
// Limit replay cost even if a shared URL is edited by hand.
export async function reopen(code,{surface,profile,relief}){
 if(!pickCode.test(code))return null
 if(code[0]==='p')return controlPoint(+code.slice(1))
 if(code[0]==='f')return featurePoint(+code.slice(1))
 if(code[0]==='b'){
   const [mm,side]=code.slice(2).split('.').map(Number)
   if(!heights.includes(mm))return null
   const sections=await profile()
   return sectionPoint(sections[heights.indexOf(mm)],code[1]==='l'?'lip':'through',side)
 }
 if(code[0]==='s'){
   const key=keys[+code[1]],index=+code.slice(3)
   return photoPoint(key,await surface(key),index)
 }
 const values=code.slice(1).split(',').map(Number)
 if(values.length!==12||!values.every(Number.isFinite))return null
 const [w,h,a,b,c,az,tilt,scale,height,cut,x,y]=values
 if(![w,h,x,y].every(Number.isInteger)||w<1||h<1||w*h>2457600||w>4096||h>4096||
    x<0||x>=w||y<0||y>=h||Math.abs(az)>1.2||Math.abs(tilt)>1.34||
    Math.abs(a)>1.5||b<-.15||b>2.7||Math.abs(c)>.75||
    scale<1||scale>32000||!heights.some(mm=>Math.abs(height-chapelDatum-mm/1000)<1e-7)||
    ![0,1].includes(cut))return null
 const view={w,h,center:[a,b,c],az,tilt,scale,height,cut:!!cut,angle:2.3,incidence:.5,mode:3,shadowSize:0}
 return modelPoint(view,await relief(view,x,y))
}
export function describe(state,points,grid){
 const key=state.key
 const report=span(points)
 const type=p=>p.type==='control'||p.type==='feature'?'photo fit':p.type==='bracket'?'projected width':'model surface'
 const sources=new Set(points.map(type))
 return {site:'Church of the Holy Sepulchre, Jerusalem',study:'Edicule · The carved passage',
    units:'metres unless labelled',frame:'Church coordinates. X east, Y above Rotunda floor, Z south.',
    notice:'Estimated scale. Photographic inputs and reconstruction are related. No independent survey accuracy is implied.',
    method:sources.size===1?[...sources][0]:'mixed references',
    link:doorLink(state,points),page:state.page,view:key,eye:views[key].eye,chapelFloor:chapelDatum,
    eastOrigin:-shrineWest,sources:cameras,licence,features,
    points:points.map(p=>({...p,xyz:norm(p.xyz),local:norm(localFromWorld(p.xyz)),cell:labelAt(p,grid),
      heightAboveChapel:round(p.xyz[1]-chapelDatum)})),
    support:'Frontal samples at 2 mm. Retained inputs are estimates from at least two photo depth maps. Differences in mm are model minus input east depth at the nearest sample.',
    sightlines,bracket:'Projected spans use an illustrative bracket at east 0.28 m in the local frame. Bracket endpoints need not be on stone.',
    readings:report?{distance:round(report.distance),plan:round(report.plan),rise:round(report.rise),delta:norm(report.delta)}:null,
    sensitivity:sensitivity(points),
    test:'Fit with equal pixel weights at fixed camera positions, then leave one view out of each endpoint it observed. Changes from this refit do not give survey error bounds.'}
}
export function tourPair(state,points,grid){
 if(points.length!==2||length(points[0].xyz,points[1].xyz)<.0005)return null
 const data=describe(state,points,grid)
 return {doorway:true,points,eye:data.eye,data,state:{...state,codes:points.map(p=>p.code),launch:false}}
}
