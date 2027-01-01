// Geometry, texture and light. Reuse the arcade's WebAssembly renderer.
// Coordinates in this file stay in metres in the church frame.
const $=id=>document.getElementById(id)
const cfg=JSON.parse($('config').textContent)
const {study,gate,release,local,images,materials,model}=cfg
const {sin,cos,atan2,PI,hypot,abs,min,max,sqrt}=Math
const rad=PI/180
const clamp=(x,a,b)=>min(b,max(a,x))
const d2=i=>String(i).padStart(2,'0')
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
const scale=(a,t)=>a.map(x=>x*t)
const norm=a=>scale(a,1/(hypot(...a)||1))
const angle=i=>i*PI/10
const bayAt=(x,z)=>(Math.round(atan2(x,z)*10/PI)+20)%20
const polar=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
const axisUp=[0,1,0]
const view=$('stage'),canvas=$('model'),ctx=canvas.getContext('2d',{alpha:true})
const initialView=()=>({i:17,j:3,version:'estimate',view:'side',yaw:-21,tilt:8,zoom:1,panX:0,panY:0,finish:0,sun:-47,lines:true,match:false,aligned:true,mix:.5})
let v=initialView(),wasm,scene,lastRender,job=0,later=0,measure=false,points=[],loaded=false
const original=()=>v.version==='original'
const selected=()=>v.i===17?'South-west doorway':'Blind arch'
const cache=new Map()
const media=f=>{
 if(!local)return f
 if(!cache.has(f))cache.set(f,'data:image/webp;base64,'+$('asset-'+f).textContent.trim())
 return cache.get(f)
}
async function bytes(f){
 if(local)return Uint8Array.from(atob($('asset-'+f).textContent.trim()),x=>x.charCodeAt(0))
 const res=await fetch(f)
 if(!res.ok)throw Error('Could not load '+f)
 return new Uint8Array(await res.arrayBuffer())
}
async function inflate(f){
 const data=await bytes(f)
 const stream=new ReadableStream({start(c){c.enqueue(data);c.close()}})
 return new Uint8Array(await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
async function decode(f,name){
 const blob=await inflate(f)
 const size=new DataView(blob.buffer).getUint32(0,true)
 const header=JSON.parse(new TextDecoder().decode(blob.subarray(4,4+size)))
 const content=blob.subarray(4+size)
 if(header.type!==name+'-drum'||header.offset>content.byteLength)throw Error('Incorrect drum version')
 return header.details.map(d=>{
   if(d.count<1||d.count>30000||d.ic>160000||!Object.hasOwn(materials,d.m))throw Error('Unexpected packet')
   const packed=new Uint8Array(d.count*16),index=new Uint32Array(d.ic)
   MeshoptDecoder.decodeVertexBuffer(packed,d.count,16,content.subarray(d.start,d.split))
   MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer),d.ic,4,content.subarray(d.split,d.end))
   if(index.some(i=>i>=d.count))throw Error('Invalid face in '+f)
   return {d,packed,index,which:name==='original'?1:name==='outside'?2:0}
 })
}
const refs={ancient:[146.23,133.29,104.16],grain:[141.55,128.91,107.91],
 era:[136.68,104.54,62.1],old:[134.13,117.51,97.81],jerusalemStone:[179.16,155.93,130.62],wash:[197.34,165.25,127.49],metal:[84.15,72.86,61.32]}
