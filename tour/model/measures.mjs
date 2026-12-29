// Horizontal Edicule section. Local X points to its entrance, Z to the south.
// Traced and regularised from fig. 2, p. 64, Lampropoulos, Apostolopoulou,
// Tsilimantou & Moropoulou (2022), CC BY 4.0, doi:10.3390/heritage5010004.
// A 233.5 px/m scale is taken from the end marks printed on the lower right.
// These are drawing coordinates, not independently surveyed control.
// Edicule ends near x=980 and 1268 in the 356 dpi rendering of Plate I.
// Its midpoint is about 28 px west of the circle of Rotunda supports.
// Treat the resulting 0.79 m as approximate. The plan axes are aligned.
export const shrineWest=.79
export const inShrine=([x,...rest])=>[x-shrineWest,...rest]
export const chapelDatum=.112 // Angled tomb floor differs by ~1 mm in the model
export const register120={width:2094,height:1567,x:1046,z:785.6,ppm:233.5}
export const asMetres=([x,z],r=register120)=>[(x-r.x)/r.ppm,(z-r.z)/r.ppm]
const trace=seq=>seq.map(p=>asMetres(p))
export const boundary=trace([[111,626],[286,279],[623,187],[1073,188],[1524,188],[1991,188],[1984,1378],[1513,1378],[1061,1378],[623,1380],[280,1293],[102,988]])
export const tombFrame={x:-1.946,z:-.100,yaw:.154}
export const bench=trace([[375,621],[744,560],[780,742],[412,820]])
export const slab=trace([[337,584],[785,507],[826,750],[353,819]])
export const pedestal=asMetres([1365,795])
export const colonnettes=trace([[1050,609],[1105,434],[1282,407],[1498,410],[1687,428],[1720,615],[1716,969],[1684,1154],[1500,1184],[1286,1186],[1112,1150],[1052,973]])
export const innerWall=trace([[1036,701],[1036,658],[1081,479],[1163,399],[1649,401],[1737,478],[1737,670],[1740,913],[1736,1113],[1643,1195],[1165,1197],[1076,1116],[1034,922],[1033,882]])
// The skins in chamberLining.mjs are mounted between consecutive
// arrises in this polygon. The little returns are visible even in plan.
// First and last vertices are the two edges of the low doorway.
export const tombWall=trace([
 [829,751],[817,696],[828,693],[800,547],[792,549],[785,507],
 [329,583],[334,615],[325,618],[348,761],[356,759],[365,814],
 [353,816],[375,985],[388,983],[395,1014],
 [430,1009],[433,1025],[600,997],[599,984],[657,976],[661,990],[824,965],[822,949],
 [857,944],[855,915],[870,912],[864,885]])
export const passage=trace([[829,751],[1036,705],[1033,882],[864,885]])
// The three separate amber areas shown at 1.20 m. The visitor can compare
// these with the printed plate. Do not interpret as a volumetric rock survey.
export const rock120=[
 [[359,491],[373,473],[477,432],[530,396],[567,354],[590,346],[737,349],[824,330],[918,329],[949,335],[968,364],[966,392],[952,407],[900,421],[800,440],[752,440],[720,428],[684,433],[524,489],[433,512],[390,516],[368,507]],
 [[541,1074],[553,1054],[630,1031],[761,1006],[836,999],[863,1005],[893,1037],[935,1053],[950,1076],[973,1154],[980,1211],[967,1244],[941,1253],[796,1256],[677,1247],[570,1227],[557,1205],[567,1142],[557,1104]],
 [[418,1128],[433,1100],[470,1072],[509,1066],[520,1074],[525,1102],[528,1157],[539,1189],[528,1202],[478,1180],[421,1139]]]
export const fabric120=[
 [[940,329],[993,328],[990,265],[1291,282],[1583,267],[1553,368],[1114,368],[1066,408],[1029,475],[1023,562],[974,633],[956,697],[845,689],[843,519],[812,488],[801,439],[885,423],[948,408],[968,383],[966,360]],
 [[878,906],[990,902],[1004,928],[1055,1152],[1106,1216],[1295,1221],[1306,1256],[987,1288],[987,1257],[949,1256],[968,1243],[980,1216],[974,1154],[948,1078],[930,1052],[894,1037],[875,1013],[861,974],[888,962]]]
