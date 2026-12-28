import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {CalvaryArc} from './crossPhotos.mjs'
// UV coordinates in the original 1280px-wide study set. Geometry is
// independent of photographic exposure, scaling and the cropped WebP atlas.
// The medallions are visually continuous through the curving soffits.
export const drumModule=PI/8
const m='drumicon',o='ivory'
const imgSize=[1280,855]
const image=(u,v)=>[u/imgSize[0],1-v/imgSize[1]]
export function picture(rect,x,y,z,w,h,curve=0,g=1.246){
 let [a,b,c,d]=rect
 tint(g,()=>grid(m,max(6,ceil(w*7)),max(4,ceil(h*7)),(s,t)=>{
   const u=2*s-1
   const p=[x+w*(s-.5),y+(t-.5)*h,z-curve*(1-u*u)]
   return [p,unit([-4*curve*u/w,0,1]),...image(mix(a,c,s),mix(d,b,t))]
 }))
}
function detailColumn(x,y,z,H,j=0){
 const r=j===0?.111:.091,k=.359
 // Reversed fluting on adjacent shafts, acanthus leaves under a
 // shallow angle volute at each corner.
 let mat=j===0?'ivory':j===1?'column':j===2?'cipollino':'pearl'
 box('palechalk',x,y+.083,z,r*2.71,.166,r*2.57)
 profile(o,x,y,z,[[.158,r*1.23],[.232,r*1.315],[.277,r*.994]],10)
 if(!j)grid(mat,24,21,(s,t)=>{
    let a=(s+t*.463)*tau,d=r*(1-.071*t+.021*cos(10*tau*s))
    let b=a+.196*sin(10*tau*s)
    return [[x+sin(a)*d,y+.271+t*(H-k-.271),z+cos(a)*d],[sin(b),0,cos(b)],s*r*tau,H*t]
 })
 else tube(mat,x,y+.266,z,r,.93*r,H-k-.258,9,'')
 let c=y+H-k
 profile(o,x,c,z,[[0,.929*r],[.029,r],[.049,r],[.111,r*1.118],[.194,r*1.324],[.236,r*1.357],[.259,r*1.539]],10)
 box('crema',x,c+.279,z,r*3.157,.071,r*2.953)
 box('white',x,c+.329,z,r*3.274,.056,r*3.014)
 ring(x,c,z,r,7,(i)=>{
    let a=[0,.038,0],b=[-.041,.127,.028],d=[.041,.127,.028]
    let u=[0,.197,.086]
    tri('white',a,d,u)
    tri('ivory',a,u,b)
    if(!j){
       rod('white',[0,.113,.049],u,.017,4)
       rod('white',u,[.018,.144,.118],.019,5)
    }
 })
}
function galleryShaft(i,r,y,height){
 // Pairs of inner and outer columns at each impost. The thinnest
 // members at the sides form the splayed window reveals.
 for(let f of [1,-1])detailColumn(.225*f,y,r+.289,height-.006,i%4===0&&f<0?3:f===1?1:2)
 detailColumn(.006,y,r+.09,height)
 box('dressed',0,y+height+.036,r+.199,.732,.087,.771)
 box('ivory',0,y+height+.08,r+.181,.757,.052,.806)
}
function drumParapet(r,y){
 // Little carved balustrade at the feet of the upper columns.
 profile(o,0,y,0,[[-.351,r-.083],[-.307,r-.116],[-.163,r-.092],[-.105,r-.066],[-.064,r+.013],[.019,r+.052],[.06,r+.081]],80,0,tau,true)
 for(let h of [-.313,-.137])tube('mist',0,y+h,0,r-.135,r-.124,.044,80,'',0,tau,true)
 ring(0,y,0,r+.101,32,(i)=>{
    group(0,0,0,PI,()=>{
      const L=r*Math.tan(PI/32)
      box('aspen',0,.099,.027,L*2,.238,.125)
      box('palechalk',0,.235,.063,L*2+.009,.078,.203)
      box('crema',L,.135,.06,.196,.299,.297)
      box('ivory',L,.305,.067,.232,.053,.304)
      box('slate',0,.095,.098,.481,.137,.033)
      for(let s of [-1,1]){
        // Small roundels set in pairs beneath the moulding.
        rod('ivory',[s*.089,.099,.102],[s*.089,.099,.153],.069,10,.069,true)
        rod('grille',[s*.089,.099,.148],[s*.089,.099,.161],.043,9,.046,true)
      }
    })
 })
}
// Build the interlocking upper ribbon as a single curved skin. Use three
// neighbouring bays measured from the Calvary picture. Repetition in bays
// hidden from that position is an interpretation, not an icon inventory.
function soffitFrieze(i,r,at,top,a,q){
  const R=r+.008,t0=25.661
  let ref=i%2?i%4===1?-1:1:i%4===2?-2:0
  const shape=(s,t)=>{
    let A=s*PI*.0625
    let x=R*sin(A),d=R*cos(A)
    let h=abs(x)<a?sqrt(max(0,(a*(1+q))**2-(abs(x)+a*q)**2)):0
    let y=mix(at+h,t0,t)
    // Switch reference at the arch crown, well clear of each portrait.
    let pt=CalvaryArc(x,y,d,ref===-2&&x<0?2:ref)
    return [[x,y,-d],unit([-x,0,d]),...pt]
  }
  // Separate panels outside the span preserve the vertical sides of each
  // reveal while keeping the circular frieze continuous across all bays.
  tint(1.21,()=>{
    for(let f of [-1,1]){
      let k=Math.asin(a/R)*16/PI
      grid(m,19,10,(s,t)=>shape(f*k*sin(PI*s*.5),t),f<0)
      grid(m,6,13,(s,t)=>shape(f*mix(k,1,s),t),f<0)
    }
  })
}
function blindNiche(i,y0,y1,r,a){
  // Alternate wings to the north and south with the two interlaced
  // rings. In both types the decoration follows the curved masonry,
  // continuing up into the hollow of the conch without an added plane.
  let spiral=i%4===2
  let j=spiral?-2:0,D=spiral?.618:.895,g=spiral?1.194:1.23
  const P=(A,B,h)=>{
    const x=a*sin(A)*cos(B),d=r+.101+(D-.101)*cos(A)*cos(B),y=h+a*sin(B)
    // Only the central part of the source is unobstructed. Approach it
    // gradually in the strips nearest the columns rather than copying stone.
    let u=x/a
    let rr=spiral?.818:.61, w=a*u*(.874-(.874-rr)*u*u)
    let sd=r+D-.106*u*u-.325*(1-cos(B))
    let low=spiral?22.693:22.587
    let Y=y1+.032+max(low-y1,y-y1)+(y<low?.057*sin(12*(low-y))**2:0)
    let [U,V]=CalvaryArc(w,Y,sd,j)
    let Z=1.-V
    // Cut off the toe of the photographed parapet and the candle brackets.
    return [[x,y,-d],unit([-sin(A)*cos(B)*D/a,-sin(B),cos(A)*cos(B)]),U,1-min(spiral?.678+.026*u:.733,Z)]
  }
  tint(g,()=>{
    grid(m,28,24,(s,t)=>P(PI*(s-.5),0,mix(y0-.05,y1,t)))
    grid(m,28,13,(s,t)=>P(PI*(s-.5),t*PI*.5,y1))
  })
  // Stone and gold reveal between the opening and the conch.
  for(let f of [-1,1])box('braid',f*(a+.01),.5*(y0+y1),-r-.119,.081,y1-y0,.335)
}

