// Visibility-guided selection for a deliberate still. Estimate which rooms
// cover the film before loading their full indices, then resolve the small
// visible runs. Neither pass mutates the scene used for touring.
import * as THREE from 'three'
import {ready,openMesh} from '../mesh.mjs'
import {buffers,decode,retain} from './batches.js'
import {keepRegion} from './choose.js'
import dimensions from '../mapSizes.json' with {type:'json'}
const {min,max,abs,ceil,sqrt,floor,log2,pow}=Math

// The tour uses 200 for an inactive section plane. Some of the surrounding
// roofs lie beyond z=200. Treat these consistently with surfaceGeometry().
function planes(spec){
 return {...spec,cut:spec.cut<100?spec.cut:Infinity,crossCut:spec.crossCut<100?spec.crossCut:Infinity}
}
function inView(entry,spec){
 if(spec.context!==false&&!spec.onlyShrine&&spec.walk&&spec.region===13&&entry.part==='context'&&
    entry.area==='skyline'&&spec.cut===Infinity&&spec.crossCut===Infinity&&entry.hi[1]>=3.125)return true
 return keepRegion(entry,spec)
}
function candidates(model,cam,spec,detail){
 const items=[]
 const box=new THREE.Box3()
 for(const entry of model.details){
   if(!inView(entry,spec))continue
   const high=detail.has(entry)
   if(!entry.lc&&!high)continue
   box.min.fromArray(entry.lo)
   box.max.fromArray(entry.hi)
   const d=box.distanceToPoint(cam.position)
   // Aerial sight lines can cross many rooms. Keep the distant roof faces.
   const guard=!spec.walk||entry.part!=='context'&&d<10.3&&entry.part!=='portable'
   if(d>92&&spec.walk&&spec.region!==13&&entry.part!=='context')continue
   items.push({entry,high,guard,mat:model.textures[entry.m],weight:0})
 }
 return items
}

