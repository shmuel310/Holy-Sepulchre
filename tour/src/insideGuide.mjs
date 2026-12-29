// Positions refer to the plan of the shrine. These remain independent
// of the order of stops in the full church guide. The six reading stops
// have timed text, no audio track.
export const inside=[
 {id:'holy-light',title:'The Holy Light',side:'Chapel of the Angel · North wall',pos:[2.318,1.686,-0.293],look:[2.372,1.334,-1.643],fov:51,focus:[2.372,1.334,-1.643],photo:'light-opening',ref:'patriarchate',more:["shrine"],
  text:"Look at the dark lip of the opening. The bore passes through several layers of masonry and emerges east of its inner mouth. The published plans record one such passage in each side wall. The neighbouring circle on the exterior is shown as a recess. Its depth is unknown.",
  times:[0,4.394,7.483],
  lines:["Look between the two columns for a dark oval in the marble.","A short passage runs at an angle through the wall.","On Holy Saturday, worshippers outside receive the Holy Light through this opening and another on the opposite side."]},
 {id:'stone-case',title:'The marble case',side:'Chapel of the Angel · The holy stone',pos:[2.068,1.686,0.493],look:[1.348,0.832,0.045],fov:43,focus:[1.348,0.832,0.045],photo:'under-glass',compare:['under-glass','case-side','pedestal'],ref:'patriarchate',more:["sections"],reading:true,
  text:"The Patriarchate describes an inscription on all four faces of this case. The clearest photographs show the writing on two sides. We retained the frames and left the lettering incomplete where the words could not be read. Two candles mark the far corners.",
  times:[0,5.8,11.3],length:19.4,
  lines:["Look at the little square table in the middle of the chapel.","Beneath the glass you can see a piece of rough stone.","The inscription around the marble case tells how an angel rolled the stone away from the tomb."]},
 {id:'chapel-lamps',title:'The little dome',side:'Chapel of the Angel · Chapel ceiling',pos:[1.997,1.686,0.718],look:[1.271,2.943,-0.089],fov:79,focus:[1.271,2.943,-0.089],photo:'angel',compare:['angel','lamp-oculus','angel-lamp'],ref:'patriarchate',more:["sections"],
  text:"Five of the lamps belong to the Orthodox community, five to the Latin community, four to the Armenians and one to the Copts. Their arrangement here follows views taken at different dates. Notice how the narrow opening rises beyond the ceiling.",
  times:[0,3.844,8.998],
  lines:["Follow the silver chains up towards the little dome.","Fifteen lamps hang here, tended by four different Christian communities.","High above the table, the opening in the dome lets warm air escape."]},
 {id:'myrrh-bearers',title:'The three women',side:'Chapel of the Angel · The low doorway',pos:[1.22,1.686,0.621],look:[0.131,1.507,0.129],fov:58,focus:[0.131,1.507,0.129],photo:'door-register',compare:['door-register','angel-palms','door-flank'],ref:'patriarchate',more:["shrine"],
  text:"The women are identified as Mary of James, Salome and Mary Magdalene. On the other side stands Gabriel. A question runs along the carved scroll, asking why they seek the living among the dead. The arch gives roughly 1.25 m of headroom in the model. Gabriel and the upper ornament on his side are less well documented in the photographs.",
  times:[0,4.822,9.807,13.628],
  lines:["Three women stand together on the left of this low doorway.","They have come with spices to anoint the body of Jesus.","Follow the folds of the carved scroll to the right.","An angel is waiting for them."]},
 {id:'tomb-marble',title:'The marble seam',side:'Burial chamber · Burial bench',pos:[-1.4349,1.55,0.4542],look:[-1.9719,0.67,-0.2731],fov:52,focus:[-1.9719,0.67,-0.2731],photo:'bench-wide',compare:['bench-wide','slabs','table-centre'],ref:'marbles',more:["sections"],reading:true,
  text:"The 2019 study examined six samples from the two chambers, including the exposed covering of the bench and a grey marble slab beneath it. The team compared mineral grains, rock textures and isotope ratios. All six samples point to Proconnesos, the ancient name for Marmara Island. The amber tint on the upper surface may come from centuries of anointing.",
  times:[0,5.6,10.9],length:19.1,
  lines:["Look for the fine line where the two slabs of white marble meet.","Researchers examined samples from the tomb under a microscope.","Their work traced the marble to an island in the Sea of Marmara, in what is now Turkey."]},
 {id:'three-images',title:'Three images',side:'Burial chamber · North wall',pos:[-1.8202,1.602,0.5737],look:[-2.0692,1.91,-1.0109],fov:59,focus:[-2.0692,1.91,-1.0109],photo:'bench',compare:['bench','raised-figures','angel-crown','tomb-silver'],ref:'patriarchate',more:["sections"],reading:true,
  text:"The central marble belongs to the Orthodox community. The Latin silver relief and the Armenian painting overlap its outer edges. Above them a hymn runs along a folded ribbon of stone. The hanging lamps hide parts of the carved angels and crown in the photographs, so their outlines are partly inferred.",
  times:[0,5,11.4],length:18.7,
  lines:["There are three images of the Resurrection here, almost touching.","High above the folded ribbon, two angels hold a crown over the central relief.","On the left is an embossed silver image, and on the right, a painting in oils."]},
 {id:'tomb-lamps',title:'Above the bench',side:'Burial chamber · Lamps and dome',pos:[-2.1375,1.602,0.5308],look:[-2.1936,2.868,-0.2741],fov:86,focus:[-2.1936,2.868,-0.2741],photo:'lamp-rows',compare:['lamp-rows','lamp-ribbon','lamp-flute'],ref:'patriarchate',more:["sections"],reading:true,
  text:"The Patriarchate counts thirteen lamps each for the Orthodox, Latin and Armenian communities, and four for the Copts. A hymn attributed to John of Damascus runs beneath the dome. The lamp chains, hooks and heights are estimates based on photographs from several visits.",
  times:[0,5.4,10.2],length:18.7,
  lines:["The chains are much closer together in this tiny chamber.","Forty-three oil lamps hang above the tomb.","Between them you can glimpse a band of writing that runs around the room beneath the dome."]},
 {id:'surviving-rock',title:'The rock window',side:'Burial chamber · South wall',pos:[-2.1216,1.602,0.1701],look:[-2.2848,1.286,0.9706],fov:69,focus:[-2.2848,1.286,0.9706],ref:'rockPane',more:["sections"],reading:true,
  text:"The small glazed opening gives a view into the rock behind the south wall. The surrounding marble is a facing. The published sections identify remnants of rock on both sides of the room. Their outlines are visible on the survey overlay. The rock behind the glass is an interpretation of the visible patch only.",
  times:[0,5.8,12.4],length:20.4,
  lines:["Across from the burial bench, a narrow window interrupts the marble wall.","Through the glass you can see some of the natural rock of the tomb.","We estimated the shape of this patch from a photograph taken after restoration."]},
 {id:'year-1810',title:'The date above the door',side:'Burial chamber · East wall',pos:[-2.4912,1.602,0.3257],look:[-0.886,1.704,0.1048],fov:32,focus:[-0.886,1.704,0.1048],photo:'inscription',compare:['inscription','tomb-fisheye'],ref:'patriarchate',more:["sections"],reading:true,
  text:"The inscription names Komnenos of Mytilene. The earlier shrine was badly damaged by fire in 1808. The date here records the rebuilding. In this view, the narrow passage below leads back to the Chapel of the Angel.",
  times:[0,5.4,10.8],length:18.9,
  lines:["Before you leave, look up at the oval above the doorway.","At the bottom you can read the date, 1810.","The inscription asks the Lord to remember the architect who rebuilt the shrine after the fire."]},
]
export const insideGuide=Object.fromEntries(inside.map(s=>[s.id,s]))
export const insideRoute=['edicule','chapel-of-the-angel',...inside.slice(0,4).map(s=>s.id),'tomb',...inside.slice(4).map(s=>s.id)]
export const readingTimes=Object.fromEntries(inside.filter(s=>s.reading).map(s=>[s.id,s.length]))
