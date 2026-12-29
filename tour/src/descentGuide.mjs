// Coordinates refer to the church floor. The stair cameras are on the
// same smoothed surface as free walking. All times are seconds.
export const descentRoute=[
 'eastern-stair','incised-crosses','saint-helena','floor-mosaic','khachkar',
 'north-altar','helena-dome','grotto-stair','finding-of-the-cross','three-nails'
]
export const lowerStops=[
 {id:'incised-crosses',title:'Crosses in the wall',side:'Eastern stair · Below the turn',
  pos:[54.26,-.13278,6.621],look:[55.22,-.841,4.964],focus:[55.22,-.855,4.962],fov:60,
  photo:'carved-crosses',compare:['carved-crosses','worn-crosses','lower-flight'],
  ref:'photostudy',more:['helenastudy','gibson'],
  summary:'Look for crosses in the stone at the turn of the stair.',
  text:'The carvings vary in depth. Some are shallow strokes. Others have broad, flaring ends. The photographs show where one mark interrupts another. In the model the marks are images laid over separate stone blocks. Their placement is approximate. Open the scans to follow the profile of the flight and compare the traces of the steps.'},
 {id:'north-altar',title:'The smaller altar',side:'St Helena · North aisle',
  pos:[69.541,-3.33,1.346],look:[75.689,-2.725,.589],focus:[75.494,-2.802,.554],fov:58,
  photo:'north-altar',compare:['north-altar','north-arch','two-altars','earlier-screen'],
  ref:'gibson',more:['photostudy','helenastudy'],
  summary:'A smaller stone canopy stands to the north of the main altar.',
  text:'The raised paving continues behind the marble screen. At its far end the smaller altar sits in a recess with a curved back. The arch opens into a short, straight vault before the masonry begins to turn. Compare the older photograph with the openwork screen in front of you. Earlier visitors looked through a much taller metal grille.'},
 {id:'grotto-stair',title:'The second descent',side:'St Helena · South aisle',
  pos:[68.204,-3.33,10.162],look:[74.584,-5.854,10.124],focus:[72.47,-6.075,10.164],fov:67,
  photo:'niche',compare:['niche','stair-bay','grille','lowest-stair'],
  ref:'gibson',more:['helenastudy','photostudy'],
  summary:'Two long treads interrupt the flight into the grotto.',
  text:'This staircase begins in the aisle beside the altar. A longer tread after the third drop gives you room to pause. A second one follows the twelfth. We could trace 22 drops in the photographic point cloud. Together they take the floor down about three more metres. The mobile laser scan records parts of the flight twice, at different heights.'}
]
const script={
 'incised-crosses':[18.4,[0,5.8,11.7],[
   'Pause here and look across the stair at the limestone blocks.',
   'Small crosses crowd the surface. Some touch the arms of their neighbours.',
   'Follow the joints between the blocks. The marks continue on the next course.']],
 'floor-mosaic':[18.9,[0,5.1,12.2],[
   'Look down at the border of the mosaic.',
   'A vine curls around birds and animals. Can you find a building inside a round frame?',
   'Hava Yoffe made this pavement from small pieces of stone.']],
 khachkar:[17.6,[0,5.5,11.3],[
   'The Armenian word khachkar means cross stone.',
   'Start at the wheel of interlaced strands near the foot of the stone.',
   'Follow the stems up to the cross. An inscription runs around the edge.']],
 'north-altar':[19.5,[0,6.2,12.3],[
   'Look through the smaller arch towards the altar in the north aisle.',
   'Dark shafts carry a pale canopy. A small lamp hangs just below the peak.',
   'Behind it the straight walls turn to form a semicircle. This recess is an apse.']],
 'helena-dome':[19.1,[0,6.1,12.3],[
   'Above the arches, painted triangles curve inwards at the corners.',
   'These are pendentives. They carry a round wall over a square space.',
   'Six windows open to a courtyard on the roof. Their light reaches the mosaic below.']],
 'grotto-stair':[18.7,[0,5.6,11.9],[
   'The next flight begins beside the main altar.',
   'Look for the long tread after the first three steps. Another comes farther down.',
   'Beyond the low arch the stair opens into a chamber cut into the rock.']],
 'three-nails':[17.9,[0,5.1,11.4],[
   'Look down inside the little iron railing.',
   'Three nails and a cross mark the floor beside the altar.',
   'They recall the tradition that Helena found the wood of the Cross and the nails here.']]
}
export const descentTimes=Object.fromEntries(Object.entries(script).map(([k,[length]])=>[k,length]))
export function setDescentGuide(stops){
 for(const [i,id] of descentRoute.entries()){
   const stop=stops.find(s=>s.id===id)
   stop.descent=true
   const adjacent=descentRoute.slice(Math.max(0,i-1),i+2).filter(k=>k!==id)
   stop.nearby=[...new Set([...adjacent,...(stop.nearby||[])])]
   if(!script[id])continue
   const [length,times,lines]=script[id]
   Object.assign(stop,{length,times,lines,reading:true,speech:lines.join(' ')})
 }
}
