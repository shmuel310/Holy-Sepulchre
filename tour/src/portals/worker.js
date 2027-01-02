import {service} from './service.mjs'
const dispatch=service()
self.onmessage=async({data:{serial,message}})=>{
 try{
   const response=await dispatch(message)
   self.postMessage({serial,response},response?.data?[response.data.buffer]:[])
 }catch(e){self.postMessage({serial,error:e?.message||'The elevation could not be read'})}
}
