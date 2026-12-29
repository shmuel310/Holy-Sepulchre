import sources from './mapSizes.json' with {type:'json'}

// Set aside more samples for the surfaces seen up close along the tour.
// On a phone, keep the same 512-pixel ceiling as other nearby surfaces.
const highlights=new Set([
  'southface','carvedarch','doorLeaf','courtyardface','anoint','golGate','golIconClose',
  'rotundaRose','rayleaf','ntDoor','appBronze','crosscut','tesserae','hdome','hapse',
  'inscribed','gatepainting','angelDoor','tombCrown','anastasisFace','silverIcon','benchTrim'
])
export function allocation(key,mobile,primary){
 const [w,h]=sources[key]||[512,512]
 const important=highlights.has(key.slice(key.lastIndexOf('/')+1))
 const max=primary&&!mobile&&important?1024:512
 const s=Math.min(1,max*1.12/Math.max(w,h))
 const axis=n=>Math.max(6,Math.min(10,Math.round(Math.log2(n*s))))
 const x=axis(w),y=axis(h)
 return [Math.max(x,y-3),Math.max(y,x-3)]
}

export function mipSize(x,y){
 let length=0
 while(x>=2&&y>=2){length+=4<<(x+y);x--;y--}
 return length
}
