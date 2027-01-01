import {painter} from './metal.mjs'
let tool
self.onmessage=async({data:{serial,message:m}})=>{
 try{
   let response
   switch(m.type){
    case 'open':
      tool=await painter(m.program,m.image,m.simple)
      response=true
      break
    case 'render':response=tool.render(m);break
    case 'pick':response=tool.pick(m);break
    default:throw Error('Unrecognised decorative study')
   }
   self.postMessage({serial,response},response?.data?[response.data.buffer]:[])
 }catch(e){
   self.postMessage({serial,error:e?.message||'Could not open the metalwork'})
 }
}
