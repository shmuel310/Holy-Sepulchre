import * as T from 'three'
// The two credited photographs seen by the original tour use different
// projections. Convert them to the equirectangular convention for ThreeRT
// (direction angle measured from +X toward +Z, first row is the zenith).
const {min,max,floor,PI,sqrt,sin,cos,pow}=Math
const clamp=x=>min(1,max(0,x))
const ramp=x=>{x=clamp(x);return x*x*(3-2*x)}
const mix=(a,b,t)=>a+(b-a)*t
async function source(asset,name){
 const image=await createImageBitmap(new Blob([await asset('data/'+name+'.webp')],{type:'image/webp'}))
 const w=image.width,h=image.height
 const s=new OffscreenCanvas(w,h),g=s.getContext('2d',{willReadFrequently:true})
 g.drawImage(image,0,0)
 const bytes=g.getImageData(0,0,w,h).data
 s.width=s.height=1;image.close()
 return {w,h,bytes}
}
export async function environment(asset,scene,spec,style,side=2048){
 if(spec.cut<100||!spec.context||spec.walk&&spec.eye[2]<17.5&&spec.region!==13)return
 const [sky,ridge]=await Promise.all([source(asset,'sky'),source(asset,'ridge')])
 const w=side,h=w/2
 const data=new Uint8ClampedArray(w*h*4)
 const warm=style==='evening',night=style==='lamps'
 const near=spec.walk||spec.eye[1]<18
 const deck=sqrt((spec.eye[0]-11)**2+(spec.eye[2]-7)**2)
 const height=max(-.077,min(.616,(spec.eye[1]-37)*.00241))
 const mid=[.713,.823,.901],high=[.296,.497,.762]
 const blue=[.814,.839,.866],haze=[1,.876,.719],sunset=[1.21,.872,.665]
 const lift=[.08,.069,.022],factor=[.947*1.058,1.03*1.05,1.084*1.042]
 const scale=[1.062,1.016,.957],bias=[.026,.016,.013]
 const east=new Float32Array(w),south=new Float32Array(w)
 const skyX=new Uint32Array(w),ridgeX=new Uint32Array(w)
 for(let x=0;x<w;x++){
  let u=(x+.5)/w
  const t=(u-.5)*2*PI
  east[x]=cos(t);south[x]=sin(t)
  skyX[x]=floor(((u+.965)%1)*sky.w)
  ridgeX[x]=floor(((u+.25)%1)*ridge.w)
 }
 for(let y=0;y<h;y++){
  let theta=(.5-(y+.5)/h)*PI,b=sin(theta),radial=cos(theta)
  const elevation=(b/max(.07,radial)+height+.047)*1.123
  const a=ramp((elevation+.344)/.109)*(1-ramp((elevation-.117)/.075))
  const bottom=clamp((-b-.15)*2.2)
  const wt=(.362+.251*(1-ramp((elevation+.194)/.25)))*a
  const blend=ramp((b+.021)/.128),k=sqrt(max(0,b))
  const v=theta+.412*pow(1-max(0,b),1.61)
  const sy=min(sky.h-1,max(0,floor((.5-v/PI)*sky.h)))*sky.w
  const ry=min(ridge.h-1,max(0,floor((1-(.345+elevation)/.551)*ridge.h)))*ridge.w
  for(let x=0;x<w;x++){
    const A=4*(ridgeX[x]+ry),B=4*(skyX[x]+sy),dst=4*(x+y*w)
    const sunny=clamp(-.5*east[x]*radial+.12)
    const west=max(0,(-.86*east[x]+.39*south[x])*radial+.23*b)
    const t=clamp(.219+west*west*west)
    const light=.28*ridge.bytes[A]+.61*ridge.bytes[A+1]+.11*ridge.bytes[A+2]
    for(let q=0;q<3;q++){
      const L=mix(light,ridge.bytes[A+q],.908)/255*scale[q]+bias[q]
      const r=mix(mix(blue[q],haze[q],t),L,wt)
      const cloud=sky.bytes[B+q]/255*factor[q]+sunny*lift[q]
      const c=mix(cloud,mix(mid[q],high[q],k),.389)
      let col=mix(mix(r,.235,bottom),c,blend)
      if(night)col*=.21+.087*q
      if(warm)col*=mix(sunset[q],.76,k*.76)
      data[dst+q]=col*255
    }
    data[dst+3]=255
  }
 }
 const map=new T.DataTexture(new Uint8Array(data.buffer),w,h)
 map.mapping=T.EquirectangularReflectionMapping
 map.colorSpace=T.SRGBColorSpace;map.flipY=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.wrapS=T.RepeatWrapping;map.generateMipmaps=true;map.needsUpdate=true
 scene.environment=scene.background=map
 scene.environmentIntensity=scene.backgroundIntensity=night?.52:warm?.69:.87
 const tint=night?0x303b50:warm?0xc99879:0xdad4c9
 const start=near?47:max(60,deck*.92)
 scene.fog=new T.Fog(tint,start,start+(near?470:512))
}
