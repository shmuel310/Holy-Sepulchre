import spec from './site.json' with {type:'json'}
import {guides,unit,minus,keys,palette,sin,cos,PI,plus,mul,north,east,up,max,min,dot} from './casting.mjs'
import {makeRelief,labelOf} from './relief.mjs'
export const initialCentre=[-.044,2.58,.144]
export function cameraFor(view,w,h){
 const {center=initialCentre,az=0,tilt=0,span=1.35,photo=null,zoom=1,position=[.5,.5]}=view
 if(photo){
    const {size:[width,height],R,eye,lens}=photo
    const r=R[0],u=R[1],d=mul(R[2],-1),s=min(w/width,h/height)*zoom
    return {eye,r,u,d,scale:s,x:(w-1)*.5-position[0]*width*s,
       y:(h-1)*.5-position[1]*height*s,ctrl:1,lens,w,h}
 }
 const a=az*PI/180,b=tilt*PI/180
 const r=[cos(a),0,-sin(a)],u=[sin(a)*sin(b),-cos(b),cos(a)*sin(b)]
 const d=[sin(a)*cos(b),sin(b),cos(a)*cos(b)]
 const scale=min(w/2.17,h/1.13)*1.13/span
 return {eye:center,r,u,d,scale,x:(w-1)*.5,y:(h-1)*.5,ctrl:0,lens:[1,0,0,0],w,h}
}
export function screenPoint(cam,p){
 const v=minus(p,cam.eye)
 let x=dot(v,cam.r),y=dot(v,cam.u)
 if(cam.ctrl){
   const [f,cx,cy,k]=cam.lens,z=-dot(v,cam.d)
   x/=z;y/=z
   const g=f*(1+k*(x*x+y*y))
   x=cx+g*x;y=cy+g*y
 }
 return [cam.x+x*cam.scale,cam.y+y*cam.scale,dot(v,cam.d)]
}
export function atPixel(cam,x,y){
 return plus(plus(cam.eye,cam.r,(x-cam.x)/cam.scale),cam.u,(y-cam.y)/cam.scale)
}
export function calibrated(view){
 const R=view.R.map(([x,y,z])=>[-z,y,x])
 const [x,y,z]=view.eye
 return {...view,R,eye:[-z,y,x-spec.origin[0]]}
}
export const sourceLens={size:guides.crop.slice(2),R:guides.R,eye:guides.eye,
  lens:guides.params.map((n,i)=>i===1?n-guides.crop[0]:i===2?n-guides.crop[1]:n)}
export async function painter(program,image,simple=false){
 const {instance}=await WebAssembly.instantiate(program,{})
 const {memory,__heap_base,setup,view,finish}=instance.exports
 let cursor=Number(__heap_base.value)
 const reserve=n=>{const p=cursor;cursor+=Math.ceil(n/16)*16;return p}
 const heap=()=>{if(cursor>memory.buffer.byteLength)memory.grow(Math.ceil((cursor-memory.buffer.byteLength)/65536))}
 const add=typed=>{
   const i=reserve(typed.byteLength)
   heap()
   new Uint8Array(memory.buffer,i,typed.byteLength).set(new Uint8Array(typed.buffer,typed.byteOffset,typed.byteLength))
   return i
 }
 if(image.w<32||image.h<32||image.w*image.h*4!==image.data.length)throw Error('Incomplete metalwork image')
 const {positions,indices,vertices,groups,faces}=makeRelief({simple})
 const arrays=[add(positions),add(indices),
   add(new Int32Array(groups.flatMap(g=>[g.start,g.count,g.tag,g.material]))),
   add(new Float32Array(keys.flatMap(k=>palette[k].slice(0,6).concat(palette[k][6]||0)))),
   add(image.data)]
 const scratch=reserve(vertices*12),camera=reserve(24*4)
 const checkpoint=cursor
 heap()
 setup(...arrays,image.w,image.h,vertices,groups.length,scratch)
 let last
 function render({state,w,h,draft=false,sequence=0}){
    if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>6200000)
       throw Error('Unsupported detail size')
    const cam=cameraFor(state,w,h),{r,u,d,eye,scale,x,y,ctrl,lens}=cam
    const {select=0,isolate=false,grey=false,lamp=-48,exposure=.96}=state
    const a=lamp*PI/180
    const dir=unit([sin(a)*.84,.57,cos(a)*.84])
    cursor=checkpoint
    const n=w*h,depth=reserve(n*4),info=reserve(n*8),tags=reserve(n),out=reserve(n*4)
    heap()
    const buf=memory.buffer
    new Float32Array(buf,camera,24).set([...eye,...r,...u,...d,scale,x,y,ctrl,...lens,...dir,exposure])
    view(camera,w,h,depth,info,tags,out,select,+isolate,+grey,+draft)
    finish()
    last={w,h,cam,sequence,tags:new Uint8Array(buf,tags,n),depth:new Float32Array(buf,depth,n)}
    return {w,h,frame:cam,data:new Uint8ClampedArray(buf,out,n*4).slice(),faces,vertices,sequence}
 }
 function pick({x,y,sequence,search=4}){
   if(!last||last.sequence!==sequence)return null
   const {w,h,tags}=last
   let best=search*search+.5,id=0
   for(let j=max(0,y-search);j<=min(h-1,y+search);j++)
     for(let i=max(0,x-search);i<=min(w-1,x+search);i++){
       const d=(x-i)**2+(y-j)**2,k=tags[j*w+i]
       if(k&&d<best){best=d;id=k}
     }
   return id?{id,label:labelOf(id)}:null
 }
 return {render,pick,debug:()=>last}
}
