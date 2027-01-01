// Decoded mesh slices are local to one active view. The original packed
// vertices are shared with the full tour, including normals and texture UVs.
const el=k=>document.getElementById(k)
const config=JSON.parse(el('data').textContent)
const {profile,plan,parts,local}=config
const keys=Object.keys(parts.items)
const groupKeys=['pair',...keys]
const common=profile.pillarStep
const columns=Object.fromEntries(profile.records.map(r=>['c'+r.index,r]))
const stations=Object.fromEntries(profile.supportPlan.map(([u,v,n],j)=>{
 const x=(u-common.x)/common.ppm,z=(v-common.z)/common.ppm
 const key=n?'c'+n:'p'+j
 const suffix=n?String(n):String('ABCDEF'[[2,3,7,8,12,13].indexOf(j)])
 return [key,{i:j,x,z,u,v,n,key,suffix,name:(n?'Column ':'Pier ')+suffix,angle:Math.atan2(x,z),radius:Math.hypot(x,z)}]
}))
const pair=['c3','c2']
const label=k=>k==='pair'?'The north-east pair':stations[k].name
const activeKeys=k=>k==='pair'?pair:[k]
const isPier=k=>k!=='pair'&&k.startsWith('p')
const length3=(x,y,z)=>Math.hypot(x,y,z)
const norm=v=>{const d=Math.hypot(...v);return v.map(t=>t/d)}
const dot=(u,v)=>u.reduce((s,t,i)=>s+t*v[i],0)
const add=(u,v,k=1)=>u.map((x,i)=>x+k*v[i])
const mult=(u,k)=>u.map(v=>v*k)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const cap=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const radians=Math.PI/180
function position(k){const p=stations[k];return [p.x,0,p.z]}
function localFrame(k){
 const two=k==='pair'
 const a=position(two?pair[0]:k),b=position(two?pair[1]:k)
 const centre=mult(add(a,b),.5)
 // Look from the centre of the church. East is to the right in the north-east bay.
 const right=two?norm(add(b,a,-1)):[-Math.cos(stations[k].angle),0,Math.sin(stations[k].angle)]
 const up=[0,1,0],forward=cross(right,up)
 const convert=(p,rotate=false)=>{
  const q=rotate?p:add(p,centre,-1)
  return [dot(q,right),q[1],dot(q,forward)]
 }
 const inverse=p=>add(add(add(centre,right,p[0]),up,p[1]),forward,p[2])
 return {convert,inverse,centre,right,forward}
}
function axes(yaw,rise){
 const a=yaw*radians,t=rise*radians
 const z=[Math.sin(a)*Math.cos(t),Math.sin(t),Math.cos(a)*Math.cos(t)]
 const x=[Math.cos(a),0,-Math.sin(a)]
 return {x,z,y:cross(z,x)}
}
function modeOf(mat){
 return mat.startsWith('bell')||mat==='capitalBell'?4:mat.startsWith('base')?1:
  mat==='galleryStone'||mat==='beamJoint'?8:2
}
const averages={grain:[140,127,106],marble:[198,178,154],bellFlutes:[169,167,158],galleryStone:[163,154,139],
 rotundaRose:[157,143,126],rotundaHoney:[157,143,126]}
