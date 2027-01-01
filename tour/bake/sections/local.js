const cache=new Map()
export function resource(path){
 const img=document.getElementById(path)
 if(!img)throw Error('Missing embedded drawing '+path)
 if(!cache.has(path))cache.set(path,URL.createObjectURL(new Blob([decode(img.textContent)],{type:'image/webp'})))
 return cache.get(path)
}
function decode(s){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s)
 const raw=atob(s),result=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)result[i]=raw.charCodeAt(i)
 return result
}
export async function bytes(path){
 const data=document.getElementById(path)
 if(!data)throw Error('Missing embedded section data')
 return decode(data.textContent)
}
