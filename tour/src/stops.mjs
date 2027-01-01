// Interpretive copy and camera positions are editable independently of the mesh.
// pos, look and route vertices use the same local metre frame as model/geom.mjs.
import {inShrine} from '../model/measures.mjs'
import {flightRoute,setFlightGuide} from './flightGuide.mjs'
import {westernRoute,westernStops} from './westernGuide.mjs'
import {passageRoute,passageStops} from './passageGuide.mjs'
import {vartanRoute,vartanStops} from './vartanGuide.mjs'
import {descentRoute,lowerStops,setDescentGuide} from './descentGuide.mjs'
import {arcadeReadings} from './ringGuide.mjs'
import {inside,insideRoute} from './insideGuide.mjs'
import {doorNote} from './timber.mjs'
import {northGuide} from './northGuide.mjs'
import {fieldTours,setFieldGuide} from './fieldGuide.mjs'
const originalGuide=[
 {id:'roofscape',nearby:['lead-roofs','north-roofs','cupola','bell','deir-es-sultan'],title:'The two domes',side:'Above the Old City',type:'orbit',pos:[55,53,76],look:[12,18.32,4],fov:37,focus:[1,31,5],photo:'roofs',ref:'harvey',
 text:'Look for two domes on the skyline. The larger one stands above the Tomb. The smaller one belongs to the Greek Orthodox choir. Between them lies a story of building and rebuilding that stretches back to the fourth century.'},
 {id:'courtyard',title:'The south courtyard',side:'Entrance · Parvis',pos:[20.218,1.682,43.714],look:[19.994,8.962,23.1],fov:64,focus:[19.933,6.343,24.37],photo:'front',ref:'guide',
 text:'Welcome to the Church of the Holy Sepulchre. Here in Jerusalem, Christians remember the crucifixion, burial and resurrection of Jesus. Take a moment to look at the two arches ahead. Only one doorway still opens into the church.'},
 {id:'portals',nearby:['west-leaf','courtyard','ladder'],title:'The twin portals',side:'South façade',pos:[19.272,1.682,33.424],look:[19.514,4.534,23.4],fov:62,focus:[22.564,3.017,22.921],photo:'arch',ref:'harvey',
 text:'Follow the zigzag carving around the two arches. The door on the right was sealed in the late twelfth century. Pilgrims now enter through the opening on the left. As we cross the threshold, watch the bright paving give way to the dim light of the entrance hall.'},
 {id:'ladder',title:'The Immovable Ladder',side:'South façade · Upper windows',type:'orbit',pos:[19.677,12.536,31.698],look:[22.384,11.913,23.285],fov:41,focus:[22.58,11.622,24.458],photo:'ladder',ref:'guide',
 text:'There is a wooden ladder on the ledge beneath the right window. A ladder appears here in an engraving from 1728. It has become a symbol of the Status Quo, the arrangements that govern how the Christian communities share this church.'},
 {id:'stone-of-unction',nearby:['chapel-of-adam','calvary-stairs','holy-women','calvary'],title:'Stone of Unction',side:'Entrance hall',pos:[18.26,1.655,16.981],look:[18.48,1.524,11.92],fov:58,focus:[18.447,.392,11.889],photo:'stone',ref:'guide',
 text:'Eight lamps hang above a reddish slab. Pilgrims kneel here to remember the preparation of Jesus’ body for burial. The present stone dates from 1810. Read the mosaic behind it from right to left, from the foot of the cross to the tomb.'},
 {id:'calvary',nearby:['crucifix','silver-disc','prothesis','calvary-vault','exposed-rock','our-lady','nailing','calvary-stairs','chapel-of-adam'],title:'Calvary',side:'Upper level · Golgotha',pos:[32.824,6.32,14.241],look:[36.644,6.31,14.22],fov:65,focus:[35.738,6.229,14.22],photo:'calvary',ref:'guide',
 text:'The stairs have brought us level with the rock of Calvary. Look beneath the Greek Orthodox altar. A silver disc surrounds the opening through which pilgrims can touch the limestone at a traditional site of the crucifixion.'},
 {id:'nailing',nearby:['our-lady','calvary','calvary-stairs'],title:'Chapel of the Nailing',side:'Upper level · Latin chapel',pos:[30.647,6.32,19.911],look:[37.118,6.477,19.217],fov:55,focus:[36.94,6.781,19.22],photo:'nailing',ref:'guide',
 text:'The two chapels on Calvary stand side by side. Here in the Latin chapel, the mosaic recalls the nailing of Jesus to the cross. For pilgrims following the Way of the Cross through Jerusalem, this is the eleventh station.'},
 {id:'chapel-of-adam',title:'Chapel of Adam',side:'Below Calvary',pos:[29.377,1.678,14.571],look:[34.698,1.921,14.984],fov:52,focus:[34.417,1.641,14.991],photo:'adam',ref:'chapels',nearby:['rock-window','calvary','stone-of-unction'],
 text:'We are back at entrance level, directly beneath Calvary. Behind the altar, a window reveals a fissure in the rock. An early Christian tradition placed the burying of Adam here, linking the story of creation with the crucifixion.'},
 {id:'rotunda',nearby:['arch-bays','above-edicule','panachranta','syriac-chapel','holy-women','magdalene'],title:'The Rotunda',side:'Anastasis · West end',pos:[3.805,1.702,6.583],look:[-.37,22.83,-.218],fov:72,focus:[-3.16,27.587,-2.99],photo:'rotunda',ref:'couasnon',
 text:'Look up between the great supports to the circle of daylight at the crown of the dome. Twelve groups of golden rays spread out across the vault. The Greek name for this space is Anastasis, meaning resurrection.'},
 {id:'edicule',title:'The Edicule',side:'Rotunda · East entrance',pos:[10.94,1.909,.04],look:[3.29,3.663,.021],fov:68,focus:[4.665,4.128,0],photo:'edifice',ref:'ntua',
 text:'The word Edicule means little house. This marble shrine shelters the remains of a rock-cut tomb. After the fire of 1808, the shrine was rebuilt. In 2017 a conservation team from Athens completed a major restoration, freeing it from a frame of iron supports.'},
 {id:'chapel-of-the-angel',title:'Chapel of the Angel',side:'Edicule · Outer chamber',pos:[3.349,1.676,.013],look:[.31,1.302,0],fov:76,focus:[1.435,1.064,0],photo:'carving',ref:'shrine',
 text:'The first chamber takes its name from the angel in the Gospel account of the empty tomb. The pedestal holds what tradition identifies as a fragment of the stone that closed the entrance. Beyond it, the passage becomes so low that visitors have to stoop.'},
 {id:'tomb',title:'The burial chamber',side:'Edicule · Inner chamber',pos:[-1.794,1.602,.55],look:[-2.062,1.19,-.94],fov:83,focus:[-1.992,.809,-.617],photo:'bench',ref:'shrine',
 text:'On the right as you enter, marble covers a bench cut into the rock. Christians venerate this as the place where Jesus was laid. During conservation in 2016, the team briefly lifted the covering and documented the limestone beneath. We will pause here.'},
 {id:'coptic-chapel',nearby:['syriac-chapel','rock-tomb'],title:'The Coptic chapel',side:'Rotunda · West end',pos:[-9.982,1.751,.087],look:[-5.426,2.195,.02],fov:75,focus:[-6.76,2.286,0],photo:'gate-west',ref:'comparison',
 text:'Walk around the back of the Edicule and you find another place of prayer. The Coptic chapel rests against the west end of the shrine. From this side you can see how the path around the Tomb connects several distinct traditions of worship.'},
 {id:'catholicon',nearby:['omphalos','iconostasis','catholicon-dome'],title:'The Catholicon',side:'Greek Orthodox choir',pos:[15.219,2.345,-.726],look:[29.52,4.205,.197],fov:71,focus:[34.071,3.411,.03],photo:'choir',ref:'guide',
 text:'Facing east, you can see a screen of sacred images. This is the iconostasis. It marks the boundary of the sanctuary. The stone bowl in the floor is called the omphalos, or navel, a symbolic centre of the world.'},
 {id:'catholicon-dome',title:'Beneath the smaller dome',side:'Catholicon · Crossing',pos:[20.554,2.345,.032],look:[21.56,28.729,.032],fov:49,focus:[21.147,31.81,.032],photo:'pantocrator',ref:'harvey',nearby:['catholicon','icons','iconostasis'],
 text:'Follow the four great arches upward. Curved triangular surfaces carry the square crossing into the circular space above. In the centre of the dome, a mosaic shows Christ as the Pantocrator, the ruler of all.'},
 {id:'apparition',title:'Chapel of the Apparition',side:'North aisle · Franciscan chapel',pos:[5.954,2.032,-26.503],look:[9.661,2.405,-26.211],fov:67,focus:[9.533,2.415,-26.228],ref:'chapels',more:['harvey'],photo:'apparition-altar',compare:['apparition-altar','apparition'],nearby:['flagellation','bronze-stations','chapel-pavement','pipe-organ','magdalene'],
 text:'This Franciscan chapel recalls a tradition that the risen Christ appeared to his mother. The episode is absent from the four Gospels. Its place here shows how centuries of devotion have shaped the rooms of the church.'},
 {id:'eastern-stair',nearby:['derision','division','longinus'],title:'The eastern stair',side:'Ambulatory',pos:[45.301,1.678,3.504],look:[51.694,-.286,5.593],fov:65,focus:[48.591,.471,5.076],ref:'chapels',more:['gibson','crosses'],photo:'stair',
 text:'The path curves behind the sanctuary to a stair cut down into the eastern part of the complex. Look at the small crosses on the walls beside the steps. These marks preserve traces of earlier visitors to the church.'},
 {id:'saint-helena',nearby:['floor-mosaic','helena-dome','khachkar','finding-of-the-cross','deir-es-sultan'],title:'Chapel of St Helena',side:'Lower level · Armenian chapel',pos:[62.132,-3.33,5.761],look:[70.677,-1.297,5.591],fov:72,focus:[68.354,-2.126,5.691],more:['gibson','harvey','helenastudy','photostudy'],photo:'helena',ref:'chapels',
 text:'Four columns rise from the floor of this Armenian chapel. Although we are well below the entrance, a small dome brings daylight down from the roof. This chapel is also dedicated to Saint Gregory the Illuminator. A second stair leads still deeper.'},
 {id:'finding-of-the-cross',nearby:['three-nails','saint-helena'],title:'Finding of the Cross',side:'Lowest level · Grotto',pos:[78.798,-6.548,11.173],look:[82.412,-5.617,8.085],fov:70,focus:[81.48,-6.502,8.88],more:['gibson','harvey','photostudy'],photo:'finding',ref:'chapels',
 text:'Here the masonry gives way to exposed rock. Tradition associates this place with Helena, the mother of Emperor Constantine, and the discovery of the cross. Think back to the two domes above. The church joins their open, light-filled spaces to this small underground chapel.'}
]
// Independently visitable places with illustrated notes. A visitor can
// follow the nearby links without losing their place in a narrated route.
export const fieldNotes=[
 {id:'omphalos',title:'The omphalos',side:'Catholicon · Inlaid pavement',pos:[18.197,2.345,1.018],look:[18.708,1.002,-.029],fov:52,focus:[18.75,1.099,-.015],photo:'navel',ref:'guide',nearby:['catholicon','iconostasis','icons'],more:['harvey'],
 summary:'Look down into the small stone bowl beside the tapers.',
 text:'Three rows of green marble discs lead the eye toward the sanctuary. A carved stone bowl occupies one of the roundels on the middle line. Its Greek name, omphalos, means navel. Here it marks a symbolic centre of the world. Look for the cross incised into the stone inside the bowl, then follow the eight-pointed stars between the circles.'},
 {id:'iconostasis',title:'The iconostasis',side:'Catholicon · The Royal Doors',pos:[24.237,2.345,-.016],look:[32.678,4.175,.039],fov:55,focus:[33.99,3.32,0],photo:'royal',ref:'guide',nearby:['omphalos','icons','catholicon-dome'],more:['harvey'],
 summary:'Look past the twisted columns on either side of the red curtain.',
 text:'The Greek Orthodox sanctuary lies beyond a screen of sacred images. Between the Virgin and Child on the left and Christ on the right are the Royal Doors. Look along the marble steps. They curve forward below the central opening, where the vine embroidered on the curtain carries clusters of grapes.'},
 {id:'icons',title:'The icons of the choir',side:'Catholicon · North wall',pos:[20.115,2.345,-.827],look:[20.523,3.224,-6.522],fov:56,focus:[20.523,3.224,-6.522],photo:'epitaphios',ref:'guide',nearby:['omphalos','iconostasis','catholicon-dome'],
 summary:'Two depictions of the same event face each other across the choir.',
 text:'Look through the narrow bars of the central case. Gold thread picks out the body of Christ and the people gathered around him. The cloth is called an epitaphios. Turn around and look above the opposite benches. In the right-hand painting the mourners gather again, this time in a dark semicircle of faces and golden haloes.'},
 {id:'syriac-chapel',title:'The Syriac Chapel',side:'West apse · Beyond the Rotunda',pos:[-18.97,1.75,-1.322],look:[-13.45,1.911,-.004],fov:53,focus:[-13.12,2.378,.037],photo:'syriac',ref:'harvey',nearby:['rock-tomb','coptic-chapel'],more:['west','gibson'],
 summary:'Look just beyond the carved altar for the narrow way back to the Rotunda.',
 text:'Here we are looking east from the curved end of the chapel. The two walls draw together behind the altar, towards the paired piers of the Rotunda. Look closely at the worn paint, the eight points of the star and the bare boards below the table. Turn to the right to find a low doorway beneath a framed picture. It leads into a much older rock-cut chamber.'},
 {id:'rock-tomb',title:'The rock-cut tomb',side:'Beside the Syriac Chapel',pos:[-17.487,1.154,3.597],look:[-17.978,.617,4.481],fov:81,focus:[-17.98,.654,4.506],photo:'kokhim',ref:'west',nearby:['syriac-chapel','coptic-chapel'],more:['gibson'],
 summary:'Two burial niches extend into the limestone beneath a single recessed arch.',
 text:'These long narrow recesses are called kokhim. The 1884 survey records about five feet of depth in the exposed pair. The surveyor thought that carving the larger arch had shortened them. Other openings had already been blocked or cut away. Tradition associates this tomb with Joseph of Arimathea and Nicodemus. The archaeological evidence does not identify its occupants.'},
 {id:'panachranta',title:'The Panachranta icon',side:'Rotunda · South-east arcade',pos:[4.666,1.702,5.753],look:[9.742,2.613,7.232],fov:61,focus:[9.797,2.643,7.221],photo:'panachranta',ref:'couasnon',nearby:['rotunda','edicule'],more:['harvey'],
 summary:'Five small lamps hang in front of the gilded frame.',
 text:'From the south side of the Rotunda, look between the stone columns. The icon of the Virgin and Child stands above a white marble altar. Its name, Panachranta, is a Greek title for Mary meaning “all immaculate”. The carving and paint here follow a photograph taken in 2022.'},
 {id:'bell',title:'The bell tower',type:'orbit',side:'South façade · Virtual viewpoint',pos:[24.331,26.984,52.304],look:[6.902,21.792,27.123],focus:[6.902,21.792,27.123],fov:48,photo:'belfry-arches',ref:'harvey',nearby:['ladder','lead-roofs','cupola','courtyard'],
 summary:'Look for the paired openings of the belfry just below the tiled roof.',
 text:'Three iron bands run round the tower. Follow the middle one past the pairs of arches, then turn the view to the east face. Two slender columns take the place of the square pier on the south side. The medieval tower once rose higher.'},
 {id:'derision',title:'Chapel of the Derision',side:'South-east apse · Greek Orthodox',pos:[43.502,1.678,5.7],look:[46.854,2.631,9.768],fov:67,focus:[46.822,2.135,9.739],photo:'derision',ref:'chapels',nearby:['eastern-stair','division','longinus'],more:['harvey'],
 summary:'A short stone column glows beneath the altar.',
 text:'The figures in the centre panel press a crown of thorns onto Christ’s head. Below the painting, light falls on a stone enclosed beneath the altar. Tradition identifies it with the seat on which Christ was mocked. Look for the space beneath the table when you visit the Chapel of St Longinus at the opposite end of this passage.'},
 {id:'division',title:'Division of the Garments',side:'Central apse · Armenian Apostolic',pos:[46.695,1.678,.133],look:[51.66,2.631,-.042],fov:68,focus:[51.63,2.496,.031],photo:'division',ref:'chapels',nearby:['longinus','derision','eastern-stair'],more:['harvey'],
 summary:'A small stone canopy shelters the altar in the central chapel.',
 text:'This chapel recalls the soldiers dividing Christ’s garments and casting lots for his tunic. Follow the four slender columns up to an octagonal lantern. At the steps, a pattern of four lobes repeats across the stone screen. Compare the photographs from 2012 and 2022 to see how the railing changed.'},
 {id:'longinus',title:'Chapel of St Longinus',side:'North-east apse · Greek Orthodox',pos:[43.502,1.678,-5.779],look:[47.114,2.691,-10.281],fov:67,focus:[46.392,2.638,-9.782],photo:'longinus',ref:'chapels',nearby:['division','derision','eastern-stair'],more:['harvey'],
 summary:'The central painting shows the Crucifixion behind a row of hanging lamps.',
 text:'Christian tradition gives the name Longinus to the soldier who pierced Christ’s side with a spear. The painting wraps around the curved end of the northern chapel in three parts. Look through the little white pillars beneath the altar table. The open space distinguishes it from the Chapel of the Derision.'},
 {id:'floor-mosaic',title:'The mosaic pavement',side:'St Helena · West aisle',pos:[64.398,-3.33,5.213],look:[67.061,-4.855,5.492],fov:55,focus:[67.132,-4.994,5.572],photo:'mosaic-floor',ref:'gibson',nearby:['helena-dome','khachkar','saint-helena'],more:['photostudy'],
 summary:'Follow a winding vine around a field of tiny buildings.',
 text:'In the border, a bird stretches its neck between scrolling tendrils. Find a round frame between the peacock and the gazelle. A church fills the space. How many different roof shapes can you see? The artist Hava Yoffe used small pieces of stone to make this modern pavement. The mosaic is one of the most recent layers above the old quarry.'},
 {id:'helena-dome',title:'The little dome',side:'St Helena · North aisle',pos:[67.899,-3.33,2.036],look:[68.369,2.54,5.587],fov:68,focus:[68.298,6.374,5.599],photo:'chapel-dome',ref:'harvey',nearby:['roof-light','khachkar','floor-mosaic','saint-helena'],more:['helenastudy'],
 summary:'Six windows light the chapel from a courtyard overhead.',
 text:'Trace an arch from one column to the next. Above it, painted triangles fill the corners of the square and curve inward to carry a circular wall. Architects call these surfaces pendentives. The arched windows in the wall above them open onto the roof of the church. The chandelier hangs from the centre of the dome.'},
 {id:'khachkar',title:'The Armenian cross stone',side:'St Helena · North wall',pos:[68.154,-3.33,1.468],look:[68.282,-3.534,-.729],fov:65,focus:[68.282,-3.534,-.729],photo:'khachkar',ref:'khachkar',nearby:['helena-dome','floor-mosaic','saint-helena'],more:['photostudy'],
 summary:'A carved cross rises from a wheel of interwoven strands.',
 text:'This upright stone is a khachkar. The Armenian word joins khach, cross, with kar, stone. Follow the two curling stems up from the roundel to the arms of the cross. Now follow the inscription as it turns the corners of the stone. The photograph lets you see the fine work of the carver in the shallow relief.'},
 {id:'three-nails',title:'The cross and three nails',side:'Grotto · Beside the altar',pos:[82.5179,-6.548,12.6994],look:[84.2618,-8.094,11.7544],fov:47,focus:[84.262,-8.093,11.754],photo:'three-nails',ref:'gibson',nearby:['finding-of-the-cross','saint-helena'],more:['harvey'],
 summary:'Look down beside the ironwork to find the sign of three nails.',
 text:'The tall bronze figure of Helena draws the eye upward. Beside the altar, a much smaller cross lies flat on the floor. This marker recalls the tradition of finding the wood of the Cross and the nails of the Crucifixion. Look along the wall behind the rail for traces of colour on the rock.'},
 {id:'deir-es-sultan',title:'Deir es-Sultan',roof:true,side:'Rooftop · Monastery court',pos:[76.128,5.681,11.381],look:[68.393,6.675,5.732],fov:56,focus:[68.294,7.797,5.61],photo:'rooftop-court',ref:'couasnon',nearby:['roof-light','cloister','north-gate','saint-helena'],more:['harvey','gibson'],
 summary:'The small dome at your feet belongs to the chapel below.',
 text:'This quiet courtyard is part of Deir es-Sultan, home to a community of Ethiopian Orthodox monks. In the twelfth century the canons of the Holy Sepulchre had a cloister here. Look across the cupola to the great stone arches in the west wall. They help trace the outline of that earlier court.'},
 {id:'roof-light',title:'The cupola windows',roof:true,side:'Rooftop · West of the dome',pos:[58.934,5.556,5.21],look:[68.301,6.212,5.612],fov:55,focus:[65.072,5.197,5.624],photo:'dome-edge',ref:'harvey',nearby:['helena-dome','cloister','deir-es-sultan','north-gate'],more:['couasnon','helenastudy'],
 summary:'Count six arched windows as you walk around the low dome.',
 text:'Here you can look straight at the windows that visitors in the chapel of St Helena see high overhead. Bars cover the deep openings. Between them, six projecting supports rise to a ledge that runs all the way around the dome. Follow the link to the chapel for a view of the same windows from below.'},
 {id:'cloister',title:'The old cloister',roof:true,side:'Rooftop · West wall',pos:[64.118,5.623,9.747],look:[55.247,6.867,8.097],fov:65,focus:[55.809,7.282,6.563],photo:'western-return',ref:'couasnon',nearby:['north-gate','roof-light','cistern','deir-es-sultan'],more:['harvey'],
 summary:'Look up from the green doors to the springing of the arches.',
 text:'The arches outline a covered walk that once ran along this side of the cloister. In the masonry by the steps, slender shafts end in paired capitals. A fragment of rib rises from the carving and breaks off in mid-air. The lime plaster, doorways and metal grilles belong to later changes.'},
 {id:'north-gate',title:'The north gate',roof:true,side:'Rooftop · Monastery entrance',pos:[65.22,5.464,2.83],look:[60.91,6.341,-5.951],fov:61,focus:[62.014,6.521,-7.237],photo:'north-flight',ref:'couasnon',nearby:['cloister','deir-es-sultan','roof-light'],more:['harvey'],
 summary:'Find the narrow stair to the left of the green gateway.',
 text:'A flight of stone steps climbs the corner building. A few reddish tiles shelter its upper doorway. At paving level, another door fits beneath the stair. Beyond the green gate the route leaves the monastery court. Turn back here to follow the slope of the paving towards the cupola.'},
 {id:'cistern',title:'The hand pump',roof:true,side:'Monastery lane · Water basin',pos:[62.844,5.419,14.823],look:[64.891,4.986,19.845],fov:57,focus:[65.271,4.878,19.381],photo:'iron-lever',ref:'couasnon',nearby:['monastery-bells','cloister','deir-es-sultan'],more:['harvey'],
 summary:'A long iron handle projects above the stone basin.',
 text:'The south side of the court narrows into a passage between the monastic buildings. At the bend, look for the spout, the well-worn blocks of the basin and the iron cover beside it. Across the lane, a row of small doors sits just above the paving. Follow the passage to the bells.'},
 {id:'monastery-bells',title:'Four small bells',roof:true,side:'Monastery lane · South end',pos:[64.769,5.547,25.06],look:[64.964,8.745,35.095],fov:55,focus:[65.407,9.497,34.545],photo:'four-bells',ref:'couasnon',nearby:['cistern','deir-es-sultan','bell'],more:['harvey'],
 summary:'Look for two pairs of bells high in a single arched recess.',
 text:'The south wall of the medieval cloister stood along the canons’ refectory, the room where they ate together. Above the whitewashed roofs, the surviving stonework gives an impression of the height of the hall. In the recess ahead a pair of small bells hangs above two larger ones. Trace their cords down the wall.'},
 {id:'holy-women',title:'Station of the Holy Women',side:'Armenian chapel · West of the entrance',pos:[10.801,1.678,10.526],look:[5.951,2.426,13.872],fov:55,focus:[5.959,2.589,13.563],photo:'holy-women',ref:'station',nearby:['winged-lamp','rotunda','stone-of-unction'],
 summary:'Four slender columns stand between Calvary and the Tomb.',
 text:'In Armenian tradition, Mary and the women who had followed Jesus watched the Crucifixion from this spot. A circle of pale stone marks the place. Look above the little marble roof to the figures of Mary and John in the mosaic. On the left, pairs of birds in the brass railing follow the rise of the stair.'},
 {id:'winged-lamp',title:'The winged lamp',side:'Station of the Holy Women',pos:[7.077,1.688,13.418],look:[5.982,.527,13.544],fov:45,focus:[5.959,.495,13.563],photo:'lamp-wings',ref:'station',nearby:['holy-women','stone-of-unction'],
 summary:'Two rings of Armenian script surround a single light.',
 text:'Follow the letters around the white stone and look for a second inscription on the foot of the lamp. Above it, a figure with hands folded in prayer holds the bowl between its wings. The photographs record different lamps here. One has a red glass cup on a rounded metal stem.'},
 {id:'calvary-stairs',title:'The stairs to Calvary',side:'Entrance hall · South stair',pos:[18.959,1.67,19.376],look:[23.442,2.086,20.533],fov:55,focus:[23.278,2.924,20.564],photo:'curved-treads',ref:'harvey',nearby:['calvary','stone-of-unction','chapel-of-adam'],
 summary:'Look for the small crosses around the larger cross on the arch.',
 text:'The stone steps curve toward the foot of the arch. The inscription above them quotes John’s account of Jesus going out to Golgotha. The narrow staircase turns left inside the wall and leads up to the two chapels. The northern flight returns to the aisle by the Stone of Unction.'},
 {id:'calvary-vault',title:'The painted vault',side:'Calvary · Western bay',pos:[28.572,6.319,14.808],look:[30.113,8.271,14.028],fov:67,focus:[29.547,7.345,14.143],photo:'calvary-sky',ref:'harvey',nearby:['calvary','prothesis','crucifix','nailing'],
 summary:'Follow the gold borders to the crown of the vault.',
 text:'Above the lamps, narrow bands divide the painted ceiling into scenes of the Passion. Look for Christ carrying the cross. In the adjoining Latin chapel, the artists used small pieces of glass and stone to build up the images in mosaic. Turn back towards the altar to see the two techniques side by side.'},
 {id:'prothesis',title:'The side altar',side:'Calvary · North wall',pos:[34.511,6.301,13.628],look:[36.426,6.399,11.73],fov:53,focus:[36.687,6.384,11.521],photo:'prothesis',ref:'guide',nearby:['calvary','crucifix','silver-disc','exposed-rock','calvary-vault'],
 summary:'Look between the four columns for the silver leaves.',
 text:'In the Orthodox liturgy, the priest prepares bread and wine at a table called the prothesis. Here a canopy shelters the table beside the rock. Step sideways and look between the marble columns. A pair of silver leaves curls around a small image of Christ laid out for burial.'},
 {id:'crucifix',title:'The crucifix',side:'Calvary · The silver screen',pos:[34.472,6.318,14.963],look:[37.263,7.493,14.276],fov:45,focus:[37.234,7.72,14.241],photo:'screen-high',ref:'guide',nearby:['calvary','silver-disc','prothesis','exposed-rock','our-lady','calvary-vault'],
 summary:'Move sideways to see a second image of Christ.',
 text:'Mary and John stand on either side of the cross. Look at the hands of John, then at Mary’s joined palms. The silver that catches the light in their robes leaves the faces and hands uncovered. Move to the right of the altar and look past the cross. On the wall behind it, another image shows Christ with his wrists bound.'},
 {id:'silver-disc',title:'Beneath the altar',side:'Greek chapel · Twelfth Station',pos:[35.781,5.532,14.213],look:[36.432,5.221,14.213],fov:63,focus:[36.352,5.12,14.214],photo:'greek-disc',ref:'guide',nearby:['calvary','crucifix','exposed-rock','our-lady'],
 summary:'The camera lowers to the level of a kneeling visitor.',
 text:'At the Twelfth Station, pilgrims kneel to reach the rock through an opening in a decorated disc. The opening is just in front of an icon of Christ. Look for the five bands of blue and white enamel that divide the scenes around the rim. Step back towards the aisle to stand again.'},
 {id:'exposed-rock',title:'The rock of Calvary',side:'Greek chapel · South window',pos:[34.988,6.32,15.975],look:[36.317,4.886,15.516],fov:58,focus:[36.228,4.712,15.486],photo:'calvary-glass',ref:'gibson',nearby:['silver-disc','crucifix','calvary','rock-window','our-lady'],
 summary:'Follow the line of the cleft towards the figure of John.',
 text:'The windows on either side of the Greek altar show different parts of the limestone outcrop. The southern window gives the clearest view of the split in the rock. Look to the left for a Greek inscription. The fissure can also be seen from a window in the Chapel of Adam on the floor below.'},
 {id:'our-lady',title:'Our Lady of Sorrows',side:'Calvary · Between the two chapels',pos:[34.33,6.32,17.159],look:[36.569,5.999,17.073],fov:61,focus:[36.58,6.466,17.071],photo:'sorrows',ref:'guide',nearby:['calvary','nailing','calvary-stairs'],
 summary:'Trace the line of the sword from Mary’s hands to the gilt frame.',
 text:'Between the two altars, a small shrine marks the Thirteenth Station of the Cross, when the body of Jesus is taken down from the cross. A single sword evokes Mary’s grief. Behind the glass, look for the string of beads resting on her fingers and the little stars around her head.'},
 {id:'rock-window',title:'The fissure in the rock',side:'Chapel of Adam · Behind the altar',pos:[32.584,1.678,14.473],look:[36.137,1.613,15.263],fov:24,focus:[36.137,1.614,15.318],photo:'rock-north',ref:'harvey',nearby:['chapel-of-adam','calvary-stairs','holy-women','calvary'],
 summary:'Look through the little window just to the right of the icon.',
 text:'Step sideways along the gate. The edge of the stone shifts against the black frame, revealing the depth of the cleft. Above this chapel, pilgrims approach the rock from the altar on Calvary. Early photographs show a taller screen here. Today the low wooden gates leave a clear view across the altar.'},
 {id:'lead-roofs',title:'The lead roofs',side:'Above the Rotunda · Virtual viewpoint',type:'orbit',pos:[16.853,34.028,27.583],look:[6.499,25.791,8.328],fov:42.379,focus:[6.557,23.197,10.048],photo:'lead-sheets',ref:'harvey',nearby:['roofscape','rotunda','bell','cupola'],
 summary:'Follow the stair to the little door set into the curve of the Rotunda.',
 text:'From the roof terrace a narrow stair rises to a door in the dome. Look above it. The dark lines trace joints where sheets of lead meet. The sheets become narrower as they climb towards the lantern. Inside the Rotunda, the opening high above the Tomb is framed by twelve groups of golden rays.'},
 {id:'cupola',title:'The striped cupola',side:'Above Calvary · Virtual viewpoint',type:'orbit',pos:[48.311,20.935,32.916],look:[40.194,16.973,20.871],fov:35.843,focus:[40.624,15.582,23.341],photo:'cupola-screen',ref:'harvey',nearby:['lead-roofs','bell','calvary','deir-es-sultan'],
 summary:'Count the small round openings in the screens beneath the pale dome.',
 text:'The round dome rests on an eight-sided base. Its windows sit between narrow shafts striped with courses of brick and stone. In 1935 the architect William Harvey described this cupola east of the Chapel of Melchizedek. Compare the two views below. In 2007 the arches held pierced screens. In September 2010 the same openings looked dark. The model follows the earlier view.'},
 {id:'north-roofs',title:'The northern galleries',side:'North transept · Virtual viewpoint',type:'orbit',pos:[33.164,51.421,-76.56],look:[12.968,21.191,-7.344],fov:36.166,focus:[21.23,19.413,-14.948],photo:'wiki-air-north',ref:'harvey',more:['couasnon'],nearby:['roofscape','arches-of-the-virgin','apparition','lead-roofs'],compare:['wiki-air-north','roof-plan','wiki-air-nw','from-hospice'],
 summary:'Find the two narrow windows facing you beneath the smaller dome.',
 text:'Under those windows, a long terrace crosses the view. The Arches of the Virgin run beneath it, between the Franciscan chapels on the right and the Chapel of the Bonds on the left. Compare the view with the photograph taken from the north in 2013. The bell tower, so prominent from the courtyard, almost disappears between the domes.'},
 {id:'magdalene',title:'Mary Magdalene',side:'North of the Rotunda · Franciscan chapel',pos:[4.533,1.692,-12.561],look:[8.239,2.35,-16.808],fov:67,focus:[8.46,2.354,-16.993],photo:'magdalene',ref:'harvey',nearby:['noli-me-tangere','pipe-organ','apparition','arches-of-the-virgin','rotunda'],
 summary:'Find the two roundels in the pavement between the altar and the organ.',
 text:'From the Rotunda, cross the black and white marble to the altar on the right. The roundel closest to the organ has a star at its centre. Count the pale rays. There are twenty-four. The bronze relief above the altar recalls the encounter between Mary Magdalene and the risen Christ in the garden.'},
 {id:'noli-me-tangere',title:'Noli me tangere',side:'Mary Magdalene · Bronze relief',pos:[7.218,1.692,-14.357],look:[10.415,2.573,-14.871],fov:56,focus:[10.27,2.632,-14.857],photo:'noli',ref:'chapels',compare:['noli','paschal-arms'],nearby:['magdalene','pipe-organ','apparition'],
 summary:'A hand reaches across the gap between the figures.',
 text:'John’s Gospel describes how Mary mistakes Jesus for the gardener until he speaks her name. The Latin title of the scene comes from his words to her in John 20:17, often translated as “Do not hold on to me.” Move to one side to see how far the figures project. We reconstructed the relief from overlapping photographs. Reflections on the bronze make the depths uncertain, particularly around the hands.'},
 {id:'pipe-organ',title:'The organ and bronze doors',side:'Mary Magdalene · North-west corner',pos:[8.281,1.692,-16.956],look:[4.621,3.287,-20.886],fov:61,focus:[4.438,3.439,-20.437],photo:'organ',ref:'harvey',compare:['organ','holy-doors'],nearby:['apparition','magdalene','noli-me-tangere'],
 summary:'The organ case turns a corner above a small door.',
 text:'Follow the row of gold-coloured mouths across the silver pipes. It curves from one wall to the next. Beyond the organ a pair of bronze doors leads into a second Franciscan chapel. Look for the crossed keys and the Jerusalem cross. The doors can be closed during worship. In this model one leaf stays open so you can pass through.'},
 {id:'flagellation',title:'Column of the Flagellation',side:'Chapel of the Apparition · South niche',pos:[8.155,2.181,-24.126],look:[9.567,2.307,-23.982],fov:62,focus:[9.714,2.335,-23.964],photo:'column-stone',compare:['column-stone','column-lamp'],ref:'chapels',nearby:['apparition','bronze-stations','chapel-pavement'],
 summary:'A small fragment rests on a metal base in an arched niche.',
 text:'A Christian tradition identifies this dark stone with the column to which Jesus was bound for the scourging. Notice the irregular upper edge and the little spheres under the metal mount. The furnishings change. In one photograph an oil lamp hangs in the niche. In another, flowers stand beside the stone.'},
 {id:'bronze-stations',compare:['bronze-station-1','bronze-station-12','bronze-station-15'],title:'The bronze Stations',side:'Chapel of the Apparition · North wall',pos:[6.14,2.032,-27.456],look:[6.881,2.924,-28.854],fov:51,focus:[6.967,2.908,-28.924],photo:'bronze-station-12',ref:'stations',nearby:['chapel-pavement','flagellation','apparition'],
 summary:'On the long shelf, the last scene comes after the burial.',
 text:'The Franciscan artist Andrea Martini used slender bronze figures to tell the story of the Way of the Cross. Follow the rail from left to right. The tall cross marks the twelfth station. Look beyond the descent and the burial to a fifteenth scene, the Resurrection. Open the photographs to compare all fifteen groups.'},
 {id:'chapel-pavement',title:'The inlaid pavement',side:'Chapel of the Apparition · Centre aisle',pos:[7.429,2.041,-24.901],look:[6.42,.463,-26.211],fov:66,focus:[6.686,.393,-26.201],photo:'apparition',ref:'harvey',nearby:['apparition','bronze-stations','magdalene'],
 summary:'Four small disks touch the dark ring around a larger one.',
 text:'Look down between the step and the first bench. Dark stars fill the spaces between pale arrowheads. In his 1935 report William Harvey photographed a pavement removed from this chapel and recommended putting it back. We matched the central circle and its four smaller neighbours to a later view of the floor. The colours and the pattern under the benches are estimates.'},
 {id:'arches-of-the-virgin',title:'Arches of the Virgin',side:'North transept · Two building phases',pos:[24.27,1.679,-9.27],look:[21.89,4.283,-14.873],fov:69,focus:[21.827,5.241,-14.279],photo:'north-shafts',ref:'couasnon',more:['harvey'],compare:['north-shafts','north-crown','north-vault'],nearby:['basket-capital','north-aisle','north-portico','magdalene'],
 summary:'Two generations of arches meet beneath the high gallery.',
 text:'Find the smaller span behind the column with the carved leaves. It once opened onto a garden between the Rotunda and the rock of Calvary. The eleventh-century arcade survived when the Crusaders built a larger church around it in the twelfth century. Look up at the two rows. The arches spring at different heights.'},
 {id:'basket-capital',title:'The basket capital',side:'Arches of the Virgin · Rear colonnade',pos:[21.464,1.679,-16.993],look:[21.984,4.891,-15.039],fov:43,focus:[22.071,4.842,-15.423],photo:'north-basket',ref:'couasnon',compare:['north-basket','north-acanthus','north-impost'],nearby:['arches-of-the-virgin','north-portico','magdalene'],
 summary:'Follow one diagonal band across the stone basket.',
 text:'Look up from behind the two shafts. Narrow strips of stone cross in a diamond pattern, just like the strands of a basket. Where the round shaft meets the square block above, little scrolls turn out towards the corners. Shift sideways to bring the much larger carving of leaves behind it into view.'},
 {id:'north-aisle',title:'The north aisle',side:'Beside the Catholicon · East end',pos:[25.871,1.679,-11.901],look:[31.519,2.319,-8.461],fov:69,focus:[30.139,3.121,-7.462],photo:'north-doors',ref:'harvey',compare:['north-doors','north-crossing','north-aperture'],nearby:['arches-of-the-virgin','north-portico','longinus'],
 summary:'The floor of the choir is higher than the passage beside it.',
 text:'Count the steps at the tall wooden door. Behind that wall lies the choir, raised above the surrounding aisle. The arched passage on your left bends around the sanctuary. The same change in level appears on the opposite side of the church, in the direction of Calvary.'},
 {id:'north-portico',title:'Under the low vaults',side:'North arcade · Looking west',pos:[31.346,1.679,-17.298],look:[17.347,3.777,-17.623],fov:71,focus:[28.129,3.056,-19.797],photo:'north-arcade',ref:'couasnon',more:['harvey'],compare:['north-arcade','north-icons','north-bonds'],nearby:['basket-capital','chapel-of-the-bonds','north-aisle','magdalene'],
 summary:'A line of lamps marks the path through the old portico.',
 text:'Stand under the lower vault and look west towards the organ. Cross vaults divide this passage into short bays. The great supports on your left give only brief glimpses of the higher transept. Compare the painting of Christ in the middle of the group with the procession photographs from 2022.'},
 {id:'chapel-of-the-bonds',title:'Chapel of the Bonds',side:'North arcade · Eastern end',pos:[34.531,1.681,-18.455],look:[38.639,1.671,-18.361],fov:69,focus:[38.477,2.224,-18.379],photo:'bonds-approach',ref:'harvey',more:['couasnon'],compare:['bonds-approach','bonds-door','bonds-old','bonds-before','north-bonds'],nearby:['north-portico','eagle-inlay','carved-doorway','prison-of-christ'],
 summary:'The simple arch at the end of the aisle once looked very different.',
 text:'Turn back towards the two low marble rails. In 1935 William Harvey drew attention to a pair of columns and a triangular pediment added here in 1810. He recommended removing them. His figure 95 records that older entrance. Farther in, ahead of you, another pair of much smaller columns still flanks the door.'},
 {id:'carved-doorway',title:'The carved doorway',side:'Chapel of the Bonds · North capital',pos:[37.226,1.679,-18.74],look:[38.279,1.677,-19.121],fov:32,focus:[38.274,1.731,-19.121],photo:'bonds-head',ref:'harvey',compare:['bonds-head','bonds-inner','bonds-leaf','bonds-stocks'],nearby:['chapel-of-the-bonds','eagle-inlay','prison-of-christ'],
 summary:'Find the small animals above the smooth shaft on the left.',
 text:'A bird spreads its wings above a four-legged animal. Look across the doorway. The other capital has leaves and two tight scrolls. The smaller supports beside the opening twist like ropes. Beneath the table on the right, a glass case encloses a stone with two hollows, traditionally identified as stocks.'},
 {id:'eagle-inlay',title:'The double-headed eagle',side:'Chapel of the Bonds · Pavement',pos:[34.805,1.681,-18.416],look:[36.06,.011,-18.353],fov:56,focus:[36.173,.023,-18.347],photo:'bonds-eagle',ref:'harvey',compare:['bonds-eagle','bonds-roundel','bonds-pebbles'],nearby:['chapel-of-the-bonds','carved-doorway','prison-of-christ'],
 summary:'Two heads turn outwards below a single crown.',
 text:'Trace the ring around the eagle, then look into the four corners. Each holds a branch. Compare Israel Zeller’s 2021 photograph with the 2011 view. The earlier eagle has long, separate tail feathers and a much more pronounced relief. This model follows the later photograph.'},
 {id:'prison-of-christ',title:'Prison of Christ',side:'Chapel of the Bonds · Inner room',pos:[40.487,1.342,-18.406],look:[43.303,.729,-18.367],fov:66,focus:[43.326,1.006,-18.367],photo:'prison-triple',ref:'couasnon',more:['harvey'],compare:['prison-triple','prison-screen','prison-arch','prison-early','prison-old'],nearby:['chapel-of-the-bonds','carved-doorway','prison-grille'],
 summary:'Three small altars stand beyond two low arches.',
 text:'This room is associated with a tradition that Jesus was held here before the Crucifixion. In his study of the church, Charles Coüasnon could trace the portico to an earlier forecourt, but the origin of the name “Prison of Christ” remained unknown. Look beneath the central table to see the uneven surface of the rock.'},
 {id:'prison-grille',title:'Birds in the grille',side:'Prison of Christ · Central altar',pos:[41.854,1.342,-18.494],look:[43.333,1.053,-18.351],fov:42,focus:[43.328,1.043,-18.654],photo:'prison-middle',ref:'couasnon',compare:['prison-middle','prison-throne','prison-left','prison-right'],nearby:['prison-of-christ','chapel-of-the-bonds','eagle-inlay'],
 summary:'Two birds face a pair of openwork medallions.',
 text:'Follow the long tail of the bird on the left down to a row of hearts. The opposing leaf reverses the design. In the photograph from 2018 the opening is clear, and you can see the book held by Christ. The screen appears in the 2019 view of the same altar.'},
]
// Preserve the permanent order used by the plan, hash links and camera tools.
// Narration is independent of whether a stop also has extended field notes.
export const stops=[...originalGuide,...fieldNotes,...inside,...arcadeReadings,...lowerStops,doorNote,...vartanStops,...passageStops]
setFlightGuide(stops)
setDescentGuide(stops)
stops.push(...westernStops)
for(let [id,target] of [['courtyard','michael-door'],['courtyard','greek-door'],['cloister','monastery-door'],['deir-es-sultan','monastery-door']]){
 let s=stops.find(a=>a.id===id)
 s.nearby=[...(s.nearby||(id==='courtyard'?['portals','ladder']:[])),target]
}
stops.find(s=>s.id==='north-altar').nearby.push('vartan-gate')
export const descentReadings=stops.filter(s=>s.reading&&s.descent)
for(let s of inside){
 s.speech=s.lines.join(' ')
 s.shrine=true
}
for(let k of insideRoute){
 const i=insideRoute.indexOf(k),s=stops.find(x=>x.id===k)
 const near=insideRoute.slice(Math.max(0,i-1),i+2).filter(id=>id!==k)
 if(k==='edicule')near.unshift('rotunda')
 if(k==='year-1810')near.push('tomb','chapel-of-the-angel')
 if(k==='tomb')near.push('chapel-of-the-angel')
 s.nearby=near
}
for(const s of fieldNotes)if(northGuide[s.id])s.speech=northGuide[s.id].lines.join(' ')
export const narrated=[...originalGuide,...fieldNotes.filter(s=>s.speech&&!s.reading),...inside.filter(s=>!s.reading)]
setFieldGuide(stops)
for(const stop of stops)if(stop.shrine||['edicule','chapel-of-the-angel','tomb','coptic-chapel'].includes(stop.id)){
 for(let key of ['pos','look','focus'])stop[key]=inShrine(stop[key])
}
export const previewLayout={columns:8,rows:Math.ceil(stops.length/8),width:252,height:168}
export const readingTimes=Object.fromEntries(stops.filter(s=>s.reading).map(s=>[s.id,s.length]))
export const byId=Object.assign(Object.create(null),Object.fromEntries(stops.map((s,index)=>[s.id,{...s,index}])))
const north=['magdalene','noli-me-tangere','pipe-organ','apparition','bronze-stations','arches-of-the-virgin','basket-capital','north-portico','chapel-of-the-bonds','carved-doorway','prison-of-christ','prison-grille']
const complete=originalGuide.flatMap(s=>s.id==='apparition'?north:s.id==='chapel-of-the-angel'?[s.id,'holy-light','chapel-lamps','myrrh-bearers']:[s.id])
export const tours=[
 {id:'guide',title:'The essential tour',detail:'From the courtyard to the Tomb and the chapels below',cover:'courtyard',photo:'court',stops:[1,2,4,5,7,8,9,10,11,13,16,17,18]},
 {id:'architecture',title:'Reading the architecture',detail:'From the south portals to the arches and gallery of the Rotunda',cover:'roofscape',photo:'roofs',stops:[0,3,1,2,'west-leaf',8,...arcadeReadings.map(s=>s.id),9,13,14,17],readings:true},
 {id:'chapels',title:'Chapels and communities',detail:'Eight places of prayer across the complex',cover:'saint-helena',photo:'helena',stops:[5,6,7,12,15,13,17,18]},
 {id:'north',title:'The northern chapels',detail:'From the Franciscan organ to the Chapel of the Bonds',cover:'magdalene',stops:north},
 {id:'inside',title:'Inside the Edicule',detail:'From the Holy Light opening to the date above the Tomb',cover:'myrrh-bearers',stops:insideRoute,readings:true},
 {id:'below',title:'Below the church',detail:'Two staircases, the Armenian chapel and the rock of the grotto',cover:'helena-dome',photo:'chapel-dome',stops:descentRoute,readings:true},
 {id:'excavations',title:'Under St Vartan',detail:'A virtual visit to the ship drawing and the quarry beneath the chapel',cover:'saint-vartan',photo:'ship-stone',stops:vartanRoute,readings:true,textOnly:true},
 {id:'passage',title:'Through the Ethiopian chapels',detail:'Follow the stairs from the south courtyard to Deir es-Sultan',cover:'four-creatures',photo:'living-front',stops:passageRoute,readings:true,textOnly:true},
 {id:'sky',title:'The bells and the two domes',detail:'Enter the belfry, climb the lead roofs and compare the two crosses',cover:'tower-flag',photo:'both-domes',stops:flightRoute,readings:true},
 {id:'western',title:'Three chapels on the parvis',detail:'Step beneath the bell tower, pass the cistern and enter St James',cover:'saint-james',photo:'james-hall',stops:westernRoute,readings:true,textOnly:true},
 ...fieldTours,
 {id:'complete',title:'The complete visit',detail:'Every narrated stop, from roofscape to grotto',cover:'rotunda',photo:'rotunda',stops:complete}
].map(it=>({...it,stops:it.stops.map(i=>typeof i==='number'?stops[i].id:i)}))
export const byTour=Object.assign(Object.create(null),Object.fromEntries(tours.map(t=>[t.id,t])))