const stage=el('stage'),canvas=el('model'),ctx=canvas.getContext('2d',{alpha:true})
const overlay=el('svg'),drawing=el('drawing')
const urls=new Map()
function media(file){
 if(!local)return file.includes('/')?file:'supports/'+file
 const tag=el('file-'+file)
 if(!tag)throw Error('Missing local resource '+file)
 if(!urls.has(file))urls.set(file,'data:image/webp;base64,'+tag.textContent.trim())
 return urls.get(file)
}
async function raw(file){
 if(local)return Uint8Array.from(atob(el('file-'+file).textContent.trim()),c=>c.charCodeAt(0))
 const result=await fetch('supports/'+file)
 if(!result.ok)throw Error('Could not open '+file)
 return new Uint8Array(await result.arrayBuffer())
}
async function inflate(file){
 const b=await raw(file)
 const input=new ReadableStream({start(c){c.enqueue(b);c.close()}})
 return new Uint8Array(await new Response(input.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
const textLoader=async file=>new TextDecoder().decode(await inflate(file))
async function imagePixels(name){
 const pic=new Image()
 pic.src=media('data/'+name+'.webp')
 await pic.decode()
 const c=document.createElement('canvas')
 c.width=pic.naturalWidth;c.height=pic.naturalHeight
 const g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(pic,0,0)
 const pixels=g.getImageData(0,0,c.width,c.height).data
 return {w:c.width,h:c.height,pixels}
}
async function unpack(k){
 const q=parts.items[k]
 const data=await inflate(q.name)
 let offset=0
 const result=[]
 for(const d of q.records){
  const packed=new Uint8Array(d.count*16)
  MeshoptDecoder.decodeVertexBuffer(packed,d.count,16,data.subarray(offset,offset+d.vertices))
  offset+=d.vertices
  const index=new Uint32Array(d.faces*3)
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer),d.faces*3,4,data.subarray(offset,offset+d.indices))
  offset+=d.indices
  result.push({k,d,packed,index})
 }
 if(offset!==data.length)throw Error('Incomplete geometry')
 return result
}
let kernel=null,rendered=null,scheduled=0,settle=0,serial=0
let v,active,busy=false
function clearTasks(){
 if(scheduled)cancelAnimationFrame(scheduled)
 clearTimeout(settle);scheduled=0
}
async function buildScene(key,request){
 const selected=activeKeys(key)
 const basis=localFrame(key),base=parts.materials
 const textures=[...new Set(selected.flatMap(k=>parts.items[k].records.map(d=>base[d.m].texture)))].filter(t=>t!=='plain')
 const [batches,bitmaps]=await Promise.all([Promise.all(selected.map(unpack)),Promise.all(textures.map(imagePixels))])
 if(serial!==request)return
 const rows=batches.flat()
 const nv=rows.reduce((s,m)=>s+m.d.count,0),nt=rows.reduce((s,m)=>s+m.d.faces,0)
 const memory=kernel.memory
 let top=kernel.__heap_base.value
 const alloc=n=>{const x=top;top=(top+n+15)&~15;return x}
 const frame=alloc(160),vp=alloc(nv*36),tp=alloc(nt*16),mp=alloc(rows.length*32),out=alloc(16)
 const pixels=bitmaps.map(t=>alloc(t.pixels.length))
 const work=alloc(nv*12)
 const grow=()=>{if(top>memory.buffer.byteLength)memory.grow(Math.ceil((top-memory.buffer.byteLength)/65536))}
 grow()
 const bytes=new Uint8Array(memory.buffer),u32=new Uint32Array(memory.buffer),floats=new Float32Array(memory.buffer)
 bitmaps.forEach((t,j)=>bytes.set(t.pixels,pixels[j]))
 let vc=0,tc=0
 for(const [m,{d,packed,index,k}]of rows.entries()){
  const mat=base[d.m],id=textures.indexOf(mat.texture)
  const a=mp/4+m*8
  const ref=averages[mat.texture]||[1,1,1]
  const gain=mat.texture==='bellFlutes'?.94:mat.texture.startsWith('rotunda')?.938:.953
  floats.set(mat.rgb.map((t,i)=>t*255/ref[i]*gain),a)
  floats[a+3]=mat.metal||.01
  u32.set([pixels[id]||0,bitmaps[id]?.w||0,bitmaps[id]?.h||0,modeOf(d.m)],a+4)
  const shorts=new Int16Array(packed.buffer)
  const N=d.count
  for(let i=0;i<N;i++){
   const j=16*i,s=8*i,t=vp/4+(i+vc)*9
   const p=d.center.map((b,z)=>Math.fround(b+d.scale[z]*shorts[s+z]))
   const xyz=basis.convert(p)
   let x=packed[j+6]/127-1,y=packed[j+7]/127-1,z=1-Math.abs(x)-Math.abs(y)
   if(z<0){const u=(1-Math.abs(y))*Math.sign(x||1);y=(1-Math.abs(x))*Math.sign(y||1);x=u}
   const normal=basis.convert(norm([x,y,z]),true)
   const boost=cap((packed[j+15]&127)*.01,.25,1.36)
   floats.set(xyz,t);floats.set(normal,t+3)
   floats[t+6]=shorts[s+4]/d.us;floats[t+7]=shorts[s+5]/d.us;floats[t+8]=boost
  }
  for(let i=0;i<index.length;i+=3){
   const t=tp/4+(tc++)*4
   u32[t]=index[i]+vc;u32[t+1]=index[i+1]+vc;u32[t+2]=index[i+2]+vc;u32[t+3]=m
  }
  vc+=N
 }
 if(tc!==nt||vc!==nv||nt!==selected.reduce((s,k)=>s+parts.items[k].faces,0))throw Error('Unexpected topology')
 u32.set([nv,nt],frame/4)
 const temporary=top
 function size(w,h,S){
  top=temporary
  const rgb=alloc(4*w*h),depth=alloc(S*S*4),sample=alloc(16*w*h)
  grow()
  kernel.setup(vp,tp,mp,frame,work,rgb,depth,sample)
  return {rgb,depth,sample}
 }
 return {key,nv,nt,basis,frame,size,out,rows:rows.map(({k,d})=>[k,d.m])}
}
function fitZone(group){
 const p=columns[group]||columns.c2
 const base=p.trace[0].y,top=p.trace.at(-1).y
 const above=group==='pair'?[(base+top)/2,p.rise+1.08]:[base+(plan.observations[p.index]?.at[2]||.2),1.58]
 return {
  all:[3.24,7.45],above,shaft:[(base+top)/2,p.rise+1.08],capital:[(top+6.466)/2,2.14],
  plinth:[base*.5,base+.74],upper:[top-.12,1.57],lower:[base+.08,1.61]
 }
}
function configure(key='pair',zone='all'){
 const pier=isPier(key)
 const q=fitZone(key)
 if(pier||!Object.hasOwn(q,zone))zone='all'
 const [target,height]=q[zone]
 const focus=zone==='capital'||zone==='plinth'
 const initialYaw=pier?27:key==='pair'?0:focus?20:17
 return {key,zone,height,target,panX:0,panY:0,zoom:1,spin:initialYaw,tilt:zone==='capital'?-13:zone==='plinth'?11:pier?8:0,
  finish:0,solar:-41,section:'all',dimensions:true,view:'model',points:[],tape:false,pan:false}
}
function crop(w,h){
 const group=v.key
 const full=group==='pair'
 const comfortable=(full?4.8:isPier(group)?2.9:2.22)
 const horizontal=v.zone==='all'&&v.dimensions
 const offset=horizontal?(full?145:105):32
 const width=Math.max(w*.72,w-offset)
 const height=Math.max(.25,v.height)
 const factor=Math.min((h-35)/height,width/(comfortable+.04))*v.zoom
 return {cx:w*.5+v.panX*factor,cy:h*.5+(v.target*Math.cos(v.tilt*radians)+v.panY)*factor,scale:factor}
}
function render(quick=false){
 scheduled=0
 if(!active||active.key!==v.key||v.view!=='model')return
 const w=stage.clientWidth,h=stage.clientHeight
 if(w<2||h<60)return
 const cam=axes(v.spin,v.tilt)
 const lamp=axes(v.spin+v.solar,Math.min(73,Math.max(18,32+v.tilt*.42)))
 const fill=axes(v.spin+119,28).z,bisector=norm(add(cam.z,lamp.z))
 const quality=quick?Math.min(1,Math.sqrt(272000/(w*h))):Math.min(2.8,Math.max(1.76,devicePixelRatio*1.29),Math.sqrt(2160000/(w*h)))
 const W=Math.max(1,Math.round(w*quality)),H=Math.max(1,Math.round(h*quality))
 const S=quick?4:v.zone==='all'?1240:1650
 const {cx,cy,scale}=crop(w,h)
 const c={w,h,scale,...cam,W,H,cx,cy,quick}
 const {rgb}=active.size(W,H,S)
 const offset=active.frame/4
 const u32=new Uint32Array(kernel.memory.buffer),numbers=new Float32Array(kernel.memory.buffer)
 const mask={all:15,base:1,shaft:2,capital:4,stone:8}[v.section]||15
 u32.set([W,H,S,mask,v.finish,+quick],offset+2)
 const lscale=S/(v.key==='pair'?9.6:7.94)
 numbers.set([...cam.x,...cam.y,...cam.z,cx*quality,cy*quality,scale*quality,
   ...lamp.x,...lamp.y,...lamp.z,S*.5,S*.5+lamp.y[1]*3.24*lscale,lscale,
   ...bisector,...fill,1.096],offset+8)
 kernel.draw()
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const pixels=new Uint8ClampedArray(kernel.memory.buffer,rgb,W*H*4)
 ctx.putImageData(new ImageData(pixels,W,H),0,0)
 rendered=c
 drawLabels()
 el('proof').textContent=active.nt.toLocaleString('en-US')+' triangles'
 el('up').disabled=v.zoom>9.98;el('down').disabled=v.zoom<.611
 el('restore').textContent=Number(v.zoom.toFixed(1))+'×'
 if(!quick)updateAddress()
}
function queue(fast=true){
 if(!active||busy)return
 if(!fast)clearTasks()
 if(!scheduled)scheduled=requestAnimationFrame(()=>render(fast))
 clearTimeout(settle)
 if(fast)settle=setTimeout(()=>{clearTasks();render(false)},170)
}
function project(p){
 const {x,y,cx,cy,scale}=rendered
 return [cx+scale*dot(p,x),cy-scale*dot(p,y)]
}
function unit(v,k=3){return v.toFixed(k)+' m'}
const mm=v=>Math.round(v*1000).toLocaleString('en-US')+' mm'
function rulerBody(){
 if(!v.tape){el('distance').hidden=true;return}
 el('distance').hidden=false
 const [a,b]=v.points
 el('total').textContent=b?unit(length3(...add(b,a,-1))):a?'Select a second point':'Select two points'
 const diff=b&&add(b,a,-1)
 el('sense').textContent=b?'Horizontal '+unit(Math.hypot(diff[0],diff[2]))+' · Vertical '+unit(diff[1]):
  'The ruler measures a straight line between two points on the model.'
 el('wipe').disabled=!a
 el('spanCsv').hidden=!b
}
function drawLabels(){
 if(!active||!rendered)return
 const {w,h,scale}=rendered
 overlay.setAttribute('viewBox','0 0 '+w+' '+h)
 let html=''
 const line=(x,y,t,u,type='fine')=>'<path class="'+type+'" d="M'+x+' '+y+'L'+t+' '+u+'"/>'
 const label=(x,y,s,style='',h=24)=>{
   const r=8+s.length*3.59
   return '<g class="cap '+style+'" transform="translate('+x+' '+y+')"><rect x="'+(-r)+'" y="'+(-h/2)+'" width="'+(2*r)+'" height="'+h+'" rx="5"/><text y="4">'+s+'</text></g>'
 }
 if(v.tape){
  const [a,b]=v.points.map(q=>project(q))
  if(b){
    html+=line(...a,...b,'span')
    html+=label((a[0]+b[0])/2,(a[1]+b[1])/2-21,unit(length3(...add(v.points[0],v.points[1],-1))),'pin')
  }
  for(const [i,q]of [a,b].entries())if(q){
   html+='<circle r="5" class="dot" cx="'+q[0]+'" cy="'+q[1]+'"/>'+label(q[0]+16,q[1]-17,i?'B':'A','pin')
  }
  if(cursor&&document.activeElement===stage){
   const [x,y]=cursor
   html+=line(x-11,y,x+11,y,'span')+line(x,y-11,x,y+11,'span')
  }
 }else if(v.dimensions){
  const ks=activeKeys(v.key)
  const separation=ks.length===1?999:Math.abs(project(active.basis.convert(position(ks[0])))[0]-project(active.basis.convert(position(ks[1])))[0])
  for(const [i,key]of ks.entries()){
   const q=stations[key],col=columns[key]
   const local=active.basis.convert
   const from=col?col.trace[0].y:0
   const top=col?col.trace.at(-1).y:6.466
   const a=project(local([q.x,from,q.z]))
   const d=col?col.trace.at(-1):{x:q.x,z:q.z}
   const b=project(local([d.x,top,d.z]))
   let sign=ks.length===1?1:Math.cos(v.spin*radians)<0?(i?-1:1):(i?1:-1)
   if(separation>94&&v.section==='all'&&v.zone==='all'&&col&&b[1]>-10&&a[1]<h+10&&a[1]-b[1]>42){
     const x=cap((a[0]+b[0])/2+sign*(scale*.595+44),41,w-41)
     const width=Math.abs(x-a[0])
     if(width>.51*scale){
      const r=.51*scale
      html+=line(a[0]+sign*r,a[1],x+sign*6,a[1])+line(b[0]+sign*r,b[1],x+sign*6,b[1])
      html+=line(x,a[1],x,b[1])
      for(const y of [a[1],b[1]])html+=line(x-3.5,y+3.5,x+3.5,y-3.5,'slash')
      html+=label(x,(a[1]+b[1])/2,unit(col.rise),q.n>3?'estimated':'')
     }
   }
   if(separation>82&&col&&v.zone!=='all'&&['lower','upper','shaft','above'].includes(v.zone)&&v.section!=='capital'&&v.section!=='base'){
     const lower=v.zone==='above'?q.n===3:v.zone!=='upper'
     const trace=v.zone==='above'&&q.n<4?col.trace.at(q.n===2?-6:3):lower?col.trace[0]:col.trace.at(-1)
     const field=project(local([trace.x,trace.y,trace.z]))
     if(field[1]>10&&field[1]<h-10&&Math.abs(v.tilt)<2){
      const x=field[0],y=field[1],r=trace.diameter*scale*.5
      html+=line(x-r,y,x+r,y,'bright')+line(x-r,y-5,x-r,y+5,'bright')+line(x+r,y-5,x+r,y+5,'bright')
      html+=label(x,y+(lower?23:-23),'Ø '+unit(trace.diameter),q.n>3?'estimated':'')
     }
   }
   if(v.zone==='all'&&separation>74){
    const [x,y]=project(local([q.x,-.24,q.z]))
    if(x>20&&x<w-20&&y>12&&y<h-12)html+=label(x,y,q.name,'name',21)
   }
  }
 }
 const dist=[.025,.05,.1,.2,.25,.5,1,2,5].filter(n=>scale*n<=Math.min(98,w*.22)).at(-1)||.01
 const y=h-18,t=dist*scale
 html+='<g class="bar">'+line(18,y,18+t,y)+line(18,y-5,18,y+2)+line(18+t,y-5,18+t,y+2)+'<text x="'+(18+t*.5)+'" y="'+(y-10)+'">'+(dist<1?100*dist+' cm':dist+' m')+'</text></g>'
 overlay.innerHTML=html
 rulerBody()
}
function hit(x,y){
 const {W,H,w,h}=rendered
 if(x<0||y<0||x>=w||y>=h)return null
 const m=kernel.pick(Math.floor(x*W/w),Math.floor(y*H/h),active.out)
 if(!m)return null
 const result=Array.from(new Float32Array(kernel.memory.buffer,active.out,3))
 return {pos:result,site:active.rows[m-1]}
}
function markPoint(x,y){
 if(!v.tape||busy||!rendered)return
 if(scheduled||rendered.quick){clearTasks();render(false)}
 const q=hit(x,y)
 if(!q){tell('Select a point on the stone.');return}
 if(v.points.length===2){tell('Clear both points before marking another span.');return}
 if(v.points.length&&length3(...add(v.points[0],q.pos,-1))<.0001){tell('Choose a different endpoint.');return}
 v.points.push(q.pos)
 drawLabels()
 tell(v.points.length===1?'Point A marked.':'Model distance '+el('total').textContent)
}
