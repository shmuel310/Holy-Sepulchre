import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,cutRecord} from './geom.mjs'
import {chapelUV,chapelCameras} from './helenaPhotos.mjs'
import {rows,drumX as X,drumZ as Z,arches,xLines,zLines,xCrown,zCrown} from './helenaFrame.mjs'
const course='carving',fill='oldcut',render='limeplaster'
// Starting from the interior face of the arch to the south. The
// crossing is just off square and the heights of its crowns differ.
const {inner:start,outer:end,top,H}=arches
const toHall=(j,[x,y,z])=>plus([X,0,Z],[[x,y,z],[z,y,-x],[-x,y,-z],[-z,y,x]][j])
export const centralEdge=(j,t,z=start[j],w=0)=>{
  const plus=start[(j+1)%4],minus=start[(j+3)%4],r=(plus+minus)*.5,x=(plus-minus)*.5
  const q=((top[j]-H)**2/r/r-1)*.5
  let [u,h]=arc(r+w,q,t)
  return [x+u,H+h,z]
}
function radial(y){
  // Approximate upper haunch by a cubic through radial observations.
  let t=(y-H)/(7.613-H),s=1-t
  return 3.424*s**3+3*3.564*t*s*s+3*2.487*t*t*s+2.394*t**3
}
function triangle(j,s,t){
   let [x,h,z]=centralEdge(j,s)
   let y=mix(h,7.613,t),q=x*x+z*z,r=sqrt(q)
   let f=radial(y)+(r-radial(h))*(1-t)**1.25
   // Share the diagonal exactly at the spring of adjacent arches.
   return [x*(f/r),y,z*(f/r)]
}
function normal(p,s,t,inverse=false){
 let e=.0001
 let a=minus(p(min(1,s+e),t),p(max(0,s-e),t))
 let b=minus(p(s,min(1,t+e)),p(s,max(0,t-e)))
 return inverse?unit(crossP(b,a)):unit(crossP(a,b))
}
const sites=['hapse','hlight','lionh','hdome']
const tone=[1.512,.839,.886,1.099]
function mapField(j,p){
   let m=sites[j],c=chapelCameras[m]
   let [u,v]=chapelUV(m,p)
   let x=u*1280,y=c.h*(1-v)
   if(j===0){
     let x0=722+.284*(y-539)
     x=max(x,x0)
     if(y>653)x=max(x,758+.687*(y-654))
     y=min(918,y)
     x=min(x,975+.18*max(0,y-627)+.09*max(0,569-y))
   }
   if(j===1){
      x=min(x,1123+.086*max(0,y-902))
      y=min(1374,y)
      if(y>982)x=max(x,742+.473*(y-987))
   }
   if(j===2){
      x=max(x,161-(max(0,y-941)*.139)-.00021*(y-930)**2)
      y=min(1258,y)
      if(x<174&&y>1178)y=min(y,1180+max(0,x-154)*1.78)
      x=min(x,491+.21*max(0,896-y))
   }
   if(j===3){
      // The shadow behind the book is the limit of the plate.
      if(x>969)x=969+28*(1-Math.exp((969-x)/28))
      let fade=clamp((856-x)/57)
      if(x<834)x=834-31*(1-Math.exp((x-834)/31))
      let Y=661-.36*max(0,x-966)+.13*max(0,x-910)
      if(y>Y-17)y=Y-17+17*(1-Math.exp((Y-17-y)/18))
      if(y>614){
         let L=838+min(39,(y-614)*1.216)
         x=max(x,L+max(0,x-L)*.83)
      }
      if(fade>0){
         let p=mix(819,796,fade)
         let v=mix(586,616,.41*fade+.59*clamp((y-583)/54))
         let q=fade*clamp((614-y)/25)
         x=mix(x,p,q)
         y=mix(y,v,q)
      }
   }
   return [clamp(x/1280,.001,.999),clamp(1-y/c.h,.001,.999)]
}
// Small lobe under each cardinal point, above the keystone of each
// arch. A cross on a pale roundel surrounded by the vine pattern.
function cartouche(i){
   const curve=(s,t)=>triangle(i,.397+.206*s,t)
   let gain=.899
   tint(gain,()=>grid('lionh',26,13,(s,t)=>{
      let [x,y,z]=curve(s,t)
      // Use the clear half of the roundel on both sides of its vertical.
      let f=abs(s*2-1),u=630.65+f*mix(108,157,t)
      let v=mix(1041+f*f*32,948-24*f*f,t)
      return [[x,y,z],normal(curve,s,t),u/1280,1-v/1917]
   }))
}
function pendentive(j,k){
   const i=(j+k*3)%4
   const curve=(s,t)=>triangle(j,k?1-s*.397:s*.397,t)
   function cusp(s){
      let lim=[5.316,4.916,5.31,6.209][i]+[.001,.002,.159,.327][i]*s*s
      return max(0,lim-curve(s,0)[1])/max(.01,7.613-curve(s,0)[1])
   }
   const p=(s,t)=>curve(s,mix(cusp(s),1,t))
   tint(tone[i],()=>grid(sites[i],24,19,(s,t)=>{
     let v=p(s,t),h=toHall(j,v)
     return [v,normal(curve,s,mix(cusp(s),1,t),k),...mapField(i,h)]
   },!!k))
   const under=(s,t)=>curve(s,t*cusp(s))
   // Repeated lower red feather motif from the unobstructed north
   // field. The chandelier obscures part of the southwest figure.
   tint([.546,.713,.611,.714][i],()=>grid('hlight',24,15,(s,t)=>{
     let v=under(s,t),h=toHall(j,v)
     let f=clamp((v[1]-H)/([5.339,4.931,5.39,6.412][i]-H))
     let w=(1+s*.034)*(k?-1:1)*abs(s)**1.66/pow([.364,.271,.414,.82][i],1.66)
     let x,y
     if(i===3){
       const dx=-(h[0]+h[2]+.041)*114,dy=(5.748-v[1])*115
       x=1109+.851*dx+.291*dy
       y=1164-.267*dx+.889*dy
       x=min(x,1143+.079*max(0,y-1027)+.087*max(0,y-1212))
       y=min(y,1376)
       y=max(y,min(1159-12*clamp((x-1033)/43),1148-(x-1091)*1.269))
       x=max(x,min(1180,971+1.083*(y-1148)-.0015*max(0,y-1180)**2))
     }else{
       y=mix(1374,1248,f)-w*18
       x=1147+.261*(y-1248)+w*23
       if(w<0)x=max(1139+.57*(y-1287),x)
     }
     return [v,normal(curve,s,t*cusp(s),k),x/1280,1-y/1917]
   },!!k))
}
function archFrame(j){
  const inner=start[j],outer=end[j],d=outer-inner
  // Transverse joints are staggered. Individual blocks also carry
  // slightly different weathering in the reveal of each arch.
  const n=28
  for(let i=0;i<n;i++){
    let p=centralEdge(j,i/n),q=centralEdge(j,(i+1)/n)
    let a=[p[0],p[1],outer],b=[q[0],q[1],outer]
    quad('dressing',p,a,b,q,.29)
    let r=rand(.006,.011)
    const pt=(s,t)=>centralEdge(j,mix((i+.004)/n,(i+.998)/n,s),mix(inner-.004,outer+.009,t),-r)
    uv(rand(),rand(),()=>tint(rand(.857,1.01),()=>grid(course,4,4,(s,t)=>{
      let v=pt(s,t)
      return [v,normal(pt,s,t,true),s*.292,t*d]
    },true)))
    let u=pt(0,0),v=pt(1,0)
    quad('deepOchre',p,q,v,u,.196)
    quad('grout',a,pt(0,1),pt(1,1),b,.296)
    quad('oldcut',p,pt(0,0),pt(0,1),a,.293)
    quad('oldcut',q,b,pt(1,1),pt(1,0),.293)
  }
  let r=(start[(j+1)%4]+start[(j+3)%4])/2
  let x=start[(j+1)%4]-r
  cutRecord(2,x,H,(inner+outer)/2,7.658-H,r,.5*(((top[j]-H)/r)**2-1),d/2)
  // The spandrel toward the aisle meets the side vault.
  grid('rubblebed',40,7,(s,t)=>{
    let [x,y,z]=centralEdge(j,1-s,outer)
    return [[x,mix(y,7.718,t),z],[0,0,1],x,mix(y,7.718,t)]
  })
  for(let k=0;k<2;k++)pendentive(j,k)
  cartouche(j)
}
export function crossingArches(){
 withSeed(5880,()=>{
   for(let row of rows)for(let [x,z,r,n,h] of row){
     box('dressing',x,(h+H)/2,z,1.052,H-h+.015,1.044)
   }
   ring(X,0,Z,0,4,archFrame)
 })
}

