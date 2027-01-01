// Positions above the pavement in the church frame. These are virtual
// cameras. The path enters and leaves the tower underneath the west bells.
const readings=[
 {id:'bell',length:21.3,times:[0,6.8,13.9],lines:[
   'Below the red roof, pairs of arches open on two faces of the bell tower.',
   'Find the corner between them. Three narrow bands of iron turn around it.',
   'This twelfth-century tower once rose higher. The top storeys came down in the eighteenth century.'],
  compare:['belfry-arches','era-tower','bands','tower-ridge'],other:['courtyard','ladder','cupola','lead-roofs']},
 {id:'suspended-bells',title:'Two tiers of bells',side:'Belfry · South face',
  summary:'A row of smaller bells hangs above a pair of larger mouths.',
  text:'The view from the courtyard is steep. The outer face of the arch conceals much of the lower bell, while the underside of a small bell catches the light. Guillaume Paumier’s photograph of 2011 helps place the crossbars. The number and spacing of fittings behind the arches are estimates.',
  photo:'suspended',compare:['suspended','bands','southwest-dome'],
  length:20.8,times:[0,6.9,13.9],lines:[
    'Look through the left opening. A small bell hangs high above the grille.',
    'The lower bell is wider. From the courtyard its lip almost disappears behind the sill.',
    'Here the two arches meet on a square pier. Follow the moulding over its head.']},
 {id:'west-bells',title:'Over the long terrace',side:'Belfry · West face',
  summary:'Two bells of unequal size hang against the openings beyond.',
  text:'Deror Avi photographed the tower twice along the terrace in February 2010. The nearer view shows the size of the bells. From farther back it is possible to see small bells on the far side under the lip of the nearer one. In the model the western bells are roughly 1.25 and 1 metre across.',
  photo:'western-bells',compare:['belfry-west','western-bells','southwest-dome'],
  length:21.4,times:[0,7,14.1],lines:[
    'Look along the roof from the west. There is an open space below each bell.',
    'The left bell is broader than its neighbour. The clapper hangs below its lip.',
    'We’ll pass through the space beneath it. This is a virtual flight into the tower.']},
 {id:'bell-loft',title:'Inside the belfry',side:'Bell tower · Virtual interior',
  summary:'The bright sky behind the bells makes their different profiles easy to see.',
  text:'A photograph in the Matson Collection shows three bells silhouetted against Jerusalem, with the Dome of the Rock in the distance. In one version of that image the sky is coloured blue-green. The ropes and fittings in the reconstruction draw on that view. The modern roof, grilles and hanging positions follow later photographs. The interior frame is conjectural.',
  photo:'matson-bells',compare:['matson-bells','matson-slide','belfry-arches','western-bells'],
  length:21.8,times:[0,7.2,14.6],lines:[
    'Look east. In the left opening the bells form a triangle against the daylight.',
    'A loop cast into the top of each bell holds it to an iron crossbar.',
    'Below the flared mouth, the clapper ends in a ring where the rope is tied.']},
 {id:'tower-flag',title:'A cross above the tiles',side:'South slope · Bell tower',
  summary:'A golden device sits where the red arms meet.',
  text:'The flag of the Greek Orthodox Patriarchate of Jerusalem flies from a pole on the southern slope. The emblem in the middle combines the Greek letters tau and phi. A separate metal cross stands above the point where the four tiled faces meet. The wind changes the outline of the flag from picture to picture.',
  photo:'tower-flag',compare:['tower-flag','tower-ridge','lead-ribs'],
  length:20.7,times:[0,6.7,13.1],lines:[
    'Follow the rows of red tiles up to the small metal cross on the ridge.',
    'The flagstaff stands lower down, on the slope facing the courtyard.',
    'Where the red arms cross, find the two gold letters on the flag of the Greek Orthodox Patriarchate.']},
 {id:'hatch',title:'The door in the lead',side:'Rotunda · Southeast stair',
  summary:'A stair from the gallery roof ends at a door set into the dome.',
  text:'An oblique view from the southwest reveals the curved stone support beneath this stair. In closer photographs, railings and scaffolding partly obscure the foot of the flight. Its position follows the aerial plan and the elevated photographs. The tread count and the hidden supports are estimates.',
  photo:'lead-sheets',compare:['lead-sheets','southwest-dome','drum','lead-ribs'],other:['lead-roofs'],
  length:21,times:[0,6.9,13.8],lines:[
    'Here the stair climbs from the lower roof to the foot of the great dome.',
    'The handrails turn in at the top, where the curved wall begins to bend away.',
    'Look above the door. Its little pitched hood diverts rain onto the lead sheets.']},
 {id:'lead-seams',title:'How the sheets meet',side:'Rotunda · Leadwork',
  summary:'The seams run in long strips from the gutter towards the opening above the Tomb.',
  text:'In the photographs, the edges of adjacent sheets rise together to form narrow rolls. The strips taper to allow for the change of circumference. We modelled about 124 divisions on this roof. The number and spacing of the short cross joints are approximate. The doorway and ladder provide useful points of reference in the two wider views.',
  photo:'west-eaves',compare:['west-eaves','lead-sheets','lead-ribs','southwest-dome'],other:['lead-roofs'],
  length:21.6,times:[0,6.8,13.7],lines:[
    'Pick one raised seam and follow it up the curve of the Rotunda.',
    'The next seam draws closer as the lead strips narrow towards the top.',
    'Short transverse joints divide the strips. In this light they look almost like courses of stone.']},
 {id:'vent-ring',title:'The ring of louvres',side:'Rotunda · Lantern',
  summary:'Under the projecting rim, narrow slats turn the circle into a many-sided drum.',
  text:'A ring of short uprights divides the lantern into bays. The horizontal blades sit in shadow beneath the eaves. The model uses thirty-two bays, an estimate from oblique photographs. Inside the Rotunda twelve groups of golden rays mark the same centre high above the Edicule.',
  photo:'lead-ribs',compare:['lead-ribs','crosses-east','west-eaves','lamp-oculus'],other:['rotunda','gallery-vault'],
  length:22,times:[0,7,14.6],lines:[
    'Where the lead ends, look for the narrow band of dark horizontal slats.',
    'Above them, short ribs divide the shallow cap into wedges around the foot of a cross.',
    'Inside the church, golden rays surround the opening directly above the Tomb.']},
 {id:'wheel-cross',title:'A wheel around the cross',side:'Rotunda · Western crown',
  summary:'Sky shows through a narrow ring connecting the four arms.',
  text:'In distant views the cross almost disappears against the skyline. The open wheel, diagonal ornaments and rounded ends show more clearly against the sky in a view from the northeast. Its summit in the reconstruction is about forty metres above the main floor. The exact curvature, metal section and reverse face remain uncertain.',
  photo:'crosses-east',compare:['crosses-east','from-hospice','lead-ribs'],other:['rotunda','edicule'],
  length:19.8,times:[0,6.4,13.1],lines:[
    'Look through the wheel. A narrow rim joins the four arms of the cross.',
    'Smaller diagonal ornaments reach towards the spaces between the arms.',
    'The shaft below carries a sequence of raised rings. Now compare the eastern cross.']},
 {id:'east-crown',title:'The cross over the choir',side:'Catholicon · Eastern crown',
  summary:'Small pierced circles mark the ends of the three free arms.',
  text:'The great horizontal bar widens towards the ends. Recessed strips, bosses and open circles break up its reflection. Photographs taken against the distant hills and against an overcast sky separate the outline of the metalwork from the detail of its face. This cross and the wheel over the Rotunda rise to nearly the same height.',
  photo:'roof-cross',compare:['roof-cross','cross-arms','crosses-east','drum'],other:['catholicon-dome'],
  length:21.7,times:[0,7.2,14.5],lines:[
    'The eastern cross has broad arms. Each end carries a small open circle.',
    'Look along the shaft for the darker strip inside the bright border.',
    'The base rests on a ribbed cap. Farther back you can see the lantern over the Tomb.']},
 {id:'eastern-drum',title:'Windows high above the choir',side:'Catholicon · Eastern drum',
  summary:'Tall windows open between broad projecting strips of stone.',
  text:'The drum lifts the dome above the four arches of the crossing. Its windows admit daylight to the great mosaic of Christ Pantocrator. Below the lead rim a series of small projecting blocks casts a line of shadows. Compare these with the photographs from the tower of the Redeemer.',
  photo:'drum',compare:['drum','lanterns','pantocrator'],other:['catholicon-dome','catholicon'],
  length:20.9,times:[0,6.7,13.9],lines:[
    'The metal covering ends at a projecting rim carried on short stone blocks.',
    'Below the blocks the wall turns outwards. Flat faces interrupt the curve of the drum.',
    'The window lights the dome above the choir. From inside you can look up to the mosaic.']},
 {id:'roof-plan-view',title:'Reading the church from above',side:'Aerial view · South',
  summary:'The red roof is a landmark for finding the south door.',
  text:'In the aerial photograph of 2012, follow the roof of the south transept back from the entrance to the smaller drum. Turn west past the channel between the two domes to find the Rotunda. The centres of the two roofs in the model are about 21 metres apart. Their outlines can be checked against eight photographs in the architectural studies.',
  photo:'roof-plan',compare:['roof-plan','wiki-air-nw','wiki-air-north'],other:['roofscape','north-roofs','cupola','portals','rotunda'],
  length:22.5,times:[0,7.6,14.8],lines:[
    'From here, the small red roof marks the bell tower beside the entrance.',
    'Behind it the great dome covers the Rotunda. The Tomb stands below its central ring.',
    'The smaller dome marks the choir. Choose either room to continue your visit from the floor.']}
]

