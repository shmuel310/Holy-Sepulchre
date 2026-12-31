// Select a scene for the path renderer. Do this in the worker, where the
// Three.js scene used for the walk cannot be changed by a late streaming job.
// Geometry stays in the model's coordinate system. Visibility is not just
// frustum culling. Off-camera surfaces still cast shadows and reflections.
import * as THREE from 'three'
import {firstLevel, fineLevel, ready, openMesh} from '../mesh.mjs'

export function frameCamera(spec,aspect){
 const cam=new THREE.PerspectiveCamera(spec.fov,aspect,spec.near||.045,spec.far||710)
 const [ox,oy]=spec.offset||[0,0]
 if(ox||oy)cam.setViewOffset(aspect,1,ox*aspect*.5,-oy*.5,aspect,1)
 cam.position.fromArray(spec.eye)
 cam.quaternion.fromArray(spec.quat)
 cam.updateMatrixWorld(true)
 return cam
}
export function regionMask(entry,mask,index){
 if(mask<0)return index
 const v=entry.vis
 let n=0
 for(let j=0;j<v.length;j+=2)if(v[j]&mask)n+=v[j+1]
 if(n===index.length)return index
 const a=new index.constructor(n)
 for(let i=0,j=0,k=0;i<v.length;i+=2){
  const count=v[i+1]
  if(v[i]&mask){a.set(index.subarray(j,j+count),k);k+=count}
  j+=count
 }
 return a
}
const {min,max,abs,ceil,sqrt,floor,log2}=Math
// Consider a single detail packet when it materially improves the camera's
// nearest visible field. Keep detail groups complete at shared boundaries.
export async function nearby(model,cam,spec,budget,asset,limits={}){
 if(!limits.extra||spec.cut<100&&!spec.onlyShrine)return new Map()
 const clip=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const zones=new Map(),items=[]
 const center=new THREE.Vector3(),point=new THREE.Vector3(),dir=cam.getWorldDirection(new THREE.Vector3())
 const radius=spec.walk?6.9:spec.onlyShrine?19.5:16
 for(const entry of model.details){
   if(entry.part==='context'||!keepRegion(entry,spec)||entry.ic===0||entry.ic===entry.lc)continue
   const box=new THREE.Box3(new THREE.Vector3(...entry.lo),new THREE.Vector3(...entry.hi))
   if(!clip.intersectsBox(box))continue
   const dist=box.distanceToPoint(cam.position)
   if(dist>radius)continue
   const material=model.textures[entry.m]
   box.getCenter(center)
   const distance=cam.position.distanceTo(center),span=box.getSize(point).length()
   const alignment=clamp(center.sub(cam.position).normalize().dot(dir))
   const size=span/(.185+distance)
   const cost=max(0,(entry.ic-entry.lc)/3)
   if(cost>limits.extra*.88)continue
   let score=(.35+.65*alignment)*min(2.25,size)/(1+.36*dist+.069*distance)
   if(material.relief||material.art||material.metal>.41)score*=1.64
   score/=1+.00156*sqrt(cost)+.031*span
   if(!zones.has(entry.packet))zones.set(entry.packet,0)
   zones.set(entry.packet,zones.get(entry.packet)+score*min(1,entry.ic/540))
   items.push({entry,cost,score})
 }
 const picked=[...zones].sort((a,b)=>b[1]-a[1]).slice(0,limits.packets||1).map(p=>p[0])
 const chunks=new Map()
 for(const id of picked)try{
    chunks.set(id,await asset('data/zones/'+id+'.bin'))
 }catch{}
 let used=0,detail=new Map()
 for(const {entry,cost} of items.sort((a,b)=>b.score-a.score)){
    if(!chunks.has(entry.packet)||cost+used>limits.extra)continue
    used+=cost
    detail.set(entry,chunks.get(entry.packet))
 }
 return detail
}
const clamp=v=>max(0,min(1,v))
export function keepRegion({lo,hi,area,part,packet},spec){
 const {cut=200,crossCut=200,region,onlyShrine,cleared,context=true,eye}=spec
 if(cleared&&part==='portable'||lo[1]>cut||lo[2]>crossCut)return false
 if(onlyShrine&&((area!=='chamber'&&area!=='edicule')||part==='apron'))return false
 if(cut<-.5&&area!=='helena'&&area!=='vartan'&&area!=='east')return false
 if(part==='context'&&(!context||cut<100))return false
 if(area==='redeemer'&&Math.hypot(eye[0]-68.711,eye[2]-82.08)<20.5)return false
 if(!spec.walk&&cut>=100&&Math.hypot(eye[0]-14,eye[1]-8,eye[2]-6)>40&&
   (['furnish','portable','apron','packing'].includes(part)||area==='helena'||area==='vartan'))return false
 if(spec.walk&&region===13&&((part==='furnish'&&area!=='passage')||part==='packing'||part==='apron'||part==='portable'||hi[1]<3.125&&area!=='helena'&&area!=='vartan'))return false
 if(spec.walk&&eye[0]>54.41&&region!==13&&!['helena','vartan','east','cloister'].includes(area))return false
 if(spec.walk&&eye[0]<28&&['helena','vartan','cloister'].includes(area))return false
 if(spec.walk&&part==='context'&&((region===18&&eye[0]<10.5)||eye[2]<18&&region!==13||area==='skyline'||area==='saviour'))return false
 return true
}
export function unpack(entry,packed){
 const s=new Int16Array(packed.buffer,packed.byteOffset,packed.length/2),n=packed.length/16
 const pos=new Float32Array(n*3),norm=new Float32Array(n*3),uv=new Float32Array(n*2),rgba=packed
 const {center:c,scale:r,us}=entry
 for(let i=0;i<n;i++){
  const j=i*3,b=i*8
  pos[j]=c[0]+r[0]*s[b];pos[j+1]=c[1]+r[1]*s[b+1];pos[j+2]=c[2]+r[2]*s[b+2]
  let x=packed[b*2+6]/127-1,y=packed[b*2+7]/127-1,z=1-abs(x)-abs(y)
  if(z<0){let f=x;x=(1-abs(y))*(x<0?-1:1);y=(1-abs(f))*(y<0?-1:1)}
  let inv=1/sqrt(x*x+y*y+z*z)
  norm[j]=x*inv;norm[j+1]=y*inv;norm[j+2]=z*inv
  uv[i*2]=s[b+4]/us;uv[i*2+1]=s[b+5]/us
 }
 return {pos,norm,uv,rgba}
}
// The depth pass sorts whole adjacent runs. Never simplify by moving a
// vertex or dropping one triangle of a shared edge in isolation.
function measure(cam,spec,budget){
 const {eye,cut=200,crossCut=200}=spec
 const h=min(620,max(256,Math.round(sqrt(budget)*.93))),w=ceil(h*cam.aspect)
 const depth=new Float32Array(w*h),patch=new Uint32Array(w*h)
 const near=cam.near
 const m=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
 let blocks=[null],entries=[]
 const clip=(i,x,y,z,q)=>x*m[i]+y*m[i+4]+z*m[i+8]+q*m[i+12]
 const slab=spec.cut<100||budget<=125000||!spec.walk&&budget<189000?8:16
 function scan(item){
  const {index,pos,glass}=item
  const n=index.length,count=pos.length/3
  const px=new Float32Array(count),py=new Float32Array(count),pz=new Float32Array(count)
  const out=new Uint8Array(count)
  for(let k=0,j=0;k<count;k++,j+=3){
   const x=pos[j],y=pos[j+1],z=pos[j+2]
   const a=clip(0,x,y,z,1),b=clip(1,x,y,z,1),d=clip(3,x,y,z,1)
   out[k]=(d<near?1:0)|(a< -d*1.04?2:0)|(a>d*1.04?4:0)|(b< -d*1.04?8:0)|(b>d*1.04?16:0)|(y>cut?32:0)|(z>crossCut?64:0)
   const inv=1/max(near,d)
   px[k]=(1+a*inv)*.5*w-.5;py[k]=(1-b*inv)*.5*h-.5;pz[k]=inv
  }
  let block
  for(let j=0;j<n;j+=3){
   if(j%(3*slab)===0){
    block={item,id:blocks.length,first:j,last:min(n,j+slab*3),f:0,area:0,near:0,world:0,range:Infinity,coverage:0,clipped:0}
    blocks.push(block)
   }
   const a=index[j],b=index[j+1],c=index[j+2],na=3*a,nb=3*b,nc=3*c
   const flags=out[a]&out[b]&out[c]
   if(flags&96){block.clipped++;continue}
   const ux=pos[nb]-pos[na],uy=pos[nb+1]-pos[na+1],uz=pos[nb+2]-pos[na+2]
   const vx=pos[nc]-pos[na],vy=pos[nc+1]-pos[na+1],vz=pos[nc+2]-pos[na+2]
   const k0=uy*vz-uz*vy,k1=uz*vx-ux*vz,k2=ux*vy-uy*vx
   block.world+=sqrt(k0*k0+k1*k1+k2*k2)
   const rx=pos[na]-eye[0],ry=pos[na+1]-eye[1],rz=pos[na+2]-eye[2]
   block.range=min(block.range,rx*rx+ry*ry+rz*rz)
   if(flags)continue
   ++block.f
   if((out[a]|out[b]|out[c])&1){block.near++;continue}
   const X=px[a],Y=py[a],B=px[b],D=py[b],C=px[c],E=py[c]
   const left=max(0,ceil(min(X,B,C))),right=min(w-1,floor(max(X,B,C)))
   const top=max(0,ceil(min(Y,D,E))),bottom=min(h-1,floor(max(Y,D,E)))
   const signed=(B-X)*(E-Y)-(D-Y)*(C-X)
   block.area+=min(abs(signed),w*h)
   if(left>right||top>bottom||abs(signed)<1e-6)continue
   const bX=(E-Y)/signed,bY=(X-C)/signed,cX=(Y-D)/signed,cY=(B-X)/signed
   const z0=pz[a],z1=pz[b]-z0,z2=pz[c]-z0
   if(glass){block.near++;continue}
   // Surfaces crossing the cut must not hide a room exposed by it.
   if((out[a]|out[b]|out[c])&96){block.near++;continue}
   for(let y=top;y<=bottom;y++){
     let u=(left-X)*bX+(y-Y)*bY,v=(left-X)*cX+(y-Y)*cY
     for(let x=left,k=w*y+left;x<=right;x++,k++,u+=bX,v+=cX){
       if(u<0||v<0||u+v>1)continue
       const z=z0+u*z1+v*z2
       if(z>depth[k]){depth[k]=z;patch[k]=block.id}
     }
   }
  }
  entries.push(item)
 }
 function finish(){
  for(const id of patch)if(id)blocks[id].coverage++
  let seen=0,shown=0,faces=0,total=0
  for(let i=1;i<blocks.length;i++){
    const b=blocks[i],size=(b.last-b.first)/3
    if(b.clipped===size){b.score=-Infinity;continue}
    total+=size
    // Weight visible pixels first. Keep glazing, the silhouettes of small
    // objects and large off-screen occluders next. Reject distant clutter.
    const d2=max(b.range,.015)
    const angular=min(10,b.world/d2),projected=log2(1+b.area/size)
    if(b.coverage){
     seen+=b.coverage
     b.score=150+log2(1+b.coverage)*12+min(4,projected)
    }else if(b.near)b.score=122+min(20,log2(1+b.world))
    else b.score=(b.f?31:0)+min(28,projected*1.9)+log2(1+angular*256)*3.1+min(20,log2(1+b.world)*2.9)+6/(1+d2)
  }
  blocks.shift()
  blocks.sort((a,b)=>b.score-a.score)
  for(const b of blocks){
   if(!Number.isFinite(b.score))break
   const size=(b.last-b.first)/3
   if(faces+size>budget)continue
   if(!b.item.take)b.item.take=[]
   b.item.take.push(b)
   faces+=size;shown+=b.coverage
  }
  const selected=entries.filter(e=>e.take)
  for(const it of selected){
    it.weight=it.take.reduce((s,b)=>s+b.coverage,0)
    it.take.sort((a,b)=>a.first-b.first)
  }
  return {selected,faces,total,seen,shown,width:w,height:h}
 }
 return {scan,finish}
}
export async function choose(data,cam,spec,budget,loadFine=null){
 await ready
 const model=openMesh(data)
 const mask=spec.region>=0?1<<spec.region:-1
 const meter=measure(cam,spec,budget)
 const eye=cam.position
 const detail=loadFine?await loadFine(model,cam,spec,budget):new Map()
 let inputs=0
 for(const entry of model.details){
   if(!keepRegion(entry,spec))continue
   let fine=detail.get(entry)
   if(!entry.lc&&!fine)continue
   const bb=new THREE.Box3(new THREE.Vector3(...entry.lo),new THREE.Vector3(...entry.hi))
   const d=bb.distanceToPoint(eye)
   const guard=entry.part!=='context'&&d<(spec.walk?10.3:23)&&entry.part!=='portable'
   if(d>92&&spec.walk&&spec.region!==13&&entry.part!=='context')continue
   const coarse=firstLevel(entry,model.body)
   const level=fine?fineLevel(entry,fine,coarse.packed):coarse
   let index=fine||guard?level.index:regionMask(entry,mask,level.index)
   if(!index.length)continue
   const mat=model.textures[entry.m]
   const item={entry,index,mat,glass:mat.clear||mat.plant,detail:!!fine,...unpack(entry,level.packed)}
   inputs+=index.length/3
   meter.scan(item)
 }
 const stats=meter.finish()
 return {...stats,inputs,model}
}
