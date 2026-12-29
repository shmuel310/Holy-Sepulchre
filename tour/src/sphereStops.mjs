// Every entry corresponds to a rendered stop, in walk order. Stations in
// the gallery and above the roofs are virtual positions, not public access.
export const areas=[
 ['The south entrance','courtyard portals west-leaf stone-of-unction'],
 ['Calvary','calvary nailing chapel-of-adam'],
 ['The shrine and the Tomb','rotunda edicule chapel-of-the-angel holy-light tomb'],
 ['The western chapels','coptic-chapel syriac-chapel rock-tomb'],
 ['The two domes','above-edicule catholicon catholicon-dome'],
 ['The north side','magdalene pipe-organ apparition arches-of-the-virgin north-portico chapel-of-the-bonds prison-of-christ'],
 ['Below the church','eastern-stair incised-crosses saint-helena floor-mosaic finding-of-the-cross'],
 ['Across the roofs','deir-es-sultan bell lead-roofs']
].map(([name,line])=>[name,line.split(' ')])
export const spheres=areas.flatMap(p=>p[1])
export const globePath=k=>'data/panoramas/'+k+'.webp'
export const nearbyPanorama=id=>spheres.includes(id)?id:
  ['stone-case','chapel-lamps','myrrh-bearers'].includes(id)?'chapel-of-the-angel':
  ['tomb-marble','three-images','tomb-lamps','surviving-rock','year-1810'].includes(id)?'tomb':
  ['north-gate','cloister','cistern','monastery-bells','roof-light'].includes(id)?'deir-es-sultan':
  ['khachkar','north-altar','helena-dome','grotto-stair'].includes(id)?'saint-helena':
  ['arch-bays','pier-cross','leaf-capital','twin-shafts'].includes(id)?'rotunda':
  ['roofscape','north-roofs','cupola'].includes(id)?'lead-roofs':
  ({__proto__:null,'gallery-vault':'above-edicule','three-nails':'finding-of-the-cross','bronze-stations':'apparition',
    'prison-grille':'prison-of-christ','basket-capital':'north-portico','carved-doorway':'chapel-of-the-bonds',
    'noli-me-tangere':'magdalene',iconostasis:'catholicon',ladder:'portals'})[id]||'courtyard'
