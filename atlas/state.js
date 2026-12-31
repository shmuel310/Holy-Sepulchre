let lensPending=null,measurePending=null
function viewCode(){
 const defaults=initial(),params=new URLSearchParams()
 for(const k of Object.keys(defaults)){
  const a=v[k]
  if(JSON.stringify(a)===JSON.stringify(defaults[k]))continue
  params.set(k,Array.isArray(a)?a.map(t=>typeof t==='number'?round(t,6):t).join(','):typeof a==='boolean'?Number(a):typeof a==='number'?round(a,6):a)
 }
 if(measuring())params.set('measure',(measure.loading||measure.points.map(pointCode)).join('|'))
 if(lens&&lensHere(lens))for(const [k,x] of new URLSearchParams(lensCode(lens)))params.set(k,x)
 return '#atlas'+(params.size?'?'+params:'')
}
function readAddress(s){
 const a=initial()
 lensPending=null;measurePending=null
 if(!s){v=a;return true}
 if(!s.includes('#atlas')||s.length>2400)return false
 const part=s.split('#atlas').pop()
 if(part&&!part.startsWith('?'))return false
 const p=new URLSearchParams(part)
 if(p.has('at')){
  const id=p.get('at')
  if(p.size!==1||!Object.hasOwn(places,id))return false
  const levels=planKeys.filter(k=>Object.hasOwn(site.loc[k],id))
  if(!levels.length)return false
  const plan=levels.includes('edicule')? 'edicule':levels[0]
  const sources=listKeys(planNames[plan][1])
  v={...a,mode:'plan',plan,spot:id,active:sources,visible:false}
  return true
 }
 const distances=p.has('measure')?p.get('measure').split('|').filter(Boolean):null
 if(distances&&(distances.length>2||distances.some(k=>!validatePoint(k))))return false
 const nextLens=lensRestore(p)
 if(nextLens===false)return false
 const enums={mode:['plan','model','cloud'],plate:viewOrder,plan:planKeys,study:['',...studyIds],colour:['type','source','gap','natural'],category:['all','manual','auto','kept','rejected'],spot:Object.keys(places)}
 const limits={panX:[-100,100],panY:[-100,100],zoom:[.32,75],yaw:[-360,360],tilt:[-90,90],span:[0,1000],weight:[.5,3],alpha:[0,1],bands:[0,31],cameraMin:[0,12]}
 for(const [k,x] of p){
  if(k==='measure'||nextLens&&lensProps.includes(k))continue
  if(!Object.hasOwn(a,k))return false
  if(enums[k]){if(!enums[k].includes(x))return false;a[k]=x}
  else if(limits[k]){if(!Number.isFinite(+x)||+x<limits[k][0]||+x>limits[k][1])return false;a[k]=+x}
  else if(typeof a[k]==='boolean'){if(!['0','1'].includes(x))return false;a[k]=x==='1'}
  else if(k==='active'){a[k]=x?[...new Set(x.split(','))]:[];if(a[k].some(t=>!studyIds.includes(t)))return false}
  else if(k==='spanY'||k==='focus'){const values=x.split(',').map(Number);if(values.length!==(k==='spanY'?2:3)||values.some(t=>!Number.isFinite(t)||Math.abs(t)>500))return false;a[k]=values}
  else if(k==='selectedCam'){const [key,i,extra]=x.split(',');if(!studyIds.includes(key)||!/^[0-9]+$/.test(i)||extra!=null||!(meta[key].cameras||(meta[key].eye?[meta[key].eye]:[]))[+i])return false;a[k]=[key,+i]}
  else return false
 }
 if(!Number.isInteger(a.bands)||!Number.isInteger(a.cameraMin)||a.alpha<.1||a.span>0&&a.span<.001)return false
 if(a.selectedCam&&(!a.cams||!a.active.includes(a.selectedCam[0])))return false
 if(a.spanY[0]>a.spanY[1]||a.spanY[0]<-15||a.spanY[1]>55||a.mode==='cloud'&&(!a.visible||!a.active.length))return false
 measurePending=distances
 lensPending=nextLens
 v=a;return true
}
let saveTimer=0,lastWrite=-1000
function saveAddress(){
 if(measure.loading)return
 clearTimeout(saveTimer)
 const delay=125-(performance.now()-lastWrite)
 if(delay>1){saveTimer=setTimeout(saveAddress,Math.ceil(delay));return}
 const code=viewCode()
 if(location.hash===code)return
 try{history.replaceState(null,'',code);lastWrite=performance.now()}catch{}
}
function restoreAtlas(){
 close();unpin();clearMeasure()
 const codes=measurePending;measurePending=null
 refresh()
 if(codes)restoreMeasure(codes)
 else if(isPlan()&&v.spot&&v.labels&&site.loc[v.plan]?.[v.spot]){
  const id=v.spot
  requestAnimationFrame(()=>{if(isPlan()&&v.spot===id&&!pane.open&&!measuring())showStop(id,true)})
 }
 if(lensPending){const next=lensPending;lensPending=null;lightStudy(next.id,next)}
}
window.addEventListener('hashchange',()=>{if(readAddress(location.hash))restoreAtlas()})
drawIcons()
if(!readAddress(location.hash)){refresh();notice('This view code was invalid. Opening the church overview.')}
else restoreAtlas()
