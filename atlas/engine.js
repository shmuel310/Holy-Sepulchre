const $=(sel,root=document)=>root.querySelector(sel), all=(sel,root=document)=>[...root.querySelectorAll(sel)]
const el=id=>document.getElementById(id)
const getJSON=id=>JSON.parse(el(id).textContent)
const meta=getJSON('data'),geo=getJSON('plates'),site=getJSON('locations')
const mapUI=el('map'),paper=el('paper'),surface=el('surface'),plot=el('plot'),overlay=el('markers')
const ctx=plot.getContext('2d',{alpha:true}),rad=Math.PI/180
const places=Object.fromEntries(site.places.map(t=>[t.id,t]))
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const fnum=v=>Number(v).toLocaleString('en-US')
const round=(n,d=2)=>Number(Number(n).toFixed(d))
const esc=value=>String(value??'').replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[m]))
const safeURL=s=>/^https:\/\//i.test(s)||(hosted&&String(s).startsWith(liveSite))?esc(s):'#'
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const add=(o,u,k=1)=>[o[0]+k*u[0],o[1]+k*u[1],o[2]+k*u[2]]
const sub=(a,b)=>add(a,b,-1)
const parseColor=v=>v.slice(1).match(/../g).map(t=>parseInt(t,16))
const hex=r=>'#'+r.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')
const tint=(c,dark)=>dark?hex(parseColor(c).map(x=>x*.86+Math.min(109,250-.86*x))):c
const listKeys=s=>s==='*'?[...studyIds]:s?s.trim().split(/ +/).filter(k=>studyIds.includes(k)):[]
const bgMode=()=>v.mode==='cloud'
const labelsOn=()=>v.mode==='plan'&&v.labels
function initial(){
 return {mode:'model',plate:'church',plan:'main',study:'',active:[...studyIds],zoom:1,panX:0,panY:0,yaw:25,tilt:46,
  focus:null,span:0,clips:false,visible:true,cams:false,labels:true,colour:'type',alpha:.77,weight:1,flat:false,
  full:false,spanY:[-15,55],bands:31,category:'all',cameraMin:0,dragPan:false,spot:null,selectedCam:null}
}
let v=initial(),cf=null,raf=0,loadSeq=0,drawid=0,drag=false,settleId=0,noticeId=0,lastClick=null
let imgURL='',currentDraw=null,buf=null,zbuf=null,idbuf=null,bytes32=null,coords=[],sampled=0,drawn=0,hold=false
const cache=new Map(),pending=new Map(),files=new Map()
const viewName=()=>v.mode==='plan'?v.plan:v.plate
const frameInfo=()=>v.mode==='plan'?planNames[v.plan]:frames[v.plate]
const whenReady=()=>v.active.every(k=>meta[k].blocks.every(([name,n,large])=>(!v.full&&large)||cache.has(name)))
function notice(s,ms=3300){
 el('toast').textContent=s;el('toast').hidden=!s;clearTimeout(noticeId)
 if(s)noticeId=setTimeout(()=>{el('toast').hidden=true},ms)
}
async function bytes(id){
 if(hosted){
  const src=el(id)?.dataset.src
  if(!src)throw Error('Missing data reference '+id)
  const response=await fetch(src,{credentials:'same-origin'})
  if(!response.ok)throw Error('Could not open '+src+'. Check your connection and try again.')
  return new Uint8Array(await response.arrayBuffer())
 }
 const s=el(id).textContent
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s)
 const bin=atob(s),b=new Uint8Array(bin.length)
 for(let i=0;i<b.length;i++)b[i]=bin.charCodeAt(i)
 return b
}
function media(key){
 if(hosted)return new URL(el('i_'+key).dataset.src,location.href).href
 if(!files.has(key))files.set(key,'data:image/webp;base64,'+el('i_'+key).textContent)
 return files.get(key)
}
surface.addEventListener('error',()=>{
 if(!imgURL)return
 imgURL=''
 notice('This image did not load. Choose the view again to retry.',5500)
})
function activeImage(key){
 const url=key?media(key):''
 if(url===imgURL)return
 imgURL=url
 surface.hidden=!url
 if(url){
  surface.src=url
  surface.alt=(v.mode==='plan'?'Plan of ':'Orthographic study of ')+frameInfo()[0]
 }else surface.removeAttribute('src')
}
async function ungzip(bytes){
 if(typeof DecompressionStream==='undefined')throw Error('The atlas needs a current browser to unpack its point data.')
 // Feeding memory to the decoder directly also works when the WebKit
 // network process blocks all reads, including synthetic blob URLs.
 const src=new ReadableStream({start(controller){controller.enqueue(bytes);controller.close()}})
 return new Response(src.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function unpack(k,block){
 const [name,n,large,size]=block
 if(cache.has(name))return cache.get(name)
 if(pending.has(name))return pending.get(name)
 const task=(async()=>{
   if(typeof DecompressionStream==='undefined')throw Error('Opening this atlas requires a browser with gzip support.')
   if(hosted&&large&&meta[k].shared)return sharedScan(k,name)
   const b=await bytes('b_'+name)
   if(size!==b.length)throw Error('Incomplete data for '+theme[k][0])
   const data=await ungzip(b)
   const r=meta[k],wide=r.kind==='sparse'
   let p=0
   function decode(T){
     const c=new T(data,p,n)
     for(let i=1;i<n;i++)c[i]+=c[i-1]
     p+=n*T.BYTES_PER_ELEMENT
     return c
   }
   const [x,y,z]=[0,1,2].map(()=>decode(wide?Int32Array:Int16Array)),d=decode(Int16Array)
   const col=r.rgb?decode(Uint16Array):null,flag=r.flags?decode(Uint16Array):null
   if(p!==data.byteLength)throw Error('Invalid point record in '+theme[k][0])
   const entry={name,k,n,x,y,z,d,col,flag,large,wide,method:r.kind,origin:r.origin,div:r.kind==='depth'?10:1}
   cache.set(name,entry)
   return entry
 })().finally(()=>pending.delete(name))
 pending.set(name,task);return task
}
function needBlocks(){
 const a=[]
 for(const full of [0,1])for(const k of v.active)for(const b of meta[k].blocks)if(b[2]===full&&(!full||v.full))a.push([k,b])
 return a
}
async function pull(){
 const seq=++loadSeq
 el('busy').hidden=true
 if(!v.visible||!v.active.length){paint();return}
 const todo=needBlocks().filter(([,b])=>!cache.has(b[0]))
 if(!todo.length){paint();return}
 el('busy').hidden=false;el('loading').textContent='Opening point data…'
 const total=todo.reduce((s,[,b])=>s+b[1],0)
 let done=0,changed=performance.now()
 try{
  for(let i=0;i<todo.length;i+=2){
   if(seq!==loadSeq)return
   const results=await Promise.all(todo.slice(i,i+2).map(([k,b])=>unpack(k,b)))
   if(seq!==loadSeq)return
   done+=results.reduce((s,q)=>s+q.n,0)
   el('loading').textContent='Opening points · '+Math.round(done*100/total)+'%'
   if(performance.now()-changed>370&&!drag){paint(1);changed=performance.now()}
  }
 }catch(e){
  if(seq!==loadSeq)return
  notice(e.message,9500)
 }finally{
  if(seq===loadSeq){el('busy').hidden=true;paint()}
 }
}
function boundsCamera(){
 const [x0,z0,x1,z1]=site.bounds[v.plan]
 return {centre:[(x0+x1)/2,0,(z0+z1)/2],span:x1-x0,azimuth:0,altitude:90,ratio:(z1-z0)/(x1-x0),origin:[x0,115,z0],clip:200}
}
function plateCamera(){
 const c=geo[v.plate]
 return {...c,ratio:c.h/c.w}
}
function viewFrame(){
 const w=mapUI.clientWidth||1,h=mapUI.clientHeight||1,cloud=bgMode(),plan=v.mode==='plan'
 const c=plan?boundsCamera():plateCamera()
 const yaw=(cloud?v.yaw:c.azimuth)*rad,tilt=(cloud?v.tilt:c.altitude)*rad
 const sn=Math.sin(yaw),cs=Math.cos(yaw),st=Math.sin(tilt),ct=Math.cos(tilt)
 const right=[cs,0,-sn],down=[st*sn,-ct,st*cs],forward=[-ct*sn,-st,-ct*cs]
 const centre=cloud&&v.focus?v.focus:c.centre
 const frac=plan?.962:cloud?.97:.997
 const span=cloud&&v.span?v.span:c.span
 const ratio=cloud&&v.span?.695:c.ratio
 const ppm=frac*Math.min(w/span,h/(span*ratio))*v.zoom
 const cx=w*(.5+v.panX),cy=h*(.5+v.panY)
 const crop=v.clips&&!plan?c.clip:200
 const dist=dot(sub(centre,c.origin),forward)
 const front=v.clips&&!plan&&!cloud?-dist+.001:-1e6
 return {w,h,ppm,cx,cy,sw:c.span*ppm,sh:c.span*c.ratio*ppm,right,down,forward,centre,clip:crop,front,plan,cloud,c}
}
function project([x,y,z],f=cf){
 const r=f.right,u=f.down,d=f.forward
 x-=f.centre[0];y-=f.centre[1];z-=f.centre[2]
 return [f.cx+f.ppm*(x*r[0]+z*r[2]),f.cy+f.ppm*(x*u[0]+y*u[1]+z*u[2]),x*d[0]+y*d[1]+z*d[2]]
}
function fitCloud(){
 if(!v.active.length)return
 let low=[1e4,1e4,1e4],high=[-1e4,-1e4,-1e4]
 for(const k of v.active)for(let j=0;j<3;j++){
  low[j]=Math.min(low[j],meta[k].min[j]);high[j]=Math.max(high[j],meta[k].max[j])
 }
 const extent=sub(high,low)
 v.focus=add(low,extent,.5)
 v.span=Math.hypot(...extent)*1.52
 v.zoom=1;v.panX=0;v.panY=0
 unpin();paint();saveAddress()
}
function updateOrientation(){
 const f=cf,north=7.36*rad
 const a=[Math.sin(north),0,-Math.cos(north)]
 const v1=dot(a,f.right),v2=dot(a,f.down),deg=Math.atan2(v1,-v2)/rad
 el('north').innerHTML=Math.hypot(v1,v2)>.30?'<svg viewBox="0 0 44 52" role="img" aria-label="North"><text x="22" y="10" text-anchor="middle" fill="currentColor" font-weight="650" font-size="11">N</text><g transform="rotate('+deg+' 22 32)"><circle cx="22" cy="32" r="16" fill="none" stroke="currentColor" stroke-opacity=".48"/><path d="M22 14 15.5 44 22 39 28.5 44Z" fill="none" stroke="currentColor"/><path d="M22 14 22 39 15.5 44Z" fill="currentColor"/></g></svg>':''
 const goal=Math.min(100,cf.w*.20)/cf.ppm,fac=10**Math.floor(Math.log10(goal))
 const unit=fac*(goal>=5*fac?5:goal>=2*fac?2:1)
 el('scale').style.width=(unit*cf.ppm)+'px'
 el('scaleval').textContent=unit>=1?round(unit,2)+' m':unit>=.01?round(unit*100,1)+' cm':round(unit*1000,1)+' mm'
}
const palette={
 type:['#006a66','#b4561e','#504693','#ae2b69','#67418c'],
 gap:['#02625b','#1d7893','#b06a0e','#ba3822','#7c33ac'],
 darkType:['#5fd5bc','#ffbb79','#b7aafa','#ff95c2','#c790f2'],
 darkGap:['#59d9ba','#71bbfc','#ffd573','#ff8267','#db95ff']
}
const bandNames=['≤ 10 mm','10–50 mm','50–100 mm','> 100 mm','No hit']
const keyNames=['Photo depth','Chapel cloud','Camera features','Manual','No hit']
const tone=(k,dark=bgMode())=>tint(theme[k][1],dark)
const cardsColor=(dark,dist)=>palette[(dark?'dark'+(dist?'Gap':'Type'):(dist?'gap':'type'))]
const pack=c=>{const [r,g,b]=parseColor(c);return (r|(g<<8)|(b<<16)|0xff000000)>>>0}
const rgb565=new Uint32Array(65536)
for(let j=0;j<65536;j++){
 const r=j>>11,g=(j>>5)&63,b=j&31
 rgb565[j]=((r<<3|r>>2)|((g<<2|g>>4)<<8)|((b<<3|b>>2)<<16)|0xff000000)>>>0
}
function pinfo(b,i){
 const pos=b.origin.map((a,j)=>a+b[['x','y','z'][j]][i]*.001)
 const tag=b.flag?b.flag[i]:0,d=b.d[i]===-32768?null:b.d[i]/b.div
 return {k:b.k,name:b.name,id:i,pos,tag,d,method:b.method,manual:!!(tag&32768)&&!['john','james'].includes(b.k),area:b.wide?meta._faceAreas[(tag>>10)&31]:'',support:tag&1023}
}
function paint(fast=0){
 if(raf)cancelAnimationFrame(raf)
 raf=requestAnimationFrame(()=>{raf=0;renderScene(!!(fast||drag))})
}
