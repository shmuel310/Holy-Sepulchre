import {westernRoute} from './westernGuide.mjs'
import {inWestern} from './western.mjs'
import {flightRoute} from './flightGuide.mjs'
import {domeX,domeZ} from '../model/crossPhotos.mjs'
import {inPassage} from './passage.mjs'
import {trench,vy} from '../model/vartanFrame.mjs'
import {shrineWest} from '../model/measures.mjs'
import {resource} from './engine.js'
import {icon} from './icons.js'
import {padded} from './guide.js'
import bounds from './layout.json'
import {stops,byId} from './stops.mjs'
import {paper, controls} from './paper.js'
import {clamp} from './navigation.mjs'
import {sectionLevel,station,cuts,levelFor,deg,guidedPath,stopView} from './studio.js'
// The roof plan has a camera at infinity, looking down onto XZ. Distant
// views are marked at the plan edge along the sightline, not at the subject.
export const maps={main:cuts.main,roofs:{title:'Roof plan'},...cuts}
const [ax,az,bx,bz]=bounds.roofs
const aerial=[...flightRoute,...stops.filter(s=>s.type==='orbit'&&!flightRoute.includes(s.id)).map(s=>s.id)]
function roofEye(id){
 const {pos:[x,,z],look:[u,,v]}=byId[id]
 // Allow room at the edge for the label and the bearing chevron.
 const t=Math.max(1,(x-u)/(bx-u-2.3),(x-u)/(ax-u+2.3),(z-v)/(bz-v-2.3),(z-v)/(az-v+2.3))
 return [u+(x-u)/t,v+(z-v)/t]
}
function routeTrace(roof){
 const route=roof?flightRoute:westernRoute
 const [x0,z0,x1,z1]=bounds[roof?'roofs':'western']
 const V=id=>stopView(id),points=[]
 for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],track=guidedPath(a,b,V(a),V(b),1.67)
   for(let j=0;j<48;j++){
     const {x,z}=track.at(j/48).eye
     points.push([x.toFixed(3),z.toFixed(3)])
   }
 }
 const {pos:[x,,z]}=byId[route.at(-1)]
 points.push(roof?roofEye(route.at(-1)):[x,z])
 const d='M'+points.join('L')
 return `<svg aria-hidden="true" class="air-route${roof?'':' chapel-route'}" viewBox="${x0} ${z0} ${x1-x0} ${z1-z0}"><path d="${d}"/><path d="${d}"/></svg>`
}
// Keys follow permanent place identifiers. Reordering a tour or adding a
// field note must never move an unrelated chapel marker across the plan.
const locations={
 roofs:Object.fromEntries(aerial.map(id=>[id,roofEye(id)])),
 main:{
  'arch-bays':[1.325,9.877],'pier-cross':[-7.732,-7.743],'leaf-capital':[-9.412,-4.957],'twin-shafts':[5.939,-8.477],
  courtyard:[20.513,39.323],portals:[17.46,26.18],'west-leaf':[16.243,22.323],'stone-of-unction':[18.447,11.889],'holy-women':[5.959,13.563],'winged-lamp':[7.077,13.418],'chapel-of-adam':[28.253,14.217],'calvary-stairs':[21.703,20.721],'rock-window':[35.085,15.289],
  rotunda:[-.48,-7.12],edicule:[7.581-shrineWest,2.481],'chapel-of-the-angel':[2.49-shrineWest,.046],
  tomb:[-2.143-shrineWest,.074],'coptic-chapel':[-7.427-shrineWest,.041],
  'syriac-chapel':[-16.264,-1.819],'rock-tomb':[-17.783,4.496],panachranta:[8.457,7.424],
  catholicon:[15.138,-.531],omphalos:[18.75,-.014],icons:[20.965,-6.165],
  iconostasis:[31.944,.374],'catholicon-dome':[21.147,.032],apparition:[7.839,-26.428],magdalene:[6.564,-13.714],'noli-me-tangere':[10.341,-14.883],'pipe-organ':[4.145,-20.296],flagellation:[9.453,-23.986],'bronze-stations':[5.803,-28.866],'chapel-pavement':[5.182,-26.171],'arches-of-the-virgin':[21.438,-12.846],'basket-capital':[22.244,-16.392],'north-portico':[28.917,-17.634],'north-aisle':[30.193,-9.281],'chapel-of-the-bonds':[34.214,-18.438],'eagle-inlay':[36.429,-19.732],'carved-doorway':[38.483,-17.312],'prison-of-christ':[41.447,-18.976],'prison-grille':[43.513,-17.253],'eastern-stair':[45.938,4.116],derision:[46.233,9.391],division:[50.482,-.031],longinus:[46.218,-9.592]
 },
 edicule:Object.fromEntries(Object.entries({
  edicule:[4.52,.023],'chapel-of-the-angel':[2.631,.142],
  'holy-light':[2.374,-1.651],'stone-case':[1.365,.041],'chapel-lamps':[1.241,.993],
  'myrrh-bearers':[.14,.51],tomb:[-1.658,.246],'tomb-marble':[-2.041,-.438],
  'three-images':[-2.071,-1.022],'tomb-lamps':[-2.613,.09],
  'surviving-rock':[-2.237,.979],'year-1810':[-.908,.118]
 }).map(([k,[x,z]])=>[k,[x-shrineWest,z]])),
 calvary:{calvary:[32.824,14.24],'calvary-vault':[29.486,14.146],prothesis:[36.29,11.711],crucifix:[37.38,14.074],'silver-disc':[35.928,13.711],'our-lady':[35.737,17.083],'exposed-rock':[36.447,15.23],nailing:[32.949,20.554]},
 helena:{'vartan-gate':[73.307,-.936],'incised-crosses':[54.619,5.089],'north-altar':[75.663,.413],'grotto-stair':[69.571,10.112],'saint-helena':[62.226,5.782],'helena-dome':[68.295,2.476],khachkar:[68.289,-.376],'floor-mosaic':[67.568,5.619]},
 balcony:{'above-edicule':[9.169,6.765],'gallery-vault':[4.027,10.58]},
 western:Object.fromEntries(westernRoute.map(id=>{const [x,,z]=byId[id].pos;return [id,[x,z]]})),
 passage:{'michael-door':[32.291,27.808],'saint-michael':[34.833,28.333],'screen-crosses':[38.762,27.36],'michael-vault':[36.114,26.51],'chapel-stair':[35.883,24.048],'cross-in-stone':[41.36,23.822],'four-creatures':[44.864,19.839],'queen-of-sheba':[47.715,21.119],'carved-chair':[51.301,21.058],'monastery-door':[56.279,16.731]},
 terrace:{'deir-es-sultan':[75.364,10.239],'roof-light':[68.294,5.61],cloister:[55.972,5.162],'north-gate':[62.021,-6.987],cistern:[65.162,19.362],'monastery-bells':[65.435,32.464]},
 vartan:{'saint-vartan':[82.246,2.554],'vartan-altar':[87.331,1.061],'ship-stone':[87.64,4.156],'ship-inscription':[87.382,3.117],'cellar-stair':[82.349,-.513],'masons-marks':[82.232,-1.379]},
 quarry:{'quarry-floor':[84.849,2.262],'wall-two':[87.691,2.166]},
 grotto:{'finding-of-the-cross':[81.527,9.237],'three-nails':[84.262,11.754]}
}
export const onPlan=(id,key)=>Object.hasOwn(locations[key]||{},id)
const labels={},floors={}
for(const [k,pins] of Object.entries(locations)){
 labels[k]=Object.entries(pins).map(([id,p])=>[byId[id].index,...p])
 floors[k]=labels[k].map(([index])=>index)
}
const links={
 roofs:[],
 edicule:[['main',4.555,-2.158,'Main floor']],
 balcony:[['main',-.213,-3.724,'Main floor below']],
 western:[['main',17.307,36.944,'South courtyard']],
 main:[['western',12.818,32.519,'Through the Greek chapels'],['passage',32.233,27.823,'Through the Ethiopian chapels'],['balcony',6.602,10.239,'Virtual gallery'],['edicule',-.21,-3.48,'Inside the Edicule'],['calvary',24.634,19.804,'Up to Calvary'],['helena',51.113,6.382,'Down to St Helena']],
 calvary:[['main',23.727,16.314,'Down to main floor']],
 passage:[['main',29.111,29.223,'South courtyard'],['terrace',58.916,14.595,'Rooftop courtyard']],
 terrace:[['passage',56.216,16.5,'Down to the Ethiopian chapels'],['helena',68.321,10.891,'St Helena below']],
 helena:[['vartan',76.395,-1.683,'Virtual visit to St Vartan'],['terrace',68.311,1.001,'Rooftop above'],['main',49.176,5.776,'Main floor'],['grotto',74.338,10.217,'Down to grotto']],
 vartan:[['helena',78.876,.296,'Return to St Helena'],['quarry',83.571,-.659,'Below the chapel']],
 quarry:[['vartan',81.91,-.466,'Up to St Vartan']],
 grotto:[['helena',73.126,10.245,'Up to St Helena']]
}
// In a small overview, keep the most useful landmarks. Extra stops reappear
// with zoom, list focus or hover. The full stop list is always available.
const landmarks=[
 'courtyard','edicule','catholicon','apparition','syriac-chapel','prison-of-christ','stone-of-unction',
 'rotunda','magdalene','portals','chapel-of-adam','iconostasis','eastern-stair','longinus','arches-of-the-virgin',
 'tomb','rock-tomb','coptic-chapel','derision','catholicon-dome','chapel-of-the-bonds','panachranta',
 'calvary-stairs','division','rock-window','holy-women','north-portico','chapel-of-the-angel'
]
export function activeLevel(ctrl){
 const {mode,id,cut,exact}=ctrl.state
 if(mode==='section')return ctrl.state.level||sectionLevel(cut)
 if(mode!=='interior')return station(id)?.type==='orbit'?'roofs':'main'
 const {x,y,z}=ctrl.view.eye
 if(x+shrineWest> -3.22&&x+shrineWest<4.78&&Math.abs(z)<1.927&&y>0&&y<3.26)return 'edicule'
 if(x<18&&y>8)return 'balcony'
 if(inWestern(x,y,z)||exact&&byId[id]?.western)return 'western'
 if(inPassage(x,y,z)||exact&&byId[id]?.passage)return 'passage'
 if(x>54&&y>3.5)return 'terrace'
 if(trench(x,z))return y<vy-.53?'quarry':'vartan'
 if(y< -5.63)return 'grotto'
 if(y< -.25)return 'helena'
 if(y>3.24&&z>7&&x>19)return 'calvary'
 return exact?levelFor(id):'main'
}
export function plan(ctrl,level,active){
 const [x0,y0,x1,y1]=bounds[level],roof=level==='roofs',western=level==='western'
 const style=(x,z)=>`left:${100*(x-x0)/(x1-x0)}%;top:${100*(z-y0)/(y1-y0)}%`
 const {eye:p,yaw}=ctrl.view
 const locate=activeLevel(ctrl)===level&&ctrl.state.mode==='interior'&&p.x>x0&&p.x<x1&&p.z>y0&&p.z<y1
 const you=locate?`<span class="you" role="img" data-name="Current location" style="${style(p.x,p.z)};--turn:${-deg*yaw}deg" aria-label="Current location, ${ctrl.state.exact&&byId[ctrl.state.id]?.title||ctrl.location}"></span>`:''
 const number=i=>padded(western?westernRoute.indexOf(stops[i].id)+1:roof?aerial.indexOf(stops[i].id)+1:i+1)
 const floorLabels=labels[level].map(([i,x,z])=>{
  const s=stops[i]
  const outside=roof&&s.pos[2]!==clamp(s.pos[2],az,bz)
  return `<button style="${style(x,z)}" ${outside?'data-edge="'+(s.pos[2]>bz?'south':'north')+'"':''} data-name="${s.title}${outside?' · beyond plan':''}" data-place="${s.id}" class="plan-pin" aria-label="Visit ${s.title}" aria-pressed="${active===s.id}"><span>${number(i)}</span></button>`
 }).join('')
 const linksHTML=links[level].map(([id,x,z,n])=>`<button style="${style(x,z)}" class="connector" data-layer="${id}" aria-label="${n}" data-tip="${n}">${icon(western?'next':id==='western'?'prev':level==='grotto'||level==='quarry'||level==='vartan'&&id==='helena'||level==='main'&&(id==='calvary'||id==='balcony'||id==='passage')||level==='passage'&&id==='terrace'||level==='helena'&&!['grotto','vartan'].includes(id)?'up':'down')}</button>`).join('')
 return `<nav class="map-tabs" aria-label="Choose floor">${Object.entries(maps).map(([k,v])=>`<button data-layer="${k}" aria-pressed="${k===level}">${v.title}</button>`).join('')}</nav>
 <div class="plan-columns"><div class="map-illustration${roof?' roof-map':western?' west-map':''}" tabindex="0" aria-label="Interactive plan. Plus or minus to zoom. Arrow keys to pan after zooming." data-span="${x1-x0},${y1-y0}">
 <div class="map-crop" style="aspect-ratio:${(x1-x0)/(y1-y0)};--ratio:${(x1-x0)/(y1-y0)}">
   <img src="${resource('data/plans/'+level+'.webp')}" alt="${roof?'Overhead view showing the bell tower, both domes and the virtual flight':maps[level].title+' plan with walkable areas in green'}">
   ${roof||western?routeTrace(roof):''}
 </div>
 <svg class="map-lines" aria-hidden="true"></svg>
 <div class="map-places">${floorLabels+linksHTML+you}</div>
 <output class="map-tip" aria-hidden="true" hidden></output>
 ${controls('plan').replace('</div>','<button data-paper="measure" aria-label="Measure on the model" aria-pressed="false" title="Measure on the model">'+icon('ruler')+'</button></div>')}
 <div class="map-ruler" hidden><span aria-live="polite"></span><button aria-label="Finish measuring">${icon('close')}</button></div>
 <div class="orientation"><b>N</b><i></i></div>
 <div class="map-key"><span><b></b>${western?'Guided walk':roof?'Flight path':'Walking route'}</span>${locate?'<span><b></b>Your view</span>':''}<span class="map-scale"></span>${level==='main'?'<span class="map-hint" hidden>Zoom for more</span>':''}</div>
 </div>
 <div class="map-list">
   <div class="subtext">${western?'Three chapels on the parvis':roof?'The bells and the two domes':level==='balcony'?'Virtual gallery':'Select a stop'}</div>
   ${roof?`<div class="roof-about"><p class="gallery-info">The line follows a virtual flight through the belfry. Pins mark camera positions. Arrows indicate views from beyond the edge of the plan.</p>
    <div><button data-tour="sky">${icon('play')} Guided flight</button><button data-centres>${icon('ruler')} Dome centres</button></div></div>`:''}
   ${western?`<div class="roof-about"><p class="gallery-info">Enter from the right. St John connects the Forty Martyrs below the bell tower to St James on the south. The line follows the tour in stop order.</p>
   <div><button data-tour="western">${icon('play')} Guided walk</button><button data-go="chapel-views">${icon('compare')} Compare photos</button><button data-go="drawing-parvis">${icon('ruler')} 1914 plan</button></div></div>`:''}
   ${level==='passage'?'<p class="gallery-info">The two chapels appear together here. The stair rises about 3.3 m from St Michael to the upper chapel in this reconstruction.</p>':''}
   ${level==='balcony'?'<p class="gallery-info">Explore the reconstructed passage above the south aisle. Access here is virtual.</p>':''}
   ${level==='vartan'?'<p class="gallery-info">This virtual visit begins beyond the closed grille in St Helena. Physical access is restricted.</p>':level==='quarry'?'<p class="gallery-info">These two virtual viewpoints show separate sides of the same foundation. The wall between them remains in place.</p>':''}
   ${floors[level].map(i=>{
    const s=stops[i]
    return (roof&&i===floors.roofs[flightRoute.length]?'<div class="subtext roof-others">More exterior views</div>':'')+`<button class="row stop-row" data-place="${s.id}" aria-pressed="${active===s.id}"><small>${number(i)}</small><span>${s.title}</span>${icon('next')}</button>`
   }).join('')}
   ${links[level].map(([id,x,z,title])=>`<button data-layer="${id}" class="row floor-row">${icon('layers')}<span>${title}</span>${icon('next')}</button>`).join('')}
   ${roof?'<button class="map-cut roof-return" data-layer="main">'+icon('layers')+' Main floor</button>':`<button class="map-cut" data-slice="${level}">${icon('orbit')}View in 3D</button>`}
 </div></div>`
}

