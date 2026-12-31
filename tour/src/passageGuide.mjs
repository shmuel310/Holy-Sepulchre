// The ascending route starts and finishes in daylight. Keep every eye
// above its own ground surface, including the two low changes of level.
const stations=[
 {id:'michael-door',title:'A door off the courtyard',side:'Parvis · East side',
  pos:[28.596,1.682,28.288],look:[32.634,1.536,27.765],focus:[32.476,2.134,27.809],fov:55,
  photo:'michael-door',ref:'harvey',more:['deir','vincent'],other:['courtyard','portals'],
  summary:'A small door leads up to the roofs by way of two chapels.',
  text:'Stand in the courtyard with the twin portals on your left. Beside the chapel of St Mary of Egypt, a single door opens towards the east. This is the lower end of a passage to Deir es-Sultan. The two chapels along it are places of worship. Our virtual route shows the doors open. Access on site can vary.',
  length:22.4,times:[0,7.4,14.2],lines:[
    'Leave the great portals of the church on your left and look into the corner.',
    'The door beside the grille opens into the first of two chapels.',
    'We’ll follow the passage through them to the monastery on the roof.']},
 {id:'saint-michael',title:'St Michael the Archangel',side:'St Michael · West door',
  pos:[34.233,1.813,27.74],look:[39.597,1.947,27.285],focus:[39.439,1.842,27.36],fov:59,
  photo:'michael-front',ref:'harvey',more:['michael','vincent'],
  summary:'The red carpet leads to a curtained arch in the screen.',
  text:'The chapel is nearly square in plan. Stand just inside the door and look across the red carpet. Behind the screen, an altar recess extends farther east. In one photograph from 2019 the curtains are open and a bright green cloth catches the light. Another view, from 2012, shows a different arrangement of images and fabrics.',
  length:20.3,times:[0,6.6,13.2],lines:[
    'From just inside St Michael’s, let your eyes adjust to the light.',
    'Follow the carpet between the benches to the small arch in the screen.',
    'Between the red curtains you can see the green cloth that covers the altar.']},
 {id:'screen-crosses',title:'Crosses in the wood',side:'St Michael · Sanctuary screen',
  pos:[36.14,1.813,27.327],look:[39.325,2.028,27.32],focus:[39.452,1.536,26.079],fov:62,
  photo:'michael-side',ref:'michael',
  summary:'Pale crosses, diamonds and stars repeat across the dark screen.',
  text:'A clock hangs above the picture of Michael, to the left of the opening. His wings almost touch both sides of the frame. Look at the ornament around him. The broad tips of four crosses enclose a star. Higher up, a row of thirteen gilded frames stretches from one end of the screen to the other.',
  length:20.6,times:[0,6.4,13.5],lines:[
    'Look below the round clock for Michael with his wings spread wide.',
    'Follow the pale inlay around his picture. Crosses fit together to make stars.',
    'Above the crosses, count the small gold frames. There are thirteen in the row.']},
 {id:'michael-vault',title:'A circle of blue',side:'St Michael · Vault',
  pos:[34.306,1.813,25.842],look:[36.81,5.14,26.763],focus:[36.49,7.972,26.701],fov:69,
  photo:'michael-vault',ref:'michael',more:['harvey'],
  summary:'Above the hanging light, four ridges meet at a painted circle.',
  text:'The chandelier hangs from a long chain. Follow it upwards to the centre of the vault. Part of the blue paint survives around the fixing. A close photograph shows a diagonal bar across the image. The height and curvature of this vault are estimates drawn from the width of the chapel and the views from the floor.',
  length:21.3,times:[0,6.7,13.8],lines:[
    'Look up past the chandelier. The chain leads to a small patch of blue.',
    'The paint is worn away in places, especially around the point of suspension.',
    'From the circle, trace one of the ridges down towards a corner of the room.']},
 {id:'chapel-stair',title:'The flight beside the wall',side:'St Michael · North side',
  pos:[33.973,1.813,24.034],look:[39.121,3.967,24.05],focus:[39.584,5.062,24.03],fov:65,
  photo:'michael-drawing',ref:'harvey',more:['michael','vincent'],
  summary:'A steep stair runs the length of the chapel’s north wall.',
  text:'The stairs rise towards an opening above the left edge of the screen. Harvey’s plan of 1935 shows the turn at the top. Alx. Morozov’s drawing gives a view from below. The number of steps and the difference in height between the chapels are estimates. In the model you climb about 3.3 metres.',
  length:21.5,times:[0,7.2,14.3],lines:[
    'Beside the north wall, a low parapet separates the steps from the chapel.',
    'Climb towards the little arch above the left edge of the screen.',
    'In the model the rise is just over three metres. The precise height is uncertain.']},
 {id:'cross-in-stone',title:'The cross at the turn',side:'Chapel stair · Landing',
  pos:[40.82,5.111,24.178],look:[42.012,4.968,23.765],focus:[41.538,4.918,23.493],fov:58,
  photo:'landing-cross',ref:'creatures',more:['harvey'],
  summary:'A cross in a circle catches the light from a small glazed case.',
  text:'On the left, the short arms of a cross stand out against a hollowed circle. The polished surface around it shines in Djampa’s photograph. On the facing wall, a painted half dome shelters an image behind glass. The tiny relief of the cross is an interpretation of the photograph. Its depth is unknown.',
  length:20.9,times:[0,6.8,13.9],lines:[
    'At the top of the stairs, look for a circle cut into the left wall.',
    'The four arms of the cross widen as they reach the rim.',
    'Turn left by the glazed case to enter the longer of the two chapels.']},
 {id:'four-creatures',title:'The Four Living Creatures',side:'Upper chapel · Nave',
  pos:[45.106,5.111,19.431],look:[53.074,5.783,19.875],focus:[53.076,6.939,19.781],fov:52,
  photo:'living-front',ref:'creatures',more:['harvey','deir'],
  summary:'Three large images rise above a second patterned screen.',
  text:'Harvey called this the Chapel of the Angels. The name Four Living Creatures recalls the vision in Revelation 4, verses 6 to 8. Around the throne are four beings like a lion, a calf, a human face and an eagle in flight. The largest image above this screen shows the Crucifixion. Look to the right for Mary holding the child.',
  length:22.2,times:[0,7.1,14.7],lines:[
    'This is the Chapel of the Four Living Creatures. An older plan calls it the Chapel of the Angels.',
    'Its name comes from a vision of the heavenly throne in the Book of Revelation.',
    'The four take the forms of a lion, a calf, a human face and a flying eagle.']},
 {id:'queen-of-sheba',title:'The Queen of Sheba',side:'Upper chapel · South wall',
  pos:[47.772,5.111,18.029],look:[47.805,5.416,21.658],focus:[47.8,5.664,21.613],fov:44,
  photo:'sheba-wall',ref:'creatures',more:['deir'],
  summary:'A procession approaches Solomon’s red and gold throne.',
  text:'In the First Book of Kings, chapter 10, the Queen of Sheba comes to Jerusalem to test Solomon with difficult questions. In this painting attendants approach from the left, carrying gifts. A single gold column divides the procession from the king’s court. The lower border carries writing in two scripts. Open the photographs to read the painter’s English caption.',
  length:21.5,times:[0,7.3,14.3],lines:[
    'Look across the chapel. A long procession fills the left side of the painting.',
    'The Queen of Sheba has come to Jerusalem to put hard questions to Solomon.',
    'Find the gold column, then the little figure kneeling beside the red chest.']},
 {id:'carved-chair',title:'The chair under a canopy',side:'Upper chapel · Sanctuary',
  pos:[50.811,5.111,18.174],look:[51.261,4.974,21.144],focus:[51.304,5.287,21.364],fov:61,
  photo:'coral-chair',ref:'creatures',more:['harvey'],
  summary:'Three steps lead to a tall pink chair beside the sanctuary.',
  text:'A carved canopy projects above the chair. A small picture is set into the back. Count the steps below the seat and look at how the pale cushion covers contrast with the pink wood. Our passage runs along the opposite wall. It continues through a narrow arch to the left of the screen.',
  length:21.6,times:[0,6.5,14.1],lines:[
    'On the right, look for three steps at the foot of the pink chair.',
    'Above the seat is a small picture. A canopy of pierced wood projects over it.',
    'We’ll follow the narrow aisle to the left of the screen and duck through the outer door.']},
 {id:'monastery-door',title:'Watch your head',side:'Deir es-Sultan · Threshold',
  pos:[56.211,5.52358,15.048],look:[56.368,4.774,16.789],focus:[56.362,5.467,16.743],fov:70,
  photo:'low-warning',ref:'deir',more:['harvey','couasnon'],other:['cloister','roof-light','deir-es-sultan'],
  summary:'A low doorway opens onto the monastery roofs above St Helena.',
  text:'From outside, look back towards the upper chapel. A sign above the door warns visitors in several languages to mind the lintel. Ethiopian Orthodox monks live at Deir es-Sultan. The Ethiopian and Coptic Orthodox communities have long disputed rights here. Beyond the doorway, the domed roof of St Helena recalls the cloister that once surrounded it.',
  length:22.4,times:[0,7.1,14.6],lines:[
    'Turn back and read the sign above the lintel. It warns visitors to mind their heads.',
    'We’re in Deir es-Sultan, home to a community of Ethiopian Orthodox monks.',
    'Turn around to explore the courtyard. Its small dome lights the chapel of St Helena below.']}
]
export const passageRoute=stations.map(s=>s.id)
export const passageTimes=Object.fromEntries(stations.map(s=>[s.id,s.length]))
export const passageStops=stations.map(({other,...s},i)=>({
 ...s,level:'passage',passage:true,reading:true,speech:s.lines.join(' '),
 nearby:[passageRoute[i-1],passageRoute[i+1],...(other||[])].filter(Boolean)
}))
export const passagePaths=[
 ['courtyard','michael-door',9940,[[23.318,38.483],[26.182,33.744],[27.752,31.46]]],
 ['michael-door','saint-michael',6840,[[29.464,28.071],[30.233,27.912],[30.836,27.814],[31.592,27.799],[32.79,27.79],[33.61,27.814]]],
 ['saint-michael','screen-crosses',3270,[[35.057,27.681]]],
 ['screen-crosses','michael-vault',4170,[[35.36,27.018],[34.659,26.337]]],
 ['michael-vault','chapel-stair',4060,[[34.116,25.376],[33.954,24.672]]],
 ['chapel-stair','cross-in-stone',9110,[[34.715,24.018],[35.747,24.009],[37.534,24.009],[39.397,24.027],[40.181,24.09]]],
 ['cross-in-stone','four-creatures',10880,[[41.47,24.037],[41.955,24.025],[42.251,23.92],[42.369,23.628],[42.495,23.142],[42.551,22.166],[42.585,21.252],[42.471,20.44],[42.45,19.465],[42.517,18.694],[42.653,18.367],[42.887,18.212],[43.554,18.211],[44.01,18.423],[44.483,18.932]]],
 ['four-creatures','queen-of-sheba',5040,[[45.173,18.698],[45.393,18.203],[45.697,17.988],[46.257,17.923],[47.123,17.942]]],
 ['queen-of-sheba','carved-chair',4030,[[48.461,17.966],[49.817,18.002],[50.44,18.137]]],
 ['carved-chair','monastery-door',12600,[[51.107,18.116],[52.224,17.94],[53.253,17.847],[54.545,17.788],[55.675,17.743],[56.105,17.729],[56.243,17.656],[56.288,17.464],[56.297,17.11],[56.304,16.28],[56.302,15.437]]],
 ['monastery-door','cloister',8720,[[56.925,13.314],[58.473,12.292],[60.685,11.358],[62.337,10.532]]]
]

