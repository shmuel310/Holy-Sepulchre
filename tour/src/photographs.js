import {byId,stops} from './stops.mjs'
import {photos} from './library.js'
import {resource} from './engine.js'
import {icon} from './icons.js'
// Keep each picture with its physical location, independent of filenames
// or the order the photographs were incorporated in the reconstruction.
const collections=[
 ['Above the city',{'roofscape':'roofs southeast roof-plan both-domes southwest-dome lanterns drum lead-sheets west-eaves roof-cross cross-arms crosses-east tower-2021 tower-2015 patriarchate','cupola':'cupola-screen cupola-open east-arcade','lead-roofs':'lead-ribs','north-roofs':'wiki-air-north wiki-air-nw from-hospice from-hospice-old'}],
 ['Then and now',{
   portals:'era-lintels',ladder:'era-window',bell:'era-tower',courtyard:'era-parvis',
   'saint-helena':'era-chamber','deir-es-sultan':'era-cupola','roof-light':'era-terrace',
   'north-altar':'era-sanctuary','floor-mosaic':'era-columns'
 }],
 ['The courtyard',{
   courtyard:'front flanks wall-east wall-west stjohn stjohn-light metochion colonnade convent courtsteps courtchapels monastery flags omar trefoil metoch-roof',
   bell:'belfry-arches buttress tower-ridge southwest-dome court bands suspended belfry-west western-bells matson-bells matson-slide tower-flag',ladder:'ladder',portals:'arch capital cornice fissure doorway'
 }],
 ['Calvary and the entrance',{
   'stone-of-unction':'stone unction-high polished-stone unction-text unction-east unction-back unction-rail unction-chains unction-sides unction-late mosaic anoint-figures mosaic-west mosaic-centre mosaic-east mosaic-wall mosaic-tiles south-arcade painted-shells gallery-detail vaults-detail gallery-icons gallery-canopy bridge-west return-west',calvary:'calvary upper-landing greek-front greek-cloth greek-turn greek-west greek-middle greek-dawn greek-table greek-red screen-order greek-tiles greek-sun greek-inlay greek-chapel greek-tray','prothesis':'prothesis prothesis-east prothesis-south prothesis-panels prothesis-icon screen-foot screen-veil greek-west greek-turn','calvary-vault':'calvary-arch calvary-oil calvary-lights calvary-overhead calvary-pulpit calvary-chandelier calvary-sky calvary-gold greek-middle greek-tiles vault-silver vault-crossing vault-step vault-hall vault-arch vault-side vault-lower pulpit pulpit-icons pulpit-floor vault-floor vault-north vault-east vault-pillar vault-balcony vault-red vault-out vault-tray vault-door stars-book stars-lamps stars-chain stars-light stars-gold stars-west','crucifix':'screen-high screen-veil screen-foot screen-behind cross-profile cross-rays cross-sign cross-john cross-mother screen-old screen-north screen-registry screen-low screen-angle cross-south screen-eastern','silver-disc':'greek-disc greek-open greek-icon greek-christ greek-marble greek-bridegroom greek-side greek-text greek-step greek-level','exposed-rock':'calvary-glass limestone-split limestone-sides limestone-vein limestone-high limestone-below limestone-cross limestone-lamps limestone-face limestone-north limestone-mary limestone-north-stand limestone-far limestone-side limestone-dark limestone-detail limestone-return','calvary-stairs':'curved-treads stair-light stair-cross keystone north-stair gallery-west west-calvary south-bays calvary-wall marble-tablet',nailing:'nailing latin-overview latin-pier latin-inlays altar-nails latin-floor latin-panels latin-mosaic latin-face latin-south latin-isaac latin-vault latin-medallion latin-gold latin-cross latin-turn latin-arch latin-west latin-window latin-boss latin-opening latin-border latin-porch latin-crown latin-arm latin-lamb altar-bronze altar-medici altar-raising altar-trim','our-lady':'sorrows sorrows-altar sorrows-side sorrows-conch sorrows-close sorrows-vault','chapel-of-adam':'adam chapel-return altar-wall gate-icon conch apse-lamp apses-rise chalice-table folded-notes adam-oval tomb-script return-entry early-screen','rock-window':'crack rock-window rock-north rock-side rock-south'
 }],
 ['The Rotunda',{
   'holy-women':'holy-women women-west women-south women-lamp women-letters women-mosaic women-mosaic-face women-oil lamp-wings women-arch women-crown women-edge women-path',
   rotunda:'rotunda vault-south vault-west vault-eye',
   'arch-bays':'ring-portico ring-doors','pier-cross':'ring-shaft ring-lit ring-pier',
   'leaf-capital':'ring-carving ring-arch ring-stone','twin-shafts':'ring-halves',
   'above-edicule':'above ring-west',
   panachranta:'panachranta','syriac-chapel':'syriac syriac-vault syriac-wood syriac-paint',
   'rock-tomb':'tomb-panel low-door kokhim'
 }],
 ['Franciscan chapels',{
   magdalene:'magdalene magdalene-arcade star-paving magdalene-dais',
   'noli-me-tangere':'noli paschal-arms meeting mag-altar mag-bronze-side mag-bronze-seven mag-bronze-eight mag-bronze-ten mag-bronze-thirteen',
   'pipe-organ':'organ organ-mouths holy-doors',
   apparition:'apparition-altar apparition-candles apparition mary-bronze franciscan-service',
   flagellation:'column-stone column-lamp'
 }],
 ['The bronze Stations',{'bronze-stations':'bronze-station-1 bronze-station-2 bronze-station-3 bronze-station-4 bronze-station-5 bronze-station-6 bronze-station-7 bronze-station-8 bronze-station-9 bronze-station-10 bronze-station-11 bronze-station-12 bronze-station-13 bronze-station-14 bronze-station-15'}],
 ['The Edicule',{
   edicule:'edifice treasury aedicule-north aedicule-south flags-rotunda lantern aedicule-return aedicule-recess apostles attic archicon lamps',
   'coptic-chapel':'gate-west textile altarcloth west-painting coptic'
 }],
 ['Chapel of the Angel',{
   'chapel-of-the-angel':'chapel-east passage',
   'holy-light':'light-opening',
   'stone-case':'pedestal under-glass case-side stone-approach',
   'chapel-lamps':'angel angel-lamp lamp-oculus',
   'myrrh-bearers':'door-register carving door-flank angel-palms'
 }],
 ['Burial chamber',{
   tomb:'inside-arch bench tomb bench-return',
   'tomb-marble':'slabs bench-wide table-centre bench-blue cloth-gold cloth-blue cloth-cream altar-corner red-cloth',
   'three-images':'resurrection relief tomb-silver raised-figures bench-flowers above-tomb angel-crown',
   'tomb-lamps':'lamp-rows lamp-order lamp-flute lamp-lower lamp-ribbon lamp-gold',
   'year-1810':'inscription tomb-fisheye'
 }],
 ['The Catholicon',{catholicon:'choir choir-room triple gate-lamps choir-paving saint-gate choir-window',icons:'mary-gate cases-wall epitaphios paintings-wall',omphalos:'navel bowl inlay vigil',iconostasis:'royal curtain theotokos logos sunburst corona exedra stand eagle north-throne northern-bay south-throne southern-bay','catholicon-dome':'christ crossing pantocrator above-screen arches-ring western-field west-arch angel-west eastward'}],
 ['The north transept',{'arches-of-the-virgin':'north-shafts north-crown north-vault north-pier north-remnant','basket-capital':'north-basket north-acanthus north-impost','north-portico':'north-arcade north-bonds north-procession north-icons','north-aisle':'north-doors north-crossing north-aperture north-aisle'}],
 ['Chapel of the Bonds',{
   'chapel-of-the-bonds':'bonds-approach bonds-chamber bonds-column bonds-door bonds-old bonds-turn bonds-before bonds-candles',
   'eagle-inlay':'bonds-eagle bonds-roundel bonds-pebbles',
   'carved-doorway':'bonds-head bonds-inner bonds-leaf bonds-shaft bonds-stocks',
   'prison-of-christ':'prison-triple prison-screen prison-arch prison-early prison-old bonds-apse',
   'prison-grille':'prison-middle prison-throne prison-left prison-right'
 }],
 ['The ambulatory',{'eastern-stair':'south-curve round-steps north-curve',derision:'derision relic pilate mocking burden',division:'division division-rail armenia-cross',longinus:'longinus soldier'}],
 ['The Ethiopian chapels',{
   'michael-door':'michael-door','saint-michael':'michael-front michael-rail','screen-crosses':'michael-side michael-mary',
   'michael-vault':'michael-vault blue-medallion','chapel-stair':'michael-drawing',
   'cross-in-stone':'landing-cross stair-roundel stair-case',
   'four-creatures':'living-front living-screen living-drawing living-aisle living-rail living-capital high-lights living-candles',
   'queen-of-sheba':'sheba-wall sheba-room sheba-inscription two-crowns gifts',
   'carved-chair':'coral-chair canopy-cut','monastery-door':'low-warning'
 }],
 ['The Greek chapels',{
  'greek-door':'west-door',
  'saint-john':'john-hall john-stalls john-screen john-slant john-centre john-crowd',
  'well':'cistern-2009 john-axis john-well cistern-silver cistern-relief cistern-icons cistern-floor cistern-side',
  'stone-basin':'john-basin john-rider john-stand',
  'john-icons':'john-frieze john-mary john-christ john-saint john-leaves john-case',
  'john-lamp':'john-lamp john-cross',
  'john-vault':'john-vault john-paint john-sky john-gallery john-lunette',
  'james-door':'james-link james-reveal james-marble',
  'saint-james':'james-hall james-centre james-lights james-screen james-angles james-south',
  'james-screen':'james-icons james-doorway james-wide james-virgin james-panel james-detail james-silver',
  'james-lights':'james-glass james-nave james-crown james-stars',
  'james-pulpit':'james-pulpit',
  'james-chair':'james-windows james-seat james-side james-wood james-aisle james-shrine james-case james-bay james-stones james-bench',
  'james-back':'james-back james-west',
  'james-cloth':'james-rows',
  'forty-martyrs':'forty-screen forty-icon forty-cross',
  'tower-stair':'forty-ceiling',
  'forty-caskets':'forty-casket'
 }],
 ['The rooftop courtyard',{'deir-es-sultan':'rooftop-court overhead dome-edge east-wing garden-corner east-blocks hanging-leaves dome-post sunny-dome vent-cap red-grille terrace-dome barred roof-level rooftop stepped-wall western-return old-doors old-windows stone-console worn-twins grille-south doorstone north-flight north-angle cell-stair red-tiles blocked-entry three-arches gateway green-gate patriarchate-door grilles western-tree flush-stones pavement south-run iron-lever canopies tank-cover old-cells limed-cells cistern dark-door cell-arches two-lights corner-vault old-groin groin four-bells'}],
 ['Down to St Helena',{'eastern-stair':'stair carved-crosses worn-crosses stair-vigil lower-flight','saint-helena':'eight-points helena screen basket lantern-h north-wing chapel-dome pend-h side-sanctuary north-wall gate-angel wide-chapel stone-benches khachkar wheel opposite-icon twin front-altar arm-altar north-altar two-altars north-arch altar-chain hel-altar carried-cross strings side-scene broad-panel gold-arms armenia figure earlier-screen mosaic-floor gate-mosaic peacock gazelles letters'}],
 ['St Vartan',{'vartan-gate':'vartan-gate','ship-stone':'ship-stone'}],
 ['The grotto',{'finding-of-the-cross':'stair-bay grille niche cave-floor latin-altar finding beam veil curved-stone plinth apse-crux rock-ceiling paint-fragment rock-screen white-scarp blocked-arch three-nails lowest-stair'}]
]
// Give a source a single position in the photo browser. Some photographs
// also supply textures or detail cutouts in neighbouring chapels. Repeating
// the key here would make Next jump back to the first occurrence.
export const links={}
const sources=new Set()
const available=k=>{
 const p=photos[k]
 if(!p?.terms&&!p?.asset)return false
 const source=p.href||k
 if(sources.has(source))return false
 sources.add(source)
 return true
}
export const albums=collections.map(([title,d])=>{
 const keys=[]
 for(const [id,group] of Object.entries(d))for(const k of group.split(' ')){
   if(!available(k))continue
   links[k]=id
   keys.push(k)
 }
 return {title,keys}
}).filter(d=>d.keys.length)
for(const [location,group] of Object.entries({
 'suspended-bells':'suspended', 'west-bells':'belfry-west western-bells',
 'bell-loft':'matson-bells matson-slide', 'tower-flag':'tower-flag',
 hatch:'lead-sheets', 'lead-seams':'west-eaves', 'vent-ring':'lead-ribs',
 'wheel-cross':'crosses-east', 'east-crown':'roof-cross cross-arms',
 'eastern-drum':'drum', 'roof-plan-view':'roof-plan',
 'roof-light':'dome-edge dome-post sunny-dome vent-cap red-grille terrace-dome barred roof-level rooftop',
 'cloister':'western-return old-doors old-windows stone-console worn-twins grille-south doorstone flush-stones',
 'north-gate':'north-flight north-angle cell-stair red-tiles blocked-entry three-arches gateway green-gate patriarchate-door grilles',
 cistern:'pavement south-run iron-lever canopies tank-cover old-cells limed-cells cistern dark-door',
 'monastery-bells':'cell-arches two-lights corner-vault old-groin groin four-bells',
 'incised-crosses':'carved-crosses worn-crosses lower-flight',
 'north-altar':'north-altar north-arch two-altars earlier-screen gold-arms broad-panel',
 'grotto-stair':'stair-bay grille niche lowest-stair',
 'three-nails':'three-nails rock-screen paint-fragment',
 'floor-mosaic':'mosaic-floor gate-mosaic peacock gazelles letters eight-points',
 'helena-dome':'lantern-h north-wing chapel-dome pend-h',
 khachkar:'khachkar wheel stone-benches'
}))for(const k of group.split(' '))if(links[k])links[k]=location
export const albumOrder=albums.flatMap(d=>d.keys)
const extra=Object.keys(photos).filter(k=>photos[k].terms&&!links[k]&&available(k))
if(extra.length){
 for(const k of extra)links[k]=stops.find(s=>s.photo===k)?.id
 albums.push({title:'Further views',keys:extra});albumOrder.push(...extra)
}
export function indexPage(current=''){
 const link=(k,i)=>{
   const t=photos[k]
   return `<button class="photoTile" data-image="${k}" aria-pressed="${current===k}">
    <img loading="lazy" decoding="async" src="${resource('data/thumb/'+k+'.webp')}" alt="">
    <span>${t.title}</span></button>`
 }
 const shelf=albums.map(({title,keys},i)=>`<section class="album" data-album="${i}"><h3>${title} <small>${keys.length}</small></h3>
  <div class="contact-sheet">${keys.map(link).join('')}</div></section>`).join('')
 return `<div class="archive-nav">
  <label class="finder">${icon('zoom')}<input type="search" autocomplete="off" aria-label="Find photographs" placeholder="Find a photo or photographer"></label>
  <select aria-label="Photo location"><option value="">All locations</option>${albums.map(({title},i)=>`<option value="${i}">${title}</option>`).join('')}</select>
 </div>
 <div class="modal-scroll album-scroll">${shelf}
  <p class="no-matches" role="status" hidden>There are no matches for this search. Try a different location or a shorter search.</p></div>`
}
const simplify=t=>t.normalize('NFKD').replace(/\p{M}+/gu,'').replaceAll('-',' ').toLowerCase()
export function prepareAlbum(modal,state,k){
 const input=modal.querySelector('.finder input'),select=modal.querySelector('select')
 const pos=modal.querySelector('.album-scroll')
 function filter(){
   state.search=input.value;state.location=select.value
   const norm=simplify(input.value.trim()),parts=norm.split(/\s+/)
   let total=0
   for(let el of modal.querySelectorAll('.album')){
     let n=0
     if(!select.value||select.value===el.dataset.album){
      const album=albums[+el.dataset.album]
      for(let b of el.querySelectorAll('[data-image]')){
        const k=b.dataset.image,p=photos[k],view=byId[links[k]]
        const v=simplify([p.title,p.author,p.date,view?.title,view?.side,album.title].join(' '))
        b.hidden=!parts.every(s=>v.includes(s))
        if(!b.hidden)n++
      }
     }
     el.hidden=!n;el.querySelector('small').textContent=n
     total+=n
   }
   modal.querySelector('.no-matches').hidden=!!total
   pos.scrollTop=0
 }
 select.value=state.location||'';input.value=state.search||''
 input.addEventListener('input',filter)
 input.addEventListener('keydown',e=>{if(e.key==='Escape'&&input.value){e.preventDefault();e.stopPropagation();input.value='';filter()}})
 select.onchange=filter;filter()
 const current=k&&modal.querySelector('[data-image="'+k+'"]')
 if(current&&current.getClientRects().length===0){
    input.value='';select.value='';filter()
 }
 if(current){
    current.scrollIntoView({block:'center'})
    current.focus({preventScroll:true})
 }
}