// Fig. 14, Georgopoulos et al. 2017, CC BY 3.0. Plan alignment for the
// second study. Its 1 m bar spans ~78 px. Early schematic bearing is retained.
export const register130={width:693,height:529,x:346,z:265,ppm:78}
export const rock130=[
 [[132,168],[141,151],[176,119],[201,114],[308,108],[318,111],[322,119],[320,151],[312,161],[303,161],[264,146],[249,143],[215,150],[169,170],[148,175],[135,174]],
 [[137,388],[142,374],[151,368],[239,348],[293,339],[314,344],[323,357],[322,411],[319,422],[312,429],[296,430],[215,420],[156,404],[140,400]]]

// The inner edge of the red entrance facing, read from the 1.20 m plan.
// Each row joins the north and south sides. The two rebates turn almost
// ninety degrees. Spring line, rise and flutes inferred from photographs,
// never from the GPR plan. Heights refer to Rotunda floor.
export const entrance=[
 [1839,701,1839,873,1.588,.352,.014],
 [1862,701,1863,872,1.588,.352,.022],
 [1884,700,1885,872,1.594,.359,.029],
 [1884,672,1886,898,1.619,.388,.019],
 [1890,670,1891,901,1.628,.39,.017],
 [1894,663,1894,909,1.666,.394,.015],
 [1898,657,1899,916,1.704,.407,.012],
 [1905,652,1907,922,1.743,.423,.009],
 [1915,646,1919,926,1.786,.434,.006],
 [1928,642,1933,928,1.829,.452,.002],
 [1951,641,1949,929,1.867,.458,0],
 [1952,633,1950,941,1.905,.458,0],
 [1965,628,1964,947,1.934,.46,0],
 [1976,623,1973,954,1.984,.46,0],
 [1985,615,1981,962,2.044,.46,0],
 [1992,607,1986,973,2.103,.454,0],
 [1998,596,1991,988,2.162,.451,0],
 [2000,586,1993,995,2.214,.447,0]
].map(([ax,ay,bx,by,spring,rise,flute])=>[asMetres([ax,ay]),asMetres([bx,by]),spring,rise,flute])
export const entranceSection=(height,side)=>entrance.map(([n,s,H,R])=>{
 const t=Math.sqrt(Math.max(0,1-Math.max(0,(height-H)/R)**2))
 const c=(n[1]+s[1])*.5
 const p=side?s:n
 return [p[0],c+(p[1]-c)*t]
})
export const gateColumns=trace([[1982,1402],[1985,1095],[2000,497],[1998,161]])

// Two slanting channels from fig. 2 and the exposed N1 wall in fig. 6.
// In plan the openings differ in width at either face. The centre heights,
// taper and shallow second external recesses are photographic estimates.
// The north inner oval is anchored by the two reverse views, with its
// horizontal diameter constrained by the printed section. See eastWall.
// Stations are [x,y,z,horizontal radius,vertical radius] in world metres.
export const ports=[
 {side:-1,inside:[2.376,1.328,-1.651,.116,.153],outside:[2.643,1.444,-2.559,.187,.221],recess:3.291},
 {side:1,inside:[2.393,1.339,1.752,.114,.156],outside:[2.568,1.436,2.537,.181,.214],recess:3.301}
]
export function portCuts(y){
 const cuts=[]
 for(let {side,inside:a,outside:b} of ports){
   // A horizontal section may intersect only part of the sloping bore.
   let lo=0,hi=1
   for(let f of [1,-1]){
     let c=f*(y-a[1])-a[4],d=f*(y-b[1])-b[4]
     if(c>=0&&d>=0){hi=-1;break}
     if(c>0)lo=Math.max(lo,c/(c-d))
     if(d>0)hi=Math.min(hi,c/(c-d))
   }
   if(hi-lo<.001)continue
   const north=[],south=[]
   for(let i=0;i<=10;i++){
     let t=lo+(hi-lo)*(.5-.5*Math.cos(i*Math.PI/10))
     const coord=k=>a[k]+(b[k]-a[k])*t
     const dx=coord(3)*Math.sqrt(Math.max(0,1-((y-coord(1))/coord(4))**2))
     const z=coord(2)+side*(.016-.025*t)
     north.push([coord(0)-dx,z])
     if(dx>.00001)south.push([coord(0)+dx,z])
   }
   cuts.push([...north,...south.reverse()])
 }
 return cuts
}

