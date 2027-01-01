// Photo marks and architectural axis points live in the same local metre frame.
// The estimates share reconstruction inputs. Neither is independent survey data.
import catalogue from './landmarks.json' with {type:'json'}

export const sites={
 unction:{
   name:'Stone of Unction',short:'Stone of Unction',stop:'stone-of-unction',plate:'hall',
   angles:['From the doors','West corner','From the north'],
   info:'Four metal balls mark the corners of the marble setting. Their centres give a repeatable way to compare two long sides and two ends. The stone inside the setting has its own irregular outline.',
   note:'The brass finials are idealised as a rectangle. Their centres lie inside the metal. The setting also has a base that projects beyond them.',
   pairs:[
    [0,1,'North finials','The two balls on the mosaic side give the distance between their centres. The innermost slab is shorter.'],
    [2,3,'South finials','The nearer pair faces the church doors. Compare this span with the pair across the slab.'],
    [0,2,'West end','Cross the short side closest to the Rotunda. The model places the centres of the two balls at the same height.'],
    [1,3,'East end','On the side nearest Calvary the marks run from the mosaic to the entrance.'],
    [0,3,'Across the setting','The diagonal between opposite ball centres runs above the stone. The model uses four identical finials.'],
    [6,7,'Base facing the doors','These lower corners belong to the projecting base. Reflections in the paving make its edge difficult to place.']
   ]
 },
 adam:{
   name:'Chapel of Adam',short:'Chapel of Adam',stop:'chapel-of-adam',plate:'rock',
   angles:['Through the arch','Beside the altar','At the gate'],
   info:'The chapel lies under Calvary. The posts of the low screen stand in front of the altar. The small window beyond it gives a view of the rock.',
   note:'The gate dimensions run to post axes, cross centres and the pavement. At the window the reference is the outer face of the iron frame. An image mark may fall on a nearby edge.',
   pairs:[
    [0,3,'Across the gate','Follow the rounded post heads across the front of the chapel. The line measures the centres of the outer posts.'],
    [1,2,'Inner posts','The inner posts flank the wooden doors. Their centre spacing exceeds the clear opening.'],
    [0,1,'North panel','Measure across the panel to the left of the doors. The model repeats this spacing on the other side.'],
    [2,3,'South panel','The carved relief between the two posts makes a useful landmark. Its projecting border sits in front of the gate axis.'],
    [15,1,'Second post','Compare the direct distance and the rise from the pavement to the head of the post. A slight horizontal offset can come from placing the marks.'],
    [19,20,'Two carved crosses','Look for a cross in a circle on each wooden door. This short distance runs between the centres of the two reliefs.'],
    [8,6,'Left window jamb','The left edge of the iron frame sits beyond the table. The marks give the size of the frame and reveal little about the depth of the rock.'],
    [9,7,'Right window jamb','The opposite edge follows the same slope in the reconstruction. The frame is slightly inclined.'],
    [6,7,'Top of the window','The frame turns with the curved wall. A flat view makes the opening look narrower than its full width.'],
    [10,11,'Front of the altar','The corners follow the visible cloth at the front of the table. Hanging fabric can move and conceal the stone below.']
   ]
 },
 women:{
   name:'Station of the Holy Women',short:'Holy Women',stop:'holy-women',plate:'women',
   angles:['From the entrance','Under the canopy','Across the hall'],
   info:'At the west end of the entrance hall a marble canopy surrounds a lamp. Four slender shafts rise from the paved base to the curls below the arches.',
   note:'The model repeats a square arrangement. Its vertical reference runs from the start of the tapered shaft to the centre of a capital scroll. The marked feet and visible scrolls can sit to one side of those axes.',
   pairs:[
    [0,4,'Foot to scroll','Follow the near shaft up to the carved scroll beneath the arch. Compare its rise with the sloping line between the marks.'],
    [0,2,'East pair','Two feet on the side facing the Stone of Unction give the spacing along the east edge.'],
    [1,0,'North pair','The far foot is difficult to distinguish against the masonry. Compare the change on leaving out a photograph with that of the east pair.'],
    [3,2,'South pair','Follow the two feet beside the aisle. The canopy is square in the model and the image marks give slightly different spans on the four sides.'],
    [1,3,'West pair','The western feet are furthest from the main entrance and partly obscured in some photographs.'],
    [8,11,'Lamp to crown','Look up from the lamp support to the crosswork over the little roof. The two marks are at different depths.'],
    [2,6,'South-east shaft','The metal screen in the foreground partly obscures the shaft. Compare the rise here to the north-east corner.']
   ]
 }
}
export const groups=Object.keys(sites)
export const areaFor=id=>groups.find(k=>sites[k].stop===id)||
 (id==='rock-window'?'adam':id==='winged-lamp'?'women':null)
