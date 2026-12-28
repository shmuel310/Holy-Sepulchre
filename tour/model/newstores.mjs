import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {ringStations as core} from './ring.mjs'
import {cutRecord,cutRing} from './geom.mjs'
// The stone and timber partitions that close the bays of the western
// quadrants. The fronts are recessed behind the shafts. Each front meets
// its neighbour on a different radial line carried up from the plan.
function gate(h,r,lit){
 const m=lit?'vintage':'walnut'
 let s=h-r
 box('night',0,s*.5,0,2*r,s,.106)
 tympanum('night',0,s,.054,r,0,16)
 // Two door leaves, with shallow recessed panels, weathered kick strips
 // and arched heads. The half-round upper part is framed in fine fillets.
 box(m,0,s*.5,.061,2*r-.046,s-.038,.035)
 tympanum(m,0,s,.078,r-.021,0,21)
 for(let f of [-1,1]){
  const w=r-.044,x=f*(r*.5-.008)
  for(let [a,b] of [[.224,.954],[1.143,1.643],[1.787,s+.025]]){
    if(a>=b)continue
    let y=(a+b)/2,z=.105
    tint(.836,()=>box(m,x,y,z-.014,w-.136,b-a,.024,'K'))
    for(let i of [-1,1]){
      box('doorframe',x,y+i*(b-a)/2,z,w-.093,.027,.023,'K')
      box('doorframe',x+i*(w-.133)/2,y,z,.023,b-a-.003,.027,'K')
      box(m,x,y+i*((b-a)/2+.027),z,w-.073,.046,.029,'K')
      box(m,x+i*(w-.083)/2,y,z,.038,b-a+.043,.032,'K')
    }
  }
  box(m,f*(r-.044),s*.5,.087,.066,s-.034,.056,'K')
  box(m,f*.026,s*.5,.107,.046,s,.046,'K')
  box('bronze',x,.044,.115,w+.029,.057,.012)
  for(let j=0;j<4;j++){
   sphere('bronze',x+(j-1.5)*.107,.039,.126,.011,6,4)
   let y=.194+j*.568
   cyl('iron',f*(r-.037),y,.122,.012,.126,7)
  }
 }
 mould(m,0,s,.095,r-.108,0,.016,22)
 mould(m,0,s,.094,r-.139,0,.009,22)
 box('doorframe',0,s+.184,.109,.059,.485,.027,'K')
 box('lead',-.38,1.025,.134,.075,.156,.029)
 rod('bronze',[-.391,1.065,.138],[-.391,1.065,.192],.022,8)
 rod('iron',[-.392,1.06,.192],[-.281,1.06,.192],.014,8,.017,true)
 cyl('bronze',-.374,.952,.156,.014,.045,7)
 if(lit){
    box('opal',0,.015,.063,2*r-.063,.006,.022)
    for(let f of [-1,1])box('opal',f*(r-.017),s*.5,.079,.003,s*.931,.01)
    lamp(-.45,s+.11,.665,1.183,.409,[.639,.741,1])
 }
}
function storage(i){
 let a=core[i].a,b=core[i+1].a,c=(a+b)*.5,w=(b-a)*.5
 const lit=i===4||i===10
 let R=11.884+.047*cos(i*3.412),S=R+.597
 const width=2*Math.tan(w)*R+.064
 let r=i===11?.617:.539,step=i<8?.096:.111,h=2.818
 group(0,0,0,c,()=>group(0,0,R,PI,()=>{
   let top=5.721,axis=2.513
   let z=-(S-R)*.5
   const mid=3.259,sill=mid+.032,sr=.159,slit=.613
   archWall('basilica',0,step,z,width,mid-step,S-R,r,h-r,0,21,'TB')
   box('smoke',0,.087,-.069,r*2+.174,.093,.374)
   archWall('basilica',0,mid,z,width,top-mid,S-R,sr,slit,0,11,'B')
   frame('ligature',0,step,-.017,r,h-r,.093,.055,0,20)
   group(0,step,-.233,0,()=>gate(h,r,lit))
   block('pitch',-.187,.184,sill-.028,sill+slit,-.529,-.501,'')
   windowArch(0,sill,-.494,sr*2,slit+sr-.016,{nx:0,q:0,m:'lead',trim:.018,glass:lit?'opal':'night'})
   if(lit){
     lamp(0,sill+.294,.041,.911,.246,[.719,.799,1])
     halo(0,sill+.293,.009,.221,[.724,.809,.982],.144)
   }
   // Witness arch a few centimetres proud of the infill.
   let radius=width*.463
   for(let j=0;j<19;j++)tint(rand(.949,1.062),()=>uv(rand(),rand(),()=>{
     archBand('basilica',0,axis,-.016,radius,.243,.085,0,2,j/19,(j+1)/19,'K')
   }))
   for(let j=.209;j<axis;j+=.443){
    if(j+.388>axis)break
    for(let f of [-1,1])box('basilica',f*(radius+.125),j+.211,.014,.242,.442,.024)
   }
   box('basilica',0,5.321,.022,width,.032,.049)
   box('basilica',0,top-.224,.014,width+.021,.049,.042)
   box('ivory',0,(step-.017)/2,.171,width,(step-.017),.922)
   plane('ligature',0,step,.176,width,.909,.361)
   // Fillets close against the radial joints between the chordal walls.
   for(let f of [-1,1]){
    let x=f*(width/2)
    box('basilica',x,2.846,z,.187,5.759,S-R+.005)
   }
   // Narrow shadows under the barrel behind the gallery.
   let H=8.23
   box('night',0,top+.052,-.604,width,.427,.512)
   box('basilica',0,(H+top+.26)*.5,-.475,width,H-top-.26,.489)
   for(let f of [-1,1])box('dressed',f*.739,top+.118,-.184,.235,.341,.465)
   box('basilica',0,top-.001,0,width+.053,.09,.125)
   archBand('fossil',0,6.173,-.117,width*.461,.221,.346,0,18)
 }))
 // Pale paving is raised only in the short vestibule behind the shaft.
 const Y=step-.02
 cutRing(0,0,0,Y,10.171,12.428,7,a,b-a)
 disk('ligature',0,Y,0,12.441,7,true,10.171,a,b-a,.417)
 tube('caramel',0,0,0,10.17,10.17,Y,7,'',a,b-a,true)
 disk('ivory',0,Y+.002,0,10.527,7,true,10.168,a,b-a)
 for(let f of [a,b])if(abs(f-PI*1.5)>.224)group(0,0,0,f,()=>{
  box('dressed',0,4.031,14.132,.383,8.426,4.646,'TB')
 })
}
export function stores(){
 for(let i of [3,4,5,6,8,9,10,11])storage(i)
}

