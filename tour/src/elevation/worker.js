import {service} from './service.mjs'
const dispatch=service()
self.onmessage=async({data:{serial,message}})=>{
 try{
   const response=await dispatch(message)
   self.postMessage({serial,response},response?.outputs?.map(frame=>frame.data.buffer)||[])
 }catch(e){self.postMessage({serial,error:e?.message||'Cannot open this view'})}
}
