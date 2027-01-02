import {profileStore,section} from './profile.mjs'
import {release,meta,triangles,point,vertex,projectBasis,unproject,cloudStart,keyOf,
 clamp,dot,subtract,sum,shaft} from './geometry.mjs'

// Preserve the mean colour of non-photographic materials like the tour.
const neutral={
 floor:[176,157,121],grain:[140,127,106],wash:[197,165,127],block:[175,155,131],
 wood:[47,28,15],bronzed:[132,84,20],old:[134,117,97],era:[137,104,62],
 metal:[84,73,62],rubble:[176,159,132],marble:[198,178,154],burn:[132,127,115],
 ash:[178,163,143],rock:[131,105,80],pitted:[129,107,85],veneer:[179,121,86]
}
const align=n=>Math.ceil(n/16)*16
export function bounds(pillar,region){
 if(pillar){
   const [x,z,,,top]=release.columns[pillar-1]
   return [x-.72,-.15,z-.72,x+.72,top+.018,z+.72]
 }
 return region==='chapel'?[-7.21,-.7,-7.05,10.88,13.5,6.89]:
        region==='stairs'?[-21.6,-.69,-2.25,-6.87,6.84,2.38]:
        region==='cross'?[6.31,-3.95,-1.96,19.66,5.93,12.58]:
        [-22,-4,-9,20,14,13]
}
export function frameFor(view,w,h){
 const {center,az,tilt,span,pillar=0,region='chapel'}=view
 const box=view.extent?[...view.extent]:bounds(pillar,region)
 if(view.crop)for(let i=0;i<3;i++){
   box[i]=Math.max(box[i],view.crop[i])
   box[i+3]=Math.min(box[i+3],view.crop[i+3])
 }
 return {center,w,h,basis:projectBasis(az,tilt),scale:Math.min(w,h)/span,box}
}
// A mesh mark encodes its point ON the selected triangle with two
// barycentric weights. Save 1 part in a million, even for elongated faces.
export function basisWeights(p,a,b,c){
 const u=subtract(b,a),v=subtract(c,a),d=subtract(p,a)
 const uu=dot(u,u),vv=dot(v,v),uv=dot(u,v),du=dot(u,d),dv=dot(v,d)
 const det=uu*vv-uv*uv
 if(!(det>1e-28))return null
 const t=(du*vv-dv*uv)/det,s=(dv*uu-du*uv)/det
 const i=Math.round(clamp(t,0,1)*1e6)
 return [i,Math.round(clamp(s*1e6,0,1e6-i))]
}
export function tokenOf(point){
 const {kind,ordinal,weights}=point
 return [kind[0]+ordinal.toString(36),...(weights||[]).map(x=>x.toString(36))].join('.')
}
export function readToken(str=''){
 if(!/^[msl][0-9a-z]{1,5}(?:\.[0-9a-z]{1,4}\.[0-9a-z]{1,4})?$/.test(str))return
 const kind={m:'model',s:'stereo',l:'lidar'}[str[0]]
 const [ordinal,...weights]=str.slice(1).split('.').map(x=>parseInt(x,36))
 if(kind==='model'){
   if(ordinal<1||ordinal>release.faces||weights.length!==2||weights[0]+weights[1]>1e6)return
   return {kind,ordinal,weights}
 }
 if(ordinal<meta[kind].count&&!weights.length)return {kind,ordinal}
}
// Allocate permanent geometry, colour atlases and survey packets at the
// bottom of a single arena. Reuse the high end for each frame.
export async function renderer(binary,area){
 // The camera, label and depth buffers use the same format at both
 // sites. Only the source area, survey frame and sample type differ.
 const spec=area?.spec??release
 const {instance}=await WebAssembly.instantiate(binary,{})
 const wasm=instance.exports,mem=wasm.memory
 const profile=area?null:profileStore()
 const groups=[],textures=new Map(),scans=[]
 let free=align(Number(wasm.__heap_base.value)),mask,scratch,largest=0
 const pixels=()=>new Uint8Array(mem.buffer)
 function ensure(limit){
   if(limit>mem.buffer.byteLength)mem.grow(Math.ceil((limit-mem.buffer.byteLength)/65536))
 }
 function store(bytes){
   const p=free
   free=align(p+bytes.byteLength)
   ensure(free)
   pixels().set(new Uint8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength),p)
   return p
 }
 const probe=store(new Float64Array(7)),params=store(new Float32Array(33)),hatching=store(new Float32Array(4*256))
 function map(key,{data,w,h}){
   if(w<2||h<2||data.length!==w*h*4)throw Error('Invalid colour map')
   if(!textures.has(key))textures.set(key,{ptr:store(data),w,h})
 }
 async function mesh(stone,detail,flags){
   if(groups.length)throw Error('Mesh already loaded')
   mask=store(flags)
   for await(const {e,t,packed,index,first,center,support,coarse} of triangles(stone,detail,flags,spec,area?.key)){
     profile?.addGeometry({e,t,packed,index,first,center},flags)
     const vertices=store(packed),indices=store(index.BYTES_PER_ELEMENT===4?index:Uint32Array.from(index))
     const key=keyOf(t),mean=neutral[key]
     const colour=t.rgb.map((x,i)=>t.art?x*1.05:x*232/(mean?.[i]||200))
     const plain=t.rgb.map(x=>234*x)
     const material=store(new Float32Array(15))
     const init=[...center,...e.scale,e.us,...plain,0,0,+!!t.art,t.metal||0,(t.glow||0)*35]
     new Float32Array(mem.buffer,material,15).set(init)
     const low=e.lc?{vertices:store(coarse.packed),indices:store(Uint32Array.from(coarse.index))}:null
     const transform=store(new Float64Array([...center,...e.scale]))
     groups.push({e,vertices,indices,first,center,support,key,colour,material,low,transform,glass:!!t.clear})
     largest=Math.max(largest,e.count)
   }
   scratch=free
   free=align(free+56*largest)
   ensure(free)
 }
 function scan({q,n,k,part,start}){
   if(!scans.some(x=>x.k===k&&x.part===part)){
     profile?.addCloud({q,n,k,start})
     scans.push({p:store(q),n,k,part,start})
   }
 }
 function face(id){
   const g=groups.find(g=>g.first<=id&&id<g.first+g.e.ic/3)
   if(!g)return
   const a=new Uint32Array(mem.buffer,g.indices+12*(id-g.first),3)
   const bytes=new Uint8Array(mem.buffer,g.vertices,16*g.e.count)
   const corners=Array.from(a,i=>vertex(bytes,i,g.center,g.e.scale))
   return {corners,material:g.e.m,part:g.e.part,pillar:pixels()[mask+id-1]}
 }
 function resolve(id,position,weights){
   if(!id)return
   if(id>spec.faces){
     const s=scans.find(s=>id>=s.start&&id<s.start+s.n)
     if(!s)return
     const q=new Int16Array(mem.buffer,s.p,s.n*6)
     if(area)return area.observation(q,s.n,id-s.start,s.part)
     return point(q,s.n,id-s.start,s.k,id-cloudStart[s.k])
   }
   const f=face(id)
   if(!f)return
   const [a,b,c]=f.corners
   weights=weights||basisWeights(position,a,b,c)
   if(!weights)return
   const xyz=sum(sum(a,subtract(b,a),weights[0]/1e6),subtract(c,a),weights[1]/1e6)
   return {kind:'model',ordinal:id,material:f.material,part:f.part,pillar:f.pillar,xyz,weights}
 }
 function closest(sample){
   const answer=new Float64Array(mem.buffer,probe,7)
   const xyz=sample.xyz
   if(!xyz.every(Number.isFinite))throw Error('Bad position')
   // Distance to a set is 1-Lipschitz. The roundoff allowance exceeds
   // the diagonal half-cell plus the archived distance quantisation.
   let max=(sample.mm+2)*.001
   for(let i=0;i<2;i++){
     answer.set([...xyz,max*max,0,0,0])
     for(const g of groups)
       wasm.nearest(probe,g.vertices,g.indices,g.e.ic,g.transform,g.first)
     if(answer[4])break
     max=80
   }
   if(!answer[4])throw Error('No matching model face')
   const a=clamp(Math.round(answer[5]*1e6),0,1e6)
   const b=clamp(Math.round(answer[6]*1e6),0,1e6-a)
   const hit=resolve(answer[4],null,[a,b])
   return {hit,metres:Math.sqrt(answer[3])}
 }
 function restore(str){
   const mark=readToken(str)
   if(mark)return resolve((cloudStart[mark.kind]||0)+mark.ordinal,null,mark.weights)
 }
 function pick(frame,x,y,search=0){
   const {w,h,ids,depth}=frame
   let closest=search*search+1,i=-1
   for(let v=Math.max(0,y-search);v<=Math.min(h-1,y+search);v++)
    for(let u=Math.max(0,x-search);u<=Math.min(w-1,x+search);u++){
     const at=u+v*w,d=(x-u)**2+(y-v)**2
     if(ids[at]&&d<closest){closest=d;i=at}
    }
   if(i<0)return
   return resolve(ids[i],unproject(i%w,Math.floor(i/w),depth[i],frame))
 }

 function intersects(g,{center,basis,scale,w,h}){
   const r=subtract(g.center,center),extent=g.e.scale
   for(let i=0;i<2;i++){
     const direction=basis[i],half=(i?h:w)*.5/scale
     const radius=extent.reduce((d,v,j)=>d+Math.abs(v*direction[j])*32768,0)
     if(Math.abs(dot(direction,r))>radius+half+.002)return false
   }
   return true
 }
 function draw(view,w,h,layer='model',options={}){
   const {draft=false,shadow=draft?0:1280,density=1,points=0,stride=1,full=true}=options
   const {axis=0,side=1,level=0,slab=0,pillar=0,light=0}=view
   if(!(w>0&&h>0&&w*h<=16777216&&shadow>=0&&shadow<=4096))throw Error('Bad image dimensions')
   const frame=frameFor(view,w,h),{center,basis,scale}=frame
   const model=layer==='model'||layer==='ivory'
   const size=model&&!draft?shadow:0
   const px=free,z=px+4*w*h,ids=z+4*w*h,shade=ids+4*w*h
   ensure(shade+size*size*4)
   const sun=sum(sum(basis[2],basis[0],light===1?1.8:-.82),basis[1],light===2?-.66:1.34)
   if(Math.hypot(sun[0],sun[2])<.01)sun[2]=.1
   const extent=Math.min(48,Math.max(.32,Math.max(w,h)*1.26/scale))
   const paramsArray=new Float32Array(mem.buffer,params,33)
   paramsArray.set([scale,...center,...basis.flat(),...sun,...(pillar&&model?bounds(0,'all'):frame.box),
     ...center,extent,axis,side,level,slab,layer==='ivory'?2:1,pillar,+!!(axis&&view.mark)])
   wasm.begin(px,z,ids,scratch||0,shade,w,h,size,params)
   if(model){
     for(let pass=size?1:0;pass>=0;pass--)for(const g of groups){
       if(g.glass||pillar&&!g.support)continue
       if(!pass&&!intersects(g,frame))continue
       const tex=textures.get(g.key)
       if(!pass&&tex)new Float32Array(mem.buffer,g.material+28,5).set([...g.colour,tex.w,tex.h])
       const low=!pillar&&draft&&g.low
       if(low)wasm.group(low.vertices,g.e.initial,low.indices,g.e.lc,g.material,tex?.ptr||0,0,g.first,0)
       else wasm.group(g.vertices,g.e.count,g.indices,g.e.ic,g.material,tex?.ptr||0,pass,g.first,mask+g.first-1)
     }
     if(!draft)wasm.finish()
     if(profile&&axis===2&&!slab&&!view.crop)for(let n=0;n<4;n++){
       if(pillar&&pillar!==n+1)continue
       if(level<release.flanks[n][0]+.054||level>release.columns[n][3]-.054)continue
       const edges=section(profile.pillars[n].polygons,level)
       if(edges.length>256)throw Error('Unexpected shaft section')
       const [x,z]=shaft(n,level)
       new Float32Array(mem.buffer,hatching,edges.length*4).set(edges.flatMap(({a,b})=>[a[0],a[2],b[0],b[2]]))
       wasm.hatch(hatching,edges.length,x,level,z)
     }
   }else{
     const sets=scans.filter(s=>s.k===layer&&(full||s.part==='preview'))
     const detailed=sets.length===2
     const radius=options.radius??clamp(density*(.61+scale*(detailed?.009:.021))*Math.sqrt(stride),.85,draft?3.5:5.95)
     for(const s of sets)wasm.samples(s.p,s.n,s.start,points,radius,stride)
     frame.samples=sets.reduce((n,s)=>n+Math.ceil(s.n/stride),0)
   }
   if(draft)return {...frame,layer,draft,data:new Uint8ClampedArray(mem.buffer,px,4*w*h).slice()}
   return {...frame,layer,
     data:new Uint8ClampedArray(mem.buffer,px,4*w*h).slice(),
     depth:new Float32Array(mem.buffer,z,w*h).slice(),
     ids:new Int32Array(mem.buffer,ids,w*h).slice()}
 }
 return {profile,map,mesh,scan,face,closest,draw,resolve,pick,restore,bytes:()=>free}
}
