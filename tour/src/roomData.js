// Two independently scaled sparse camera networks. Coordinates in the
// packets are in the church frame. Use the chapel axes while inspecting.
import {unpack} from './engine.js'
import {photos} from './library.js'

const store=new Map()
const countBits=n=>{
 let t=0
 for(;n;n&=n-1)t++
 return t
}
function read(payload,room){
 const view=new DataView(payload.buffer,payload.byteOffset,payload.byteLength)
 const skip=4+view.getUint32(0,true)
 const data=JSON.parse(new TextDecoder().decode(payload.subarray(4,skip)))
 const {v,name,n,active,total,mean,bounds,cameras,bearing}=data
 if(v!==1||name!==room||n!==(name==='john'?5935:2290)||cameras.length!==(name==='john'?17:25)||
  payload.length!==skip+24*n+4*cameras.length+6*total)throw Error('Incomplete records')
 const C=Math.cos(bearing),S=Math.sin(bearing)
 const points=[]
 const f=(p)=>view.getFloat32(p,true),u=p=>view.getUint32(p,true)
 let a=skip
 for(let i=0;i<n;i++,a+=24){
  const x=f(a),y=f(a+4),z=f(a+8),mask=u(a+16),inRoom=!!payload[a+15]
  const rgb=Array.from(payload.subarray(a+12,a+15))
  const fill='rgb('+rgb.map(x=>Math.round(x*.91+22)).join(',')+')'
  points.push({xyz:[C*x-S*z,y,S*x+C*z],id:i,mask,hits:countBits(mask),inRoom,rgb,fill,error:f(a+20)})
 }
 if(points.filter(p=>p.inRoom).length!==active)throw Error('Room bounds')
 let cursor=a+4*cameras.length
 for(let j=0;j<cameras.length;j++){
  const cam=cameras[j],seen=new Set()
  if(!photos[cam.asset])throw Error('Missing source')
  cam.n=u(a+j*4)
  cam.observations=[]
  cam.slot=j
  cam.bit=1<<j
  for(let k=0;k<cam.n;k++,cursor+=6){
   const id=view.getUint16(cursor,true)
   if(!(points[id]?.mask&cam.bit))throw Error('Unlinked point')
   // Repeated detections are retained in the downloadable study. Each
   // 3D point contributes one marker per photograph in the visitor view.
   if(!seen.has(id)){
    seen.add(id)
    cam.observations.push({id,u:view.getUint16(cursor+2,true)/(16*cam.width),v:view.getUint16(cursor+4,true)/(16*cam.height)})
   }
  }
 }
 if(cursor!==payload.length)throw Error('Record count')
 return {name,n,active,total,mean,bounds,cameras,bearing,points,records:payload.subarray(skip,skip+n*24)}
}
export async function readRoom(key){
 if(!store.has(key))store.set(key,unpack('data/plans/points-'+key+'.bin').then(p=>read(p,key)).catch(e=>{store.delete(key);throw e}))
 return store.get(key)
}
const safe=s=>encodeURIComponent(s).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()).replace(/%2F/g,'/')
export function saveRoom({name,n,records,points,cameras}){
 const title=name==='john'?'St John':'St James'
 const notes=['Church of the Holy Sepulchre, Jerusalem, '+title,'Sparse triangulation. Estimated scale. No independent control survey.','Church coordinates in metres, Y up, Z towards the south courtyard.','CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/','Point sources, converted from Wikimedia Commons photographs (percent encoded)']
 for(const cam of cameras){
   const p=photos[cam.asset]
   notes.push([safe(p.author),p.href,safe(p.license),p.terms].join(' '))
 }
 const header=['ply','format binary_little_endian 1.0',...notes.map(t=>'comment '+t),'element vertex '+n,'property float x','property float y','property float z','property uchar red','property uchar green','property uchar blue','property uchar cameras','property uchar inRoomBox','property float meanErrorPixels','end_header',''].join('\n')
 const bytes=new Uint8Array(n*21)
 for(let i=0;i<n;i++){
   const off=i*24,b=i*21
   bytes.set(records.subarray(off,off+15),b)
   bytes[b+15]=points[i].hits
   bytes[b+16]=records[off+15]
   bytes.set(records.subarray(off+20,off+24),b+17)
 }
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([header,bytes],{type:'application/octet-stream'}))
 link.href=url;link.download='st-'+name+'.ply'
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
