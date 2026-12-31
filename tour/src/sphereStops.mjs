// One panoramic camera per stop, preserving the eye position and opening
// direction even for nearby details in the same room. The groups determine
// the ordering in the index, independently of the eleven guided sequences.
export const areas=[
 ['The south entrance','courtyard portals ladder west-leaf stone-of-unction holy-women winged-lamp'],
 ['Calvary','calvary-stairs calvary calvary-vault nailing prothesis crucifix silver-disc exposed-rock our-lady chapel-of-adam rock-window'],
 ['The shrine and the Tomb','rotunda edicule chapel-of-the-angel holy-light stone-case chapel-lamps myrrh-bearers tomb tomb-marble three-images tomb-lamps surviving-rock year-1810'],
 ['The western chapels','coptic-chapel syriac-chapel rock-tomb'],
 ['The Rotunda arcades','arch-bays pier-cross leaf-capital twin-shafts panachranta above-edicule gallery-vault'],
 ['The Catholicon','catholicon omphalos icons iconostasis catholicon-dome'],
 ['The north side','magdalene noli-me-tangere pipe-organ apparition flagellation bronze-stations chapel-pavement arches-of-the-virgin basket-capital north-aisle north-portico chapel-of-the-bonds carved-doorway eagle-inlay prison-of-christ prison-grille'],
 ['The eastern apses','longinus division derision'],
 ['Below the church','eastern-stair incised-crosses saint-helena floor-mosaic khachkar north-altar helena-dome grotto-stair finding-of-the-cross three-nails'],
 ['St Vartan and the quarry','vartan-gate saint-vartan vartan-altar ship-stone ship-inscription cellar-stair masons-marks quarry-floor wall-two'],
 ['The Greek chapels','greek-door saint-john forty-martyrs forty-caskets tower-stair stone-basin well john-icons john-lamp john-vault james-door saint-james james-lights james-screen james-chair james-pulpit james-back james-cloth'],
 ['The Ethiopian chapels','michael-door saint-michael screen-crosses michael-vault chapel-stair cross-in-stone four-creatures queen-of-sheba carved-chair monastery-door'],
 ['The monastery courtyard','deir-es-sultan roof-light cloister north-gate cistern monastery-bells'],
 ['Across the roofs','roofscape bell suspended-bells west-bells bell-loft tower-flag hatch lead-roofs lead-seams vent-ring wheel-cross east-crown eastern-drum cupola north-roofs roof-plan-view']
].map(([name,line])=>[name,line.split(' ')])
export const spheres=areas.flatMap(p=>p[1])
export const globePath=k=>'data/panoramas/'+k+'.webp'
export const nearbyPanorama=id=>spheres.includes(id)?id:'courtyard'
export const cityCredit=new Set([...areas.slice(-2).flatMap(p=>p[1]),'courtyard','portals','ladder','west-leaf','michael-door','greek-door','monastery-door'])