// The vault springs at different levels at the east (0) and west (1)
// ends. Interpolate the crown and the two jamb lines in the same frame
// as the barrel surface in doorway.mjs.
const spring=t=>1.121-.052*t, rise=t=>.285+.025*t
export function passageHeight(s,t){
 return spring(t)+rise(t)*Math.sqrt(Math.max(0,1-(s*2-1)**2))
}
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function passageCut(y){
 const [a,b,c,d]=passage
 const front=passageHeight(.5,0),back=passageHeight(.5,1)
 const open=y<back
 if(y>=front)return {open:false,rim:[]}
 // At the exact closing level the cusp would touch the far wall.
 // Keep the two rings topologically disjoint for triangulation.
 const k=open?1:Math.min(1-1e-7,(front-y)/(front-back))
 const sides=[[],[]]
 for(let j=0;j<=12;j++){
   let t=k*(.5-.5*Math.cos(j*Math.PI/12))
   const h=Math.max(0,(y-spring(t))/rise(t))
   const width=.5*Math.sqrt(Math.max(0,1-h*h))
   let n=blend(b,a,t),s=blend(c,d,t)
   sides[0].push(blend(n,s,.5-width))
   if(open||j!==12)sides[1].push(blend(n,s,.5+width))
 }
 return {open,rim:[...sides[0],...(open?(y<=spring(1)?tombWall.slice(1,-1):tombWall):[]),...sides[1].reverse()]}
}
// The marble inner rim is higher than the narrow west end of the
// scalloped entrance facing. Its arch is visible from inside after the
// outer arch closes. This recess does not reopen the through passage.
export const innerArch=x=>1.991+.219*Math.pow(Math.max(0,1-(x/.296)**2),.717)
const reverseOpening=h=>{
 const end=.023,width=.438
 const q=Math.max(0,(h-1.991)/.219)
 const a=h<=1.991?width:.296*Math.sqrt(Math.max(0,1-Math.pow(q,1/.717)))
 if(a<=.00001)return []
 const back=h<=2.017?3.213:3.213-(3.213-2.976)*(h-2.017)/.193
 return [[2.976,end+a],[back,end+a],[back,end-a],[2.976,end-a]]
}
// From the octagonal cornice to the circular crown. A vertical scale
// of 27.58 px/m in Skamantzari et al. 2026 fig. 1 (640px original)
// places the wall head near 3.50 m, spring near 3.90 m, crown near
// 5.25 m and roof near 5.62 m above the floor of this chapel.
// The vent centre is slightly north of the centreline on that drawing.
// Offset through the roof and the housing are photograph estimates.
export const cupolaCorners=[
 [.244,-1.22],[.485,-1.511],[2.457,-1.511],[2.837,-1.235],
 [2.837,1.345],[2.421,1.622],[.553,1.622],[.228,1.301],
 [-.005,.485],[-.005,-.437]
]
const tau=2*Math.PI
export const chapelRim=3.885,chapelSpring=4.026,chapelTop=5.361
export const vent=[1.386,-.016],ventRadius=.231,terraceY=5.736
export const ventExit=[1.382,-.139]
export const ventSection=t=>[...blend(vent,ventExit,t),ventRadius+.011*t]
export const ceilingRise=y=>Math.sqrt(Math.max(0,1-((y-chapelSpring)/(chapelTop-chapelSpring))**2))
export function rimAt(a,k){
 const c=Math.cos(a),s=Math.sin(a),[x,z]=vent
 let d=100
 for(let j=0;j<cupolaCorners.length;j++){
   let [u,v]=cupolaCorners[j],[i,h]=cupolaCorners[(j+1)%cupolaCorners.length]
   let L=(h-v)*c-(i-u)*s
   if(L>1e-7)d=Math.min(d,((u-x)*(h-v)-(v-z)*(i-u))/L)
 }
 const r=1.633+(d-1.533)*k**3
 const l=Math.sqrt(ventRadius**2+(r*r-ventRadius**2)*k*k)
 return [x+c*l,z+s*l]
}
export function ceilingCut(y){
 if(y>=chapelTop){
   const [x,z,r]=ventSection((y-chapelTop)/(terraceY-chapelTop))
   return Array.from({length:64},(_,i)=>[x+r*Math.cos(i*tau/64),z+r*Math.sin(i*tau/64)])
 }
 const k=y<chapelSpring?1:ceilingRise(y)
 const q=y<chapelSpring?1-.071*(chapelSpring-y)/(chapelSpring-chapelRim):1
 return Array.from({length:104},(_,i)=>blend(vent,rimAt(i*tau/104,k),q))
}
// The drum extends well outside the lower room. The transverse outline
// reads about 3 m wide in Georgopoulos et al. (2017, fig. 10), using
// the scale inferred from the 5.5 m outer shell and higher levels.
// Read alongside the oblique clearance view in Papadopoulou et al.
// (2022, fig. 5) and fig. 7 of the adjoining NTUA documentation.
// The two sections and mesh share this estimated inner envelope.
export const sepulchreRim=2.786,sepulchreSpring=4.767,sepulchreHead=5.664,sepulchreTop=6.208
export const drum=1.418,upperR=1.277
export const atticProfile=[
 [sepulchreRim,.903],[2.799,.896],[2.816,.893],[2.834,.903],
 [2.843,.928],[2.872,.932],[2.893,.951],[2.899,1.371],[2.912,drum],
 [4.103,drum],[4.241,drum],[4.366,1.348],[4.436,1.266],[4.492,1.238],
 [4.578,1.204],[4.627,1.213],[4.641,1.24],[4.665,1.243],[4.688,1.211],
 [4.722,1.203],[4.738,1.246],[sepulchreSpring,upperR]
]
export const sepulchreCap=[
 [5.619,.444],[5.617,.422],[5.616,.391],[5.631,.38],[5.639,.362],
 [5.642,.334],[5.65,.301],[5.651,.278],[5.652,.268],[5.647,.26],
 [5.64,.252],[5.639,.238],[5.646,.228],[5.658,.223],[sepulchreHead,.219]
]
// Tube over the western chamber. Both a short neck in the published
// interior scan and the dark circular opening in the roof photograph
// are visible. Continuity and the offset between them are inferred.
export const lantern=[-1.881,.012]
export const throat=(h)=>{
 const t=Math.max(0,Math.min(1,(h-sepulchreHead)/(sepulchreTop-sepulchreHead)))
 return [...blend([tombFrame.x,tombFrame.z],lantern,t),.219-.018*t]
}
export const footProfile=[[5.601,1.838],[5.823,1.851],[5.891,1.806],[5.966,1.741],[5.989,1.701],[6.022,1.692],[6.096,1.693],[6.121,1.621],[6.148,1.599],[6.156,.918],[6.157,.292],[6.208,.266]]
const sFrame=tombFrame,octant=tau/8
export function atticRadius(q,h,r){
 const a=q-octant*Math.round(q/octant)
 const k=Math.max(0,Math.min(1,(h-4.241)/(sepulchreSpring-4.241)))
 return r*(k+(1-k)/Math.cos(a))
}
export const vaultRadius=k=>Math.sqrt(.219**2+(upperR**2-.219**2)*k*k)
function radiusFrom(list,y){
 let a=list[0]
 for(let i=1;i<list.length;i++){
   let b=list[i]
   if(y>b[0]){a=b;continue}
   return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])
 }
 return a[1]
}
export function burialCut(y){
 if(y<sepulchreRim)return tombWall
 if(y>=sepulchreHead){
   const [x,z,r]=throat(y)
   return Array.from({length:64},(_,i)=>[x+r*Math.cos(i*tau/64),z+r*Math.sin(i*tau/64)])
 }
 const isBase=y<sepulchreSpring
 const r=isBase?radiusFrom(atticProfile,y):
   y>=5.619?radiusFrom(sepulchreCap,y):
   vaultRadius(Math.sqrt(Math.max(0,1-((y-sepulchreSpring)/(sepulchreHead-sepulchreSpring))**2)))
 return Array.from({length:96},(_,i)=>{
   const a=tau*i/96,d=isBase?atticRadius(a,y,r):r
   return [sFrame.x+d*Math.cos(a-sFrame.yaw),sFrame.z+d*Math.sin(a-sFrame.yaw)]
 })
}
// Shared by the live clipping plane and the two registered survey plates.
// A section above the mouth must leave two separate chambers in plan.
export function shrineCut(u){
 if(u<.022||u>=sepulchreTop)return null
 if(u<chapelDatum)return [boundary,[]]
 if(u>terraceY){
   const r=radiusFrom(footProfile,u)
   const outer=Array.from({length:60},(_,i)=>[lantern[0]+r*Math.sin(tau*i/60),lantern[1]+r*Math.cos(tau*i/60)])
   return [outer,[burialCut(u)]]
 }
 const holes=[]
 const section=passageCut(u)
 const room=[...innerWall.slice(0,7).reverse(),...section.rim,...innerWall.slice(7).reverse()]
 if(!section.open&&u<sepulchreTop)holes.push(burialCut(u))
 holes.push(...portCuts(u))
 const north=entranceSection(u,0),south=entranceSection(u,1)
 if(u<entrance[0][2]+entrance[0][3])return [[...boundary.slice(0,6),...north.reverse(),...room,...south,...boundary.slice(6)],holes]
 if(u<chapelRim)holes.push([...room,...reverseOpening(u)])
 else holes.push(ceilingCut(u))
 const i=entrance.findIndex(([a,b,y,r])=>y+r>u)
 return [i===-1?boundary:[...boundary.slice(0,6),...north.slice(i).reverse(),...south.slice(i),...boundary.slice(6)],holes]
}
