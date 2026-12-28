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
export const tombWall=trace([[829,751],[785,507],[329,583],[355,815],[375,985],[397,1016],[858,944],[861,885]])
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
// Stations are [x,y,z,horizontal radius,vertical radius] in world metres.
export const ports=[
 {side:-1,inside:[2.386,1.382,-1.651,.132,.169],outside:[2.643,1.444,-2.559,.187,.221],recess:3.291},
 {side:1,inside:[2.405,1.396,1.752,.129,.174],outside:[2.568,1.436,2.537,.181,.214],recess:3.301}
]
export function portCuts(y){
 let cuts=[]
 for(let {side,inside:a,outside:b} of ports){
   const ends=[]
   for(let [x,h,z,w,r] of [a,b]){
     if(Math.abs(y-h)>=r)continue
     let dx=w*Math.sqrt(1-((y-h)/r)**2)
     ends.push([[x-dx,z],[x+dx,z]])
   }
   if(ends.length===2){
     const [i,j]=ends
     // Small setback avoids tangencies at the outside and the angled facets.
     let z0=side<0?-1.756:1.879,z1=side<0?-2.55:2.529
     cuts.push([[i[0][0],z0],[i[1][0],z0],[j[1][0],z1],[j[0][0],z1]])
   }
 }
 return cuts
}