const views={
 'bell':[24.331,26.984,52.304,6.902,21.792,27.123,48],
 'suspended-bells':[6.582,21.283,37.024,6.582,23.71,30.34,39.88],
 'west-bells':[-10.688,21.686,25.217,2.603,23.537,26.992,33.2],
 'bell-loft':[6.014,23.261,26.466,10.151,23.756,25.738,61.1],
 'tower-flag':[7.451,32.327,38.665,9.038,31.527,30.604,46.21],
 'hatch':[13.01,20.377,15.336,6.584,21.492,11.239,57.427],
 'lead-seams':[-5.82,26.273,16.445,-0.492,26.224,10.65,51.5],
 'vent-ring':[7.366,36.471,4.749,0,35.122,0,35.28],
 'wheel-cross':[6.851,38.028,-1.349,0,38.951,0,25.923],
 'east-crown':[29.835,37.084,-2.119,21.1466,37.29,0.0316,38.62],
 'eastern-drum':[34.225,24.617,4.328,21.1466,25.417,0.0316,43.95],
 'roof-plan-view':[32.593,77.584,45.07,12.813,17.362,8.181,56.7]
}
export const flightRoute=['roofscape',...readings.map(s=>s.id)]
export function setFlightGuide(stops){
 const first=stops.find(s=>s.id==='roofscape')
 first.nearby=['bell',...first.nearby.filter(k=>k!=='bell')]
 for(let i=0;i<readings.length;i++){
   const {other,...reading}=readings[i]
   const id=reading.id,v=views[id]
   let s=stops.find(p=>p.id===id)
   if(!s){
     s={id,type:'orbit',ref:'harvey',pos:v.slice(0,3),look:v.slice(3,6),focus:v.slice(3,6),fov:v[6]}
     stops.push(s)
   }
   Object.assign(s,reading,{reading:true,flight:true,speech:reading.lines.join(' '),
    nearby:[flightRoute[i],flightRoute[i+2],...(other||[])].filter(Boolean)})
 }
}

