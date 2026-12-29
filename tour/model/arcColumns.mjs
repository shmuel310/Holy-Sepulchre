import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRecord,mat} from './geom.mjs'
import {readFileSync} from 'node:fs'
import {carving} from './crossSupports.mjs'
// Arches of the Virgin. Harvey I, IV and figs. 4 & 15, Coüasnon
// pp. 43–44 and plate XXVIII. X estimates across the Plate I fold
// also use the two D750 views from the transept (arcBA.py).
mat('ntPalmette',0xfff1e6,'arcAcanthus',1,{art:true,stone:true,variation:.891})
mat('ntMottled',0x90817a,'burn',2.353,{metal:.089,variation:.817,matte:.523})
mat('ntDark',0x978474,'smut',2.847,{metal:.048,variation:.674,matte:.413})
mat('ntLight',0xc4ae92,'grain',2.887,{variation:.684,matte:.638})
mat('ntBand',0xdac7b4,'smut',.569,{matte:.586,variation:.619})
mat('ntWell',0x756756,'smut',1.631,{matte:.748})
mat('ntSkin',0x9b836e,'burn',2.217,{matte:.693,variation:.742})
mat('ntFlags',0xab9e8e,'grain',1.741,{metal:.059,variation:.584,matte:.477,stone:true})
mat('ntBlock',0xae9883,'grain',1.855,{variation:.762})
mat('ntGrout',0x8e7c6d,'smut',1.04,{glow:.041,variation:.64})
mat('ntGrey',0xfff9f6,'ntGrey',1,{art:true,stone:true,metal:.076,glow:.018})
mat('ntBreccia',0xfffafa,'ntBreccia',1,{art:true,stone:true,metal:.081,glow:.018})
mat('ntLimestone',0xfffafa,'ntLimestone',1,{art:true})
// UV cylinders projected separately for the three faces. See
// arcStone.py for the radial projections and inferred backs.
function monolith(m,y,top,R,r,A){
 let h=top-y,cols=48
 grid(m,cols,19,(s,t)=>{
   let a=A+(s-.5)*tau,rad=R+(r-R)*t+.0024*sin(PI*t)
   let dx=sin(a),dz=cos(a)
   return [[rad*dx,y+h*t,rad*dz],unit([dx,(R-r)/h,dz]),.001+.998*s,.001+.998*t]
 })
 cutRecord(1,0,y,0,h,R,r,cols,A-PI)
 disk('ntDark',0,y,0,R,cols,false)
 disk('ntDark',0,top,0,r,cols,true)
}
export const northPiers={
 west:[15.725,-13.782],westSpur:[16.918,-13.986],
 westBack:[17.052,-14.714],square:[19.386,-14.877],
 acanthus:[21.582,-14.108],basket:[carved.x,carved.z],
 east:[24.745,-15.423],eastBack:[26.834,-15.592],
 eastSpur:[26.465,-14.349],large:[27.786,-14.477],
 short:[30.497,-15.745]
}
const dressed='ntLight',black='ntMottled'
function plinth(y,r,m='ntDark',withStep=false){
 let w=r*2.78,l=withStep?y-.216:y-.163
 box(m,0,l*.5,0,w,l,w,'B',.37)
 box(withStep?'ntLight':m,0,l+.035,0,w+.018,.069,w+.022)
 let k=withStep?.147:.094
 profile(m,0,l+.069,0,[[0,r*1.384],[k*.263,r*1.39],[k*.449,r*1.328],[k*.518,r*1.134],[k*.708,r*1.107],[k*.86,r*1.16],[k*.975,r*1.159],[k,r]],32)
}
// Repeated quadrant. Stereo estimates furnish the larger-scale ridges,
// and colour and narrow grooves are blended from the same two views.
// Angles proceed clockwise from the front of the bell toward the east.
// Edges and gaps in the stereo estimates use the fitted curved surface.
const raw=readFileSync(new URL('arcBell.bin',import.meta.url))
const bell=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2)
const W=84,H=120
function palmette(spring,y,rich=true){
 const ht=spring-y,edge=(s,j)=>{
    let i=s<0?-s:s>W?W*2-s:s
    let k=clamp(j,0,H)
    let r=bell[i+(W+1)*k]/24000,A=s*(PI*.5/W)
    return [r*sin(A),ht*.866*(j/H),r*cos(A)]
 }
 group(0,y,0,0,()=>{
   for(let i=0;i<4;i++)group(0,0,0,PI*.5*i,()=>{
     let n=rich?1:3
     grid('ntPalmette',W/n,H/n,(s,t,I,J)=>{
       let a=i%2?W-I*n:I*n,h=J*n
       const pt=edge(a,h)
       const d1=minus(edge(a+1,h),edge(a-1,h)),d2=minus(edge(a,h+1),edge(a,h-1))
       let N=unit(crossP(d1,d2))
       N=unit(plus(mul(N,.552),mul(unit([pt[0],-.135,pt[2]]),.448)))
       if(i%2){
         ;[N[0],N[2]]=[N[2],N[0]]
         ;[pt[0],pt[2]]=[pt[2],pt[0]]
       }
       return [pt,N,.001+.998*a/W,.001+.998*t]
     })
   })
   cutRecord(1,0,.001,0,ht*.872,.399,.592,24,0)
   const l=ht*.861
   box('ntLight',0,l-.008,0,1.089,.039,1.089)
   box('ntBand',0,l+.009,0,1.14,.029,1.14)
   for(let j=0;j<4;j++)group(0,l+.017,0,j*PI/2,()=>{
      const A=(.905-.861)*ht
      quad('ntLight',[-.531,0,.531],[.531,0,.531],[.577,A,.577],[-.577,A,.577])
   })
   box('ntBand',0,ht*.914,0,1.168,.024,1.168)
   box('ntLight',0,ht*.943,0,1.126,ht*.061,1.126)
   box('ntSkin',0,ht*.971,0,1.202,.034,1.201)
   box('ntLight',0,ht*.986,0,1.194,ht*.033,1.19)
 })
}
function crusaderShaft(x,z,rich){
 group(x,0,z,.019,()=>{
   let r=.407
   plinth(.587,r,'ntLight',true)
   monolith('ntLimestone',.587,4.788,r,r-.002,.5)
   palmette(6.156,4.782,rich)
 })
}
// The Byzantine capital is a woven cage. The strips alternately pass
// above and below the opposed family, with returns at both boundaries.
// The upper four corners curl into small volutes below the impost.
function weave(x,z,y,secondary=false){
 group(x,y,z,.103,()=>{
   const h=.312
   const mat='ntBand',n=32,interval=tau/n,N=secondary?20:40
   const r=t=>.302+.080*sin(1.713*t)-.017*t*t*t+.007*t
   const B=(A,t)=>[r(t)*sin(A),h*t,r(t)*cos(A)]
   grid('ntWell',48,10,(s,t)=>{
     const a=s*tau
     return [[(r(t)-.017)*sin(a),h*t,(r(t)-.017)*cos(a)],unit([sin(a),-.4*cos(t*1.712),cos(a)]),s*2,t*h]
   })
   cutRecord(1,0,.001,0,h,.291,.369,32,0)
   // 32 diagonals in each family, carrying the nested fillets.
   const waves=3
   for(let i=0;i<n;i++)for(let sign of [1,-1]){
     let k=secondary?4:8
     const flute=secondary?[0,.003,.006,.003,0]:[0,.006,.007,.001,.008,.003,.008,.006,0]
     grid(mat,k,N,(s,t,j)=>{
        const a=(i+sign*(waves*t)+(s-.5)*.505)*interval
        const under=sign*.0064*cos(2*PI*waves*t)
        const v=flute[j]+under-.006*abs(2*s-1)**4
        const L=r(t)+v
        let normal=unit([sin(a),-.428*cos(1.713*t)+.134*t,cos(a)])
        let rot=sign*1.58*cos(2*PI*waves*t)
        const b=(s-.5)*.6-.31*sin(s*4*PI)
        normal=unit(plus(normal,mul([cos(a),-sign*.643,-sin(a)],b)))
        return [[L*sin(a),h*t,L*cos(a)],normal,s*.037,t*.39]
     })
   }
   for(let t of [0,1]){
      let Y=h*t,J=r(t)
      profile(mat,0,Y,0,[[-.019,J-.011],[-.011,J+.007],[.001,J+.018],[.014,J+.009],[.024,J-.009]],40)
   }
   for(let i=0;i<32;i++){
     let q=(i+.5)*interval
     grid(mat,secondary?6:12,4,(s,t)=>{
       let A=q+(s-.5)*interval*1.06,R=.381+.004*cos(t*4*PI)
       let Y=h-.032+.043*sin(s*PI)+.015*t
       return [[R*sin(A),Y,R*cos(A)],unit([sin(A),-.268+sin(t*2*PI)*.36,cos(A)]),s*.067,t*.024]
     })
   }
   // Scalloped square cap above lattice
   let E=h+.008
   grid('ntLight',48,7,(s,t)=>{
     let a=tau*s,dx=sin(a),dz=cos(a)
     let rad=mix(.367,.403/max(abs(dx),abs(dz)),t**.941)
     return [[dx*rad,E+t*.209,dz*rad],unit([dx,-.455,dz]),s*2.441,t*.25]
   })
   box('ntLight',0,h+.208,0,.825,.033,.825,'B')
   ring(0,0,0,0,4,()=>{
     for(let s of [-1,1]){
       // Small folded fan under a stone scroll
       grid('ntBand',12,5,(p,t)=>{
          let x=(t*.084+.298)+(p-.5)*(.136+.053*t)
          let z=.235+.161*t+.012*sin(p*7*PI)
          const n=sin(p*7*PI)
          return [[s*x,E+.194*t,z],unit([s*(.207+n),-.552,1]),p*.201,t*.251]
       },s<0)
       let cx=.366*s,cy=E+.159
       const a=t=>t*PI*2.07-.486
       grid('ntLight',6,16,(p,t)=>{
         let A=a(t),w=.063-.052*t+.0134*cos(p*PI)
         return [[cx+sin(A)*w*s,cy+cos(A)*w,.416+.0113*sin(p*PI)],unit([sin(A)*s,cos(A),sin(p*PI)*2]),p*.062,t*.244]
       },s<0)
     }
     for(let j=-2;j<=2;j++){
       let k=.065*j,e=E+.054+.011*(2-abs(j))
       ellipsoid(mat,j*.069,e,.386,.048,.062,.032,7,4)
       rod('ntLight',[k*.313,E+.014,.389],[k*1.12,E+.183-abs(j)*.015,.415],.014,5,.026)
     }
     sphere('ntBand',0,E+.153,.402,.046,8,6)
   })
 })
}
import {basket as carved} from './observations.mjs'
function shaft(kind,x,z){
 let h=kind===0?carved.top:kind===2?4.376:4.421
 let y=kind===0?carved.base:kind===2?.595:.602
 let R=kind===2?.278:carved.r,r=kind===0?.272:.277
 let M=kind===2?'ntDark':'ntMottled'
 group(x,0,z,.092,()=>{
   plinth(y,R,M)
   if(kind===1){
    monolith('ntGrey',y,h-.292,R,r,.15)
    profile('ntDark',0,h-.364,0,[[0,r],[.011,r+.018],[.024,r+.025],[.052,r+.028],[.071,r+.009],[.084,r],[.105,r+.005],[.357,r]],32)
    cyl(M,0,h-.104,0,r,.11,32,'')
    profile('ntDark',0,h,0,[[-.016,r],[.032,r+.013],[.061,.333],[.083,.335],[.094,.318],[.123,.341],[.141,.342],[.154,.325],[.193,.381],[.213,.394],[.29,.391],[.344,.399],[.403,.399],[.508,.334]],32)
    box('ntWell',0,h+.517,0,.651,.074,.677)
    box('ntLight',0,h+.589,0,.622,.073,.641)
    return
   }
   if(kind===0)monolith('ntBreccia',y,h,R,r,.58)
   else tube(M,0,y,0,R,r,h-y,36,'BT',0,tau,false,.273)
   profile('ntDark',0,h,0,[[-.003,r],[.007,r+.012],[.028,r+.017],[.042,r+.016],[.051,r+.006],[.061,r],[.118,r+.018],[.124,r+.028],[.135,r+.021]],36)
   group(0,0,0,.238,()=>box('ntWell',0,h-.119,r+.001,.028,.036,.009,'K'))
   weave(0,0,h+.132,kind!==0)
 })
}
export function archesSupports(){
 const {acanthus,basket,east,westBack,short,eastSpur}=northPiers
 crusaderShaft(...acanthus,true)
 shaft(0,...basket);shaft(1,...east)
 shaft(2,...westBack);shaft(2,...short)
}
