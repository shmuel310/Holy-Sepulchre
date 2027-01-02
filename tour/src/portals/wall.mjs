import register from '../../bake/portals/wall.json' with {type:'json'}
export {register as wall}
const {plane,bounds,views,baseline}=register
const [x0,y0,x1,y1]=bounds
const [xc,yc]=plane.origin
const [a,b,c]=plane.normalForm
// A common image size for registering photographs. The raster spacing is a
// display scale. Upsampling cannot resolve additional detail in a source.
export const width=812,height=790,step=400
export const active=s=>s.page==='detail'&&s.subject==='ladder'&&s.align
export const base=baseline
export const compareKeys=Object.keys(views).filter(k=>k!==baseline)
export const dimensions=[width,height]
export const toWall=([x,y])=>[(x-x0)*step,(y1-y)*step]
export function projectPixel(camera,u,v){
 const {R,centre,params}=camera
 const x=x0+u/step,y=y1-v/step,z=a*(x-xc)+b*(y-yc)+c
 const X=x-centre[0],Y=y-centre[1],Z=z-centre[2]
 const w=R[2][0]*X+R[2][1]*Y+R[2][2]*Z
 const i=(R[0][0]*X+R[0][1]*Y+R[0][2]*Z)/w
 const j=(R[1][0]*X+R[1][1]*Y+R[1][2]*Z)/w
 const factor=params[0]*(1+params[3]*(i*i+j*j))
 return [params[1]+factor*i,params[2]+factor*j]
}
// Resample one registered image directly from its native crop. Bilinear in
// the original pixels. This never changes any observations or mesh samples.
export function drawPlane(source,key,crop,canvas){
 const {camera}=views[key]
 const [x,y,w,h]=crop
 const raw=document.createElement('canvas')
 raw.width=w;raw.height=h
 const read=raw.getContext('2d',{willReadFrequently:true})
 read.drawImage(source,0,0)
 const data=read.getImageData(0,0,w,h).data
 raw.width=1
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 const img=ctx.createImageData(width,height),dst=img.data
 let j=0
 for(let v=0;v<height;v++)for(let u=0;u<width;u++){
   const [px,py]=projectPixel(camera,u+.5,v+.5)
   const sx=px-x-.5,sy=py-y-.5
   const r=Math.floor(sy),q=Math.floor(sx),t=sx-q,s=sy-r
   if(r<0||q<0||r+1>=h||q+1>=w)throw Error('Wall outside the photograph')
   let k=4*(w*r+q)
   for(let b=0;b<3;b++){
     const hi=(1-t)*data[k]+t*data[k+4]
     const lo=(1-t)*data[k+4*w]+t*data[k+4*w+4]
     dst[j++]=(1-s)*hi+s*lo
     k++
   }
   dst[j++]=255
 }
 ctx.putImageData(img,0,0)
 return canvas
}
export function liftShadows(src,canvas){
 const w=canvas.width=src.naturalWidth||src.width,h=canvas.height=src.naturalHeight||src.height
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(src,0,0)
 const image=ctx.getImageData(0,0,w,h)
 const map=Uint8ClampedArray.from({length:256},(_,v)=>255*Math.pow(v/255,.64))
 for(let j=0;j<image.data.length;j+=4)
    for(let b=0;b<3;b++)image.data[j+b]=map[image.data[j+b]]
 ctx.putImageData(image,0,0)
 return canvas
}
export function overlay(k){
 const {observation,fit,model}=views[k]
 return observation.map((xy,i)=>({
   observation:toWall(xy),fit:toWall(fit[i]),model:toWall(model[i])}))
}
