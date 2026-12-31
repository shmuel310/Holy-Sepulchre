// The view is centred between the top controls and the guide on phones.
// Camera shift is expressed in screen pixels. It leaves the eye position,
// wall clearance and target directions in the architectural model intact.
const wide=()=>innerHeight<=525&&innerWidth>innerHeight&&innerWidth<1200
const small=()=>innerWidth<=720&&innerHeight>=innerWidth||wide()
const limit=(n,a,b)=>Math.min(b,Math.max(a,n))
const offsets={
  magdalene:[.04,.077],'prison-grille':[-.031,.054],
  'chapel-of-the-bonds':[0,.067],'prison-of-christ':[0,.046],
  'stone-of-unction':[0,.084],courtyard:[0,.074],portals:[.041,.061],
  rotunda:[0,-.028],edicule:[-.002,.004],tomb:[0,.066],
  'chapel-of-the-angel':[0,.027,1.17],calvary:[.028,.013],
  'holy-light':[0,.011],'stone-case':[.021,.003,1.16],
  'myrrh-bearers':[-.054,-.019,1.075],'chapel-lamps':[.01,-.026,1.12],
  'tomb-marble':[-.013,.048,1.16],'three-images':[-.007,-.019,.957],
  'tomb-lamps':[.019,.021,1.04],'surviving-rock':[-.018,.009,1.13],
  'year-1810':[.013,.013,1.17],
  'michael-door':[0,.028],'saint-michael':[0,.042],'screen-crosses':[0,.021],'michael-vault':[0,.024],
  'chapel-stair':[0,.042],'cross-in-stone':[-.038,.008],'four-creatures':[0,.036],
  'queen-of-sheba':[0,.038],'carved-chair':[.045,.025],'monastery-door':[0,.028],
  'saint-vartan':[0,.023],'vartan-altar':[0,.069],'vartan-gate':[0,.009],
  'masons-marks':[0,.002,1.065],'ship-stone':[0,.043],'ship-inscription':[0,.046,1.17],
  'quarry-floor':[0,.018],'wall-two':[0,.021],'cellar-stair':[0,.037],
  'saint-helena':[0,.032],'eastern-stair':[0,.055],roofscape:[-.017,-.046]
}
export function phoneLayout(){
 const now=document.querySelector('#now'),bar=document.querySelector('#modes')
 const root=document.documentElement
 let span=null
 function recalculate(){
    span=null
    if(!small())return
    const r=now.getBoundingClientRect()
    const height=innerHeight
    if(!r.height||!now.classList.contains('card')){
      root.style.removeProperty('--mobile-caption-bottom')
      return
    }
    const cap=height<680?64:height<760?69:79
    root.style.setProperty('--mobile-caption-bottom',Math.round(height-r.top+10)+'px')
    const text=document.body.classList.contains('guided')&&!now.classList.contains('compact')
    const top=bar.getBoundingClientRect().bottom+6
    if(wide()){
       const cx=(r.right+innerWidth-59)*.5
       const end=height-(text?77:21)
       span={open:end-top,centre:(top+end)*.5,shift:Math.max(0,cx-innerWidth*.5),wide:true,room:innerWidth-r.right-58}
       return
    }
    const bottom=r.top-(text?cap:12)
    const open=Math.max(height*.31,bottom-top)
    const centre=limit((top+bottom)/2,height*.316,height*.478)
    span={open,centre}
 }
 function framing(key){
   if(!small()||!span||!key)return null
   const {open,centre,shift=0,wide=false,room}=span
   const [x,y,zoom=1.34]=offsets[key]||[0,0]
   // Keep the subject clear of the left-hand guide in landscape.
   const height=wide?limit(open*zoom,Math.min(room*.68,open*1.12),innerHeight*.946):
     Math.max(innerWidth/1.5,Math.min(innerHeight*.868,open*zoom))
   return {x,y,centre,height,wide,shift}
 }
 function applyCamera(camera,view,key,exact){
   const q=framing(key)
   if(!q)return
   // Keep a moderate amount of peripheral vision above the header. The ray
   // through the subject remains near the middle of the usable viewport.
   const h=innerHeight,w=innerWidth
   const x=exact?q.x:0,y=exact?q.y:0
   const lift=limit(h*.5-q.centre+y*q.height,-.045*h,.225*h)
   camera.setViewOffset(w,h,-view.shift*h-q.shift+x*q.height*1.5,lift,w,h)
   camera.updateProjectionMatrix()
 }
 function still(img,cover,key,camera,fov){
    const q=framing(key)
    cover.classList.toggle('framed',!!q)
    if(!q){
      cover.style.removeProperty('--view-back')
      return false
    }
    const w=Math.ceil(q.height*1.5),h=Math.ceil(q.height)
    const dx=q.wide?q.x*w-q.shift:limit(q.x*w,(innerWidth-w)*.5,(w-innerWidth)*.5)
    // Project landmarks through the same focal length and crop as the image.
    const cy=Math.round(q.centre-q.y*h)
    camera.fov=2*Math.atan(innerHeight/h*Math.tan(fov*Math.PI/360))*180/Math.PI
    camera.setViewOffset(innerWidth,innerHeight,dx,innerHeight*.5-cy,innerWidth,innerHeight)
    camera.updateProjectionMatrix()
    img.style.cssText='left:50%;top:'+cy+'px;width:'+w+'px;height:'+h+'px;transform:translate(calc(-50% - '+dx+'px),-50%)'
    cover.style.setProperty('--view-back','url("'+img.src+'")')
    return true
 }
 return {recalculate,applyCamera,still,framing,small}
}