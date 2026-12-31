// A frame may illustrate several studies. The small menu chooses a default
// set of sources for that view. Selecting a source by hand overrides it.
const hosted=document.documentElement.dataset.kind==='hosted'
const liveSite=hosted?new URL('./',location.href).href:'https://shmuel310.github.io/Holy-Sepulchre/'
const theme={
 portico:['South façade','#176567','south','courtyard','Two portals, one threshold','A depth study of the double entrance. The left door is in use. The right portal has been filled with masonry. Look above both arches for the ledge and the blocked openings.','32 photographs were registered. The depth sweep used 21. Very few samples reach occluded edges or the dark space behind the door.',0],
 eastface:['Edicule entrance','#913f39','face','edicule','The outer doorway','The patterned marble around the entrance is visible from the Rotunda. The upper canopy projects over the lamps and the doors.','Two sets of photographs contribute to the study. At 254 positions the projected ray missed the selected model. Those points remain visible in violet.',16],
 lowdoor:['Door to the Tomb','#704086','door','tomb','Between two chambers','The low relief frames the passage from the Chapel of the Angel to the burial chamber. Compare the birds, twining branches and the figures above the opening.','Five photographs supplied depth and colour. An extra axial view documents the entrance. The 33,638 points excluded from shaping remain in the map.',18],
 stereo:['St Helena · photographs','#007780','helena','saint-helena','Photographs below ground','Moshe Caine’s 2022 cloud describes the bases of the columns, the stair and the decorated walls of the lower church.','The cloud was scaled to the four supports on the plan. Points cover only visible surfaces. Use the side elevation and rotate the cloud to see the stair profile.',43],
 lidar:['St Helena · LiDAR','#c75424','flight','eastern-stair','Two traces on the stair','The 2021 tablet scan follows the staircase and the chapel pavement. Two overlapping traces diverge on the lower flight.','The scan was aligned to the floor and four columns. The stair traces have been left in place. No mobile observations fall in the dome window.',43],
 calvary:['Calvary','#8d4d2c','apsides','calvary','Two chapels on the rock','The upper chapels share an irregular platform. The floor, altar screens, lamps, wall mosaics and vaults appear at different depths.','The images were aligned and scaled to architectural features. Isolated features far from the room remain in the data. Several are poor triangulations.',39],
 adam:['Chapel of Adam','#893453','rock','chapel-of-adam','Beneath Calvary','Follow the curve of the apse behind the grille and look for the opening towards the rock. The chapel is directly below the altar on Calvary.','Plan linework and photographs constrain the virtual room. The set includes 21 manually identified features. A reflective surface can yield misleading depths.',35],
 unction:['South transept','#226681','hall','stone-of-unction','At the Stone of Unction','The principal entrance leads into the south transept. The slab lies under hanging lamps in front of a large mosaic.','Eight hand-marked points help set the alignment. Features above and beyond the hall also appear in these photographs. Several images recur in the Holy Women study.',4],
 women:['Holy Women & transept','#5c7842','women','holy-women','The western end of the hall','A small canopy stands between the Stone and the Rotunda. Some photographs also show the choir and the high vault.','The camera group is tied to the transept photographs. It includes 16 manually identified points. Treat comparisons between these two groups as linked.',34],
 dome:['Catholicon','#85486c','neck','catholicon-dome','Above the choir','The second of the great domes rises above the enclosed eastern choir. Traces in the upper galleries show where the photographs overlap.','Repeated imagery and painted motifs complicate recovery of scale. The group shares camera and floor references with the transept studies.',5],
 ring:['Rotunda · 16 views','#98511d','rotunda','rotunda','The Rotunda alignment','Sixteen registered photographs span the shrine, arcade and dome. Large distances persist even though many of the image features line up closely.','The camera frame uses the 21-view network. Its stored centres already include a 79 cm shift. Applying the shift once gives 366.6 mm median separation. The earlier double shift gave 339.8 mm. Never use this area as a scale reference.',12],
 vault:['Rotunda · 21 views','#484896','vault','above-edicule','Looking up to the oculus','The second group covers the inside of the great dome. The visible surfaces include the cylinder below it and parts of the shrine.','Thirteen photographs also appear in the 16-view group. Camera heights and photographs of the shrine constrain this group. The two results are related and both have substantial uncertainty.',14],
 john:['St John','#007468','west','saint-john','St John’s chapel','The first western chapel lies beside the public court. Photographs record the exposed stone, icon screen, lamps and vault.','The room scale comes from an approximate plan registration. Points beyond the room box are included. They may belong to the adjacent court or to unstable features.',1],
 james:['St James','#8d5823','west','saint-james','Across the western chapels','The chapel of St James lies farther south. Its pulpit, paintings and icon screen are visible from several registered positions.','The scale is approximate. Some tracks have more than one feature in a photograph. The camera count on each point includes a given photograph only once.',1],
 court:['Deir es-Sultan','#487137','cloister','deir-es-sultan','A court above a chapel','The low dome in the court brings light to St Helena below. Look for the open passage and the relationships between the surrounding roofs.','The camera group is aligned to the circular drum. It reaches the skyline. Some distant and mismatched points are far from the reconstructed area. They remain in the statistics.',49],
 chapel:['St Helena · 69 views','#684686','sanctuary','floor-mosaic','The four columns','Photographs from the chapel and stair show the position of the shafts and the shape of the chancel screen. The floor and mosaic are especially well represented.','Scale comes from the plan. The carpet of features on the floor affects the median. This group is separate from the two dense point clouds by Moshe Caine.',43]
}
const labels={abutments:'Buttresses',calvary:'Calvary and Adam',cath:'Choir',chamber:'Inner chambers',chapels:'Court chapels',cloister:'Roof court',coptic:'Coptic chapel',court:'Parvis',east:'Eastern bays',edicule:'Edicule',facade:'South façade',gardens:'Gardens',grounds:'Grounds',helena:'St Helena and grotto',iconostasis:'Screen',north:'Northern aisle',oldcity:'Old City',passage:'Ethiopian passage',precinct:'Precinct',redeemer:'Redeemer tower',rotunda:'Rotunda',saviour:'Saviour',skyline:'Skyline',south:'Southern hall',stone:'Stone and entrance',tower:'Bell tower',vartan:'St Vartan',westgroup:'Western chapels'}
const groups=[
 ['The whole church','church exterior cut floor roofscape profile westend northern'],
 ['The south court','entrance south tower entry hall threshold women west'],
 ['The shrine','shrine face inside door'],
 ['Rotunda & choir','rotunda vault dome gallery balcony north neck choir ambulatory'],
 ['Calvary','apsides adam rock'],
 ['The roof court','cloister eastern village'],
 ['The lower church','helena flight below field sanctuary lower apse vartan quarry']
]
const frames={
 church:['The church opened','*','rotunda','The view cuts the walls above the main floor. The round Anastasis is on the left. The room above the eastern stair lies over the chapel of St Helena.'],
 exterior:['The two domes','*','roofscape','The larger dome covers the Rotunda, the smaller one the Catholicon. The point sets include many interior features hidden by the roofs.'],
 cut:['From the Tomb to the quarry','*','roofscape','An east–west cut places the two domes, the church floor and the lower chapels in a single elevation. The galleries obscure part of the cut.'],
 floor:['The main floor','portico eastface lowdoor unction women adam ring john james','stone-of-unction','The main floor connects the southern entrance, the shrine and the high choir. Many surfaces lie at different heights.'],
 roofscape:['The roof plan','*','roof-plan-view','The roof openings trace the galleries below. A few reconstructed features reach beyond the limits of the church.'],
 profile:['South elevation','*','courtyard','Look for the bell tower and the two doors in front of the mass of the church. Points are projected through the building.'],
 westend:['The western end','*','west-bells','The Rotunda rises above the older masonry and the ambulatory. The perimeter roofs are partly inferred.'],
 northern:['The north terraces','*','north-roofs','The roofs behind the great dome are visible from above. The northern terraces are loosely constrained by aerial and oblique views.'],
 entrance:['The south court','portico','courtyard'],south:['South façade','portico','portals'],tower:['Bell tower','portico john james','bell','The historic belfry has changed in height. The available study points mostly describe the adjacent portals and rooms.'],
 entry:['The portal in section','portico unction','portals'],hall:['Stone of Unction','unction women','stone-of-unction'],threshold:['The mosaic wall','unction women','stone-of-unction'],women:['Station of the Holy Women','women unction','holy-women'],west:['The western chapels','john james','greek-door'],
 shrine:['The Edicule','eastface lowdoor','edicule'],face:['The shrine entrance','eastface','edicule'],inside:['The two chambers','lowdoor eastface','chapel-of-the-angel'],door:['Doorway to the Tomb','lowdoor','tomb'],
 rotunda:['The Rotunda in section','ring vault eastface','rotunda'],vault:['The Rotunda vault','vault ring','rotunda'],dome:['The great dome','vault ring','wheel-cross','The lead roof is seen from outside. The two sparse groups come from inside the dome. The roof skin is inferred between reference sections.'],
 gallery:['Upper arcade','ring vault','gallery-vault'],balcony:['Around the shrine','ring vault eastface lowdoor','above-edicule'],north:['The northern aisle','ring dome unction','north-aisle','Most of the aisle lies beyond the available study points. Use the architectural register to read about the other sources.'],
 neck:['The high choir','dome unction','catholicon-dome'],choir:['The Catholicon','dome unction','catholicon'],ambulatory:['East ambulatory','dome calvary','division','The ambulatory links the chapels behind the choir. The current studies cover only portions of the surrounding bays.'],
 apsides:['Calvary','calvary','calvary'],adam:['The lower apse','adam','rock-window'],rock:['Chapel of Adam','adam','chapel-of-adam'],
 cloister:['Deir es-Sultan','court','deir-es-sultan'],eastern:['The eastern terrace','court','cloister'],village:['Roof court from the east','court','roof-light'],
 helena:['Chapel of St Helena','stereo lidar chapel','saint-helena'],flight:['The descent','lidar stereo','eastern-stair'],below:['Beneath the church','stereo lidar chapel','saint-helena'],field:['St Helena from above','stereo lidar chapel','helena-dome'],sanctuary:['Four columns','chapel stereo lidar','floor-mosaic'],lower:['The lower flight','lidar stereo chapel','grotto-stair'],apse:['The eastern grotto','stereo lidar','finding-of-the-cross'],vartan:['Chapel of St Vartan','','saint-vartan','The mapped point sets do not establish the shape of this room. The tour draws on historical documentation and archaeological publications.'],quarry:['The quarry levels','','quarry-floor','The digital section separates successive walls and quarry surfaces. The levels and the openings between them are interpretive.']
}
const planNames={
 main:['Main floor','portico eastface lowdoor unction women ring vault dome adam','courtyard'],
 calvary:['Calvary','calvary','calvary'],
 terrace:['Roof court','court','deir-es-sultan'],
 helena:['St Helena','stereo lidar chapel','saint-helena'],
 grotto:['The grotto','stereo lidar','finding-of-the-cross'],
 vartan:['St Vartan','','saint-vartan'],quarry:['Quarry','','quarry-floor'],
 passage:['Ethiopian passage','','saint-michael'],
 western:['Western chapels','john james','saint-john'],
 balcony:['Rotunda gallery','ring vault','above-edicule'],
 edicule:['The Edicule','eastface lowdoor','edicule'],
 roofs:['Upper roofs','court','roofscape']
}
const method={
 depth:['Image depth','For each matched camera ray, compare the measured point and model intersection along the local depth axis. The chart uses the absolute difference. This is one component of the separation.'],
 sparse:['Camera features','Overlapping photographs supply feature positions. Each point is compared with the closest triangle anywhere in the church model, including furniture and the surrounding context. Nearby surfaces can be unrelated.'],
 scan:['Chapel cloud','Each registered point is compared with the closest triangle of the St Helena model, including furnishings. Samples come from a published 3D record. Field precision varies by material, view and distance.']
}
const methods=['depth','scan','sparse']
const studyIds=Object.keys(theme)
const viewOrder=groups.flatMap(([a,b])=>b.split(' '))
const planKeys=Object.keys(planNames)
const topics={church:5,exterior:6,cut:42,floor:4,roofscape:6,profile:0,westend:23,northern:9,tower:3,north:28,ambulatory:27,quarry:50,vartan:44,passage:47}
