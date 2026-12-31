// Shared texture ownership between neighbouring rooms. One queue for the
// geometry, another for the original surfaces. Revisiting a room changes
// the order of unfinished jobs without interrupting the camera or guide.
function order(x,y,z,region,cut,solo){
 if(solo)return ['shrine']
 if(cut<-.49)return x>77.5&&z<5.44?['quarry','chapel','ambulatory']:['chapel','ambulatory','quarry']
 if(cut<100){
   if(x<16&&z>21.6)return ['western','parvis','entrance','crossing','rotunda','passage','north']
   if(x>31&&z>15&&z<31&&x<59)return ['passage','terrace','parvis','crossing','entrance','ambulatory','north','rotunda']
   if(cut>=5&&cut<11)return ['entrance','parvis','crossing','ambulatory','rotunda','choir','shrine','north','terrace','passage','western']
   return ['rotunda','shrine','entrance','parvis','crossing','choir','ambulatory','north','terrace','passage','western',...(cut>2?['chapel']:[])]
 }
 if(region===0)return (x>53&&z<47?
  ['terrace','ambulatory','crossing','north','parvis','rotunda','entrance','city']:
  ['parvis','rotunda','crossing','north','ambulatory','entrance','city','terrace'])
 switch(region){
   case 18:return ['western','parvis','entrance','passage','city']
   case 1:if(x<18.6&&z>29&&z<35.52)return ['parvis','western','entrance','rotunda','city','crossing','passage']
    return x>24?['parvis','passage','entrance','crossing','rotunda','city']:['parvis','entrance','crossing','rotunda','city','passage','western']
   case 2:return ['entrance','parvis','rotunda','crossing','shrine','choir','ambulatory']
   case 3:case 4:return ['entrance','parvis','crossing','rotunda','shrine']
   case 5:return ['rotunda','shrine','north','entrance','crossing','choir','parvis']
   case 6:return ['shrine','rotunda','crossing','choir']
   case 7:return ['choir','crossing','ambulatory','shrine','rotunda','entrance']
   case 14:return ['north','rotunda','crossing']
   case 15:return ['north','ambulatory','crossing','choir','rotunda']
   case 8:return ['north','rotunda','shrine','crossing','ambulatory','choir']
   case 9:return ['ambulatory','entrance','crossing','north','choir','chapel','parvis']
   case 10:return ['chapel','ambulatory']
   case 16:return ['quarry']
   case 17:return x>41.78?['passage','terrace','ambulatory','parvis','city']:['passage','parvis','entrance','terrace','city']
   case 13:return ['terrace','passage','ambulatory','chapel','crossing','north','parvis','city']
   default:return ['chapel']
 }
}
export function manager(groups,install,material,refresh,small,maxImages,release=null,cpu=false){
 let ceiling=small?1152:Infinity,quality='auto'
 let current=[],active=0,surfaces=0,force=false,stamp=0,settled=0,timer
 const all=[...groups.values()],originals=new Set(all.flatMap(g=>[...g.maps]))
 // Keep room installation and navigation responsive. A software render
 // of a whole room can take longer than several texture downloads.
 // Throttle progress frames by the most recent draw cost and always
 // flush the last change, without redrawing a room already up to date.
 let nextPaint=0,scheduled=Infinity,changes=0,shown=0,redraws=0
 function drawSoon(final=false){
   if(force||changes===shown)return
   const now=performance.now()
   const due=final?now+35:Math.max(now+(cpu?460:290),nextPaint)
   if(timer&&due>=scheduled)return
   clearTimeout(timer)
   scheduled=due
   timer=setTimeout(()=>{
     timer=0;scheduled=Infinity
     if(shown===changes)return
     const t=performance.now()
     shown=changes
     refresh()
     const end=performance.now()
     nextPaint=end+(cpu?Math.max(520,Math.min(2800,3*(end-t))):230)
     redraws++
   },Math.max(0,due-now))
 }
 function updated(){changes++;drawSoon()}
 function presented(){shown=changes}
 const fail=(entry,e)=>{
   console.warn('The first detail level is still available.',entry.id||entry.key,e.message)
   entry.failed=true
 }
 // Motion geometry and the shared atlas already cover the entire church.
 // In Low power only request colour maps for the two nearest areas.
 const lean=()=>!force&&quality==='eco'
 // On phones cap the number of simultaneous detail packets. The complete
 // movement mesh and the texture atlas stay in memory across every visit.
 // Retain all the materials shared with active rooms, including normal maps.
 let requested=[],target=new Map(),planned=[],released=0
 function choose(){
   const constrained=!!release&&!force&&quality!=='full'
   requested=lean()?current.slice(0,2):current
   if(constrained&&!lean()){
     requested=[]
     let used=0
     for(const group of current){
       if(requested.length>=4||requested.length>=2&&used+group.bytes>147*1048576)break
       requested.push(group);used+=group.bytes
     }
   }
   target=new Map()
   for(const [i,g] of requested.entries()){
     const cap=constrained&&!lean()&&i>0?(i===1?768:512):ceiling
     for(const slot of lean()&&g.colors?g.colors:g.maps){
       if(!target.has(slot))target.set(slot,cap)
     }
   }
   planned=[...target]
   if(constrained)prune()
 }
 function prune(){
   if(!release||force||quality==='full')return
   for(const g of all){
      if(g.done&&!g.pending&&(lean()||!requested.includes(g))){
         release.group(g)
         g.done=false;released++
      }
   }
   for(const slot of originals){
      if(!slot.done||slot.pending)continue
      const cap=target.get(slot)
      if(!cap||slot.extent>cap*1.22){
        release.surface(slot,cap)
        if(cap&&slot.extent&&slot.extent<=cap)slot.scaled=cap
        else{slot.done=false;slot.scaled=0}
      }
   }
 }
 function idle(){
    return !active&&!surfaces&&(lean()||requested.every(g=>g.done||g.failed))
 }
 let waiting=[]
 function check(){
   if(!idle())return
   settled=stamp
   let jobs=waiting;waiting=[]
   for(const f of jobs)f()
   drawSoon(true)
 }
 function next(){
   if(!lean())for(const g of requested){
     if(active>=2&&(g!==current[0]||active===3))break
     if(g.done||g.pending||g.failed)continue
     g.pending=true;active++
     install(g).then(()=>{g.done=true;updated()},e=>fail(g,e)).finally(()=>{
       active--;g.pending=false;prune();next()
     })
   }
   for(const [slot,cap] of planned){
      if(surfaces>=maxImages)break
      if((slot.done&&(!slot.scaled||slot.scaled>=cap))||slot.pending||slot.failed)continue
      slot.pending=true;surfaces++
      material(slot,cap).then(scaled=>{
        slot.scaled=scaled||0;slot.done=true;updated()
      },e=>fail(slot,e)).finally(()=>{
        surfaces--;slot.pending=false
        if(release&&(!target.has(slot)||slot.extent>target.get(slot)*1.22))prune()
        next()
      })
   }
   check()
 }
 let last=''
 function priority(pos,region,cut,solo=false){
   if(force)return
   let groupsHere=order(pos.x,pos.y,pos.z,region,cut,solo)
   let k=groupsHere.join()
   if(k===last)return
   last=k;stamp++;nextPaint=0
   current=groupsHere.map(k=>groups.get(k)).filter(Boolean)
   choose();next()
 }
 function whenReady(){
   if(idle())return Promise.resolve()
   return new Promise(f=>waiting.push(f))
 }
 function detail(setting){
   if(force||quality===setting)return
   quality=setting
   const limit=setting==='eco'?768:small&&setting!=='full'?1152:Infinity
   ceiling=limit
   stamp++;choose();next()
 }
 async function full(){
   force=true;stamp++
   ceiling=Infinity;current=all
   choose();next()
   await whenReady()
   const failure=all.find(g=>!g.done)||[...originals].find(s=>!s.done||s.scaled)
   if(failure)throw Error('Missing full detail in '+(failure.id||failure.key))
 }
 function stats(){
  return {loaded:all.filter(g=>g.done).map(g=>g.id),requested:requested.map(g=>g.id),released,
    redraws,changes,shown,meshBytes:all.reduce((n,g)=>n+(g.done?g.bytes||0:0),0),
    mapBytes:[...originals].reduce((n,s)=>n+(s.done?s.bytes||0:0),0),
    textures:[...originals].filter(s=>s.done).length,total:originals.size,
    scaled:[...originals].filter(s=>s.scaled).length,quality,active,surfaces,loading:!idle(),stamp,settled}
 }
 return {priority,presented,detail,full,whenReady,stats,lean}
}
