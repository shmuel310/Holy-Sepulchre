// Timed text for field-note stops. The starting position and the longer
// historical note stay in stops.mjs. Each sentence has a close-up tied to
// the model surface by bake/details.mjs. Durations are in seconds.
const readings={
 'calvary-stairs':[
  [7.8,'Look at the ends of these steps. Each tread curves out into the entrance hall.'],
  [6.7,'At the arch, the flight narrows to the width of the passage.'],
  [6.5,'This is the southern stair. The other flight comes down on the north side.']
 ],
 'calvary-vault':[
  [6.3,'Look past the blue cups of the chandelier towards the ceiling.'],
  [7.6,'Follow one of the golden bands to the point where the painted scenes meet.'],
  [7.2,'The painted panels tell the story of the Passion. Next door the artists worked in mosaic.']
 ],
 'prothesis':[
  [7.4,'Beside the main altar, a smaller one stands under its own canopy.'],
  [7.1,'At this table, called the prothesis, the priest prepares the bread and wine.'],
  [7.6,'Between the columns, look for silver leaves framing a scene of Christ laid out for burial.']
 ],
 'crucifix':[
  [7.3,'Follow the wooden crossbar out to both sides of the arch.'],
  [7.6,'At the foot of the cross, Mary brings her palms together. Look where the silver stops.'],
  [7.7,'On the other side John raises a hand to his chest, his face turned towards Christ.']
 ],
 'silver-disc':[
  [6.8,'The view drops to the height of someone kneeling at the altar.'],
  [7.3,'Five bands of blue and white enamel spread out from the opening.'],
  [7.5,'Just behind the disc, an icon rests between the short marble supports.']
 ],
 'exposed-rock':[
  [7.3,'The glass beside the altar lets us look down at the rock under the paving.'],
  [7.5,'Trace the dark cleft from the edge of the frame towards the back of the case.'],
  [6.9,'Close to the frame, look for a Greek inscription on the marble lining.']
 ],
 'our-lady':[
  [6.5,'A narrow shrine fills the space between the two altars on Calvary.'],
  [7.2,'Follow the sword down from the right. It stands for Mary’s sorrow.'],
  [7.6,'Pilgrims pause at this table for the Thirteenth Station, the taking down from the cross.']
 ],
 'rock-window':[
  [6.9,'At the lower level, a small icon hangs above one corner of the window.'],
  [7.4,'Through the glass we can see a split in the same outcrop we saw from above.'],
  [7.3,'Move to one side. Watch how the rock shifts against the dark frame.']
 ],
 'holy-women':[
  [7.6,'Four columns mark the place where, in Armenian tradition, the women stood watching the Crucifixion.'],
  [6.8,'Above the little roof, the mosaic shows the scene they watched from here.'],
  [7.6,'Look left towards the stair. Pairs of birds climb the rail with the steps.']
 ],
 'winged-lamp':[
  [6.6,'Trace the dark letters around the pale stone beneath the arch.'],
  [7.4,'A second, much smaller band of lettering circles the foot of the lamp.'],
  [7.2,'Above the base, a winged figure holds the bowl, hands folded in prayer.']
 ],
 'panachranta':[
  [7.4,'Look between the pale shafts on the south side of the Rotunda.'],
  [7.6,'This image of the Virgin and Child bears a Greek title for Mary, Panachranta.'],
  [6.8,'At the top of the frame, the gilding opens out like a fan.']
 ],
 'syriac-chapel':[
  [7.4,'Here at the western end of the church we are looking back towards the Rotunda.'],
  [6.8,'Below the carved crest of the altar, look at the worn boards near the floor.'],
  [7.2,'A low doorway on the right leads to a chamber cut into the rock.']
 ],
 'rock-tomb':[
  [7.3,'The arch shelters two elongated recesses. Their Hebrew name is kokhim.'],
  [8.2,'An 1884 survey recorded a depth of about five feet for the exposed pair.'],
  [8.5,'Tradition names Joseph of Arimathea and Nicodemus. The surviving stone cannot tell us who was buried here.']
 ],
 'omphalos':[
  [6.8,'The pattern underfoot is a grid of green discs, edged with tiny triangles.'],
  [6.9,'A stone bowl rises from one of the discs along the middle of the choir.'],
  [7.7,'Inside the bowl is a cross. The Greek name omphalos means navel, a symbolic centre of the world.']
 ],
 'icons':[
  [6.2,'Along the wall, a row of benches runs beneath three images.'],
  [7.5,'Look through the bars of the centre case. Gold thread outlines the body of Christ.'],
  [7.3,'Compare the embroidery with the painted Lamentation across the choir.']
 ],
 'iconostasis':[
  [7.4,'Look down at the marble steps. They curve forward at the centre of the screen.'],
  [7.7,'The Royal Doors stand between the Virgin and Child on the left and Christ on the right.'],
  [6.6,'On the red curtain an embroidered vine curls around clusters of grapes.']
 ],
 'derision':[
  [7.4,'In the centre panel the soldiers press a crown of thorns onto Christ’s head.'],
  [7.6,'Tradition identifies the stone under the altar with the seat on which Christ was mocked.'],
  [6.8,'Follow the low screen towards the next chapel and watch how the carving changes.']
 ],
 'division':[
  [7.1,'This chapel recalls the soldiers casting lots for the tunic of Jesus.'],
  [7.3,'Follow the slender columns from the altar to the eight-sided lantern above it.'],
  [7.5,'The four-lobed pattern along the front is stone. An earlier photograph shows a metal rail.']
 ],
 'longinus':[
  [7.9,'Christian tradition calls the soldier who pierced Christ’s side with a spear Longinus.'],
  [6.9,'Look between the little pillars. The space beneath this altar is open.'],
  [6.8,'The four roundels on the screen recall the carving in the first chapel.']
 ],
 'chapel-pavement':[
  [6.9,'Look down between the benches. Pale arrowheads surround small dark stars.'],
  [7.2,'The pattern opens around a large circle with four smaller ones touching its rim.'],
  [8.1,'By 1935 part of the pavement had been lifted. William Harvey recommended putting it back.']
 ],
 'flagellation':[
  [7.5,'In this niche, Christian tradition associates the stone with the scourging of Jesus.'],
  [6.7,'Follow the gold mount down to the small spheres beneath the rim.'],
  [7.5,'The flowers here are one arrangement. In another photograph an oil lamp hangs in the niche.']
 ],
 'north-aisle':[
  [6.7,'Count the steps below the tall timber door on the right.'],
  [6.5,'Once through that door you would be above the pavement of this aisle.'],
  [7.5,'Now look through the arch on the left. The passage turns behind the sanctuary.']
 ],
 'eagle-inlay':[
  [6.9,'A single crown sits above two heads looking in opposite directions.'],
  [7.4,'The eagle fills a circle. A branch grows into each of the four corners outside it.'],
  [8.1,'Compare the tail with a photograph from 2011. The model follows the shorter fan recorded in 2021.']
 ],
 'north-roofs':[
  [7.6,'From the north, find two tall windows beneath the smaller blue dome.'],
  [7.7,'The long terrace below them covers the passage called the Arches of the Virgin.'],
  [7.1,'Look through the gap between the domes. Only the top of the bell tower shows.']
 ],
 'lead-roofs':[
  [7.2,'Follow the steep stair up the stone drum to a little doorway in the lead.'],
  [6.9,'A tiny pitched roof shelters the door where it cuts into the curve.'],
  [7.3,'Follow two seams upwards. They draw together as the dome narrows towards its crown.']
 ],
 'cupola':[
  [7.5,'Beneath this pale dome, pairs of striped shafts mark the corners of an octagon.'],
  [7.4,'Small holes pierce the screen under each arch. The model follows a photograph from 2007.'],
  [7.5,'In a second photograph, taken in September 2010, the same arches look dark.']
 ],
 'deir-es-sultan':[
  [7.1,'The court of Deir es-Sultan surrounds the dome of the Chapel of St Helena.'],
  [7.3,'Beyond the dome, faint arches trace one side of the medieval cloister.'],
  [7.1,'Above that wall a second curve rises, the great apse of the church.']
 ],
 'roof-light':[
  [7.2,'Look through the square grid of iron bars into a deeply recessed window.'],
  [7.5,'Six projecting supports divide the windows. Each one ends just beneath the ledge.'],
  [6.8,'Follow that ledge around the dome to see how low it sits above the court.']
 ],
 'north-gate':[
  [6.9,'Across the paving a green gate opens onto a narrow passage to the north.'],
  [7.2,'On the left, stone steps rise beside the building at the corner.'],
  [7.1,'Only a few rows of tiles shelter the doorway at the top.']
 ],
 'cloister':[
  [7.3,'Here one doorway is raised on steps. Two smaller doors open at pavement level.'],
  [7.2,'Beside the steps, two small capitals carry the foot of a stone rib.'],
  [7.5,'Let your eye follow the arch across the plaster to the next pair of capitals.']
 ],
 'cistern':[
  [6.9,'Near the turn in the lane, an iron handle rises over a stone basin.'],
  [6.7,'Look along the worn rim of the basin to the flat iron cover.'],
  [7.0,'The passage narrows between the buildings as it reaches the old south wall.']
 ],
 'monastery-bells':[
  [7.4,'Above the whitewashed roofs, stone ribs fan out over the remains of a vaulted bay.'],
  [7.1,'In the recess two small bells hang above two larger ones.'],
  [7.2,'Trace the thin cords down from the bells towards the lane below.']
 ]
}

