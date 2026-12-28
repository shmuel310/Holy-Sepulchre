// Shared texture ownership between neighbouring rooms. One queue for the
// geometry, another for the original surfaces. Revisiting a room changes
// the order of unfinished jobs without interrupting the camera or guide.
function order(x,y,z,region,cut,solo){
 if(solo)return ['shrine']
 if(cut<-.49)return ['chapel','ambulatory']
 if(cut<100){
   if(cut>=5&&cut<11)return ['entrance','parvis','crossing','ambulatory','rotunda','choir','shrine','north','terrace']
   return ['rotunda','shrine','entrance','parvis','crossing','choir','ambulatory','north','terrace',...(cut>2?['chapel']:[])]
 }
 if(region===0)return (x>53&&z<47?
  ['terrace','ambulatory','crossing','north','parvis','rotunda','entrance','city']:
  ['parvis','rotunda','crossing','north','ambulatory','entrance','city','terrace'])
 switch(region){
   case 1:return ['parvis','entrance','crossing','rotunda','city']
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
   case 13:return ['terrace','ambulatory','chapel','crossing','north','parvis','city']
   default:return ['chapel']
 }
}
export function manager(groups,install,material,refresh,small,maxImages){
 let ceiling=small?1152:Infinity,quality='auto'
 let current=[],active=0,surfaces=0,force=false,stamp=0,settled=0,timer
 const all=[...groups.values()],originals=new Set(all.flatMap(g=>[...g.maps]))
 const delayDraw=()=>{
   if(timer)return
   timer=setTimeout(()=>{timer=0;refresh()},320)
 }
 const fail=(entry,e)=>{
   console.warn('The first detail level is still available.',entry.id||entry.key,e.message)
   entry.failed=true
 }
 function idle(){
    return !active&&!surfaces&&current.every(g=>g.done||g.failed)
 }
 let waiting=[]
 function check(){
   if(!idle())return
   settled=stamp
   let jobs=waiting;waiting=[]
   for(const f of jobs)f()
   delayDraw()
 }
 function next(){
   for(const g of current){
     if(active>=2&&(g!==current[0]||active===3))break
     if(g.done||g.pending||g.failed)continue
     g.pending=true;active++
     install(g).then(()=>{g.done=true;delayDraw()},e=>fail(g,e)).finally(()=>{
       active--;g.pending=false;next()
     })
   }
   for(const g of current){
     if(surfaces>=maxImages)break
     for(const slot of g.maps){
        if(surfaces>=maxImages)break
        if((slot.done&&(!slot.scaled||slot.scaled>=ceiling))||slot.pending||slot.failed)continue
        slot.pending=true;surfaces++
        material(slot,ceiling).then(scaled=>{
          slot.scaled=scaled||0;slot.done=true;delayDraw()
        },e=>fail(slot,e)).finally(()=>{
          surfaces--;slot.pending=false;next()
        })
     }
   }
   check()
 }
 let last=''
 function priority(pos,region,cut,solo=false){
   if(force)return
   let groupsHere=order(pos.x,pos.y,pos.z,region,cut,solo)
   let k=groupsHere.join()
   if(k===last)return
   last=k;stamp++
   current=groupsHere.map(k=>groups.get(k)).filter(Boolean)
   next()
 }
 function whenReady(){
   if(idle())return Promise.resolve()
   return new Promise(f=>waiting.push(f))
 }
 function detail(setting){
   if(force||quality===setting)return
   quality=setting
   const limit=setting==='eco'?768:small&&setting!=='full'?1152:Infinity
   if(limit===ceiling)return
   ceiling=limit
   stamp++;next()
 }
 async function full(){
   force=true;stamp++
   ceiling=Infinity;current=all
   next()
   await whenReady()
   const failure=all.find(g=>!g.done)||[...originals].find(s=>!s.done||s.scaled)
   if(failure)throw Error('Missing full detail in '+(failure.id||failure.key))
 }
 function stats(){
  return {loaded:all.filter(g=>g.done).map(g=>g.id),requested:current.map(g=>g.id),
    textures:[...originals].filter(s=>s.done).length,total:originals.size,
    scaled:[...originals].filter(s=>s.scaled).length,quality,active,surfaces,loading:!idle(),stamp,settled}
 }
 return {priority,detail,full,whenReady,stats}
}
