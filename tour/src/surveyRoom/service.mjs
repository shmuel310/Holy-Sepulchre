// The same service handles both a dedicated Worker and the local fallback.
// Only RGBA data leave the renderer. A pick uses the exact frame on screen.
import {renderer} from './renderer.mjs'
import {meta,release,unpack,sampleData,digest,methods} from './geometry.mjs'
const expectedPrefix='b771f3aee278340d6ec62b18828169c05b5834d0b406a915264410d0ccfa77dd'
async function check(bytes,hash){
 if(globalThis.crypto?.subtle&&await digest(bytes)!==hash)throw Error('This file belongs to a different model revision')
}
export function service(){
 let r,current=[],sequence
 const loaded=new Set()
 async function dispatch(message){
   switch(message.type){
     case 'create':{
       r=await renderer(message.binary)
       return true
     }
     case 'mesh':{
       const {base,chapel,mask}=message
       // Prefix streams are copied from the full church on startup.
       await check(base,expectedPrefix)
       await check(chapel,release.digests['zones/chapel.bin'])
       const flags=await unpack(mask)
       await check(flags,release.mask)
       await r.mesh(base,await unpack(chapel),flags)
       return true
     }
     case 'texture':{
       const {key,w,h,data}=message
       r.map(key,{w,h,data})
       return true
     }
     case 'scan':{
       const {pack,k,part}=message
       const item=meta[k][part]
       if(pack.length!==item.bytes)throw Error('Incomplete scan')
       await check(pack,item.sha256)
       r.scan(sampleData(await unpack(pack),k,part))
       loaded.add(k+'/'+part)
       return item.bytes
     }
     case 'draw':{
       const {view,w,h,layers,options,id}=message
       const outputs=[]
       if(!options.draft){
         current=[]
         sequence=id
       }
       for(const layer of layers){
         const {data,...frame}=r.draw(view,w,h,layer,options)
         if(!options.draft)current.push(frame)
         outputs.push({data,layer,samples:frame.samples||0})
       }
       return {outputs,id}
     }
     case 'pick':{
       const {layer,x,y,radius,id}=message
       const f=current.find(frame=>frame.layer===layer)
       if(id!==sequence||!f)return {stale:true}
       return {selected:r.pick(f,x,y,radius)}
     }
     case 'nearest':{
       const probe=r.restore(message.token)
       if(!probe||probe.kind==='model')throw Error('Select a recorded point')
       return r.closest(probe)
     }
     case 'restore':{
       return message.tokens.map(t=>r.restore(t))
     }
     case 'profiles':{
       const {mm,i,k}=message
       const views=methods.map(key=>loaded.has(key+'/rest')&&loaded.has(key+'/preview')?
         release.columns.map((_,j)=>{
           const item=r.profile.read(j,mm,key)
           const endpoints=d=>[d.first,d.last].map(p=>r.resolve(p.id,p.xyz))
           const {segments,dots,...stats}=item
           const eastWest=endpoints(item.eastWest),northSouth=endpoints(item.northSouth)
           const outline=segments.map(({a,b})=>[a[0],a[2],b[0],b[2]])
           return {...stats,eastWest,northSouth,...(j===i?{dots,outline}:{})}
         }):null)
       return {mm,i,k,views}
     }
     case 'usage':return r.bytes()
     default:throw Error('Unknown chapel request')
   }
 }
 return dispatch
}
