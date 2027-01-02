// Save the rendered pixels without the tour interface. Keep project and
// individual source attribution with each image, including offline copies.
import {credits} from './library.js'
const encode=s=>new TextEncoder().encode(s)
function u32(n){
 const a=new Uint8Array(4)
 new DataView(a.buffer).setUint32(0,n)
 return a
}
function note(key,text){
 const bytes=encode('iTXt'+key+'\0\0\0\0\0'+text)
 let c=0xffffffff
 for(const b of bytes){
   c^=b
   for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)
 }
 return [u32(bytes.length-4),bytes,u32(c^0xffffffff)]
}
let attribution
function sources(){
 if(attribution)return attribution
 const root=document.createElement('template')
 root.innerHTML=credits()
 for(const b of root.content.querySelectorAll('button,svg,style,script'))b.remove()
 for(const a of root.content.querySelectorAll('a[href]'))a.replaceWith(a.textContent+' <'+a.getAttribute('href')+'>')
 for(const q of root.content.querySelectorAll('div,p,summary,h3,h4,li,article,br'))q.after('\n')
 const words=root.content.textContent.replace(/[ \t]+/g,' ').replace(/\n\s+/g,'\n').trim()
 attribution='Sacred Atlas • Church of the Holy Sepulchre • Jerusalem\nhttps://github.com/shmuel310/Holy-Sepulchre\nArchitecture, lighting and site context are interpretive. Surroundings © OpenStreetMap contributors.\nFull project credit register. Only a subset of these sources may appear in this view.\n'+words
 return attribution
}
export async function saveView(canvas,view,light,trace){
 const png=await new Promise(res=>canvas.toBlob(res,'image/png'))
 if(!png||png.size<45)throw Error('Image unavailable')
 const label=view.name+' · '+light+(trace?' · ThreeRT':'')
 const data={
   id:view.id,name:view.name,fittings:view.fittings?'2018 lamp study · estimate':undefined,drum:view.drum?'Photographic profile · estimate':undefined,lighting:light,mood:view.mood,exposure:view.adjust,ev:view.ev,
   eye:view.eye,orientation:view.quat,fov:view.fov,cut:view.cut,crossCut:view.crossCut,
   onlyShrine:view.onlyShrine,cleared:view.cleared,context:view.context,near:view.near,far:view.far,
   walk:view.walk,region:view.region,aspect:view.aspect,sourceLens:view.sourceLens,
   offset:view.offset,detail:view.detail,width:canvas.width,height:canvas.height,
   stored:view.stored||undefined,renderer:view.renderer,samples:view.samples,
   transport:view.transport||undefined,surfaces:view.surfaces||undefined,finish:view.finish||undefined
 }
 const out=new Blob([png.slice(0,33),...note('Title',label),...note('Description','Digital reconstruction. '+JSON.stringify(data)),...note('Source',sources()),png.slice(33)],{type:'image/png'})
 const url=URL.createObjectURL(out),link=document.createElement('a')
 link.href=url
 link.download='Holy-Sepulchre-'+view.id+'-'+(view.detail?'detail-':'')+light.toLowerCase().replace(/ /g,'-')+(trace?'-ThreeRT':'')+'.png'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(url),90000)
}

export async function saveComparison(image,[id,mood,name,note,camera],label){
 const canvas=document.createElement('canvas')
 canvas.width=image.naturalWidth
 canvas.height=image.naturalHeight
 if(!canvas.width||!canvas.height)throw Error('Loading')
 canvas.getContext('2d',{alpha:false}).drawImage(image,0,0)
 try{
   await saveView(canvas,{...camera,name,id,mood,renderer:'ThreeRT compact',samples:32,stored:true},label,true)
 }finally{canvas.width=canvas.height=1}
}
