// A virtual visit. Coordinates local to fig. 6 of Gibson & Taylor until
// assembled below. Do not create a walking path through the locked door
// or through an archaeological layer.
import {onSite,shipCentre} from '../model/vartanFrame.mjs'
const local=p=>onSite(...p).map(n=>Math.round(1e5*n)/1e5)
const stops=[
 {id:'vartan-gate',title:'The iron grille',side:'St Helena · North wall',level:'helena',
  pos:[72.047,-3.189,-.213],look:[73.279,-3.727,-.964],focus:[73.315,-3.395,-.926],fov:78,
  photo:'vartan-gate',ref:'vartan',more:['gibson'],other:['north-altar','saint-helena'],
  summary:'An iron cross sits among long loops of metal beside the north altar.',
  text:'In St Helena, follow the raised paving to the grille. A passage beyond it leads to the Armenian Chapel of St Vartan and the Martyrs. Access is restricted and requires permission. The next view takes you directly into a reconstruction. The passages and the northern extension of the excavation are only partly known here.',
  length:19.3,times:[0,6.3,12.4],lines:[
    'Follow the edge of the raised floor to the grille beside the north altar.',
    'Look for a small cross among the long loops of wrought iron.',
    'Access beyond this door is restricted. Our next view takes us inside virtually.']},
 {id:'saint-vartan',title:'St Vartan and the Martyrs',side:'St Vartan · Virtual visit',
  pos:[1.686,1.672,3.859],look:[7.531,1.612,2.874],focus:[7.129,1.831,2.436],fov:61,
  ref:'vartan',more:['gibson'],other:['quarry-floor','cellar-stair','ship-stone'],
  summary:'The altar stands over a deep quarry, behind St Helena.',
  text:'Armenian excavations in the 1970s exposed ancient stonework east of St Helena. In 1980 the space became a chapel dedicated to St Vartan and the Armenian martyrs. Look up. A modern cover meets a projecting shelf of limestone. The quarry workers left this harder stone above the softer beds they took away.',
  length:21.2,times:[0,6.1,13.6],lines:[
    'The iron gate is behind us now. Look towards the altar.',
    'This room became a chapel in 1980, after excavations by the Armenian Patriarchate.',
    'Over the altar, a ledge of harder limestone survives from the old quarry.']},
 {id:'vartan-altar',title:'The helmeted figure',side:'St Vartan · East end',
  pos:[5.148,1.672,2.593],look:[6.854,.796,2.431],focus:[6.788,.553,2.432],fov:50,
  ref:'vartan',more:['gibson'],
  summary:'A carved profile on the front of the altar recalls an Armenian commander.',
  text:'Vartan Mamikonian led the Armenians at the Battle of Avarayr in 451. He and his companions are remembered as martyrs in the Armenian Church. The helmet and beard in this low relief follow the outline in a photograph. The carving and abbreviated Armenian lettering are interpretations. The icon above the altar is a stand-in from the collection.',
  length:19.9,times:[0,6.5,13.5],lines:[
    'Find the helmet on the round carving. The figure faces left.',
    'Vartan led the Armenians at Avarayr in the year 451.',
    'He and his companions are honoured as martyrs in the Armenian Church.']},
 {id:'ship-stone',title:'A ship on the wall',side:'St Vartan · Wall 1',
  pos:[5.692,1.672,3.193],look:[6.96,1,5.541],focus:shipCentre,fov:47,
  photo:'ship-stone',ref:'gibson',more:['vartan','guide'],
  summary:'A ship survives on a block in the second course of the south wall.',
  text:'In November 1971 Archibald Walls and Svend Helms noticed a ship on a smooth block near the corner. The outline measures about 66 cm from end to end. Dark and reddish marks lie on a face crossed by natural veins. The metal case came later to protect the drawing. The texture here uses Ranbar’s 2018 photograph.',
  length:20.9,times:[0,6.3,13.3],lines:[
    'Follow the second row of stones towards the eastern corner.',
    'In 1971 two observers noticed a ship drawn on this smooth block.',
    'Trace the hull to the upturned stern on the right. Two steering oars hang below.']},
 {id:'ship-inscription',title:'The letters below the hull',side:'St Vartan · Ship stone',
  pos:[6.866,1.672,4.554],look:[7.122,.809,5.518],focus:[7.121,.791,5.519],fov:28,
  photo:'ship-stone',ref:'gibson',more:['vartan'],
  summary:'The letters are about three centimetres high. Three readings are uncertain.',
  text:'Look beneath the lowest line of the hull. Gibson and Taylor recorded the sequence D–MIN––VIMUS, leaving gaps for three uncertain letters. One proposed Latin reading is “Domine, ivimus”, meaning “Lord, we went”. The identity of the writer, the date and any link with pilgrimage remain open. Compare the photograph with the measurements in the study.',
  length:22.2,times:[0,6.9,14.8],lines:[
    'A short line of letters follows the curve of the hull.',
    'One proposed reading is “Domine, ivimus”. In Latin this means “Lord, we went”.',
    'Three letters are uncertain. We cannot tell who made the drawing or why.']},
 {id:'cellar-stair',title:'The opening in the floor',side:'St Vartan · North-west corner',
  pos:[3.518,1.672,3.323],look:[1.83,.453,.709],focus:[2.369,.807,1.121],fov:57,
  ref:'gibson',more:['vartan'],other:['quarry-floor'],
  summary:'A railing encloses a stair that descends under the chapel pavement.',
  text:'The new paving covers two earlier walls. Beside the iron guard, a trap door opens on a stair into the excavations. Another opening, in the wall to the right, led to a platform above the northern extension. We have modelled only the start of that passage. The stair, metalwork and modern floor height are estimates.',
  length:19.7,times:[0,6.1,13.2],lines:[
    'Turn towards the iron rail at the opposite end of the chapel.',
    'The opening in the floor leads to a much lower level of the quarry.',
    'Before we go down, look above the railing for a round block in the wall.']},
 {id:'masons-marks',title:'A mason’s marks',side:'St Vartan · Wall 4',
  pos:[2.134,1.672,1.866],look:[1.742,4.168,-.057],focus:[1.742,4.168,-.057],fov:12,
  ref:'gibson',more:['vartan'],other:['saint-vartan'],
  summary:'A mason cut a rounded Greek epsilon and three strokes in the end of a column drum.',
  text:'Several round sections of columns were reused in this wall. The survey records a seven-centimetre letter and three shorter uprights on one of them. A lightly scratched cross sits lower down. The cuts may have told the builders where to place the drum. Their shape and depth follow the published drawing. Its position along this course is estimated.',
  length:21.6,times:[0,7.1,14.4],lines:[
    'This circle is the end of a column drum, reused as a building block.',
    'A curved Greek letter and three strokes were chiselled into the stone.',
    'They may have told the builders which column the drum belonged to.']},
 {id:'quarry-floor',title:'A floor of beaten earth',side:'Below St Vartan · Central trench',level:'quarry',
  pos:[3.676,-2.23,2.154],look:[4.272,-3.18,3.714],focus:[4.293,-2.991,3.601],fov:69,
  ref:'gibson',more:['vartan'],other:['ship-stone','cellar-stair'],
  summary:'Two fragments of an earthen floor survive between the ancient walls.',
  text:'The viewpoint has dropped almost four metres beneath the chapel. The report places the beaten earth at 744.70 m on its survey datum. It lies over chips and soil about a metre above the lowest rock in this area. Archaeologists have debated how to date the floor. Our model estimates where the broken edges and individual stones ran.',
  length:21.3,times:[0,6.2,13.8],lines:[
    'Now we are under the chapel floor, between two earlier walls.',
    'The reddish ledge ahead is a surviving patch of beaten earth above stone chips.',
    'Look down the broken edge. The quarry continues below the level of that floor.']},
 {id:'wall-two',title:'Two foundations',side:'Below St Vartan · East trench',level:'quarry',
  pos:[7.783,-2.26,1.28],look:[7.655,-2.482,3.524],focus:[7.14,-2.304,3.553],fov:76,
  ref:'gibson',more:['vartan'],other:['saint-vartan','vartan-gate'],
  summary:'A narrow trench separates an earlier foundation from the later basilica wall.',
  text:'On the right, wall 2 has six irregular courses over rubble and soil. Its width decreases from 2.41 m at the bottom to 1.60 m near the top. Across the trench, on the left, the larger blocks of wall 6 belong to the foundations of Constantine’s basilica. This separate virtual viewpoint lets you see the two faces together.',
  length:22.4,times:[0,6.7,14.6],lines:[
    'From the other side, look for the uneven stones on the right.',
    'Their wall narrows as it rises. The bottom is about eighty centimetres wider than the top.',
    'Across the gap, the larger blocks belong to the foundations of Constantine’s basilica.']}
]
export const vartanRoute=stops.map(s=>s.id)
export const vartanTimes=Object.fromEntries(stops.map(s=>[s.id,s.length]))
export const vartanStops=stops.map((s,i)=>{
 const level=s.level||'vartan'
 const {other,...data}=s
 const nearby=[...new Set([vartanRoute[i-1],vartanRoute[i+1],...(other||[])].filter(Boolean))]
 if(level!=='helena')for(const k of ['look','pos','focus'])data[k]=local(s[k])
 return {...data,level,nearby,reading:true,excavation:true,speech:s.lines.join(' ')}
})
// The two transitions through the inaccessible door and the two lower
// viewpoints use a dissolve. Intermediate coordinates are horizontal.
const route=[
 ['saint-vartan','vartan-altar',4210,[[2.717,3.541],[3.869,3.022]]],
 ['vartan-altar','ship-stone',3630,[[5.321,2.641],[5.515,2.831]]],
 ['ship-stone','ship-inscription',3160,[[6.088,3.712],[6.441,4.075]]],
 ['ship-inscription','cellar-stair',5460,[[5.913,4.524],[4.866,4.163]]],
 ['cellar-stair','masons-marks',4390,[[2.882,2.766],[2.24,2.147]]]
]
export const vartanPaths=route.map(([a,b,t,way])=>[a,b,t,way.map(([u,v])=>{
 const [x,y,z]=local([u,0,v]);return [x,z]
})])
vartanPaths.push(['north-altar','vartan-gate',3850,[[69.736,.83],[69.912,.289],[70.107,-.139],[70.363,-.287],[71.229,-.254]]])
