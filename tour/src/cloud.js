// Portable display copy of the entrance photogrammetry. XYZ in the study
// frame, delta coded to millimetres. The quantisation is for storage only.
import {bytes} from './engine.js'
import entrance from './portico.json'
import edicule from './eastface.json'
import door from './lowdoor.json'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const shared=new Map()
export async function dataset(east=false){
 const low=east==='lowdoor',study=low?door:east?edicule:entrance
 if(shared.has(study))return shared.get(study)
 let payload=await bytes(low?'data/plans/lowdoor.bin':east?'data/plans/eastface.bin':'data/plans/portal.bin')
 if(payload[0]===31&&payload[1]===139){
  const stream=new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))
  payload=new Uint8Array(await new Response(stream).arrayBuffer())
 }
 const header=new DataView(payload.buffer,payload.byteOffset)
 const count=header.getUint32(4,true)
 if(header.getUint32(0,true)!==0x54524f50||count!==study.chosen||payload.byteLength!==8+count*8)throw Error('Incomplete point data')
 const stream=new Int16Array(payload.buffer,payload.byteOffset+8,4*count)
 const a=Array.from({length:4},(_,i)=>stream.subarray(i*count,(i+1)*count))
 for(let s of a)for(let j=1;j<count;j++)s[j]+=s[j-1]
 const [x,y,z,c]=a
 // Prepack the colours in RGBA order for a single store per fragment.
 const colour=new Uint32Array(count),distance=new Uint32Array(count)
 const palette=[[67,97,128],[74,159,168],[129,196,178],[230,212,157],[245,162,94],[239,113,64]]
 for(let i=0;i<count;i++){
   const p=c[i]
   colour[i]=(255<<24)|(((p&31)*255/31+.5)<<16)|((((p>>5)&63)*255/63+.5)<<8)|(((p>>11)&31)*255/31+.5)
   let t=clamp(low?(z[i]+30)*(4.999/340):east?(z[i]+420)*(4.999/1170):(z[i]+1400)*(4.999/1900),0,4.999)
   let j=t|0,u=t-j
   let lo=palette[j],hi=palette[j+1]
   distance[i]=0xff000000|((lo[2]+(hi[2]-lo[2])*u)<<16)|((lo[1]+(hi[1]-lo[1])*u)<<8)|(lo[0]+(hi[0]-lo[0])*u)
 }
 const result={count,x,y,z,colour,distance,east,study,low}
 shared.set(study,result)
 return result
}
export function saveCloud(data){
 const {count,x,y,z,colour,study,east,low}=data
 const comments=study.sources.map(([,title,who,,url,rights,terms])=>'comment '+encodeURI(who)+' '+url+(rights?' '+rights+' '+terms:'')).join('\n')
 const header=['ply','format binary_little_endian 1.0',low?'comment Holy Sepulchre - burial chamber door, all passing samples':east?'comment Holy Sepulchre - Edicule doorway, display sample':'comment Holy Sepulchre - south entrance, display sample',
 'comment CC BY-SA 4.0 '+study.license,
 low?'comment Colour estimated from five masked photographs on Wikimedia Commons.':
 'comment Calibrated from photographs on Wikimedia Commons, colours after '+(east?'Yousef Odeh Photos 2022.':'Zairon 2014.'),
 'comment '+(low?'':'Downsampled, ')+'XYZ to mm, colour to RGB565. Estimate, no independent survey control.',
 east?'comment Local X north, Y up, Z east. Metres. Map XYZ to (Z,Y,-X) then add the origin.':'comment X right, Y up, Z into courtyard. Metres. Add the origin for the church model.',
 'comment Origin in church XYZ (m) '+study.frameOriginInChurch.join(' '),
 'comment Image authors and files (percent-encoding)',comments,
 'element vertex '+count,'property float x','property float y','property float z',
 'property uchar red','property uchar green','property uchar blue','end_header',''].join('\n')
 const b=new DataView(new ArrayBuffer(count*15))
 for(let j=0;j<count;j++){
  const at=j*15
  b.setFloat32(at,x[j]*.001,true);b.setFloat32(at+4,y[j]*.001,true);b.setFloat32(at+8,z[j]*.001,true)
  b.setUint8(at+12,colour[j]);b.setUint8(at+13,colour[j]>>8);b.setUint8(at+14,colour[j]>>16)
 }
 const url=URL.createObjectURL(new Blob([header,b.buffer],{type:'application/octet-stream'}))
 const a=document.createElement('a');a.download='holy-sepulchre-'+(low?'low-door':east?'edicule':'entrance')+'-CC-BY-SA-4.0.ply';a.href=url;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
// Orthographic inspection of a single face of masonry. The display never
// stitches across occlusions. Empty areas indicate missing observations.
export function inspector(canvas,data){
 const {x,y,z,colour,distance,count,east,low}=data
 const fieldW=low?1410:east?5320:16600
 const fieldH=low?1510:east?6740:21400
 const start=low?[-89,1645,141]:east?[-60,3530,70]:[0,9800,-248]
 const ctx=canvas.getContext('2d',{alpha:false})
 let azimuth=-.357,tilt=-.123,zoom=1,origin=start.slice(),depthMode=false
 let W=0,H=0,pixels,zbuf,img,frame,drag,disposed=false
 const pointers=new Map()
 function draw(){
  frame=0
  if(!canvas.isConnected||!canvas.offsetWidth)return
  const cw=canvas.clientWidth,ch=canvas.clientHeight,device=Math.min(2.2,devicePixelRatio||1)
  const r=Math.min(device*1.42,1640/Math.max(cw,ch))
  const w=Math.round(cw*r),h=Math.round(ch*r)
  if(!w||!h)return
  if(w!==W||h!==H){
    canvas.width=W=w;canvas.height=H=h
    img=ctx.createImageData(w,h);pixels=new Uint32Array(img.data.buffer)
    zbuf=new Float32Array(w*h)
  }
  const bg=0xff25211d,face=depthMode?distance:colour
  const sa=Math.sin(azimuth),ca=Math.cos(azimuth),sb=Math.sin(tilt),cb=Math.cos(tilt)
  const scale=Math.min(w/fieldW,h/fieldH)*zoom
  const [ox,oy,oz]=origin
  // Fixed physical point footprint, capped at high magnification.
  let span=Math.round(clamp(scale*(low?1.42:east?6.3:20.2),1,4.8))
  zbuf.fill(-1e6);pixels.fill(bg)
  for(let i=0;i<count;i++){
    const X=x[i]-ox,Y=y[i]-oy,Z=z[i]-oz
    const u=X*ca+Z*sa,q=Z*ca-X*sa
    const v=Y*cb-q*sb
    const sx=(w*.5+scale*u)|0,sy=(h*.5-scale*v)|0
    if(sx<span||sy<span||sx>=w-span||sy>=h-span)continue
    const d=q*cb+Y*sb,color=face[i],p=sy*w+sx
    for(let j=-span;j<=span;j++){
     const r=span>1&&Math.abs(j)===span?span-1:span
     for(let k=p+j*w-r,last=k+r+r;k<=last;k++){
      if(d<=zbuf[k])continue
      zbuf[k]=d;pixels[k]=color
     }
    }
  }
  ctx.putImageData(img,0,0)
 }
 function update(){
  if(!frame&&!disposed)frame=requestAnimationFrame(draw)
 }
 function rotate(x,y){
   azimuth=clamp(azimuth+x,-1.564,1.564);tilt=clamp(tilt+y,-1.041,1.041);update()
 }
 function pan(x,y){
  let f=Math.max(fieldH/canvas.clientHeight,fieldW/canvas.clientWidth)/zoom
  origin[0]=clamp(origin[0]-x*f*Math.cos(azimuth),-7400,7400)
  origin[1]=clamp(origin[1]+y*f,0,19600)
  origin[2]=clamp(origin[2]-x*f*Math.sin(azimuth),-2000,870)
  update()
 }
 function magnify(f){
   zoom=clamp(zoom*f,.82,6.1);update()
 }
 function reset(){
  azimuth=-.357;tilt=-.123;zoom=1;origin=start.slice();update()
 }
 function select(key){
   if(key==='all')reset()
   else if(key==='jamb'){zoom=3.24;origin=[-495,1193,117];tilt=.079;azimuth=-.42}
   else if(key==='palms'){zoom=2.415;origin=[-55,1901,205];tilt=-.254;azimuth=.364}
   else if(key==='scroll'){zoom=3.38;origin=[-200,1357,154];tilt=-.133;azimuth=-.312}
   else if(key==='band'){zoom=3.71;origin=[-40,3070,131];tilt=-.183;azimuth=.466}
   else if(key==='opening'){zoom=2.74;origin=[-148,2010,-130];tilt=.08;azimuth=-.516}
   else if(key==='upper'){zoom=2.19;origin=[-50,5280,300];tilt=-.309;azimuth=-.422}
   else if(key==='portal'){zoom=2.06;origin=[-520,4200,-410];tilt=.09;azimuth=.392}
   else if(key==='carving'){zoom=4.05;origin=[1520,7700,-210];tilt=-.36;azimuth=-.52}
   else {zoom=1.94;origin=[740,14860,-289];tilt=-.166;azimuth=-.406}
   update()
 }
 function mouse(){
   let [a,b]=pointers.values()
   if(!a)return null
   if(!b)return {left:a[0],top:a[1],span:0}
   return {left:(a[0]+b[0])*.5,top:(a[1]+b[1])*.5,span:Math.hypot(b[0]-a[0],b[1]-a[1])}
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY]);drag=mouse()
 }
 canvas.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,[e.clientX,e.clientY])
   const u=mouse(),dx=u.left-drag.left,dy=u.top-drag.top
   if(u.span&&drag.span){
    magnify(u.span/drag.span);pan(dx,dy)
   }else if(e.shiftKey||e.buttons===2)pan(dx,dy)
   else rotate(dx*.008,dy*.008)
   drag=u
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);drag=mouse()}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*(e.deltaMode?.033:.00184)))}
 canvas.ondblclick=()=>reset()
 canvas.onkeydown=e=>{
  let u={'ArrowLeft':[-1,0],'ArrowRight':[1,0],'ArrowUp':[0,-1],'ArrowDown':[0,1]}[e.key]
  if(u){
    if(e.shiftKey)pan(u[0]*22,u[1]*22)
    else rotate(u[0]*.135,u[1]*.135)
  }else if(e.key==='+'||e.key==='=')magnify(1.25)
  else if(e.key==='-')magnify(.8)
  else if(e.key==='Home'||e.key==='0')reset()
  else return
  e.stopPropagation();e.preventDefault()
 }
 const resize=new ResizeObserver(()=>update())
 resize.observe(canvas)
 update()
 return {reset,magnify,rotate,select,update,save:()=>saveCloud(data),depth(on){depthMode=on;update()},dispose(){
   disposed=true;resize.disconnect();cancelAnimationFrame(frame)
 }}
}
