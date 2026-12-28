// The view is centred between the top controls and the guide on phones.
// Camera shift is expressed in screen pixels. It leaves the eye position,
// wall clearance and target directions in the architectural model intact.
const small=()=>innerWidth<=720&&innerHeight>=innerWidth
const limit=(n,a,b)=>Math.min(b,Math.max(a,n))
const offsets={
  magdalene:[.04,.077],'prison-grille':[-.031,.054],
  'chapel-of-the-bonds':[0,.067],'prison-of-christ':[0,.046],
  'stone-of-unction':[0,.084],courtyard:[0,.074],portals:[.041,.061],
  rotunda:[0,-.028],edicule:[-.002,.004],tomb:[0,.066],
  'chapel-of-the-angel':[0,.056],calvary:[.028,.013],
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
    const bottom=r.top-(text?cap:12)
    const open=Math.max(height*.31,bottom-top)
    const centre=limit((top+bottom)/2,height*.316,height*.478)
    span={open,centre}
 }
 function framing(key){
   if(!small()||!span||!key)return null
   const {open,centre}=span
   const [x,y]=offsets[key]||[0,0]
   const height=Math.max(innerWidth/1.5,Math.min(innerHeight*.868,open*1.34))
   return {x,y,centre,height}
 }
 function applyCamera(camera,view,key,exact){
   const q=framing(key)
   if(!q)return
   // Keep a moderate amount of peripheral vision above the header. The ray
   // through the subject remains near the middle of the usable viewport.
   const h=innerHeight,w=innerWidth
   const x=exact?q.x:0,y=exact?q.y:0
   const lift=limit(h*.5-q.centre+y*q.height,-.045*h,.225*h)
   camera.setViewOffset(w,h,-view.shift*h+x*q.height*1.5,lift,w,h)
   camera.updateProjectionMatrix()
 }
 function still(img,cover,key){
    const q=framing(key)
    cover.classList.toggle('framed',!!q)
    if(!q){
      cover.style.removeProperty('--view-back')
      return false
    }
    const w=Math.ceil(q.height*1.5),h=Math.ceil(q.height)
    const dx=limit(q.x*w,(innerWidth-w)*.5,(w-innerWidth)*.5)
    img.style.cssText='left:50%;top:'+Math.round(q.centre-q.y*h)+'px;width:'+w+'px;height:'+h+'px;transform:translate(calc(-50% - '+dx+'px),-50%)'
    cover.style.setProperty('--view-back','url("'+img.src+'")')
    return true
 }
 return {recalculate,applyCamera,still}
}