async function bitmap(key){
 const im=new Image()
 im.src=media('data/'+key+'.webp')
 await im.decode()
 const c=document.createElement('canvas')
 const w=c.width=im.naturalWidth,h=c.height=im.naturalHeight
 const g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(im,0,0)
 return {key,w,h,rgba:g.getImageData(0,0,w,h).data}
}
// A light, diagonal section hatch makes temporary cut faces recognizable.
function hatch(){
 const w=256,rgba=new Uint8ClampedArray(4*w*w)
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   const j=(y*w+x)*4
   const q=(x+y)%32,n=abs(q-16),l=(x*113+y*179+x*y*227)%47
   const shade=228-min(1,max(0,(3.65-n)/2))*65+(l-23)*.53
   rgba[j]=rgba[j+1]=rgba[j+2]=shade;rgba[j+3]=255
 }
 return {key:'section',w,h:w,rgba}
}
async function initScene(){
 const [module,bitmaps]=await Promise.all([
   bytes('drum/view.bin').then(b=>WebAssembly.instantiate(b)),
   Promise.all(Object.keys(refs).map(bitmap)),MeshoptDecoder.ready])
 const section=hatch()
 bitmaps.push(section)
 wasm=module.instance.exports
 const [orig,next,outer]=await Promise.all([decode('drum/original.bin','original'),
   decode('data/inner-drum.bin','inner'),decode('drum/outside.bin','outside')])
 const rows=[...orig,...next,...outer]
 const nv=rows.reduce((n,e)=>n+e.d.count,0),nt=rows.reduce((n,e)=>n+e.d.ic/3,0)
 if(nv!==release.vertices+47748+release.outside.vertices||nt!==release.faces+62834+release.outside.faces)throw Error('Incomplete stonework')
 const memory=wasm.memory
 let top=wasm.__heap_base.value
 const alloc=n=>{const start=top;top=(top+n+15)&~15;return start}
 const ensure=()=>{if(top>memory.buffer.byteLength)memory.grow(Math.ceil((top-memory.buffer.byteLength)/65536))}
 const capacity=nv+8544,faceLimit=nt
 const frame=alloc(160),vertex=alloc(36*capacity),faces=alloc(16*faceLimit),surface=alloc(32*(rows.length+1)),project=alloc(12*capacity),out=alloc(16)
 for(let b of bitmaps)b.address=alloc(b.rgba.byteLength)
 const columns=alloc(16*1024),registration=alloc(32),starts=alloc(4*capacity)
 const start=top
 ensure()
 for(let b of bitmaps)new Uint8ClampedArray(memory.buffer,b.address,b.rgba.byteLength).set(b.rgba)
 const floats=new Float32Array(memory.buffer),ints=new Uint32Array(memory.buffer)
 const batches=[62834,release.faces,release.outside.faces].map(n=>new Uint32Array(n*4))
 const written=[0,0,0]
 const sectors=batches.map(a=>new Uint8Array(a.length/4))
 let offset=0
 for(const [j,{d,packed,index,which}]of rows.entries()){
   const shorts=new Int16Array(packed.buffer),m=materials[d.m]
   const cell=surface/4+8*j,ref=refs[m.texture]
   const image=bitmaps.find(q=>m.texture===q.key)
   floats.set(m.rgb.map((x,i)=>x*255*.93/(ref?.[i]||1)),cell)
   floats[cell+3]=m.metal||0
   ints.set([image?.address||0,image?.w||0,image?.h||0,1],cell+4)
   for(let i=0;i<d.count;i++){
     const t=vertex/4+9*(offset+i),p=16*i,q=8*i
     for(let k=0;k<3;k++)floats[t+k]=d.center[k]+d.scale[k]*shorts[q+k]
     let x=packed[p+6]/127-1,y=packed[p+7]/127-1,z=1-abs(x)-abs(y)
     if(z<0){const a=(1-abs(y))*Math.sign(x||1);y=(1-abs(x))*Math.sign(y||1);x=a}
     floats.set(norm([x,y,z]),t+3)
     floats[t+6]=shorts[q+4]/d.us;floats[t+7]=shorts[q+5]/d.us
     floats[t+8]=clamp((packed[p+15]&127)*.01,.25,1.36)
   }
   const b=batches[which]
   for(let k=0;k<d.ic;k+=3){
     const t=written[which]++,p=index[k]+offset,q=index[k+1]+offset,r=index[k+2]+offset
     const a=vertex/4+p*9,l=vertex/4+q*9,c=vertex/4+r*9
     b[t*4]=p;b[t*4+1]=q;b[t*4+2]=r;b[t*4+3]=j
     sectors[which][t]=bayAt(floats[a]+floats[l]+floats[c],floats[a+2]+floats[l+2]+floats[c+2])
   }
   offset+=d.count
 }
 if(written[1]!==release.faces||written[0]!==62834||written[2]!==release.outside.faces)throw Error('Topology mismatch')
 const list=rows.map(r=>r.d.m)
 const border=surface/4+8*rows.length
 floats.set([.97,.84,.67,.01],border)
 ints.set([section.address,section.w,section.h,1],border+4)
 let key='',visible=0,vertices=0,guides=0
 function prepare(W,H,S,compare=false){
   top=start
   const pixels=alloc(4*W*H),depth=alloc(S*S*4),samples=alloc(16*W*H)
   ensure()
   const ring=v.view==='ring'&&!compare
   const current=v.version+'-'+(ring?'all':v.i)
   if(key!==current){
     const f=new Uint32Array(memory.buffer,faces,nt*4)
     const id=+original(),data=batches[id]
     if(ring){
       f.set(data);f.set(batches[2],data.length)
       visible=written[id]+written[2];vertices=nv;guides=0
     }else{
       const s=clippedSection({i:v.i,version:v.version,source:batches,stock:sectors,
           vertex,initial:nv,surfaces:list.length,memory,faces,capacity,faceLimit})
       visible=s.visible;vertices=s.vertices;guides=s.guides
     }
     key=current
   }
   wasm.setup(vertex,faces,surface,frame,project,pixels,depth,samples)
   return {pixels,visible,vertices,guides}
 }
 scene={prepare,nv,nt,frame,out,list,columns,registration,starts}
 loaded=true
 $('compare').disabled=false
 $('load').hidden=true
 draw()
}
function axes(a,t){
 const z=[sin(a)*cos(t),sin(t),cos(a)*cos(t)],x=[cos(a),0,-sin(a)]
 return {x,y:cross(z,x),z}
}
function camera(w,h){
 const full=v.view==='ring'
 const a=angle(v.i),outside=v.view==='outside'
 const side=a+(outside?0:PI)
 const eye=axes(side+rad*v.yaw,rad*v.tilt)
 const target=full?[0,18.49,0]:polar(a,outside?11.37:10.36,18.67)
 const light=axes(side+rad*(full?v.yaw+v.sun:v.sun),rad*(full?53:34))
 const fill=axes(side+rad*(full?v.yaw+105:115),rad*31).z
 const span=full?26.3:outside?7.5:7.08
 const content=full?25.7:outside?11.94:v.view==='front'?10.74:10.8
 const k=min((w-35)/content,(h-41)/span)*v.zoom
 const cx=w/2+k*(v.panX-dot(target,eye.x)),cy=h/2+k*(dot(target,eye.y)+v.panY)
 const convert=p=>[cx+k*dot(p,eye.x),cy-k*dot(p,eye.y)]
 return {eye,light,fill,target,full,k,cx,cy,convert}
}
function draw(fast=false,plate=false){
 if(!scene)return
 const w=view.clientWidth,h=view.clientHeight
 if(!w||!h)return
 if(!fast&&!plate)drawMatch()
 const c=camera(w,h)
 const quality=plate?min(3500/w,3200/h,sqrt(4300000/(w*h))):fast?min(1,sqrt(229000/(w*h))):min(3,max(1.8,devicePixelRatio*1.26),sqrt(1936000/(w*h)))
 const W=max(1,Math.round(w*quality)),H=max(1,Math.round(h*quality))
 const S=plate?2400:fast?4:c.full?1590:1490
 const {pixels,visible,vertices,guides}=scene.prepare(W,H,S)
 const {eye,light,fill,target}=c,k=S/(c.full?27.8:12.62)
 const {buffer}=wasm.memory
 const off=scene.frame/4
 const ints=new Uint32Array(buffer),floats=new Float32Array(buffer)
 ints.set([vertices,visible,W,H,S,1,v.finish,+fast],off)
 floats.set([...eye.x,...eye.y,...eye.z,c.cx*quality,c.cy*quality,c.k*quality,
    ...light.x,...light.y,...light.z,S/2-dot(target,light.x)*k,S/2+dot(target,light.y)*k,k,
    ...norm(add(eye.z,light.z)),...fill,1.055],off+8)
 wasm.draw()
 if(plate){
   const frame=new ImageData(new Uint8ClampedArray(buffer,pixels,4*W*H).slice(),W,H)
   draw()
   return {W,H,frame,c,quality}
 }
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 ctx.putImageData(new ImageData(new Uint8ClampedArray(buffer,pixels,4*W*H),W,H),0,0)
 lastRender={w,h,W,H,visible,vertices,guides,fast,...c}
 $('scope').textContent=v.view==='outside'?'Exterior':original()?'5.1 · Original':'3D · Estimate'
 const unit=[5,2,1,.5,.25,.1,.05,.025].find(u=>u*c.k<min(112,w*.23))||.01
 $('scale').firstElementChild.style.width=(unit*c.k)+'px'
 $('scale').firstElementChild.dataset.size=(unit>=1?unit+' m':Math.round(unit*100)+' cm')
 $('measure').textContent=measure?'Model ruler':c.full?'20 bays':'Bay '+d2(v.i+1)
 $('plus').disabled=v.zoom>=7.99
 $('minus').disabled=v.zoom<=.61
 labels()
 if(!fast)address()
}
function queue(fast=true){
 if(job)cancelAnimationFrame(job)
 clearTimeout(later)
 job=requestAnimationFrame(()=>{job=0;draw(fast)})
 if(fast)later=setTimeout(()=>queue(false),170)
}
function hit(x,y){
 if(!lastRender||!scene)return
 if(job||lastRender.fast){clearTimeout(later);cancelAnimationFrame(job);job=0;draw()}
 const {w,h,W,H}=lastRender
 const m=wasm.pick(Math.floor(W*x/w),Math.floor(H*y/h),scene.out)
 if(!m||m>scene.list.length)return
 const p=Array.from(new Float32Array(wasm.memory.buffer,scene.out,3))
 return {p,material:scene.list[m-1],bay:bayAt(p[0],p[2])}
}
function labels(){
 if(!lastRender)return
 const {w,h,convert,full}=lastRender
 const svg=$('tape')
 svg.setAttribute('viewBox','0 0 '+w+' '+h)
 let markup=''
 if(full&&!measure){
   const a=angle(v.i),[x,y]=convert(polar(a,10.28,21.75))
   const curve=Array.from({length:39},(_,i)=>convert(polar(a+rad*(i/38-.5)*17.4,10.23,21.9)).join(',')).join(' ')
   const top=clamp(y-30,25,h-25),at=clamp(x,27,w-27)
   if(x>=0&&x<=w&&y>=0&&y<=h)markup='<polyline class="edge" points="'+curve+'"/><path d="M'+x+' '+y+'L'+at+' '+top+'"/><circle r="15" cx="'+at+'" cy="'+top+'"/><text x="'+at+'" y="'+(top+4)+'">'+d2(v.i+1)+'</text>'
 }
 if(measure){
   // Keyboard users pick the centre of the view with Enter.
   const x=w*.5,y=h*.5
   markup+='<path class="aim" d="M'+(x-9)+' '+y+'h6m6 0h6M'+x+' '+(y-9)+'v6m0 6v6"/>'
   $('clear').disabled=!points.length
   $('points').hidden=points.length!==2
   const p=points.map(s=>convert(s.p))
   if(p.length===2)markup+='<path d="M'+p[0].join(' ')+'L'+p[1].join(' ')+'"/>'
   for(const [i,[x,y]] of p.entries())markup+='<circle r="6" cx="'+x+'" cy="'+y+'"/><text x="'+x+'" y="'+(y-12)+'" class="point">'+(i?'B':'A')+'</text>'
   $('span').textContent=points.length===2?hypot(...add(points[1].p,points[0].p,-1)).toFixed(3)+' m':points.length?'Pick the second point':'Pick two model points'
 }
 $('distance').hidden=!measure
 $('tape').innerHTML=markup
}
