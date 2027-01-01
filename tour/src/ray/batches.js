// Memory-bounded surface selection for the single-threaded renderer.
// The same depth pass and scoring as choose.js, retaining no vertex
// arrays across batches. Revisit only selected index ranges after sorting.
import * as THREE from 'three'
import {MeshoptDecoder as D} from 'meshoptimizer'
import {ready,openMesh,firstLevel,fineLevel} from '../mesh.mjs'
import {keepRegion,regionMask,unpack} from './choose.js'
const {min,max,abs,ceil,sqrt,floor,log2}=Math

function buffers(list,slab){
 let limit=0,indices=0,count=0,stride=2
 for(const {entry:e,high} of list){
   const n=high?e.count:e.initial
   const m=high?e.ic:e.lc
   limit+=ceil(m/(3*slab))
   count=max(count,n)
   indices=max(indices,m)
   if(n>65534)stride=4
 }
 const ib=new ArrayBuffer(stride*indices)
 return {
   px:new Float32Array(count),py:new Float32Array(count),pz:new Float32Array(count),
   flags:new Uint8Array(count),pos:new Float32Array(3*count),
   packed:new Uint8Array(count*16),ib,limit:limit+1
 }
}
function decode(work,item,model,mask,detail){
 const {entry:e,guard,high}=item
 const {initial,start,split,end,lc}=e
 if(high){
   const layer=firstLevel(e,model.body)
   return fineLevel(e,detail.get(e),layer.packed)
 }
 const packed=work.packed.subarray(0,initial*16)
 D.decodeVertexBuffer(packed,initial,16,model.body.subarray(start,split))
 const index=initial>65534?new Uint32Array(work.ib,0,lc):new Uint16Array(work.ib,0,lc)
 D.decodeIndexBuffer(new Uint8Array(work.ib,0,index.byteLength),lc,index.BYTES_PER_ELEMENT,model.body.subarray(split,end))
 return {index:guard?index:regionMask(e,mask,index),packed}
}
function depthSelection(items,cam,spec,budget,model,detail,slab,work){
 const {eye,cut=200,crossCut=200}=spec
 const h=min(620,max(256,Math.round(sqrt(budget)*.93))),w=ceil(h*cam.aspect)
 const depth=new Float32Array(w*h),patch=new Uint32Array(w*h)
 const near=cam.near
 const m=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
 const clip=(i,x,y,z,q)=>x*m[i]+y*m[i+4]+z*m[i+8]+q*m[i+12]
 const {limit,pos,px,py,pz,flags:out}=work
 const owner=new Uint16Array(limit),first=new Uint32Array(limit),size=new Uint8Array(limit)
 const coverage=new Uint32Array(limit),scores=new Float64Array(limit),projected=new Float64Array(limit)
 const ids=new Uint32Array(limit)
 const mask=spec.region>=0?1<<spec.region:-1
 let next=0,inputs=0,seen=0,shown=0,faces=0,total=0
 for(let k=0;k<items.length;k++){
  const item=items[k]
  const {mat,entry}=item
  const glass=mat.clear||mat.plant
  const {index,packed}=decode(work,item,model,mask,detail)
  if(!index.length)continue
  const {center:c,scale:r}=entry
  const data=new Int16Array(packed.buffer,packed.byteOffset,packed.length/2)
  const n=index.length,count=packed.length/16
  inputs+=n/3
  for(let i=0,j=0;i<count;i++,j+=3){
   const b=i*8
   pos[j]=c[0]+r[0]*data[b];pos[j+1]=c[1]+r[1]*data[b+1];pos[j+2]=c[2]+r[2]*data[b+2]
   const x=pos[j],y=pos[j+1],z=pos[j+2]
   const a=clip(0,x,y,z,1),p=clip(1,x,y,z,1),d=clip(3,x,y,z,1)
   out[i]=(d<near?1:0)|(a< -d*1.04?2:0)|(a>d*1.04?4:0)|(p< -d*1.04?8:0)|(p>d*1.04?16:0)|(y>cut?32:0)|(z>crossCut?64:0)
   const inv=1/max(near,d)
   px[i]=(1+a*inv)*.5*w-.5;py[i]=(1-p*inv)*.5*h-.5;pz[i]=inv
  }
  for(let start=0;start<n;start+=3*slab){
   const end=min(start+3*slab,n),id=next+1
   let range=Infinity,world=0,f=0,area=0,touch=0,clipped=0
   for(let j=start;j<end;j+=3){
    const a=index[j],b=index[j+1],c=index[j+2],na=3*a,nb=3*b,nc=3*c
    const flags=out[a]&out[b]&out[c]
    if(flags&96){clipped++;continue}
    const ux=pos[nb]-pos[na],uy=pos[nb+1]-pos[na+1],uz=pos[nb+2]-pos[na+2]
    const vx=pos[nc]-pos[na],vy=pos[nc+1]-pos[na+1],vz=pos[nc+2]-pos[na+2]
    const k0=uy*vz-uz*vy,k1=uz*vx-ux*vz,k2=ux*vy-uy*vx
    world+=sqrt(k0*k0+k1*k1+k2*k2)
    const rx=pos[na]-eye[0],ry=pos[na+1]-eye[1],rz=pos[na+2]-eye[2]
    range=min(range,rx*rx+ry*ry+rz*rz)
    if(flags)continue
    ++f
    if((out[a]|out[b]|out[c])&1){touch++;continue}
    const X=px[a],Y=py[a],B=px[b],D=py[b],C=px[c],E=py[c]
    const left=max(0,ceil(min(X,B,C))),right=min(w-1,floor(max(X,B,C)))
    const top=max(0,ceil(min(Y,D,E))),bottom=min(h-1,floor(max(Y,D,E)))
    const signed=(B-X)*(E-Y)-(D-Y)*(C-X)
    area+=min(abs(signed),w*h)
    if(left>right||top>bottom||abs(signed)<1e-6)continue
    const bX=(E-Y)/signed,bY=(X-C)/signed,cX=(Y-D)/signed,cY=(B-X)/signed
    const z0=pz[a],z1=pz[b]-z0,z2=pz[c]-z0
    if(glass){touch++;continue}
    // Surfaces crossing the cut must not hide a room exposed by it.
    if((out[a]|out[b]|out[c])&96){touch++;continue}
    for(let y=top;y<=bottom;y++){
      let u=(left-X)*bX+(y-Y)*bY,v=(left-X)*cX+(y-Y)*cY
      for(let x=left,k=w*y+left;x<=right;x++,k++,u+=bX,v+=cX){
        if(u<0||v<0||u+v>1)continue
        const z=z0+u*z1+v*z2
        if(z>depth[k]){depth[k]=z;patch[k]=id}
      }
    }
   }
   const len=(end-start)/3
   if(clipped===len)continue
   total+=len
   ids[next++]=id
   owner[id]=k;first[id]=start;size[id]=len
   const d2=max(range,.015)
   const angular=min(10,world/d2),q=log2(1+area/len)
   projected[id]=min(4,q)
   scores[id]=touch?122+min(20,log2(1+world)):(f?31:0)+min(28,q*1.9)+log2(1+angular*256)*3.1+min(20,log2(1+world)*2.9)+6/(1+d2)
  }
 }
 if(next>=limit)throw Error('Triangle run table overflow')
 for(const id of patch)if(id)coverage[id]++
 for(let id=1;id<=next;id++)if(coverage[id]){
   seen+=coverage[id]
   scores[id]=150+log2(1+coverage[id])*12+projected[id]
 }
 const sorted=ids.subarray(0,next)
 sorted.sort((a,b)=>scores[b]-scores[a])
 for(const id of sorted){
   if(faces+size[id]>budget)continue
   const item=items[owner[id]]
   if(!item.take)item.take=[]
   item.take.push({first:first[id],last:first[id]+size[id]*3})
   item.weight+=coverage[id]
   faces+=size[id]
   shown+=coverage[id]
 }
 const selected=items.filter(it=>it.take)
 for(const it of selected)it.take.sort((a,b)=>a.first-b.first)
 return {selected,inputs,faces,total,seen,shown,width:w,height:h}
}

