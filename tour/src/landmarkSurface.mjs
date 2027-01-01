// Lens, depth and colour data for the actual fine mesh. The compact ThreeRT
// renderer has a separate surface budget and is never used to derive distances.
import {study,sites,length,address,imagePoint} from './landmarkData.mjs'
const round=n=>Number(n.toFixed(6))
export const sourceKey=({k,view})=>study(k).sources[study(k).views[view].id].key
export const surfacePath=state=>'data/sight/'+sourceKey(state)+'.bin'
export function cellAt(grid,u,v){
 const {width:w,height:h,cam:{size:[W,H]}}=grid
 return u<0||v<0||u>=W||v>=H?null:Math.floor(v/H*h)*w+Math.floor(u/W*w)
}
export function lensRay({R,lens:[f,cx,cy,k]},u,v){
 const x=(u-cx)/f,y=(v-cy)/f,d=k*(x*x+y*y)
 let scale=1
 for(let i=0;i<10;i++){
   const b=d*scale*scale
   scale-=(scale*(1+b)-1)/(1+3*b)
 }
 const dir=R[0].map((t,i)=>(x*t+y*R[1][i])*scale+R[2][i])
 const n=Math.hypot(...dir)
 return dir.map(t=>t/n)
}
export function readCell(g,index){
 if(!g||!Number.isInteger(index)||!g.depth[index])return null
 const {width:w,height:h,cam}=g
 const [W,H]=cam.size,x=index%w,y=Math.floor(index/w)
 const u=(x+.5)*W/w,v=(y+.5)*H/h
 const ray=lensRay(cam,u,v),distance=g.depth[index]/1000
 const xyz=cam.eye.map((q,i)=>q+distance*ray[i])
 const spacing=distance*Math.max(length(ray,lensRay(cam,u+W/w,v)),length(ray,lensRay(cam,u,v+H/h)))
 let jump=0,border=false
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=index+dy*w+dx
   if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h||!g.depth[j]){border=true;continue}
   jump=Math.max(jump,Math.abs(g.depth[j]-g.depth[index])/1000)
 }
 // Steep depth changes can put adjacent grid cells on entirely different objects.
 return {index,pixel:[u,v],xyz,distance,spacing,jump,edge:border||jump>Math.max(.085,3.25*spacing)}
}
export function surfacePoints(g,ids){
 const points=ids.map(i=>readCell(g,i))
 return points.every(Boolean)&&new Set(ids).size===ids.length&&points.length<=2?points:[]
}
export function unpackSurface(raw,cam){
 const data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 const [W,H]=cam.size
 if(data.byteLength<12||data.getUint32(0)!==0x53485331||data.getUint16(4,true)!==W||data.getUint16(6,true)!==H)
   throw Error('Model camera mismatch')
 const width=data.getUint16(8,true),height=data.getUint16(10,true),n=width*height
 if(width!==Math.ceil(W/2)||height!==Math.ceil(H/2)||raw.byteLength!==12+n*2+W*H)
   throw Error('Incomplete model projection')
 const depth=new Uint16Array(n)
 for(let y=0;y<height;y++){
   let d=0
   for(let x=0;x<width;x++){
     const i=y*width+x,v=raw[12+i]|raw[12+n+i]<<8
     d+=(v>>>1)^-(v&1)
     depth[i]=d+(y?depth[i-width]:0)
   }
 }
 return {cam,width,height,depth,edges:raw.subarray(12+2*n)}
}
export async function loadSurface(bytes,cam){
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 if(data.byteLength<40||data.getUint32(0)!==0x53474831)throw Error('Invalid surface file')
 const n=data.getUint32(4,true),m=data.getUint32(8,true)
 if(n<100||m<64||data.byteLength!==12+n+m||data.getUint32(12+n)!==0x52494646||data.getUint32(20+n)!==0x57454250)
   throw Error('Invalid surface size')
 const input=new ReadableStream({start(c){c.enqueue(bytes.subarray(12,12+n));c.close()}})
 const result=await new Response(input.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 return {...unpackSurface(new Uint8Array(result),cam),image:new Blob([bytes.subarray(12+n)],{type:'image/webp'})}
}
export function span(points){
 if(points.length!==2)return null
 const [a,b]=points.map(p=>p.xyz),delta=b.map((q,i)=>q-a[i])
 return {distance:length(a,b),plan:Math.hypot(delta[0],delta[2]),rise:delta[1],delta}
}
// The fitted marks can lie behind a surface (for example, the centre of
// a finial). Check the two camera rays separately, including reversed spans.
export function projectedMarks({k,a,b,view}){
 const d=study(k),cam=d.views[view]
 const shape={cam,width:Math.ceil(cam.size[0]/2),height:Math.ceil(cam.size[1]/2)}
 const result=[a,b].map(i=>{
   const mark=d.marks[i],xy=imagePoint(cam,mark.p)
   if(!xy)return null
   const index=cellAt(shape,...xy)
   if(index===null)return null
   return {index,mark:i,name:mark.name,pixel:xy,distance:length(cam.eye,mark.p)}
 })
 return result.every(Boolean)&&result[0].index!==result[1].index?result:null
}
export function compareMarks(pair){
 const {points}=pair
 if(points?.length!==2)return null
 const marks=projectedMarks(pair)
 if(!marks||!marks.every(m=>points.some(p=>p.index===m.index)))return null
 return points.map(({index,distance})=>{
   const m=marks.find(m=>m.index===index)
   return {mark:m.mark,name:m.name,projectedPixel:m.pixel.map(round),
     markFromEye:round(m.distance),surfaceMinusMark:round(distance-m.distance)}
 })
}
export function surfaceReport(pair){
 const comparison=compareMarks(pair)
 const {k,points}=pair,source=study(k).sources[study(k).views[pair.view].id],s=span(points)
 return {site:'Church of the Holy Sepulchre, Jerusalem',study:sites[k].name,units:'metres',
  frame:'Centre of Rotunda at main floor. X toward sanctuary, Y up, Z toward entrance court.',
  notice:'First visible model surface along the registered camera ray. The photo provides the viewpoint only. Edge cells may lie on different objects. No surveyed dimensions or clearances are implied.',
  modelTriangles:16110299,source,camera:source.key,tour:address(pair),
  ...(comparison?{comparison,comparisonNote:'Distance from the camera at the sampled surface minus distance to the fitted landmark. A negative value means the surface is closer. The nearest sample may be on a different object.'}:{}),
  points:points.map(({index,pixel,xyz,distance,spacing,jump,edge},i)=>({
    label:i?'B':'A',index,pixel:pixel.map(round),xyz:xyz.map(round),distanceFromEye:distance,
    localSampleSpacing:round(spacing),largestAdjacentRangeChange:round(jump),edge})),
  measurements:s&&{distance:round(s.distance),plan:round(s.plan),rise:round(s.rise),delta:s.delta.map(round)}}
}
export function drawEdges(canvas,g){
 const [w,h]=g.cam.size
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d'),frame=ctx.createImageData(w,h),data=frame.data
 for(let i=0;i<g.edges.length;i++){
   const f=i*4,v=g.edges[i]
   if(v){data[f]=86;data[f+1]=246;data[f+2]=217;data[f+3]=Math.min(232,v+25)}
   else if(i>w&&(g.edges[i-1]>100||g.edges[i-w]>100)){
     data[f]=3;data[f+1]=36;data[f+2]=34;data[f+3]=158
   }
 }
 ctx.putImageData(frame,0,0)
}