export function setFieldGuide(stops){
 for(const stop of stops){
   const lines=readings[stop.id]
   if(!lines)continue
   let units=0
   stop.reading=stop.fieldGuide=true
   stop.times=lines.map(([seconds])=>{
     const start=units/10
     units+=Math.round(seconds*10)
     return start
   })
   stop.length=units/10
   stop.lines=lines.map(([,sentence])=>sentence)
   stop.speech=stop.lines.join(' ')
 }
}

export const fieldTours=[
 {
   id:'golgotha',title:'The rock of Calvary',short:'Calvary',
   detail:'Climb to the Crucifixion altar and find the bedrock again in the chapel below',
   cover:'calvary-vault',photo:'calvary-sky',
   stops:['calvary-stairs','calvary','calvary-vault','prothesis','crucifix','silver-disc','exposed-rock','our-lady','nailing','chapel-of-adam','rock-window']
 },
 {
   id:'witnesses',title:'Around the Rotunda',short:'Rotunda',
   detail:'From the Station of the Holy Women to the rock tomb behind the Syriac chapel',
   cover:'holy-women',photo:'holy-women',
   stops:['holy-women','winged-lamp','panachranta','syriac-chapel','rock-tomb']
 },
 {
   id:'choir',title:'The choir and three chapels',short:'Choir',
   detail:'From the centre of the Catholicon to three chapels around its eastern end',
   cover:'iconostasis',photo:'royal',
   stops:['omphalos','icons','iconostasis','derision','division','longinus']
 },
 {
   id:'inlays',title:'Along the north aisle',short:'Inlays',
   detail:'Trace two inlaid floors, a column fragment and a procession in bronze',
   cover:'eagle-inlay',photo:'bonds-eagle',
   stops:['chapel-pavement','apparition','flagellation','bronze-stations','arches-of-the-virgin','north-aisle','north-portico','chapel-of-the-bonds','eagle-inlay']
 },
 {
   id:'terraces',title:'Above the chapels',short:'Terraces',
   detail:'Cross the lead roofs and explore the old cloister at Deir es-Sultan',
   cover:'deir-es-sultan',photo:'rooftop-court',
   stops:['north-roofs','lead-roofs','cupola','deir-es-sultan','roof-light','north-gate','cloister','cistern','monastery-bells']
 }
].map(t=>({...t,readings:true,textOnly:t.stops.every(id=>Object.hasOwn(readings,id))}))
