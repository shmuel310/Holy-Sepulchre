// Build the whole interpretation off-scene. A failed request must leave
// every visible index, lighting offset and shadow caster untouched.
import {Mesh} from 'three'
import {firstLevel} from './mesh.mjs'
import {frameFile,photoFile,sourceName,openMount,backSource,backFile} from './mount.mjs'

export async function placeLamps({objects,glows,unpack,loadSurfaceImage,initial,surface,shader,portable,mobile,renderer,pause}){
 const [mount,image,relief]=await Promise.all([
   unpack(frameFile).then(openMount),loadSurfaceImage(photoFile),loadSurfaceImage(backFile)
 ])
 const {fine,draft,keep}=mount
 mount.checkHalo(glows)
 const fail=()=>{throw Error('The lamp study requires the matching church edition.')}
 for(const [m,{slot,low,high}]of keep){
   const e=objects[slot]?.entry
   if(e?.m!==m||e.area!=='edicule'||e.part!=='furnish'||
      low.length!==Math.ceil(e.initial/8)||high.length!==Math.ceil(e.count/8))fail()
   mount.verify(e,objects[slot].low.array,true)
   if(objects[slot].fine)mount.verify(e,objects[slot].high.array,false)
 }
 if(image.image.width!==4210||image.image.height!==1910||
    relief.image.width!==1738||relief.image.height!==1334)fail()
 const silver=objects[keep.get('medallions')?.slot]
 const original=silver?.shaders[0].uniforms.img
 if(original?.key!==backSource||!silver.shaders.every(m=>m.uniforms.img===original))fail()
 const backing={key:backFile.slice(5,-5),value:relief}
 relief.name=backing.key;relief.anisotropy=4
 const photo={key:sourceName,value:image},placed=[]
 const slot=(key,repeat)=>key===sourceName?photo:initial(key,repeat)
 // Keep the full composition on a phone, within its texture size limit.
 if(renderer){
   const cap=Math.min(mobile?2048:4210,renderer.capabilities.maxTextureSize)
   if(cap<image.image.width){
     const sheet=document.createElement('canvas')
     sheet.width=cap;sheet.height=Math.round(cap*1910/4210)
     const ctx=sheet.getContext('2d')
     ctx.imageSmoothingQuality='high'
     ctx.drawImage(image.image,0,0,sheet.width,sheet.height)
     image.image=sheet
   }
   image.name=sourceName
   image.anisotropy=4
 }
 function read(e,variant){
   const {packed,index}=firstLevel(e,variant.geometry)
   return surface(e,packed,index)
 }
 let last=performance.now()
 for(const [i,e]of fine.details.entries()){
   const {area,part,m}=e,low=draft.details[i]
   const shaders=shader(fine.textures[m],0,slot)
   for(const material of shaders)material.defaultAttributeValues.localLamp=[0,0,0]
   const coarse=read(low,draft),full=read(e,fine)
   const mesh=new Mesh(full,shaders[0])
   mesh.name=[area,part,m].join('.')
   mesh.userData={area,part,m}
   // Independent levels, with their own fitted bounds and light bytes.
   mesh.entry={...e,initial:low.count,lc:low.lc,vis:low.vis}
   mesh.shaders=shaders;mesh.cache=[];mesh.visibility=low.vis
   mesh.high=full.index;mesh.low=coarse.index
   mesh.coarse=coarse;mesh.fine=full;mesh.visible=false
   mesh.localCoarse=low.lampField;mesh.localFine=e.lampField
   mesh.detailedZones=0
   placed.push(mesh)
   if(performance.now()-last>12){await pause();last=performance.now()}
 }
 const switchPortable=portable?.addLamps(placed,photo,silver,backing)
 // The original slot remains in the texture queue, with its own mips.
 // A delayed upgrade or eviction can never replace the fitted chart.
 mount.showBacking=active=>{
   for(const s of silver.shaders)s.uniforms.img=active?backing:original
   switchPortable?.(active)
 }
 if(!renderer){
   image.dispose()
   photo.value=null
   relief.dispose()
   backing.value=null
 }
 return {mount,placed}
}