// The outer transverse arches occupy the full width of the aisles.
// Each is backed by a pointed opening and articulated on three faces.
function transverse(r,d,Y){
  let q=.5*(((Y-H)/r)**2-1),D=d/2
  archWall('dressing',0,H,0,2*r,7.74-H,d,r,0,q,32,'BT')
  const pt=(t,e,z)=>{
     const [x,h]=arc(r+e,q,t)
     return [x,h+H,z]
  }
  let n=20
  for(let i=0;i<n;i++){
     let A=(i+.009)/n,B=(i+.99)/n,b=rand(.007,.013),w=rand(.242,.273)
     uv(rand(),rand(),()=>tint(rand(.798,1.021),()=>{
       let c=rand()>.181?'carving':'aspen'
       grid(c,3,4,(s,t)=>{
         let a=mix(A,B,s)
         let [,h,x,y]=arc(r,q,a)
         return [pt(a,-b,mix(-D-.012,D+.012,t)),[-x,-y,0],s*.342,t*d]
       },true)
       for(let f of [-1,1]){
         let z=f*(D+.012)
         grid(c,3,2,(s,t)=>[pt(mix(A,B,s),mix(-b,w,t),z),[0,0,f],s*.335,t*w],f>0)
         quad('grout',pt(A,w,z),pt(B,w,z),pt(B,w,z-.014*f),pt(A,w,z-.014*f))
       }
       quad(fill,pt(A,-b,-D),pt(A,-b,D),pt(A,w,D),pt(A,w,-D))
       quad(fill,pt(B,-b,D),pt(B,-b,-D),pt(B,w,-D),pt(B,w,D))
     }))
  }
}
// In each vault the face of each web and its diagonal spring from
// the same point. Raised ridges converge at a common crown. At the
// irregular junctions, webs are clipped by the masonry of the arch.
function web(a,b,c,d,edges,centre){
  const W=b-a,L=d-c
  for(let j=0;j<4;j++){
    let h=edges[j]-H,w=(j%2?L:W)*.5,r=(j%2?W:L)*.5
    let q=max(.055,((h/w)**2-1)*.5)
    let theta=Math.acos(q/(1+q))
    let diag=max(.016,((centre-H)**2/(w*w+r*r)-1)*.5)
    const normalised=(x,t,coef)=>sqrt(max(0,(1-x)*(1+x+coef*2)/(1+coef*2)))
    function pt(s,t){
      const f=abs(s*2-1),x=clamp((1+q)*cos((1-f)*theta)-q)
      let u=s<.5?-x:x,v=mix(1,x,t)
      let bound=normalised(x,0,q)*h,groin=normalised(x,0,diag)*(centre-H)
      // There is a very slight bow toward the middle of each side.
      let boost=t*(1.248-.248*t)
      return [w*u,H+mix(bound,groin,boost),v*r]
    }
    group((a+b)*.5,0,(c+d)*.5,j*PI/2,()=>{
      uv(.81*j,.519*j,()=>tint(rand(.947,1.036),()=>grid(render,38,9,(s,t)=>{
        const p=pt(s,t),n=normal(pt,s,t,true)
        if(hypot(...n)<.35)n.splice(0,3,...normal(pt,clamp(s,.0003,.9997),t,true))
        return [p,n,s*w*PI,p[2]]
      },true)))
    })
  }
}
export function crossVaults(){
  withSeed(872,()=>{
    let x=xLines,z=zLines
    for(let [i,k] of [[0,0],[4,1]]){
       for(let j of [1,3]){
          let X=(x[i]+x[i+1])/2,Z=(z[j]+z[j+1])/2
          group(X,0,Z,0,()=>transverse((x[i+1]-x[i])/2,z[j+1]-z[j],xCrown[k]))
          X=(x[j]+x[j+1])/2;Z=(z[i]+z[i+1])/2
          group(X,0,Z,PI/2,()=>transverse((z[i+1]-z[i])/2,x[j+1]-x[j],zCrown[k]))
       }
    }
    for(let i of [0,2,4])for(let j of [0,2,4]){
       if(i===2&&j===2)continue
       let through=i===2||j===2
       let X=i===2?7.112:xCrown[+(i>0)]+.376
       let Z=j===2?7.146:zCrown[+(j>0)]+.411
       const tops=[j===4?X+.036:X,i===4?Z+.017:Z,j===0?X+.074:X,i===0?Z+.064:Z]
       const e=.021
       web(x[i]-e,x[i+1]+e,z[j]-e,z[j+1]+e,tops,through?7.227:7.056)
    }
    // Each square at the spring is formed from several courses.
    for(let i of [1,3])for(let j of [1,3]){
       block('dressing',x[i],x[i+1],H-.047,7.725,z[j],z[j+1],'BT')
       let y=H,k=0
       while(y<7.658){
         const h=rand(.283,.461)
         let X=(x[i]+x[i+1])*.5,Z=(z[j]+z[j+1])*.5,w=x[i+1]-x[i],d=z[j+1]-z[j]
         let f=rand(.006,.016)
         uv(rand(),rand(),()=>tint(rand(.76,.994),()=>{
           box(k<3?'carving':'dressed',X,y+h/2,Z,w+2*f,h-.006,d+f*1.984,'',.346)
         }))
         y+=h;k++
       }
    }
    // The fill over the webs is disjoint from the open drum.
    for(let j=0;j<4;j++)group(X,0,Z,j*PI*.5,()=>{
       // Keep the solid extrados clear of the measured basin in the paving above.
       block('rough',-7.226,7.223,7.735,8.016-j*.004,2.431,7.218)
    })
  })
}

