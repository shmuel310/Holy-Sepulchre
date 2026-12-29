import {emulated} from './graphics.js'
// Equirectangular projection for the model renders. Camera yaw
// increases toward +X, pitch increases toward +Y. Columns run west to east.
// A vertical line of sight is supported including both poles.
const {cos,sin,PI,atan2,sqrt,min,max,floor,round}=Math
const tau=PI*2
export const limit=(x,a,b)=>max(a,min(b,x))
export const rad=PI/180
export const principal=x=>x-tau*floor(x/tau+.5)
export function aim(from,to){
 const [dx,dy,dz]=to.map((v,i)=>v-from[i])
 return {yaw:atan2(dx,-dz),pitch:atan2(dy,sqrt(dx*dx+dz*dz))}
}
export function focal(w,h,scale){
 return scale*max(min(w,h)*.697,max(w,h)*.338)
}
export function frame(w,h,{yaw,pitch,scale}){
 const a=sin(yaw),b=cos(yaw),c=cos(pitch),d=sin(pitch)
 return {w,h,f:focal(w,h,scale),U:[b,0,a],V:[-a*d,c,b*d],W:[a*c,d,-b*c]}
}
// Where a measured or modelled detail falls on the screen.
export function locate({w,h,f,U,V,W},from,to){
 const [x,y,z]=to.map((v,i)=>v-from[i])
 const dot=([a,b,c])=>a*x+b*y+c*z
 const d=dot(W)
 if(d<=.001)return null
 return [w*.5+f*dot(U)/d,h*.5-f*dot(V)/d]
}
function resolution(canvas,limit){
 const w=max(1,canvas.clientWidth),h=max(1,canvas.clientHeight)
 const s=min(devicePixelRatio||1,sqrt(limit/(w*h)),8192/max(w,h))
 const W=round(s*w)||1,H=round(s*h)||1
 if(W!==canvas.width)canvas.width=W
 if(H!==canvas.height)canvas.height=H
 return [W,H]
}
const vertex=`#version 300 es
void main(){
  vec2 p=vec2(gl_VertexID<<1&2,gl_VertexID&2);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`
