import {lengthwise,lanternAt} from './lengthwise.js'
import * as T from 'three'
import {shrineWest,shrineCut,lantern} from '../model/measures.mjs'
const {min,max,abs,cos,sin,sqrt,PI}=Math
const tau=2*PI
export {shrineCut}
// Generate a horizontal surface at exactly the selected height in metres.
// Construction primitives preserve wall thickness across changes in LOD.
export function cutTriangles(records,y,only,emit,cleared=false){
 let X=0,Z=0,C=1,S=0
 function tri(a,b,c,d,e,f){
   emit(X+a*C+b*S,Z+b*C-a*S,X+c*C+d*S,Z+d*C-c*S,X+e*C+f*S,Z+f*C-e*S)
 }
 const rect=(l,r,d)=>{tri(l,d,r,d,r,-d);tri(l,d,r,-d,l,-d)}
 function ring(inner,outer,n,start,span){
   let a=sin(start),b=cos(start)
   for(let i=1;i<=n;i++){
     let t=start+span*i/n,c=sin(t),d=cos(t)
     tri(a*inner,b*inner,a*outer,b*outer,c*outer,d*outer)
     if(inner>0)tri(a*inner,b*inner,c*outer,d*outer,c*inner,d*inner)
     a=c;b=d
   }
 }
 for(let i=0;i<records.length;i++){
   const r=records[i]
   if(cleared&&r[1]===2||y<r[4]||y>=r[6]||only&&r[0]!==2||y<-.5&&r[0]!==1)continue
   X=r[3];Z=r[5];C=r[7];S=r[8]
   let t=y-r[4],a=r[9],b=r[10],c=r[11],d=r[12]
   switch(r[2]){
    case 0:rect(-a,a,b);break
    case 1:ring(0,a+(b-a)*t/(r[6]-r[4]),c,d,tau);break
    case 2:{
      // Match the elliptical, semicircular or pointed opening in arch.mjs.
      let inner=b<0?sqrt(max(0,a*a-t*t/(1+2*b))):max(0,sqrt(max(0,(1+b)**2*a*a-t*t))-b*a)
      if(inner>.0001){rect(-a,-inner,c);rect(inner,a,c)}
      else rect(-a,a,c)
      break
    }
    case 3:ring(a,b,c,d,r[13]);break
    case 4:{
     const R=a*sqrt(max(0,1-(t/(r[6]-r[4]))**2))
     const s=b*sqrt(max(0,1-(max(0,t-c)/d)**2))
     ring(min(s,R),R,r[13],r[14],r[15]);break
    }
    case 8:{
      // Taller compound curve above the paired columns in the transept.
      let left=0,right=1
      if(t<b){
        for(let step=0;step<14;step++){
           const x=(left+right)*.5
           if(t<b*sqrt(1-x*x)*(1-c*x))left=x
           else right=x
        }
      }
      const inside=left*a
      if(inside<.0002)rect(-a,a,d)
      else {rect(-a,-inside,d);rect(inside,a,d)}
      break
    }
    case 7:{
      // Eastern semi-dome. Follow the curved ridge and the five oval
      // apertures. Splayed openings have a smaller angle on the outer face.
      let radius=a*sqrt(max(0,1-(t/c)**2))
      let theta=Math.asin(min(1,t/c))
      let w0=r[17]*sqrt(max(0,1-((theta-r[15])/r[16])**2))
      let w1=r[20]*sqrt(max(0,1-((y-r[18])/r[19])**2))
      const step=PI/9
      for(let j=0;j<9;j++){
        let mid=(j+.5)*step
        for(let sign of [-1,1]){
          let int0=mid+(j%2?0:w0)*sign,ext0=mid+(j%2?0:w1)*sign
          let angle=mid+sign*step*.5
          const inside=radius
          for(let k=0;k<4;k++){
            let outer=b
            let e=ext0+(angle-ext0)*(k+.5)*.25
            if(t>d){
              let fall=d+.311*cos(e)**2,peak=fall+r[13]*sin(e)**7
              if(t>peak)continue
            }
            let I=int0+(angle-int0)*k*.25,O=ext0+(angle-ext0)*k*.25
            let A=I+(angle-int0)*.25,B=O+(angle-ext0)*.25
            tri(sin(I)*inside,cos(I)*inside,sin(O)*outer,cos(O)*outer,sin(B)*outer,cos(B)*outer)
            if(inside>.0001)tri(sin(I)*inside,cos(I)*inside,sin(A)*inside,cos(A)*inside,sin(B)*outer,cos(B)*outer)
          }
        }
      }
      break
    }
    case 6:{
     // Circular arc unfolded at its inner radius. The reveal expands
     // proportionally as it passes through the cylindrical wall.
     let f=sqrt(max(0,1-(t/r[13])**2)),w=d*(1-f)
     if(w>0){
      let n=max(1,Math.ceil(w*r[14]/(2*d)))
      ring(a,b,n,c-d,w)
      ring(a,b,n,c+d-w,w)
     }
     break
    }
    case 5:{
     for(let j=10+a*2;j<r.length;j+=3){
       let p=10+2*Math.round(r[j]),q=10+2*Math.round(r[j+1]),k=10+2*Math.round(r[j+2])
       tri(r[p],r[p+1],r[q],r[q+1],r[k],r[k+1])
     }
    }
   }
 }
 const collar=lanternAt(y)
 if(collar){
   X=lantern[0]-shrineWest;Z=lantern[1];C=1;S=0
   ring(collar[1],collar[0],72,0,tau)
 }
 let cut=shrineCut(y)
 if(cut){
   const vs=pts=>pts.map(([x,z])=>new T.Vector2(x-shrineWest,z))
   let outline=vs(cut[0]),holes=cut[1].map(vs)
   const faces=T.ShapeUtils.triangulateShape(outline,holes)
   let points=[outline,...holes].flat()
   for(let [a,b,c] of faces)emit(points[a].x,points[a].y,points[b].x,points[b].y,points[c].x,points[c].y)
 }
}
export function createCuts(scene,sections){
 if(!sections?.length)return null
 const shrine=sections.filter(r=>r[0]===2)
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{vertical:{value:0}},
   vertexShader:`varying vec2 planeCoord; uniform float vertical;
    void main(){ planeCoord=mix(position.xz,position.xy,vertical); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
   fragmentShader:`varying vec2 planeCoord;
    void main(){
     float t=(planeCoord.x+planeCoord.y*.79)*8.;
     float aa=max(.0001,fwidth(t));
     float hatch=1.-smoothstep(.04-aa*.5,.058+aa*.5,abs(fract(t)-.5));
     hatch=mix(hatch,.09,smoothstep(.35,1.23,aa));
     vec3 c=vec3(.371,.265,.20)+hatch*vec3(.207,.173,.126);
     gl_FragColor=vec4(c,1.);
    }`})
 const geometry=new T.BufferGeometry()
 const mesh=new T.Mesh(geometry,material)
 mesh.frustumCulled=false
 mesh.renderOrder=-10
 mesh.name='Cut stone'
 mesh.visible=false
 scene.add(mesh)
 let last=100,cross=200,empty=false,solo=false,data=new Float32Array(49152),count=0,attr
 function write(a,b,c,d,e,f){
   if(count+9>data.length){let q=new Float32Array(data.length*2);q.set(data);data=q}
   data[count++]=a;data[count++]=last;data[count++]=b
   data[count++]=c;data[count++]=last;data[count++]=d
   data[count++]=e;data[count++]=last;data[count++]=f
 }
 function update(y,only=false,cleared=false,z=200){
   mesh.visible=y<100
   if(!mesh.visible)return null
   if(y!==last||solo!==only||empty!==cleared||z!==cross){
     count=0;last=y;solo=only
     empty=cleared;cross=z
     material.uniforms.vertical.value=z<100?1:0
     if(z<100){
       lengthwise(shrine,z,empty,write)
       for(let i=1;i<count;i+=3){data[i]=data[i+1];data[i+1]=z}
     }else cutTriangles(only?shrine:sections,y,solo,write,cleared)
     if(data!==attr?.array){
       if(attr)geometry.dispose()
       attr=new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage)
       geometry.setAttribute('position',attr)
     }
     geometry.setDrawRange(0,count/3)
     attr.clearUpdateRanges()
     attr.addUpdateRange(0,count);attr.needsUpdate=true
   }
   return data.subarray(0,count)
 }
 return {mesh,update}
}