// Retain just the vertices and light samples referenced by selected runs.
// Preserve triangle order and corner identity for the shared BVH builder.
function retain(item,work,model,mask,detail,light,seen){
 const {index,packed}=decode(work,item,model,mask,detail)
 const {entry:e,high}=item
 const n=packed.length/16
 seen.fill(0,0,n)
 const len=item.take.reduce((n,v)=>n+v.last-v.first,0)
 const compact=new Uint32Array(len)
 let vertices=0,j=0
 for(const {first,last}of item.take)for(let i=first;i<last;i++){
   const k=index[i]
   if(!seen[k])seen[k]=++vertices
   compact[j++]=seen[k]-1
 }
 const v=new Uint8Array(vertices*16),a=new Uint32Array(v.buffer)
 const src=new Uint32Array(packed.buffer,packed.byteOffset,n*4)
 const fields=new Uint8Array(vertices),pools=item.pool?new Uint8Array(2*vertices):null
 for(let k=0;k<n;k++){
   if(!seen[k])continue
   const b=seen[k]-1
   for(let i=0;i<4;i++)a[b*4+i]=src[k*4+i]
   fields[b]=light[item.off+k]
   if(pools){
    pools[2*b]=light[item.pool+2*k];pools[2*b+1]=light[item.pool+2*k+1]
   }
 }
 item.index=compact
 item.take=[{first:0,last:len}]
 item.fields=fields;item.pools=pools;item.detail=high
 Object.assign(item,unpack(e,v))
}
export async function selectBatches(data,cam,spec,budget,loadFine,readLight){
 await ready
 const model=openMesh(data)
 const mask=spec.region>=0?1<<spec.region:-1
 const eye=cam.position
 const detail=loadFine?await loadFine(model,cam,spec,budget):new Map()
 const items=[]
 for(const entry of model.details){
   if(!keepRegion(entry,spec))continue
   const high=detail.has(entry)
   if(!entry.lc&&!high)continue
   const bb=new THREE.Box3(new THREE.Vector3(...entry.lo),new THREE.Vector3(...entry.hi))
   const d=bb.distanceToPoint(eye)
   const guard=entry.part!=='context'&&d<(spec.walk?10.3:23)&&entry.part!=='portable'
   if(d>92&&spec.walk&&spec.region!==13&&entry.part!=='context')continue
   items.push({entry,high,guard,mat:model.textures[entry.m],weight:0})
 }
 const slab=spec.cut<100||budget<=125000||!spec.walk&&budget<189000?8:16
 const work=buffers(items,slab)
 const stats=depthSelection(items,cam,spec,budget,model,detail,slab,work)
 if(!readLight)return stats
 const light=await readLight()
 if(new DataView(light.buffer,light.byteOffset,4).getUint32(0)!==0x564c5432)throw Error('Light header')
 const entries=new Map(stats.selected.map(it=>[it.entry,it]))
 let off=4
 for(const e of model.details){
   const {initial,count}=e,it=entries.get(e)
   const extra=light[off++],k=it?.high&&count!==initial?initial:0,step=initial+(count!==initial?count:0)
   if(it){it.off=off+k;it.pool=extra?off+step+2*k:0}
   off+=step*(extra?3:1)
 }
 if(off!==light.length)throw Error('Light order')
 const seen=new Uint32Array(work.px.length)
 for(const it of stats.selected)retain(it,work,model,mask,detail,light,seen)
 model.body=null
 return {...stats,model}
}

// The high-detail renderer shares the mesh decoder and light sample layout.
export {buffers,decode,retain}
