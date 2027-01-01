// Fixed order keeps each camera independent. Whole ranges can be views
// over a mapped offline file. Never transfer ownership of the input.
const check=(v,m='Incomplete doorway packet')=>{if(!v)throw Error(m)}
export const dataDirectory='data/doorway/'
function split(bytes,code,count){
 const at=4*(count+1)
 check(bytes?.byteLength>=at&&bytes.byteLength<=6000000)
 const header=new DataView(bytes.buffer,bytes.byteOffset,at)
 check(header.getUint32(0)===code,'Wrong doorway packet')
 const parts=[]
 let p=at
 for(let i=1;i<=count;i++){
   const n=header.getUint32(4*i,true)
   check(n>10&&p+n<=bytes.length)
   parts.push(bytes.subarray(p,p+n))
   p+=n
 }
 check(p===bytes.length)
 return parts
}
export const textures=['marble','bronzed','metal','surface/angelDoor','trumpets','benchStone','grain','benchTrim','eastLip','komnenos']
export function detailPacket(bytes){
 const [head,geometry,support,wasm,worker,sections]=split(bytes,0x444f5232,6) // DOR2
 const info=JSON.parse(new TextDecoder().decode(head))
 check(info.bytes===geometry.length&&info.maps.join('|')===textures.join('|')&&
    wasm[0]===0&&wasm[1]===97&&wasm[2]===115&&wasm[3]===109&&worker[0]===31&&worker[1]===139)
 return {info,geometry,support,wasm,worker,sections}
}
export function photoPacket(bytes){
 const [photo,surface,light]=split(bytes,0x43414d31,3) // CAM1
 check(photo[0]===255&&photo[1]===216&&photo[2]===255&&
    new DataView(light.buffer,light.byteOffset,light.length).getUint32(0)===0x52494646)
 return {photo,surface,light}
}
export async function workerSource(data){
 const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Blob([await new Response(stream).arrayBuffer()],{type:'text/javascript'})
}
