// Display-only floorplan masks. Decode just the current plane on demand.
const validate=value=>{if(!value)throw Error('Invalid cutaway diagram')}
export async function sectionsOf(bytes){
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 const data=new Uint8Array(await new Response(stream).arrayBuffer())
 const header=new DataView(data.buffer)
 validate(data.length>100000&&data.length<3000000&&header.getUint32(0)===0x43555431)
 const w=header.getUint16(4,true),h=header.getUint16(6,true),offsets=[]
 validate(w===1520&&h===1448&&header.getUint16(8,true)===71&&header.getUint16(10,true)===5)
 let start=12
 for(let i=0;i<71;i++){
   offsets.push(start)
   const end=start+h
   let cells=0
   for(let y=start;y<end;y++){
     validate(data[y]%2===0)
     cells+=data[y]
   }
   start=end+2*cells
   validate(start<=data.length)
 }
 validate(start===data.length)
 return (mm,plane)=>{
   const j=(mm-960)/5
   validate(Number.isInteger(j)&&j>=0&&j<71&&plane.length===w*h)
   const offset=offsets[j]
   let src=offset+h
   plane.fill(0)
   for(let y=0;y<h;y++){
     let last=-1
     for(let i=0;i<data[offset+y];i+=2){
       const a=data[src]|data[src+1]<<8,b=data[src+2]|data[src+3]<<8
       validate(a>last&&b>a&&b<=w)
       plane.fill(255,y*w+a,y*w+b)
       last=b
       src+=4
     }
   }
   return plane
 }
}

const {floor,abs,min,max}=Math
export const hatched=-2000000
export function hatch(view,pixels,depth,mask){
 const {w,h,rows:[u,v,d],center:[x,y,z],scale,height}=view
 if(d[1]<.025)return
 // Intersect the orthographic ray with Y = height. The retained mesh
 // below this plane can never obscure it when viewed from above.
 const u0=u[0]/scale,u2=u[2]/scale
 const inv=1/scale,dy=height-y,run=1/d[1]
 const tint=.95+.08*d[1],base=202*tint
 const inset=max(1,min(11,Math.round(880/scale)))
 for(let j=0;j<h;j++){
   const t=(h*.5-j)*inv
   const k=(dy-t*v[1])*run
   let a=x+t*v[0]+k*d[0]-w*.5*u0,b=z+t*v[2]+k*d[2]-w*.5*u2
   for(let i=j*w,end=i+w;i<end;i++,a+=u0,b+=u2){
     const r=floor((b+1.12)*1000),c=floor((a+.8)*1000)
     if(r<0||r>=1448||c<0||c>=1520)continue
     const id=r*1520+c
     if(!mask[id])continue
     const edge=c<inset||r<inset||c>=1520-inset||r>=1448-inset||
        !mask[id-inset]||!mask[id+inset]||!mask[id-inset*1520]||!mask[id+inset*1520]
     const stripe=(r+c)%22
     const hatch=max(0,1-abs(stripe-11)/max(2.1,1650/scale))
     const grain=((Math.imul(id,81217713)>>>25)-64)*.093
     const l=edge?122:base-33*hatch+grain
     const q=i*4
     pixels[q]=l+14;pixels[q+1]=l-15;pixels[q+2]=l-56;pixels[q+3]=255
     // No point on a synthetic section is real or selectable.
     depth[i]=hatched
   }
 }
}