function interiorArch(i,base,r,at,top,ext){
  const glass=i%2===1
  const half=r*sin(drumModule*.5),reach=r*cos(drumModule*.5)
  const a=glass?.802:.758,q=.032
  let D=glass?.418:.289
  group(0,0,0,PI,()=>{
    // Set-back support behind the curved field of tesserae
    archWall('braid',0,base,-r-.275,half*2+.251,top-base,.314,a+.009,at-base,q,20,'BTKI')
    if(glass){
      let dz=(r+ext)*.5
      archWall('ivory',0,base,-dz-.129,2*a+.079,top-base,ext-r-.161,a-.031,at-base,.061,21,'BTKF')
      windowArch(0,base+.22,-ext+.012,1.583,at-base+.681,{q:.108,m:null,glass:'glazed',nx:4,n:20,gridMat:'rail'})
      block('lime',-.811,.811,base-.13,base+.225,-ext,-reach)
      lamp(0,at-.724,-r+.573,1.913,.789,[.861,.921,1])
    }else blindNiche(i,base,at,r,a)
    soffitFrieze(i,r,at,top,a,q)
    let ref=glass?-1:0
    tint(glass?.946:1.142,()=>grid('drumicon',28,6,(s,t)=>{
      let [x,y,u,v]=arc(a-.002,q,s)
      let d=sqrt(r*r-x*x)+mix(-.014,D,t)
      let p=[x,y+at,-d]
      let [U,V]=CalvaryArc(x,y+at,d,ref)
      return [p,[-u,-v,0],U,V]
    }))
    for(let [rad,w,mat] of [[a-.003,.025,'pearl'],[a+.018,.041,'wine'],[a+.059,.013,'braid']]){
      grid(mat,28,1,(s,t)=>{
        const [x,y]=arc(rad+w*t,q,s)
        return [[x,at+y,-sqrt(r*r-x*x)+.016],unit([-x,0,r]),3*s,w*t]
      },true)
    }
  })
}
function inscription(r,t){
 let y=25.695
 profile('ivory',0,y,0,[[-.079,r+.045],[-.044,r-.022],[-.021,r-.046],[.081,r-.05],[.136,r-.012],[.158,r+.054]],104,0,tau,true)
 tint(1.21,()=>grid('pantocrator',136,9,(s,v)=>{
   let a=s*tau,D=mix(r-.003,innerR,v)
   let p=[D*sin(a),mix(y+.094,t,v),D*cos(a)]
   return [p,[-sin(a),0,-cos(a)],...overhead(p)]
 },true))
}
export function mosaicDrum(base=21.586,top=26.523,r=5.276,at=24.527,ext=5.987){
  drumParapet(r,base)
  inscription(r,top)
  ring(0,0,0,0,16,i=>interiorArch(i,base,r,at,top,ext))
  ring(0,0,0,0,16,i=>galleryShaft(i,r,base,at-base-.092),drumModule*.5)
  // Moulded upper lip at the point of tangency of wall and vault.
  lamp(0,top-.124,0,45.521,4.298,[1,.911,.8])
}


import {innerR,innerY,rise,power,overhead} from './crossPhotos.mjs'
export function capChrist(){
  // Independent best-fit radius, rise and exponent. Project the wide original
  // back onto the fitted surface, including the first radial distortion term.
  tint(1.284,()=>grid('pantocrator',136,53,(s,t)=>{
    let a=tau*s,b=PI/2*t,c=cos(b)**(2/power),d=sin(b)**(2/power)
    let x=innerR*sin(a)*c,z=innerR*cos(a)*c,p=[x,innerY+rise*d,z]
    let rn=c**(power-1)/innerR
    let n=unit([-sin(a)*rn,-(d**(power-1))/rise,-cos(a)*rn])
    return [p,n,...overhead(p)]
  },true))
}