// Screen-space pins preserve their touch size while the floor plan moves.
// At small scales, untangle the pins and connect them to their actual position.
export function preparePlan(modal){
 const $=s=>modal.querySelector(s)
 const frame=$('.map-illustration'),mount=$('.map-crop'),roof=frame.classList.contains('roof-map')
 const [width,depth]=frame.dataset.span.split(',').map(Number)
 const labels=Array.from(frame.querySelectorAll('.plan-pin,.connector,.you'),el=>({
  el,l:parseFloat(el.style.left)/100,t:parseFloat(el.style.top)/100,
  id:el.dataset.place,title:el.dataset.name||el.getAttribute('aria-label'),fixed:el.classList.contains('you')
 }))
 const hint=$('.map-hint')
 const viewer=labels.find(q=>q.fixed),current=labels.find(q=>q.el.matches('[aria-pressed=true]'))
 const scaleBar=$('.map-scale'),ruler=$('.map-ruler'),lines=$('.map-lines'),tip=$('.map-tip')
 const pins=$('.map-places'),measure=$('[data-paper=measure]'),tools=$('.paper-tools'),north=$('.orientation')
 const {hypot,max,min}=Math
 let measuring=false,centres=false,points=[],hovered=null,layout
 function highlight(item,scroll,painting=false){
   const previous=hovered
   if(hovered&&hovered!==item)hovered.el.classList.remove('pin-hover')
   if(item===null||measuring||!item){
     hovered=null;tip.hidden=true
     if(previous?.extra&&!painting&&!measuring)paint(layout)
     return
   }
   hovered=item
   item.el.classList.add('pin-hover')
   if(!painting&&(item.el.hidden||previous!==item&&previous?.extra))paint(layout)
   const {W,H}=layout
   tip.hidden=false;tip.textContent=item.title
   tip.style.left=clamp(item.x,tip.offsetWidth/2+6,W-tip.offsetWidth/2-6)+'px'
   tip.style.top=(item.y<58?item.y+20:item.y-23-tip.offsetHeight)+'px'
   if(scroll&&!item.fixed){
     if(item.x<31||item.x>W-60||item.y<32||item.y>H-32)api.center(item.l,item.t)
     const row=item.id&&$('.stop-row[data-place="'+item.id+'"]')
     if(row)row.scrollIntoView({block:'nearest'})
   }
 }
 function paint(q){
  const {W,H,w,h,scale,position}=q
  const span=w*scale
  const count=!hint||span>=480?Infinity:span<190?7:span<260?13:span<365?20:28
  if(hint)hint.hidden=measuring||count===Infinity||scale>1.05
  layout=q
  const px=w*scale/width
  const bar=[.1,.2,.5,1,2,5,10,20,50,100].filter(s=>s*px<=min(.3*W,102)).pop()||.1
  scaleBar.textContent=bar+' m'
  scaleBar.style.width=(bar*px).toFixed(1)+'px'
  const drawings=[]
  if(measuring){
    if(points.length===2){
      const [a,b]=points.map(p=>position(...p))
      drawings.push(`<path class="ruler-line" d="M${a}L${b}"/>`)
    }
    for(let p of points){
     const [u,v]=position(...p)
     drawings.push(`<circle class="point-aim" cx="${u}" cy="${v}" r="5"/>`)
    }
    lines.innerHTML=drawings.join('')
    return
  }
  const size=clamp(min(H,W)/22+4,18.5,27)
  frame.style.setProperty('--label-size',size+'px')
  const active=[]
  const selected=count===Infinity?null:landmarks.slice(0,count)
  for(let a of labels){
   a.extra=!!(selected&&a.id&&a!==current&&!selected.includes(a.id))
   a.el.hidden=a.extra&&a!==hovered
   if(a.el.hidden)continue
   active.push(a)
   const [u,v]=position(a.l,a.t)
   a.u=a.x=u;a.v=a.y=v
  }
  // Only the visitor marker is immovable. The tie break below is deterministic.
  // Space the square hit areas as well as the visible round labels.
  const delta=max(size+5.25,26)
  const safety=Math.ceil(delta*.5)+2
  const l=tools.offsetLeft-safety,t=tools.offsetTop-safety
  const key=roof&&$('.map-key'),keyRight=key?key.offsetLeft+key.offsetWidth+safety:0,keyBottom=key?key.offsetTop+key.offsetHeight+safety:0
  const up=north.offsetTop+north.offsetHeight+safety,left=north.offsetLeft-safety
  for(let k=0;k<78;k++){
   let moved=false
   for(let j=0;j<active.length;j++){
    let a=active[j]
    for(let m=0;m<j;m++){
     let b=active[m],dx=a.x-b.x,dy=a.y-b.y
     let dist=max(Math.abs(dx),Math.abs(dy))
     if(a.fixed||b.fixed)dist=hypot(dx,dy)*.844
     if(dist>=delta-.1)continue
     if(dist<.01){dx=Math.sin(j*2.1);dy=Math.cos(j*2.1);dist=1}
     let gap=(delta-dist)/(a.fixed||b.fixed?1:2),rx=dx/dist*gap,ry=dy/dist*gap
     if(!a.fixed){a.x+=rx;a.y+=ry}
     if(!b.fixed){b.x-=rx;b.y-=ry}
     moved=true
    }
    if(!a.fixed&&scale<1.05){
      let x=clamp(a.x,18,W-18),y=clamp(a.y,18,H-18)
      if(x<keyRight&&y<keyBottom)y=keyBottom
      if(x>l&&y>t)x=l
      if(x>left&&y<up)x=left
      if(x!==a.x||y!==a.y)moved=true
      a.x=x;a.y=y
    }
   }
   if(!moved)break
  }
  for(let a of active){
   a.el.style.left=a.x+'px';a.el.style.top=a.y+'px'
   if(hypot(a.x-a.u,a.y-a.v)>size*.61){
     drawings.push(`<path d="M${a.x} ${a.y}L${a.u} ${a.v}"/><circle cx="${a.u}" cy="${a.v}" r="1.7"/>`)
   }
  }
  lines.innerHTML=drawings.join('')
  if(hovered)highlight(hovered,false,true)
 }
 function info(){
   let message
   if(points.length<2)message=points.length?'Select the end point':'Select a start point'
   else{
    const [[u,v],[a,b]]=points
    const d=hypot((u-a)*width,(v-b)*depth)
    message=(centres?'Dome centres':'Model distance')+' ≈ '+d.toFixed(d<2?2:1)+' m'
   }
   ruler.querySelector('span').textContent=message
 }
 function toggle(){
   measuring=!measuring;points=[];centres=false
   highlight(null)
   ruler.hidden=!measuring;pins.hidden=measuring
   if(measuring)info()
   frame.classList.toggle('measuring',measuring)
   measure.setAttribute('aria-pressed',measuring+'')
   api.show()
 }
 function custom(k,api){
   if(k==='measure'){toggle();return true}
   if(k==='in'&&api.scale===1&&!measuring){
     const target=viewer||current
     const center=roof?[.335,.45]:width>=60?[.424,.366]:[.5,.5]
     api.center(target?.l??center[0],target?.t??center[1],1.82)
     return true
   }
   return false
 }
 const {api,release}=paper(frame,mount,{paint,custom,limit:8,point(p){
   if(!measuring||p.some(q=>q<0||q>1))return
   if(points.length===2){points=[];centres=false}
   points.push(p);info();api.show()
 }})
 if(roof) $('button[data-centres]').onclick=()=>{
    if(!measuring)toggle()
    const list=$('.map-list')
    list.scrollTop=0
    centres=true
    points=[[0,0],[domeX,domeZ]].map(([x,z])=>[(x-ax)/width,(z-az)/depth])
    info();api.center((domeX*.5-ax)/width,(domeZ*.5-az)/depth,Math.min(2.67,layout.W/layout.w*2.67))
    ruler.querySelector('button').focus({preventScroll:true})
 }
 ruler.querySelector('button').onclick=()=>{toggle();measure.focus()}
 for(let item of labels){
   if(item.fixed)continue
   const row=item.id&&$('.stop-row[data-place="'+item.id+'"]')
   for(let e of [item.el,row].filter(Boolean)){
     e.onpointerenter=ev=>{if(ev.pointerType==='mouse'&&!ev.buttons)highlight(item)}
     e.onpointerleave=()=>highlight(null)
     e.onfocus=()=>{if(e.matches(':focus-visible'))highlight(item,true)}
     e.onblur=()=>highlight(null)
   }
 }
 // Keep the selected location in the list when orientation changes.
 const list=$('.map-list')
 let touched=false
 function reveal(){
   let row=list.querySelector('[aria-pressed=true]')
   if(row&&!touched&&!measuring){
     const a=row.getBoundingClientRect(),b=list.getBoundingClientRect()
     if(a.top<b.top+9||a.bottom>b.bottom-9)list.scrollTop+=a.top-b.top-(b.height-a.height)*.5
   }
 }
 reveal()
 const view=new ResizeObserver(reveal);view.observe(list)
 list.addEventListener('wheel',()=>touched=true)
 list.addEventListener('touchmove',()=>touched=true)
 frame.addEventListener('pointerdown',()=>highlight(null))
 return ()=>{view.disconnect();release()}
}