// Each vertex is an eye, architectural target and vertical field of
// view. A centripetal spline with distance and angular resampling keeps
// the camera clear of objects as it changes from distant to near views.
export const flights=[
 [7390,[
   [41.421,41.168,65.517,10.043,22.885,18.419,39],
   [30.791,32.562,58.746,8.692,21.476,26.159,43]]],
 [6630,[
   [16.442,24.642,45.515,7.582,22.671,30.667,42],
   [10.22,22.169,41.087,6.664,23.402,31.154,39.5]]],
 [9300,[
   [2.317,21.922,37.167,6.576,23.621,30.87,42],
   [-3.291,22.491,36.285,5.094,23.832,30.472,44.5],
   [-8.207,22.536,33.855,3.041,23.881,28.921,42],
   [-10.332,22.097,29.899,2.474,23.76,27.063,38]]],
 [11560,[
   [-6.391,21.963,26.682,2.229,23.531,27.658,43],
   [-2.038,22.479,27.925,2.995,23.404,28.212,57.5],
   [.732,22.751,28.271,3.906,23.085,28.333,67],
   [2.231,22.715,28.342,6.23,23.022,28.387,70],
   [3.322,22.669,28.203,7.012,22.896,28.257,72],
   [4.191,22.656,28.115,8.483,22.957,27.892,68],
   [5.041,22.836,27.779,9.846,23.431,26.284,65]]],
 [17860,[
   [5.936,23.464,26.106,8.043,23.934,23.513,63],
   [5.782,23.49,25.864,5.162,23.917,23.531,66],
   [5.458,23.267,25.577,3.334,23.882,25.319,63],
   [4.507,22.829,25.307,2.155,23.034,25.361,67],
   [3.559,22.67,25.304,.072,22.816,25.392,69],
   [2.221,22.622,25.391,-2.295,22.874,25.664,69],
   [.507,22.883,25.805,-5.89,23.201,28.474,66],
   [-2.908,24.798,28.336,-5.154,24.477,35.326,60],
   [-4.084,27.45,32.64,1.524,27.551,36.915,57],
   [-2.619,29.494,36.366,5.121,28.967,31.264,54],
   [1.328,31.274,38.151,8.339,30.138,30.739,50],
   [4.511,32.066,38.881,8.991,31.14,30.64,49]]],
 [10060,[
   [11.154,33.097,37.045,9.767,31.498,30.142,46],
   [14.554,33.367,32.027,7.642,27.858,22.588,49],
   [15.664,31.057,26.972,7.454,24.518,13.543,51],
   [14.77,27.045,21.31,6.896,22.933,10.318,54],
   [13.681,23.756,17.449,6.814,22.077,10.597,57]]],
 [8490,[
   [10.464,21.264,17.739,6.667,22.479,10.451,55],
   [6.467,22.859,18.811,6.03,23.443,10.894,53],
   [2.594,24.921,18.403,4.284,24.644,11.163,49],
   [-1.457,25.953,17.799,2.399,25.356,11.089,51]]],
 [11190,[
   [-7.529,29.841,14.647,-2.053,28.771,9.54,51],
   [-6.32,33.207,12.36,-2.348,31.294,7.639,51],
   [-2.179,35.664,10.109,-.791,33.587,4.362,49],
   [2.862,36.528,8.516,.057,34.683,1.904,43],
   [5.673,36.763,6.767,0,35.112,.508,38]]],
 [6610,[
   [7.892,36.823,3.417,0,36.082,0,34],
   [7.833,37.612,.879,0,37.903,0,30]]],
 [11080,[
   [8.431,39.461,-4.846,0,38.773,0,31],
   [12.476,41.19,-8.441,4.14,37.891,-.481,43],
   [18.917,42.31,-10.658,12.939,36.08,.746,54],
   [25.369,40.462,-9.26,20.589,36.368,.041,48],
   [28.921,38.691,-5.921,21.155,37.16,.103,43]]],
 [7100,[
   [30.724,34.388,-.217,21.306,34.74,.103,39],
   [32.393,30.42,1.466,21.227,29.469,.098,43],
   [33.791,26.974,3.703,21.146,26.769,.041,44]]],
 [12130,[
   [36.942,27.996,10.465,21.149,26.239,.124,43],
   [40.117,34.871,18.486,19.688,23.886,.972,45],
   [42.746,45.199,28.64,18.926,21.933,4.859,49],
   [41.981,59.199,38.919,16.601,20.439,6.341,51],
   [36.551,70.688,44.091,14.361,18.714,7.548,54]]]
].map(([ms,mid],i)=>[flightRoute[i],flightRoute[i+1],ms,mid])
import {approachesByAir} from './approaches.mjs'
flights.push(...approachesByAir)
// Direction is interpolated on the unit sphere, so looking across
// the tower never takes the short cut through a pier. Sample travel in
// metres and radians together to avoid a sudden swing in the belfry.
export function flightPath(a,b,from,to,pose){
 const item=flights.find(([x,y])=>x===a&&y===b||x===b&&y===a)
 if(!item)return
 const [first,,ms,mid,landing]=item,reverse=first!==a
 const start=reverse?to:from,finish=reverse?from:to
 // The two end views already have the right portrait framing. Apply
 // the same angular correction to each intervening keyframe.
 const portrait=Math.max(0,Math.min(1,(1.27-innerWidth/innerHeight)/.78))
 const views=[start,...mid.map(p=>{
   const h=landing?(finish.eye.y-landing)*(p[7]||0):0
   return pose([p[0],p[1]+h,p[2]],p.slice(3,6),Math.min(100,p[6]+portrait*Math.min(35,p[6]*.49)))
 }),finish]
 const {max,min,sqrt,hypot}=Math
 const vector=v=>v.focus.clone().sub(v.eye).normalize()
 const travel=(p,q)=>hypot(p.eye.distanceTo(q.eye),6.83*vector(p).angleTo(vector(q)),.038*(p.fov-q.fov))
 const controls=views.map(v=>[...v.eye.toArray(),...vector(v).toArray(),v.fov,v.range])
 const distance=[0]
 for(let i=1;i<views.length;i++)distance.push(distance[i-1]+sqrt(max(.001,travel(views[i-1],views[i]))))
 function evaluate(t){
   const i=min(views.length-2,Math.floor(t)),j=i+1,u=t-i
   const p=max(i-1,0),q=min(j+1,views.length-1)
   const h=distance[j]-distance[i],m=h/(distance[j]-distance[p]),n=h/(distance[q]-distance[i])
   const v=controls[i].map((A,k)=>{
     const B=controls[j][k],M=(B-controls[p][k])*m,N=(controls[q][k]-A)*n
     return A+(B-A)*u*u*(3-2*u)+u*(1-u)*((1-u)*M-u*N)
   })
   const eye=from.eye.clone().fromArray(v),target=from.eye.clone().fromArray(v,3).normalize().multiplyScalar(max(.1,v[7])).add(eye)
   return pose(eye,target,v[6])
 }
 const scale=68,count=(views.length-1)*scale,len=[0]
 let prev=start
 for(let j=1;j<=count;j++){
   const v=evaluate(j/scale)
   len.push(len[j-1]+travel(prev,v));prev=v
 }
 return {ms,approach:approachesByAir.includes(item),at(t){
   const target=(reverse?1-t:t)*len[count]
   let low=0,high=count
   while(low+1<high){
     const i=(low+high)>>1
     if(len[i]<=target)low=i
     else high=i
   }
   const view=evaluate((low+(target-len[low])/(len[high]-len[low]))/scale)
   if(landing)view.walk=view.eye.y<landing+1
   return view
 }}
}
