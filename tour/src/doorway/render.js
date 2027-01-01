// One outstanding draw. The UI discards obsolete frames after a resize
// or gesture. The colour and pick buffers always come from the same draw.
import {createMarble} from './marble.mjs'
let api
self.onmessage=async({data})=>{
 try{
   if(data.open){
     const {maps,...model}=data.open
     api=await createMarble({...model,image:k=>maps[k]})
     self.postMessage({ready:true})
   }else{
     const pixels=api.draw(data.view).slice(),depth=api.depth().slice()
     self.postMessage({pixels,depth},[pixels.buffer,depth.buffer])
   }
 }catch(error){
   self.postMessage({error:error.message||'The drawing could not be made'})
 }
}