export const study=k=>catalogue[k]
export const length=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
const rounded=n=>Number(n.toFixed(6))
// A span may look stable while one or both endpoints move sideways a long
// way. Report the full 3D displacement as well as the change in length.
function sensitivity(mark,sources){
 const trials=mark.rays.map(i=>({camera:sources[i].key,shift:rounded(length(mark.leave[i],mark.fit)),xyz:mark.leave[i]}))
 return {refit:mark.fit,maxShift:Math.max(...trials.map(t=>t.shift)),trials}
}
export function stats(k,a,b){
 const {marks,sources}=study(k),x=marks[a],y=marks[b]
 const delta=y.p.map((n,i)=>rounded(n-x.p[i]))
 const direct=length(x.p,y.p),horizontal=Math.hypot(delta[0],delta[2])
 const model=x.model&&y.model?length(x.model,y.model):null
 const heldOut=[],endpoints=[]
 let fit=null,largest=null
 if(x.fit&&y.fit){
   endpoints.push(sensitivity(x,sources),sensitivity(y,sources))
   fit=length(x.fit,y.fit)
   for(const id of new Set([...x.rays,...y.rays])){
     const d=length(x.leave[id]||x.fit,y.leave[id]||y.fit)
     const change=d-fit
     heldOut.push({camera:sources[id].key,change:rounded(change),length:rounded(d)})
     if(!largest||Math.abs(change)>Math.abs(largest.change))largest=heldOut.at(-1)
   }
 }
 return {direct,horizontal,rise:delta[1],delta,model,fit,heldOut,largest,endpoints}
}
export function validPair(k,a,b){
 const m=Object.hasOwn(sites,k)&&study(k).marks
 return !!m&&a!==b&&[a,b].every(i=>Number.isInteger(i)&&i>=0&&i<m.length&&m[i].support>=2)
}
export function spanFrom(k,i){
 const row=sites[k].pairs[i]
 return {k,a:row[0],b:row[1]}
}
export function fromAddress(raw='',stop){
 const p=new URLSearchParams(raw)
 const k=Object.hasOwn(sites,p.get('site'))?p.get('site'):areaFor(stop)||groups[0]
 const [a,b]=['a','b'].map(t=>/^\d{1,2}$/.test(p.get(t))?Number(p.get(t)):-1)
 const view=Number(p.get('view'))
 const idx=[0,1,2].includes(view)?view:0
 const state={...(validPair(k,a,b)?{k,a,b}:spanFrom(k,0)),view:idx}
 if(p.get('mesh')==='1')state.mesh=true
 if(p.get('edges')==='1')state.edges=true
 if(p.has('cells')){
   const text=p.get('cells')
   const ids=/^\d{1,6}(,\d{1,6})?$/.test(text)?text.split(',').map(Number):[]
   const [w,h]=study(k).views[idx].size
   state.cells=ids.every(i=>i<Math.ceil(w/2)*Math.ceil(h/2))&&new Set(ids).size===ids.length?ids:[]
   state.mesh=true
 }
 return state
}
export function address({k,a,b,view=0,mesh,edges,cells}){
 const p=new URLSearchParams({site:k,a,b,view})
 if(mesh||cells)p.set('mesh','1')
 if(edges)p.set('edges','1')
 if(cells)p.set('cells',cells.join(','))
 return '#measurements?'+p
}
export function atlasAddress(k,a,b){
 const [x,y]=[a,b].map(i=>study(k).marks[i]),p=x.p,q=y.p
 const mid=p.map((n,i)=>rounded((n+q[i])/2))
 const {horizontal,direct,delta}=stats(k,a,b)
 const yaw=horizontal>direct*.16?Math.atan2(-delta[2],delta[0])*180/Math.PI:25
 const query=new URLSearchParams({mode:'cloud',plate:sites[k].plate,study:k,active:k,tilt:horizontal>direct*.37?22:7,
   focus:mid.join(','),span:rounded(Math.max(direct*2.15,1.2)),yaw:rounded(yaw),measure:[x,y].map(m=>k+'0.'+m.id).join('|')})
 return '#atlas?'+query
}
// Project a world point into the registered photograph in original pixel units.
export function imagePoint(camera,p){
 const {eye,R,lens:[f,u,v,k]}=camera
 const [x,y,z]=R.map(row=>row.reduce((s,t,i)=>s+t*(p[i]-eye[i]),0))
 if(z<=.01)return null
 const gain=f*(1+k*(x*x+y*y)/(z*z))/z
 return [u+x*gain,v+y*gain]
}
export function snapshot({k,a,b,view=0}){
 const d=study(k),x=d.marks[a],y=d.marks[b]
 const {direct,horizontal,rise,delta,model,fit,heldOut,endpoints}=stats(k,a,b)
 const sources=[...new Set([...x.rays,...y.rays])].map(i=>d.sources[i])
 return {site:'Church of the Holy Sepulchre, Jerusalem',study:sites[k].name,units:'metres',
  frame:'Rotunda centre at main floor. X towards the sanctuary, Y up, Z towards the entrance court.',
  notice:'Photographic estimates from a constrained reconstruction. The model shares inputs. No independent survey accuracy is implied.',
  measurements:{distance:rounded(direct),plan:rounded(horizontal),rise,delta,model:model==null?null:rounded(model)},
  landmarks:[x,y].map(({id,p,name,rays,model,px},index)=>({atlas:k+'0.'+id,label:name,xyz:p,modelXYZ:model,medianResidualPixels:px,cameras:rays.map(i=>d.sources[i].key),
    stability:endpoints[index]})),
  sensitivity:{method:'Equal-weight pixel fit with cameras fixed. Omit one image at a time from both endpoints. Changes are relative to the full refit, not uncertainty bounds.',refit:rounded(fit),heldOut},
  camera:d.sources[d.views[view].id].key,sources,tour:address({k,a,b,view}),atlas:atlasAddress(k,a,b)}
}
