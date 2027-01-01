import {service} from './service.mjs'
const dispatch=service()
self.onmessage=async e=>{
 const {serial,message}=e.data
 try{
   const response=await dispatch(message)
   const buffers=response?.outputs?.map(o=>o.data.buffer)||[]
   self.postMessage({serial,response},buffers)
 }catch(error){
   self.postMessage({serial,error:error?.message||'Chapel study unavailable'})
 }
}