function depthSelection(items,cam,spec,budget,model,detail,slab,work,estimate=false){
 const {eye,cut,crossCut}=spec
 const h=!estimate?min(1180,max(500,Math.round(sqrt(budget)*1.55))):min(460,max(256,Math.round(sqrt(budget)*.82))),w=ceil(h*cam.aspect)
 const depth=new Float32Array(w*h),patch=new Uint32Array(w*h)
 // For each winning sample, estimate the long side needed to display
 // one texel per screen pixel here. UV coordinates are per corner and
 // can come from just one small region of a large photographic atlas.
 const density=estimate?null:new Float32Array(w*h)
 const near=cam.near
 const m=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
 const clip=(i,x,y,z,q)=>x*m[i]+y*m[i+4]+z*m[i+8]+q*m[i+12]
 const {limit,pos,px,py,pz,flags:out}=work
 // During the low-resolution pass the surface ID is sufficient. Only
 // allocate per-run arrays when we know which full indices are available.
 const slots=estimate?0:limit
 const owner=new Uint16Array(slots),first=new Uint32Array(slots),size=new Uint8Array(slots)
 const coverage=new Uint32Array(slots),scores=new Float64Array(slots),projected=new Float64Array(slots)
 const ids=new Uint32Array(slots)
 const mask=spec.region>=0?1<<spec.region:-1
 let next=0,inputs=0,seen=0,shown=0,faces=0,total=0
 for(let k=0;k<items.length;k++){
  const item=items[k]
  const {mat,entry}=item
  const glass=mat.clear||mat.plant
  const extent=dimensions[mat.chart||mat.texture]
  const long=extent?max(...extent):0
  const format=!estimate&&long>256&&!glass?long**2/(extent[0]*extent[1])*entry.us**2:0
  if(estimate&&glass)continue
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
   const end=min(start+3*slab,n),id=estimate?k+1:next+1
   let range=Infinity,world=0,f=0,area=0,touch=0,clipped=0
   for(let j=start;j<end;j+=3){
    const a=index[j],b=index[j+1],c=index[j+2],na=3*a,nb=3*b,nc=3*c
    const flags=out[a]&out[b]&out[c]
    if(flags&96){clipped++;continue}
    if(!estimate){
     const ux=pos[nb]-pos[na],uy=pos[nb+1]-pos[na+1],uz=pos[nb+2]-pos[na+2]
     const vx=pos[nc]-pos[na],vy=pos[nc+1]-pos[na+1],vz=pos[nc+2]-pos[na+2]
     const k0=uy*vz-uz*vy,k1=uz*vx-ux*vz,k2=ux*vy-uy*vx
     world+=sqrt(k0*k0+k1*k1+k2*k2)
     const rx=pos[na]-eye[0],ry=pos[na+1]-eye[1],rz=pos[na+2]-eye[2]
     range=min(range,rx*rx+ry*ry+rz*rz)
    }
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
    let factor=0
    if(format){
      const i=a*8+4,j=b*8+4,k=c*8+4
      const areaUV=abs((data[j]-data[i])*(data[k+1]-data[i+1])-(data[k]-data[i])*(data[j+1]-data[i+1]))
      // Divide by the three vertex inverse depths here. Multiplication
      // by the local inverse depth cubed corrects the perspective scale.
      if(areaUV>0)factor=abs(signed)*format/(areaUV*z0*pz[b]*pz[c])
    }
    for(let y=top;y<=bottom;y++){
      let u=(left-X)*bX+(y-Y)*bY,v=(left-X)*cX+(y-Y)*cY
      for(let x=left,k=w*y+left;x<=right;x++,k++,u+=bX,v+=cX){
        if(u<0||v<0||u+v>1)continue
        const z=z0+u*z1+v*z2
        if(z>depth[k]){
          depth[k]=z;patch[k]=id
          if(density)density[k]=factor*z*z*z
        }
      }
    }
   }
   if(estimate)continue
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
 if(estimate){
   const counts=new Uint32Array(items.length+1)
   for(const id of patch)counts[id]++
   const weights=new Map()
   for(let i=0;i<items.length;i++)if(counts[i+1])weights.set(items[i].entry,counts[i+1])
   return {weights,width:w,height:h}
 }
 for(const id of patch)if(id)coverage[id]++
 for(let id=1;id<=next;id++)if(coverage[id]){
   seen+=coverage[id]
   scores[id]=150+log2(1+coverage[id])*12+projected[id]
 }
 // A coarse test can miss slivers entirely between depth samples. Favour
 // adjacent visible runs in the same group when there is remaining budget.
 for(let i=1;i<=next;i++){
   if(coverage[i]||scores[i]<31||scores[i]>=120)continue
   const group=owner[i]
   let related=0
   for(const s of [-1,1]){
     let link=0
     for(let j=1;j<=3;j++){
       const off=i+s*j
       if(off<=0||off>next||owner[off]!==group)break
       if(coverage[off]){link=(1+min(5,log2(1+coverage[off]))*.36)/j;break}
     }
     related+=link
   }
   if(related>0)scores[i]=max(scores[i],79+5.6*related+projected[i]+min(7,scores[i]*.06))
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
   scores[id]=-1
 }
 const selected=items.filter(it=>it.take)
 for(const it of selected){
   it.take.sort((a,b)=>a.first-b.first)
   it.density=new Uint32Array(17)
 }
 // Two bins per doubling in linear resolution. The centre of bin eight
 // represents a 1024 px texture in the selection raster.
 for(let i=0;i<patch.length;i++){
   const id=patch[i]
   if(!id||scores[id]!==-1)continue
   const s=density[i]
   const bin=s>0?min(16,max(0,Math.round(log2(s))-12)):0
   items[owner[id]].density[bin]++
 }
 return {selected,inputs,faces,total,seen,shown,width:w,height:h}
}

// Count only the pixels on the first opaque surface. Close geometry hidden
// behind a wall must not consume an entire detail download. Leave a small
// allowance for lamps, carved mouldings and other subpixel silhouettes.
export async function nearby(model,cam,input,budget,asset,limits={}){
 const spec=planes(input)
 const {packets=1}=limits
 // This is a limit on decoded candidates, not the exported triangle count.
 const extra=limits.extra?min(3050000,max(1050000,limits.extra*6.35)):0
 if(!extra||spec.cut<100&&!spec.onlyShrine)return new Map()
 const empty=new Map(),coarse=candidates(model,cam,spec,empty)
 const {width,height,weights}=depthSelection(coarse,cam,spec,min(budget,165000),model,empty,16,buffers(coarse,16),true)
 const clip=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const zones=new Map(),items=[]
 const radius=spec.walk?10:spec.onlyShrine?23:125
 const count=width*height
 for(const entry of model.details){
   if(!inView(entry,spec)||entry.ic===0||entry.ic===entry.lc)continue
   const box=new THREE.Box3(new THREE.Vector3(...entry.lo),new THREE.Vector3(...entry.hi))
   if(!clip.intersectsBox(box))continue
   const dist=box.distanceToPoint(cam.position)
   const seen=weights.get(entry)||0
   if(!seen&&dist>radius)continue
   if(!seen&&entry.lc>0&&dist>12)continue
   const material=model.textures[entry.m]
   const cost=max(0,(entry.ic-entry.lc)/3)
   if(cost>extra)continue
   const size=sqrt(min(1e5,entry.ic/3))
   const reduction=entry.lc?min(5,log2(entry.ic/entry.lc+1)):4
   let quality=min(2.3,.7+.019*size)*(.69+.2*reduction)
   if(material.relief||material.art||material.metal>.41)quality*=1.13
   const weight=seen*120000/count
   let score=quality*pow(1+weight,.69)/pow(1+cost/3300,.43)
   if(!seen)score*=min(1,.09+1.3/(1+dist))
   const zone=entry.packet
   const factor=seen?pow(weight,.64)*quality:0
   zones.set(zone,(zones.get(zone)||0)+factor)
   items.push({entry,cost,score})
 }
 // The first two or three zones are the normal allowance. Small adjoining
 // packets can fit within the same memory as a pair of large zones. Count
 // decoded bytes, including the optional walking indices. A neighbouring
 // church roof or chapel may cover only a small part of the image.
 const sizes=new Map()
 for(const e of model.details)if(e.packet)sizes.set(e.packet,max(e.stroll||e.stop||0,sizes.get(e.packet)||0))
 const rank=[...zones].filter(p=>p[1]>0).sort((a,b)=>b[1]-a[1])
 const picked=rank.slice(0,packets).map(p=>p[0])
 let remaining=(packets===3?49:38)*1e6-picked.reduce((n,k)=>n+sizes.get(k),0)
 for(const [k,q]of rank.slice(picked.length)){
    if(q<rank[0][1]*.003||q<5)continue
    const length=sizes.get(k)
    if(length>remaining)continue
    if(picked.length>=packets+2)break
    remaining-=length
    picked.push(k)
 }
 const chunks=new Map()
 for(const id of picked)try{chunks.set(id,await asset('data/zones/'+id+'.bin'))}catch{}
 const detail=new Map()
 let used=0
 for(const {entry,cost} of items.sort((a,b)=>b.score-a.score)){
    if(!chunks.has(entry.packet)||cost+used>extra)continue
    used+=cost
    detail.set(entry,chunks.get(entry.packet))
 }
 return detail
}

export async function selectBatches(data,cam,input,budget,loadFine,readLight){
 await ready
 const spec=planes(input)
 const model=openMesh(data)
 const mask=spec.region>=0?1<<spec.region:-1
 const detail=loadFine?await loadFine(model,cam,spec,budget):new Map()
 const items=candidates(model,cam,spec,detail)
 const work=buffers(items,8)
 let stats=depthSelection(items,cam,spec,budget,model,detail,8,work)
 // A room crowded with hanging lamps can exhaust the budget even on
 // visible runs. Repeat in shorter groups only in that situation.
 if(stats.shown<stats.seen){
   for(const item of items){item.weight=0;delete item.take}
   stats=depthSelection(items,cam,spec,budget,model,detail,4,{...work,limit:work.limit*2})
 }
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

export {frameCamera} from './choose.js'