// Severe wear breaks the patchwork up into islands. A surviving group on
// the south side is projected directly from a registered interior photo.
// The offsets of further islands are interpretive. Paths across pale flags
// at the Edicule and in front of the chapels are separate surfaces.
export function paving(){
 function sample(X,Z){
  let x=X-7.4364,y=.014-1.4327,z=Z-10.5772
  let d=-.5901*x+.2735*y-.7596*z
  let a=(.7874*x-.013*y-.6163*z)/d,b=(-.1785*x-.9618*y-.2077*z)/d
  let f=1598.454*(1-.037105*(a*a+b*b))
  return [.5+a*f/1280,1-(960+b*f)/1920]
 }
 disk('floor',0,.0,0,17.735,120,true,0,0,tau,.497)
 disk('basalt',0,.004,0,10.832,104,true,0,0,tau,.341)
 function piece(m,x,z,w,d,c,tone,src=null){
   let k=cos(c),l=sin(c),U=rand(-3,3),V=rand(-3,3)
   let Y=rand(.007,.0116)
   const dx=rand(-.011,.011),dz=rand(-.012,.012)
   tint(tone,()=>grid(m,src?4:3,src?4:3,(s,t)=>{
     let u=(s-.5)*w,v=(.5-t)*d
     let px=u*k+v*l+x+t*dx,pz=v*k-u*l+z+s*dz
     let q=2*min(t,1-t,s,1-s)
     let uv=src?sample(src[0]+u,src[1]+v):[u+U,-v+V]
     return [[px,Y+q*.005,pz],unit([.023*u,1,.024*v]),...uv]
   }))
 }
 // Ash-grey repairs form a wide strip along the shrine.
 for(let f of [-1,1]){
  for(let i=0;i<12;i++)for(let j=0;j<3;j++){
    const x=3.67-i*.883,z=f*(3.499+.723*j)
    piece('basalt',x,z,.875,.718,rand(-.006,.006),rand(.924,1.078))
  }
 }
 let colors=['fawn','coral','flint','ocher','flint','ocher','basalt','basalt']
 for(let j=0;j<13;j++)for(let i=0;i<39;i++){
   let u=i*.391-7.414,v=j*.381+5.271
   for(let f of [-1,1]){
     const r=hypot(u,v)
     if(r>10.39)continue
     let mix=sin(u*.991+f*v*1.13)+.672*sin(v*3.074+f*.63)+.84*sin(u*2.86+v)
     let lit=f===1&&u>1.817&&u<4.729&&v<6.721
     if(!lit&&mix+rand(-1.086,1.111)<(f===1?-.425:.276))continue
     let source=lit&&u>1.981&&v>5.51&&v<6.31&&u<4.578
     let m=source?'anastile':pick(colors)
     piece(m,u,v*f,.381,.373,.011*f,source?rand(.857,1.008):rand(.86,1.087),source?[u,v]:null)
   }
 }
 for(let i=0;i<6;i++){
  for(let j=-5;j<6;j++)piece('basalt',-10.066+i*.561,j*.839+.051,.556,.834,-.011,rand(.949,1.084))
  for(let j of [-1,1])for(let k=0;k<5;k++){
    let x=4.831+.713*i,z=(3.063+.447*k)*j
    if(hypot(x,z)<9.675)piece('flint',x,z,.711,.448,.013,rand(.81,1.189))
  }
 }
}

