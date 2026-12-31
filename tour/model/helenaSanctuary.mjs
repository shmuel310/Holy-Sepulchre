import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cutRing,cutDome,withSeed} from './geom.mjs'
import {painting,bed} from './helenaWalls.mjs'
import {altarAxis,littleAxis} from './helenaFrame.mjs'
import {projectArt,patera} from './ornament.mjs'
const chalk='carving',seam='bedjoint',ash='chisel',old='shellstone',rock='rubblebed'
const level=.279,front=6.632
const layout=[
 // axis, straight return, clear radius, springing, rise of inside conch
 [altarAxis,1.853,2.042,3.852,2.618],
 [littleAxis,1.632,1.432,3.854,2.123]
]
// Alternate lengths of the ashlar courses in the conch and the half drum.
function innerWall(r,H,Y,depth,small){
 const a=PI*.5,w=r+.425
 // Leave the narrow strip at the end open to the lit grille.
 const cut=small?0:.118
 tube(seam,0,level-.178,-depth,r,r,H-level+.226,46,'',a+cut,PI-cut,true)
 tube(rock,0,-.247,-depth,w,w,8.429,41,'',a+cut,PI-cut)
 cutRing(0,-.254,-depth,H+.254,r,w,40,a+cut,PI-cut)
 cutDome(0,H,-depth,w,8.143-H,r,0,Y,40,a,PI)
 disk(rock,0,8.145,-depth,w+.004,42,true,0,a,PI)
 disk(small?'sienna':'crema',0,level,-depth,r+.008,32,true,0,a,PI)
 // Give each slab a shallow setback around the edges and a varied width.
 let y=level,top=H-.11
 function color(cb){
   let m=pick([old,'mutedstone','coquina','tufa',old])
   uv(rand(),rand(),()=>tint(rand(.876,1.024),()=>cb(m)))
 }
 while(y<top-.014){
   let h=min(rand(.239,.413),top-y)
   if(y+h>top-.17)h=top-y
   let start=a+cut
   while(start<a+PI-.004){
     let end=start+rand(.429,.814)/r
     if(end>a+PI-.231/r)end=a+PI
     const R=r-rand(.018,.049)
     color(m=>grid(m,6,4,(s,t)=>{
       let A=mix(start,end,s),u=sin(A),v=cos(A),d=min(1,s*6,t*4,(1-s)*6,(1-t)*4)
       let rad=mix(r+.002,R,d**.317)
       return [[rad*u,mix(y,y+h,t),-depth+rad*v],[-u,0,-v],A*r,y+t*h]
     },true))
     start=end
   }
   y+=h
 }
 profile(chalk,0,H,-depth,[[-.123,r],[-.087,r-.08],[.013,r-.107],[.045,r-.014],[.067,r+.033]],38,a,PI,true)
 const pt=(t,b,R)=>[sin(t)*cos(b)*R,H+sin(b)*R*Y/r,-depth+cos(t)*cos(b)*R]
 const norm=(t,b)=>unit([-sin(t)*cos(b),-sin(b)*r/Y,-cos(t)*cos(b)])
 grid(seam,44,22,(s,t)=>[pt(a+PI*s,PI*.5*t,r),norm(a+PI*s,PI*.5*t),s*r*PI,t*Y],true)
 let rows=small?8:12
 for(let j=0;j<rows;j++){
    const count=max(2,Math.round(PI*r*cos(PI*(j+.5)/(2*rows))/.576))
    const p=i=>i===0?0:i===count?1:(i+(j%2)*.415)/count
    for(let i=0;i<count;i++){
       const R=r-rand(.02,.037)
       color(m=>grid(m,7,4,(s,t)=>{
         let b=(j+t)*PI*.5/rows,A=a+PI*mix(p(i),p(i+1),s)
         const near=min(s,t,1-s,1-t)
         let d=near===0?r-.002:R
         return [pt(A,b,d),norm(A,b),A*R*cos(b),b*Y]
       },true))
    }
 }
}
function apse(small){
 const [x,d,r,h,y]=layout[+small]
 group(x,0,0,0,()=>{
    innerWall(r,h,y,d,small)
    // A deeper barrel vault joins the curved apse to the separate arch.
    const q=.5*((y/r)**2-1)
    archWall(seam,0,h,-d/2,2*r,8.189-h,d+.018,r,0,q,40,'B')
    const bands=small?4:5
    for(let j=0;j<bands;j++){
       let v=(j+.5)*d/bands
       const n=(small?14:18)+(j%2?2:0)
       for(let k=0;k<n;k++){
          let A=(k+.006)/n,B=(k+.994)/n,R=rand(r-.057,r-.039)
          let m=pick([old,'coquina',ash,'mutedstone'])
          uv(rand(),rand(),()=>tint(rand(.911,1.037),()=>grid(m,6,4,(s,t)=>{
             let g=mix(A,B,s),e=min(s,1-s,t,1-t)
             let [X,Y,U,V]=arc(e===0?R+.007:R,q,g)
             return [[X,h+Y,-v+(t-.5)*(d/bands-.0014)],[-U,-V,0],s*(B-A)*r*PI,t*d/bands]
          },true)))
       }
    }
    // Small light at the southern edge of the apse.
    for(let f of [-1,1]){
       if(!small&&f===1)continue
       block(rock,min(f*r,f*(r+.317)),max(f*r,f*(r+.317)),.049,h,-d-.289,-.009,'BT')
       group(f*(r+.029),0,-d*.5,-f*PI*.5,()=>{
           bed(-d*.5,d*.5,h,-.021,level)
           box(chalk,0,h-.073,.04,d+.048,.103,.129)

       })
    }
    // The front archivolt is set against a slightly higher vault.
    archBand(old,0,h,.038,r-.03,.267,.231,q,34)
    for(let k=0;k<20;k++){
      let a=(k+.008)/20,b=(k+.99)/20
      uv(rand(),rand(),()=>tint(rand(.812,1.028),()=>archBand(pick([chalk,old,'coquina']),0,h,.052,r-rand(.047,.068),.276,.264,q,2,a,b,'TK')))
    }
    for(let f of [-1,1]){
      let X=f*(r+.096)
      box('shellstone',X,2.147,.005,.309,3.441,.284,'TB')
      let y=level
      while(y<h-.209){
        let v=min(h-.208,y+rand(.331,.617))
        uv(rand(),rand(),()=>tint(rand(.913,1.017),()=>box(pick([old,ash,'coquina']),X,(v+y)/2,.041,.333,v-y-.004,.289,'BT')))
        y=v
      }
      box(chalk,X,h-.197,.042,.366,.072,.319)
      box('tufa',X,h-.126,.053,.412,.096,.332)
      box(chalk,X,h-.04,.046,.512,.087,.42)
    }
 })
}
function lampside(s){
  group(s===1?2.557:-2.591,0,.919,0,()=>{
    const m='polished',g='crownGold'
    profile(m,0,0,0,[[0,.244],[.037,.243],[.076,.228],[.146,.175],[.24,.106],[.261,.071],[.272,.091],[.299,.094],[.348,.055],[1.759,.039],[1.784,.073],[1.815,.079],[1.857,.134],[1.926,.171],[1.941,.154]],16)
    for(let j=0;j<9;j++){
       let y=.327+.155*j
       profile(g,0,y,0,[[0,.042],[.019,.074],[.059,.085],[.077,.08],[.093,.051]],10)
       cyl(m,0,y+.112,0,.059,.021,10,'BT')
    }
    for(let h of [1.888,1.943])cyl('brass',0,h,0,.187,.021,17,'T')
    tube('bronze',0,1.957,0,.013,.007,.123,6)
  })
}
function eastWall(){
  // The central platform projects past the masonry jambs. The
  // shallower step at the smaller sanctuary is recessed.
  block('ivory',-2.498,2.45,-.126,level-.03,-1.983,1.107,'B')
  block('white',-2.51,2.463,level-.036,level,-1.91,1.119,'B')
  block('sugar',-6.702,-3.629,-.077,level,-1.657,.309,'B')
  for(let [x,z] of [[-7.33,-6.558],[-3.722,-1.989],[2.062,3.572]]){
      if(x<0)block(rock,x,z,-.179,8.168,-2.098,-.022,'B')
      else {
         block(rock,x,z,-.179,8.168,-.777,-.022,'B')
         block(rock,x,z,3.513,8.168,-2.036,-.64,'B')
      }
      bed(x,z,3.895,-.039)
      box('shellstone',(x+z)/2,3.909,-.196,z-x,.149,.592)
  }
  // Match the two smaller dark pictures to the individual wall faces.
  painting(-2.929,2.665,.061,.721,1.858,'sidealtar',[[73,508],[251,542],[228,822],[39,875]],2.023)
  painting(2.964,2.674,.072,.762,1.877,'htwo',[[801,131],[880,128],[881,352],[800,354]],1.15)
  box('dressing',2.976,3.806,.085,1.026,.128,.329)
  painting(2.962,4.133,.064,.64,.344,'habside',[[994,76],[1071,76],[1065,114],[992,116]],1.084)
  // The southern bay leads down into the natural cavity. Its jambs
  // enclose the lower vault. On the north side, the battered retaining
  // wall under the parapet continues below the left springing.
  archWall(rock,4.507,-.166,-.403,2.56,8.201,.855,.857,2.915,.089,28,'B')
  // Leave the dressed face and rolled edges in front of this backing.
  block(rock,5.413,5.787,-3.69,-.165,-.828,.025,'B')
  archBand('dressed',4.507,2.749,.021,.854,.079,.134,.089,28)
  block(rock,5.759,7.164,-.54,8.032,-1.78,.018,'B')
  for(let [a,b] of [[3.489,3.651],[5.364,6.775]]){
      bed(a,b,2.774,.02,-.154)
      block('dressed',a,b,2.642,7.915,-.652,.047)
  }
  block('limeplaster',3.516,6.661,3.841,8.181,-1.384,.031)
  for(let f of [-1,1])box(rock,4.723+1.416*f,5.789,-.206,.305,3.973,.418)
  // The photograph of the crosses is a separate texture from the
  // courses, set on the right jamb of the arch.
  projectArt('stairDetail',5.949,1.786,.092,1.181,1.897,[[814,491],[1087,496],[1101,977],[821,948]],1.173)
  group(4.622,0,.101,0,()=>{
     const r=1.048,y=3.896,v=5.126,q=.11,top=v+archRise(r,q)
     const pt=(x,Y)=>[[x,Y,0],[0,0,1],.5+.48*x/r,.046+.894*(Y-y)/(top-y)]
     tint(1.282,()=>{
       grid('stairSaint',22,12,(s,t)=>pt((2*s-1)*r,mix(y,v,t)))
       grid('stairSaint',32,14,(s,t)=>{
         const [x,h]=arc(r,q,1-s)
         return pt(x,v+t*h)
       })
     })
     frame('charcoal',0,y,-.019,r,v-y,.068,.137,q,32)
     frame('bronzeshade',0,y,.027,r-.014,v-y,.022,.047,q,32)
     box('blackiron',0,y-.031,-.043,r*2+.109,.076,.169)
     box('bronzeshade',0,y,.016,r*2+.14,.021,.067)
  })
  for(let f of [-1,1])lampside(f)
}
export function sanctuaries(){
 withSeed(18712,()=>group(front,0,0,-PI*.5,()=>{
    eastWall()
    apse(false)
    apse(true)
    lamp(.014,4.95,-.278,2.49,1.511,[1,.773,.457])
    lamp(littleAxis,3.829,.59,2.26,1.157,[1,.827,.639])
    lamp(-3.576,.489,.264,.796,.38,[1,.815,.613])
 }))
}