const fragment=`#version 300 es
precision highp float;
uniform sampler2D pano;
uniform mat3 basis;
uniform vec3 camera;
out vec4 color;
void main(){
 vec3 d=basis*vec3(gl_FragCoord.xy-camera.xy,camera.z);
 vec2 uv=vec2(.5+atan(d.x,-d.z)*.1591549430919,.5-atan(d.y,length(d.xz))*.3183098861838);
 // Compute derivatives across the wrap before filtering. The back of a
 // dome must remain in focus when the view crosses the 180 degree seam.
 vec2 a=dFdx(uv),b=dFdy(uv);
 a.x-=floor(a.x+.5);b.x-=floor(b.x+.5);
 color=textureGrad(pano,uv,a,b);
}`
function hardware(canvas,gl){
 const program=gl.createProgram()
 for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(kind)
   gl.shaderSource(shader,source);gl.compileShader(shader)
   gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Panorama shader unavailable')
 gl.useProgram(program)
 const camera=gl.getUniformLocation(program,'camera'),basis=gl.getUniformLocation(program,'basis')
 const map=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,map)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 const ext=gl.getExtension('EXT_texture_filter_anisotropic')
 if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
 return {
  set(img){
   if(img.naturalWidth>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('Texture size')
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
   gl.generateMipmap(gl.TEXTURE_2D)
   if(gl.getError()!==gl.NO_ERROR)throw Error('Texture upload')
  },
  draw(state){
   const [w,h]=resolution(canvas,8294400),{f,U,V,W}=frame(w,h,state)
   gl.viewport(0,0,w,h)
   gl.uniformMatrix3fv(basis,false,[...U,...V,...W])
   gl.uniform3f(camera,w*.5,h*.5,f)
   gl.drawArrays(gl.TRIANGLES,0,3)
  },
  release(){gl.deleteTexture(map);gl.deleteProgram(program)}
 }
}
// Bilinear sampling in two packed channels and one separate channel.
// ImageData is opaque RGBA, with the same channel order in both buffers.
const rb=0xff00ff,g=0xff00
const little=new Uint8Array(new Uint32Array([1]).buffer)[0]===1
function blend(a,b,t){
 return ((((a&rb)*(256-t)+(b&rb)*t)>>>8)&rb)|
        ((((a&g)*(256-t)+(b&g)*t)>>>8)&g)|0xff000000
}
// No WebGL dependency. Project short scanline spans with a shorter step
// near a pole, where longitude changes rapidly. At rest, interpolate
// texels in both directions. During movement, limit the pixel budget.
export function scan(dst,src,sw,sh,{w,h,f,U,V,W},quick){
 const k=sw/tau,ky=sh/PI,sx=.5-w*.5,sy=h*.5-.5
 for(let y=0,offset=0;y<h;y++){
   let x=0,dx=W[0]*f+V[0]*(sy-y)+U[0]*sx,dy=W[1]*f+V[1]*(sy-y)
   let dz=W[2]*f+V[2]*(sy-y)+U[2]*sx,r=sqrt(dx*dx+dz*dz)
   let u=sw*.5-.5+atan2(dx,-dz)*k,v=sh*.5-.5-atan2(dy,r)*ky
   while(x<w){
     const step=min(w-x,quick?16:10,max(1,floor(r*(quick?.046:.022))))
     dx+=U[0]*step;dz+=U[2]*step;r=sqrt(dx*dx+dz*dz)
     let nu=sw*.5-.5+atan2(dx,-dz)*k,nv=sh*.5-.5-atan2(dy,r)*ky
     if(nu-u>sw*.5)u+=sw
     if(u-nu>sw*.5)u-=sw
     const du=(nu-u)/step,dv=(nv-v)/step
     for(let i=0;i<step;i++,u+=du,v+=dv){
       let pos=u
       if(pos<0)pos+=sw
       else if(pos>=sw)pos-=sw
       if(quick){
         const iu=(pos+.5)|0,iv=max(0,min(sh-1,(v+.5)|0))
         dst[offset++]=src[iv*sw+(iu===sw?0:iu)]
       }else{
         const py=max(0,min(sh-1,v)),l=pos|0,t=py|0
         const a=t*sw+l,b=a+(l===sw-1?1-sw:1),c=t===sh-1?0:sw
         const hmix=((pos-l)*256)|0,vmix=((py-t)*256)|0
         const p=blend(src[a],src[b],hmix),q=blend(src[a+c],src[b+c],hmix)
         dst[offset++]=blend(p,q,vmix)
       }
     }
     x+=step;u=nu;v=nv
   }
 }
}
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false})
 let src,sw,sh,buffer,dst
 return {
  set(img){
   sw=img.naturalWidth;sh=img.naturalHeight
   // Read in strips to avoid a second persistent full-size drawing surface.
   const tile=document.createElement('canvas')
   const width=min(2048,sw)
   tile.width=width;tile.height=min(256,sh)
   const read=tile.getContext('2d',{alpha:false,willReadFrequently:true})
   if(!src||src.length!==sw*sh)src=new Uint32Array(sw*sh)
   for(let y=0;y<sh;y+=tile.height)for(let x=0;x<sw;x+=width){
     const a=min(sw-x,width),b=min(sh-y,tile.height)
     read.drawImage(img,x,y,a,b,0,0,a,b)
     const row=new Uint32Array(read.getImageData(0,0,a,b).data.buffer)
     for(let j=0;j<b;j++)src.set(row.subarray(j*a,j*a+a),(y+j)*sw+x)
   }
   tile.width=tile.height=1
  },
  draw(state,moving){
   const quick=moving||!little
   const [w,h]=resolution(canvas,moving?281600:3542400)
   if(!buffer||buffer.width!==w||buffer.height!==h){
     buffer=ctx.createImageData(w,h)
     dst=new Uint32Array(buffer.data.buffer)
   }
   scan(dst,src,sw,sh,frame(w,h,state),quick)
   ctx.putImageData(buffer,0,0)
  },
  release(){src=buffer=dst=null}
 }
}
// The caller attaches pointer events to the frame so a lost GPU can be
// replaced with a CPU canvas without losing the controls or the camera.
export function screen(holder,lost){
 let canvas=holder.querySelector('canvas'),backend,gl,closed=false
 const drop=()=>{
   backend?.release()
   backend=null
   if(gl){
     canvas.removeEventListener('webglcontextlost',lose)
     gl.getExtension('WEBGL_lose_context')?.loseContext()
     gl=null
     const clone=canvas.cloneNode(false)
     canvas.replaceWith(clone)
     canvas=clone
   }
 }
 function lose(e){
   e.preventDefault()
   if(!closed){drop();backend=software(canvas);lost()}
 }
 try{
   if(!/portable|stills/.test(location.search)||location.search.includes('dual'))gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
   const info=gl?.getExtension('WEBGL_debug_renderer_info')
   if(info&&emulated(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))&&!location.search.includes('dual'))drop()
   if(gl){
    backend=hardware(canvas,gl)
    canvas.addEventListener('webglcontextlost',lose)
   }
 }catch{drop()}
 backend??=software(canvas)
 return {
   set(img){
     try{backend.set(img)}catch(e){
       if(!gl)throw e
       drop();backend=software(canvas);backend.set(img)
     }
     holder.dataset.backend=gl?'gpu':'cpu'
   },
   draw(state,moving){backend.draw(state,moving)},
   dispose(){closed=true;drop();canvas.width=canvas.height=1}
 }
}
