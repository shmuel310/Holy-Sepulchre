import {saveSizes} from './mapSizes.mjs'
import {layoutCharts} from './charts.mjs'
import fs from 'node:fs'
import zlib from 'node:zlib'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {MeshoptEncoder as E} from 'meshoptimizer'
await E.ready
// Small builds can share a Node slab. Expose only the file's bytes to
// the typed array readers below, keeping the full scene zero-copy.
function get(k){
 const prefix=process.env.MOVEMENT&&['ids','vis','lod','json'].includes(k)?process.env.MOVEMENT:'bake/scene'
 let buf=fs.readFileSync(prefix+'.'+k)
 if(buf.byteOffset===0&&buf.byteLength===buf.buffer.byteLength)return buf
 return Buffer.from(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
}
const geo=JSON.parse(get('json')),ir=new Float32Array(get('irr').buffer),indices=new Uint32Array(get('tri').buffer),vertices=new Float32Array(get('vert').buffer)
const {round,max,min,abs,sqrt,sign,ceil}=Math,clamp=(n,lo,hi)=>max(lo,min(hi,n))
const {textures,groups,glows}=geo,lod=new Uint32Array(get('lod').buffer)
if(vertices.length/4!=ir.length)throw Error('Run light baker before packing')
let chunks=[],size=0
function put(data){let l=size;size+=data.byteLength;chunks.push(data);return l}
const details=[],sun=get('sun')
const build=process.env.BUILD_DIR||'dist'
fs.mkdirSync(build+'/data/zones',{recursive:true})
const zoneFiles=new Map()
function book(area,part){
 const id=part==='context'?'city':
 ['facade','tower','court','chapels','grounds'].includes(area)?'parvis':
 ['edicule','coptic','chamber'].includes(area)?'shrine':
 ['south','calvary','stone'].includes(area)?'entrance':
 area==='helena'?'chapel':
 area==='vartan'?'quarry':
 area==='passage'?'passage':
 area==='westgroup'?'western':
 area==='cloister'?'terrace':
 area==='iconostasis'?'choir':
 area==='cath'?'crossing':
 area==='east'?'ambulatory':
 area==='rotunda'?'rotunda':'north'
 if(!zoneFiles.has(id))zoneFiles.set(id,{id,bytes:[],size:0,
  put(slice){const offset=this.size;this.size+=slice.byteLength;this.bytes.push(slice);return offset}
 })
 return zoneFiles.get(id)
}
const masks=new Uint32Array(get('vis').buffer),patch=new Uint32Array(get('ids').buffer)
// Optional room-specific motion index. Reuse vertices already in the
// room packet and include it only where the view benefits. The first
// download still uses the smaller universal index.
const extraBase=process.env.ENRICHED||(process.env.MOVEMENT&&process.env.MOVEMENT+'-rich')
const enhanced=extraBase&&fs.existsSync(extraBase+'.json')&&fs.statSync(extraBase+'.json').mtimeMs>=fs.statSync((process.env.MOVEMENT||'bake/scene')+'.json').mtimeMs?{
 groups:JSON.parse(fs.readFileSync(extraBase+'.json')).groups,
 ids:new Uint32Array(fs.readFileSync(extraBase+'.ids').buffer),
 vis:new Uint32Array(fs.readFileSync(extraBase+'.vis').buffer),
 lod:new Uint32Array(fs.readFileSync(extraBase+'.lod').buffer),
 total:0,bytes:0
}:null
if(process.env.ENRICHED&&!enhanced)throw Error('Rebuild enhanced motion indices')
function extra(zone,order,g,index){
 if(!enhanced)return
 const {groups,ids,vis,lod}=enhanced
 const ref=groups[index]
 if(!ref||ref.m!==g.m||g.i!==ref.i||ref.ic!==g.ic||g.v!==ref.v||ref.ri!==g.ri||ref.rc!==g.rc||ref.area!==g.area||ref.lc>ref.ic)
  throw Error('Stale room geometry '+g.area+' '+g.m)
 if(ref.lc===g.lc)return
 if(g.part==='context'||ref.lc<g.lc)throw Error('Invalid supplementary room geometry')
 const lists=new Map()
 for(let j=ref.ri;j<ref.ri+ref.rc;j++){
   const start=ids[j*2+1]*3,end=j+1<vis.length?ids[j*2+3]*3:lod.length
   if(start===end)continue
   let id=vis[j]
   if(g.area==='chamber'&&/^(marguerite|orangeRose|goldBud|flowerStem|bouquetLeaf|chamberRose|votiveWax|flame|sprayPink|sprayIvory)$/.test(g.m))id|=1<<6
   if(g.area==='vartan')id|=1<<16
   if(g.area==='passage')id|=1<<17
   if(g.area==='westgroup')id|=1<<18
   if(g.area==='cloister'&&(id&8192))id|=1
   if(g.m==='roll'&&g.part==='roof')id&=~1
   let a=lists.get(id)
   if(!a){a=[];lists.set(id,a)}
   for(let k=start;k<end;k++)a.push(order[lod[k]])
 }
 let offsets=[],indexData=new Uint32Array(ref.lc),i=0
 for(let [flag,list] of lists){
  offsets.push(flag,list.length)
  indexData.set(list,i);i+=list.length
 }
 if(i!==ref.lc)throw Error('Incorrect motion stream '+g.m)
 const body=E.encodeIndexBuffer(new Uint8Array(indexData.buffer),i,4)
 const header=new Uint32Array([i,offsets.length,...offsets])
 zone.put(new Uint8Array(header.buffer));zone.put(body)
 enhanced.total+=i/3
 enhanced.bytes+=header.byteLength+body.byteLength
 return zone.size
}
const stats=new Float64Array(19)
if(!process.env.NO_CHARTS)layoutCharts(geo,vertices,indices,patch,build)
if(masks.length*2!==patch.length)throw new Error('Run visibility pass before packing')
for(const g of groups){
 let {area,part,m,v,i,vc,ic}=g,mat=textures[m]
 let idx=indices.slice(i,i+ic)
 for(let j=0;j<ic;j++)idx[j]-=v
 let inOrder=E.reorderMesh(idx,true,true)
 let order=inOrder[0],count=inOrder[1]
 let buf=new ArrayBuffer(count*16),s=new Int16Array(buf),b=new Uint8Array(buf)
 let center=[0,0,0],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],maxUV=0
 for(let j=v;j<v+vc;j++){
  let k=j*12
  for(let a=0;a<3;a++){let val=vertices[k+a];lo[a]=min(lo[a],val);hi[a]=max(hi[a],val)}
  maxUV=max(maxUV,abs(vertices[k+6]),abs(vertices[k+7]))
 }
 center=lo.map((x,i)=>(x+hi[i])*.5)
 let scale=center.map((x,i)=>max(.000001,(hi[i]-x)/32765))
 let us=2**min(15,Math.floor(Math.log2(32760/(maxUV+.00001))))
 for(let j=0;j<vc;j++){
  let n=order[j];if(n>=count)continue
  let k=(j+v)*12,p=n*8
  for(let a=0;a<3;a++)s[p+a]=round((vertices[k+a]-center[a])/scale[a])
  let x=vertices[k+3],y=vertices[k+4],z=vertices[k+5],l=abs(x)+abs(y)+abs(z)||1
  x/=l;y/=l
  if(z<0)[x,y]=[(1-abs(y))*(x<0?-1:1),(1-abs(x))*(y<0?-1:1)]
  b[2*p+6]=127+round(x*127);b[2*p+7]=127+round(y*127)
  s[p+4]=round(vertices[k+6]*us);s[p+5]=round(vertices[k+7]*us)
  for(let a=0;a<3;a++)b[p*2+12+a]=clamp(round(118*sqrt(ir[(v+j)*3+a])),0,255)
  b[p*2+15]=clamp(round(vertices[k+8]/mat.rgb[0]*(mat.art?100/1.86:100)),0,127)+sun[v+j]*128
 }
 const ranges=new Map()
 for(let z=g.ri;z<g.ri+g.rc;z++){
  let first=patch[z*2+1]*3,last=z+1===masks.length?lod.length:patch[z*2+3]*3
  if(first>=last)continue
  let flag=masks[z]
  // Small leaves and wax wicks can fall between the visibility probes.
  // The whole burial chamber fits in the visitor's near field.
  if(area==='chamber'&&/^(marguerite|orangeRose|goldBud|flowerStem|bouquetLeaf|chamberRose|votiveWax|flame|sprayPink|sprayIvory)$/.test(m))flag|=1<<6
  if(part==='context'){
    flag|=1
    if(area==='gardens'){
     let a=(lod[first]+v)*12
     let remote=Math.hypot(vertices[a]-10,vertices[a+2]-6)>71
     if(m==='sprig'&&z%(remote?7:3)!==0)flag=0
     if((m==='needles'||m==='cypressTip')&&z%4)flag=0
     if(m==='citydark'&&last-first<108&&z%5)flag=0
     if(last-first===72&&z%5!==0)flag=0
     if(last-first===48&&z%3!==0)flag=0
    }
    if(area==='skyline'&&(m==='sprig'||m==='needles')&&z%9)flag=0
    if((area==='precinct'||area==='skyline')&&first+6===last){
     let a=(lod[first]+v)*12,b=(lod[first+1]+v)*12,c=(lod[first+2]+v)*12
     let A=0,B=0
     for(let k=0;k<3;k++){A+=(vertices[a+k]-vertices[b+k])**2;B+=(vertices[a+k]-vertices[c+k])**2}
     if(A*B<(area==='skyline'?10.36:1.975))flag=0
     if(area==='skyline'&&m==='cityglass'&&z%2===0)flag=1
    }
  }
  // The exterior orbit can approach any façade of the rooftop court.
  if(area==='vartan')flag|=1<<16
  if(area==='passage')flag|=1<<17
  if(area==='westgroup')flag|=1<<18
  if(area==='cloister'&&(flag&8192))flag|=1
  if(m==='roll'&&part==='roof')flag&=~1
  if(!ranges.has(flag))ranges.set(flag,[])
  let r=ranges.get(flag)
  for(let i=first;i<last;i++)r.push(order[lod[i]])
 }
 let coarse=new Uint32Array(g.lc),offset=0,vis=[]
 for(let [flags,sub] of ranges){
   for(let z=0;z<stats.length;z++)if(flags&(1<<z))stats[z]+=sub.length/3
   vis.push(flags,sub.length)
   coarse.set(sub,offset);offset+=sub.length
 }
 if(offset!==g.lc)throw new Error('index mismatch '+m+' '+g.lc+' '+offset)
 // Preserve both index streams and emit each 16-byte vertex exactly once.
 // The first file contains the subset shared with movement geometry.
 // The per-room packets restore the original order with one bit per vertex.
 const where=new Uint32Array(count)
 for(let j of coarse)where[j]=1
 const flags=new Uint8Array(ceil(count/8))
 let initial=0
 for(let j=0;j<count;j++){
    if(where[j]){flags[j>>3]|=1<<(j&7);where[j]=initial++}
 }
 const preview=new Uint8Array(initial*16),fine=new Uint8Array((count-initial)*16)
 for(let j=0,h=0;j<count;j++){
   if(flags[j>>3]&(1<<(j&7)))preview.set(b.subarray(j*16,j*16+16),16*where[j])
   else fine.set(b.subarray(j*16,j*16+16),16*h++)
 }
 for(let j=0;j<coarse.length;j++)coarse[j]=where[coarse[j]]
 const start=size
 if(initial)put(E.encodeVertexBuffer(preview,initial,16))
 const split=size
 if(g.lc)put(E.encodeIndexBuffer(new Uint8Array(coarse.buffer),g.lc,4))
 const end=size,zone=book(area,part)
 const mark=zone.put(flags)
 if(initial<count)zone.put(E.encodeVertexBuffer(fine,count-initial,16))
 const faces=zone.put(E.encodeIndexBuffer(new Uint8Array(idx.buffer),ic,4))
 const stop=zone.size
 const stroll=extra(zone,order,g,details.length)
 details.push({area,part,m,center,scale,us,count,ic,start,split,end,lc:g.lc,initial,vis,packet:zone.id,offset:mark,faces,stop,stroll,
  lo,hi})
}
console.log('Movement triangles',Array.from(stats))
if(enhanced)console.log('In-room motion index',enhanced.total,'faces',enhanced.bytes,'bytes before gzip')
const names=[...new Set(details.flatMap(({m})=>{
 const t=textures[m],k=t.chart||(t.texture==='plain'?'grain':t.texture)
 return [k,(t.relief?k:t.art||t.plant?'grain':k)+'N']
}))]
const columns=Math.ceil(Math.sqrt(names.length)),tile=128
const files=names.map(name=>(name.startsWith('surface/')?build+'/data/':'assets/')+name+'.webp')
saveSizes(names,files)
const rows=[names.length,tile,columns].join(' ')+'\n'+files.join('\n')
const hash=createHash('sha256').update(rows.replaceAll(build+'/data/','dist/data/'))
for(const file of files)hash.update(fs.readFileSync(file))
const cache='bake/chart-cache/'+hash.digest('hex')+'-preview.webp'
fs.writeFileSync('bake/reduced.txt',rows+'\n')
if(fs.existsSync(cache))fs.copyFileSync(cache,build+'/data/materials.webp')
else{
 execFileSync(path.resolve('bake/thumbnail'),['bake/reduced.txt',build+'/data/materials.webp'],{stdio:'inherit'})
 fs.mkdirSync('bake/chart-cache',{recursive:true})
 fs.copyFileSync(build+'/data/materials.webp',cache)
}
let fineBytes=0
for(const [id,part] of zoneFiles){
 const gz=zlib.gzipSync(Buffer.concat(part.bytes),{level:7})
 fs.writeFileSync(build+'/data/zones/'+id+'.bin',gz)
 fineBytes+=gz.length
}
let meta=Buffer.from(JSON.stringify({version:2,textures,glows,details,sections:geo.sections,names,tile,columns})),len=Buffer.alloc(4);len.writeUInt32LE(meta.length)
let def=zlib.gzipSync(Buffer.concat([len,meta,...chunks]),{level:8})
fs.mkdirSync(build+'/data',{recursive:true})
fs.writeFileSync(build+'/data/stone.bin',def)
console.log('Initial mesh',def.length/1e6,'MB with',details.reduce((a,q)=>a+q.initial,0),'vertices. Material sheet',names.length,fs.statSync(build+'/data/materials.webp').size/1e6,'MB. Detail',fineBytes/1e6,'MB in',zoneFiles.size,'packets.')
