import {Raycaster,Vector2,Vector3,Matrix4,Vector4} from 'three'
import {icon} from './icons.js'
import {surfaceReport} from './landmarkSurface.mjs'
import {study,snapshot,stats,validPair} from './landmarkData.mjs'

// Pick directly on the triangle buffers used for this frame. The architectural
// meshes are all in local metres with identity transforms. The additional
// buffers used for closing a cut are non-indexed and have a variable draw range.
const A=new Vector3(),B=new Vector3(),C=new Vector3(),H=new Vector3(),P=new Vector3()
const R=new Raycaster(),mouse=new Vector2(),temp=new Vector3()
const stationNames={facade:'South entrance',rotunda:'Rotunda',chamber:'Edicule interior',edicule:'Edicule',north:'North chapels',cath:'Catholicon',stone:'Anointing area',calvary:'Calvary',court:'Courtyard',tower:'Bell tower',cloister:'Monastery',helena:'Lower chapels',chapels:'South chapels',east:'East end',south:'South aisle',coptic:'Coptic chapel',iconostasis:'Iconostasis',precinct:'Precinct',abutments:'Outer walls',grounds:'Ground',saviour:'Old City',redeemer:'Old City',skyline:'Old City',oldcity:'Old City',gardens:'Gardens'}
export function pickSurface(world,x,y,width,height){
 const cam=world.camera
 mouse.set(x/width*2-1,1-y/height*2)
 R.setFromCamera(mouse,cam)
 const ray=R.ray
 const k=ray.direction.dot(cam.getWorldDirection(temp))
 let near=cam.near/k,far=cam.far/k,result
 const stack=[]
 for(const mesh of world.objects){
   if(!mesh.visible||mesh.material.transparent||mesh.material.uniforms.kind.value>3.5)continue
   const box=mesh.geometry.boundingBox
   if(!ray.intersectsBox(box))continue
   stack.push([box.distanceToPoint(ray.origin),mesh])
 }
 const cap=world.cuts?.mesh
 if(cap?.visible)stack.push([0,cap])
 stack.sort((a,b)=>a[0]-b[0])
 for(const [min,m] of stack){
   if(min>far)break
   const g=m.geometry,idx=g.index?.array,p=g.attributes.position
   const yCut=m===cap?Infinity:m.material.uniforms.cut.value
   const zCut=m===cap?Infinity:m.material.uniforms.crossCut.value
   const end=idx?idx.length:g.drawRange.count
   for(let i=0;i<end;i+=3){
     A.fromBufferAttribute(p,idx?idx[i]:i)
     B.fromBufferAttribute(p,idx?idx[i+1]:i+1)
     C.fromBufferAttribute(p,idx?idx[i+2]:i+2)
     if(!ray.intersectTriangle(A,B,C,false,H))continue
     if(yCut<100&&H.y>yCut+.00004||zCut<100&&H.z>zCut+.00004)continue
     let t=H.distanceTo(ray.origin)
     if(t>=far||t<near)continue
     far=t
     P.copy(H)
     result=m
   }
 }
 if(!result)return
 const isCap=result===cap
 const detail=isCap?'cut':result.geometry===result.coarse?'motion':'full'
 const part=isCap?'Section plane':result.entry.fittings?'Lamps · 2018 estimate':stationNames[result.userData.area]||'Church'
 return {p:P.clone(),part,detail,object:isCap?'section':result.name}
}
export function spans(a,b){
 return {distance:a.distanceTo(b),plan:Math.hypot(b.x-a.x,b.z-a.z),rise:b.y-a.y}
}
const label=n=>Math.abs(n)<.005?'0.00 m':n.toFixed(2)+' m'
const signed=n=>(n<-.005?'−':n>=.005?'+':'')+label(Math.abs(n))
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
const pv=new Matrix4()
// Clip the segment before dividing by w. This keeps a line which extends
// beyond the camera from reversing over the whole screen when the eye moves.
function projection(cam){
 pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 return p=>new Vector4(p.x,p.y,p.z,1).applyMatrix4(pv)
}
function segment(a,b){
 let lo=0,hi=1
 for(const axis of ['x','y','z'])for(const s of [-1,1]){
    let p=a.w+s*a[axis],q=b.w+s*b[axis]
    if(p<0&&q<0)return
    if(p<0)lo=Math.max(lo,p/(p-q))
    if(q<0)hi=Math.min(hi,p/(p-q))
 }
 return lo<hi?[a.clone().lerp(b,lo),a.clone().lerp(b,hi)]:undefined
}
export function createRuler(canvas,hooks){
 const body=document.body,root=document.createElement('section')
 root.id='ruler'
 root.hidden=true
 root.setAttribute('aria-label','Measure in 3D')
 body.append(root)
 const $=s=>root.querySelector(s)
 root.innerHTML=`
  <svg aria-hidden="true" class="ru-lines"><path class="ru-shadow"/><path class="ru-span"/></svg>
  <span aria-hidden="true" class="ru-end ru-a"><i>A</i></span>
  <span aria-hidden="true" class="ru-end ru-b"><i>B</i></span>
  <div class="ru-cross" aria-hidden="true" hidden></div>
  <div class="ru-bar glass">
   <span>${icon('ruler')}<b>Measure in 3D</b></span>
   <button class="ru-source" type="button" title="Measured in photographs">${icon('photo')} Photos</button>
   <button class="ru-exit" aria-label="Exit measurement" title="Exit measurement (Esc)">${icon('close')}</button>
  </div>
  <div class="ru-card glass">
   <div class="ru-steps" aria-live="polite" aria-atomic="true"></div>
   <div class="ru-tools">
    <button class="ru-compare" title="Switch between photo marks and model points" hidden>${icon('compare')}<span></span></button>
    <button class="ru-undo" title="Undo last point (Backspace)">${icon('back')} Undo</button>
    <button class="ru-clear" title="Start a new measurement">${icon('reset')} Clear</button>
    <button class="ru-export" title="Save coordinates and distance as JSON">${icon('save')} Save</button>
   </div>
  </div>
  <div class="ru-message glass" role="status" hidden></div>`
 let points=[],timer,oldLabel,aim,enabled=false,pair=null,usingModel=false
 const compare=$('.ru-compare')
 function landmarks(){
   if(pair.east||pair.portals){
     compare.hidden=true
     root.classList.toggle('ru-sensitive',pair.points.some(q=>q.edge||q.kind==='high'&&q.signed===null||q.kind==='tie'&&q.views.some(v=>v[4]>100)))
     points=pair.points.map(q=>({p:new Vector3(...q.xyz),part:q.name,object:q.code,detail:q.source}))
     return
   }
   if(pair.chapel){
     compare.hidden=true
     root.classList.toggle('ru-sensitive',pair.data.method==='Mixed sources')
     points=pair.points.map((q,i)=>{
       const row=pair.data.points[i]
       const source={lidar:'iPad LiDAR',stereo:'Photogrammetry',model:'Model'}[row.kind]
       return {p:new Vector3(...q.xyz),part:source,object:q.key,detail:'St Helena'}
     })
     return
   }
   if(pair.doorway){
     compare.hidden=true
     root.classList.toggle('ru-sensitive',pair.points.some(p=>p.edge||p.drift>=.05))
     points=pair.points.map(q=>({p:new Vector3(...q.xyz),part:q.name,object:q.code,detail:q.type}))
     return
   }
   if(pair.section){
     compare.hidden=true
     root.classList.remove('ru-sensitive')
     points=pair.data.points.map(q=>({p:new Vector3(...q.xyz),part:pair.data.source==='plan'?'Plan':'Model',
       object:'Edicule '+pair.state.h+' cm · '+pair.state.id,detail:pair.data.method}))
     return
   }
   const {k,a,b}=pair,d=study(k)
   if(pair.cells){
     compare.hidden=true
     root.classList.toggle('ru-sensitive',pair.points.some(p=>p.edge))
     points=pair.points.map(q=>({p:new Vector3(...q.xyz),part:q.distance.toFixed(2)+' m from camera',
       object:d.sources[d.views[pair.view].id].key+'.'+q.index,detail:'fine model'}))
     return
   }
   const records=[d.marks[a],d.marks[b]]
   const both=records.every(m=>m.model)
   if(!both)usingModel=false
   const r=stats(k,a,b)
   const unstable=r.endpoints.some(q=>q.maxShift>.1)||Math.abs(r.largest.change)>.05
   root.classList.toggle('ru-sensitive',unstable&&!usingModel)
   compare.hidden=!both
   compare.querySelector('span').textContent=usingModel?'Photo':'Model'
   compare.setAttribute('aria-label',usingModel?'Show fitted photo marks':'Show model reference points')
   points=records.map(m=>({p:new Vector3(...(usingModel?m.model:m.p)),part:m.name,
     object:k+'0.'+m.id,detail:usingModel?'model reference':'photo estimate',cameraCount:m.support}))
 }
 function switchReference(){
   if(!pair||compare.hidden)return
   usingModel=!usingModel
   landmarks()
   update()
   // update() reprojects against the current view, including any user pan or zoom.
 }
 const ends=[$('.ru-a'),$('.ru-b')],cross=$('.ru-cross'),msg=$('.ru-message')
 function update(){
   const [a,b]=points
   let html
   if(!b){
    html=`<div class="ru-title">${a?'Select the second point':'Select a point on the model'}</div>
     <p>${a?'<b>A</b> '+a.part+' · Level '+signed(a.p.y):'Tap a surface or use the arrow keys and Enter.'}</p>
     <small>${a?'Drag to look around. Pinch or scroll to zoom.':'Model estimates · Drag to turn · Scroll or pinch to zoom'}</small>`
   }else{
    const s=spans(a.p,b.p)
    const display=n=>pair?n.toFixed(3)+' m':label(n)
    const rise=n=>pair?((n<-.0005?'−':n>=.0005?'+':'')+display(Math.abs(n))):signed(n)
    const source=pair?.east?'Edicule · '+pair.data.method:pair?.portals?'Façade · '+pair.data.method:pair?.chapel?'St Helena · '+pair.data.method:pair?.doorway?'Doorway · '+pair.data.method:pair?.section?'Edicule · '+(pair.state.h/100).toFixed(2)+' m above chapel floor':pair?.cells?(root.classList.contains('ru-sensitive')?'Model edge':'Model surface'):
      usingModel?'Model references':root.classList.contains('ru-sensitive')?'Sensitive photo fit':'Photo estimates'
    html=`<div class="ru-data"><span><small>Distance</small><b>${display(s.distance)}</b></span><span><small>Horizontal</small><b>${display(s.plan)}</b></span><span><small>Rise A to B</small><b>${rise(s.rise)}</b></span></div>
     <p><b>A</b> ${a.part} <span>·</span> <b>B</b> ${b.part}</p><small>${pair?source+' · Shown through surfaces':'Model estimate'+(points.some(q=>q.detail==='motion')?' · Preview mesh':'')+' · Straight line'}</small>`
   }
   root.classList.toggle('ru-registered',!!pair)
   root.classList.toggle('ru-model',!!pair&&((pair.east||pair.portals)&&pair.points.every(p=>['model','surface','ray','alignment','check'].includes(p.kind))||pair.chapel&&pair.data.method==='Model'||pair.doorway&&pair.data.method!=='photo fit'||!!pair.cells||usingModel||pair.section&&pair.data.source==='model'))
   if(!pair){compare.hidden=true;root.classList.remove('ru-sensitive')}
   $('.ru-undo').hidden=!!pair
   $('.ru-steps').innerHTML=html
   $('.ru-tools').hidden=!a
   $('.ru-export').disabled=!b
   if(!a||!b)delete root.dataset.metres
   else root.dataset.metres=String(a.p.distanceTo(b.p))
   root.dataset.points=points.length
   show()
 }
 function show(){
   if(!enabled)return
   const w=innerWidth,h=innerHeight,cam=hooks.world().camera
   const project=projection(cam)
   const xy=q=>[(q.x/q.w+1)*.5*w,(1-q.y/q.w)*.5*h]
   let projected=points.map(a=>project(a.p))
   ends.forEach((e,i)=>{
     let q=projected[i]
     e.hidden=!q||q.w<0||Math.abs(q.z)>q.w||Math.abs(q.x)>q.w||Math.abs(q.y)>q.w
     if(!e.hidden){
       let [x,y]=xy(q)
       e.style.transform='translate('+x+'px,'+y+'px)'
       e.classList.toggle('flip',y<42)
       e.classList.toggle('left',x>w-39)
     }
   })
   const visible=projected.length>1&&segment(...projected)
   const path=visible?'M'+xy(visible[0]).join(' ')+'L'+xy(visible[1]).join(' '):''
   for(let t of root.querySelectorAll('path.ru-shadow,path.ru-span'))t.setAttribute('d',path)
   if(aim){
    aim[0]=clamp(aim[0],4,w-4)
    aim[1]=clamp(aim[1],4,h-4)
    cross.style.transform='translate('+aim[0]+'px,'+aim[1]+'px)'
   }
 }
 function message(text){
   clearTimeout(timer)
   msg.hidden=false;msg.textContent=text
   timer=setTimeout(()=>msg.hidden=true,3100)
 }
 function place(x,y,keys=false){
   if(!enabled)return
   if(!keys){cross.hidden=true;aim=null}
   msg.hidden=true
   if(points.length===2){message(pair?'Clear the pair to place your own points.':'Undo to adjust point B or clear to start again.');return}
   hooks.still()
   const point=pickSurface(hooks.world(),x,y,innerWidth,innerHeight)
   if(!point){message('Select a solid surface on the building.');return}
   if(points[0]&&points[0].p.distanceTo(point.p)<.005){message('Select a different point at least 5 mm away.');return}
   points.push(point);update()
 }
 function change(n){
   msg.hidden=true
   if(pair){n=0;pair=null;hooks.clearPair()}
   points.length=clamp(n,0,points.length)
   update();canvas.focus({preventScroll:true})
 }
 function key(e){
   const code=e.code
   if(code==='Escape'||code==='KeyT'){if(!e.repeat)stop();return true}
   if(code==='Backspace'){if(points.length)change(points.length-1);return true}
   if(code==='Delete'){change(0);return true}
   if(code.startsWith('Arrow')||e.target===canvas&&['Enter','Space','NumpadEnter'].includes(code)){
     const amount=e.shiftKey?1:9
     if(!aim)aim=[innerWidth/2,innerHeight/2]
     aim[0]+=amount*((code==='ArrowRight')-(code==='ArrowLeft'))
     aim[1]+=amount*((code==='ArrowDown')-(code==='ArrowUp'))
     canvas.focus({preventScroll:true})
     cross.hidden=false
     show()
     if(!e.repeat&&!code.startsWith('Arrow'))place(...aim,true)
     return true
   }
   if(['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(code)){
     hooks.zoom(code==='Equal'||code==='NumpadAdd'?-.137:.137);return true
   }
   if(code.startsWith('Key')&&!['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE'].includes(code))return true
   return false
 }
 function save(){
   if(points.length<2)return
   const state=hooks.state()
   const coord=p=>p.toArray().map(x=>+x.toFixed(pair?6:4))
   const data={site:'Church of the Holy Sepulchre, Jerusalem',edition:pair||state.lamp||hooks.world()?.fittings?'5.1+':4,
    units:'metres',frame:'Rotunda centre, main pavement. X along church to sanctuary, Y up, Z towards entrance court.',
    notice:'Reconstruction estimate only. These coordinates and straight-line distances do not establish surveyed dimensions, clearance or an accessible path.',
    view:state.lamp?'lamp-'+state.lamp:state.id||state.level||state.mode,
    ...(hooks.world()?.fittings?{fittings:'2018 estimate · Edicule arch'}:{}),
    ...(state.mode==='section'?{section:state.lengthwise?{z:state.depth}:{y:state.cut}}:{}),
    ...(pair?.chapel?{source:'St Helena · '+pair.data.method,evidence:pair.data}:
        pair?.east?{source:'Edicule entrance · '+pair.data.method,evidence:pair.data}:
        pair?.portals?{source:'south façade · '+pair.data.method,evidence:pair.data}:
        pair?.doorway?{source:'doorway · '+pair.data.method,evidence:pair.data}:
        pair?.section?{source:pair.data.source==='plan'?'published plan':'model section',evidence:pair.data}:
        pair?.cells?{source:'model surface',evidence:surfaceReport(pair)}:
        pair?{source:usingModel?'model reference':'photo estimate',evidence:snapshot(pair)}:{}),
    points:points.map(({p,...rest},i)=>({point:i?'B':'A',xyz:coord(p),...rest})),
    metres:Object.fromEntries(Object.entries(spans(...points.map(q=>q.p))).map(([k,v])=>[k,+v.toFixed(pair?6:4)]))}
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}))
   a.download='holy-sepulchre-'+data.view+'-measurement.json';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),6000)
 }
 function start(input=null){
   if(enabled)return
   const fromPlan=input?.section===true&&input.data?.points?.length===2&&input.data.points.every(p=>p.xyz.length===3&&p.xyz.every(Number.isFinite))
   const reading=input?.points?.length===2&&input.points.every(p=>p?.xyz?.length===3&&p.xyz.every(Number.isFinite))
   const fromEast=input?.east===true&&reading
   const fromPortals=input?.portals===true&&reading
   const fromDoor=input?.doorway===true&&input.points?.length===2&&input.points.every(p=>p.xyz.length===3&&p.xyz.every(Number.isFinite))
   const fromChapel=input?.chapel===true&&input.points?.length===2&&input.points.every(p=>p.xyz.length===3&&p.xyz.every(Number.isFinite))
   pair=fromEast||fromPortals||fromChapel||fromDoor||fromPlan||input&&validPair(input.k,input.a,input.b)&&(!input.cells||input.points?.length===2)?input:null;usingModel=false
   const back=$('.ru-source')
   back.innerHTML=fromEast?icon('door')+' Entrance':fromPortals?icon('door')+' Façade':fromChapel?icon('cupola')+' St Helena':fromDoor?icon('door')+' Doorway':fromPlan?icon('layers')+' Plan':icon('photo')+' Photos'
   back.title=fromEast?'Return to the Edicule entrance':fromPortals?'Return to the south façade':fromChapel?'Return to the chapel study':fromDoor?'Return to the carved doorway':fromPlan?'Return to this measurement on the plan':'Measured in photographs'
   enabled=true
   points=[];aim=null;cross.hidden=true;msg.hidden=true
   body.classList.add('measuring')
   root.hidden=false
   oldLabel=canvas.getAttribute('aria-label')
   canvas.setAttribute('aria-label','Measure on the 3D model. Arrow keys move the cursor. Hold Shift for fine adjustment. Enter places a point. Backspace undoes. Escape exits.')
   if(pair)landmarks()
   update()
   hooks.begin()
   canvas.focus({preventScroll:true})
 }
 function stop(restore=true){
   if(!enabled)return
   enabled=false;points=[];pair=null;root.hidden=true
   clearTimeout(timer)
   canvas.setAttribute('aria-label',oldLabel)
   body.classList.remove('measuring')
   if(restore)canvas.focus({preventScroll:true})
   hooks.end(restore)
 }
 compare.onclick=switchReference
 $('.ru-source').onclick=()=>hooks.photos(pair)
 $('.ru-undo').onclick=()=>change(points.length-1)
 $('.ru-clear').onclick=()=>change(0)
 $('.ru-export').onclick=save
 $('.ru-exit').onclick=()=>stop()
 return {start,stop,key,place,show,get active(){return enabled},get pair(){return pair},
 get photoEye(){return pair?.east||pair?.portals||pair?.doorway?pair.eye:pair?.cells?study(pair.k).views[pair.view].eye:null},get targets(){
   if(!pair)return null
   if(pair.east||pair.portals||pair.chapel||pair.doorway||pair.section||pair.cells)return points.map(p=>p.p)
   const {k,a,b}=pair,m=study(k).marks
   const refs=[m[a],m[b]]
   const coords=refs.map(q=>q.p)
   if(refs.every(q=>q.model))coords.push(...refs.map(q=>q.model))
   return coords.map(p=>new Vector3(...p))
 }}
}
