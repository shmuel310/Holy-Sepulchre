import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {ringStations as core} from './ring.mjs'
import {cutRecord,cutRing} from './geom.mjs'
import {doorwayLining} from './ashlar.mjs'
import {skin,withSeed} from './geom.mjs'
// The two leaves share a round-headed opening. P258 has plain, splayed
// edges, four broad panels, a dark key plate and the handle on the left.
function gate(h,r,lit){
 const s=h-r, width=2*r
 const gap=lit?'swan':'storeGap'
 box(gap,0,s*.5,.008,width,s,.026,'B')
 tympanum(gap,0,s,.022,r,0,28)
 const t=r-.021
 box('storeHeart',0,s*.5+.013,.043,2*t,s-.031,.043,'B')
 tympanum('storeHeart',0,s,.064,t,0,26)
 for(let f of [-1,1]){
  const a=f*t*.5
  // Recessed fields. Mitred edges in the surface catch light almost
  // horizontally across the door. One unbroken centre stile.
  for(let [low,high] of [[.182,.846],[.984,1.626]]){
    const w=t-.143,x=f*(t*.484),y=.5*(low+high),D=high-low
    const ring=[[0,.097],[.011,.103],[.027,.084],[.032,.074],[.047,.069]]
    for(let j=1;j<ring.length;j++){
      const [A,z]=ring[j-1],[B,d]=ring[j]
      const m=j===1?'storeReed':j===2?'storeStile':j===3?'storeEdge':'storeHeart'
      const face=(g,h,s,z)=>[x+g*(w/2-s),y+h*(D/2-s),z]
      for(let i of [-1,1]){
       quad(m,face(-i,i,A,z),face(-i,i,B,d),face(i,i,B,d),face(i,i,A,z))
       quad(m,face(i,i,A,z),face(i,i,B,d),face(i,-i,B,d),face(i,-i,A,z))
      }
    }
    tint(.855,()=>box('storeHeart',x,y,.066,w-.093,D-.093,.006,'K'))
  }
  box('storeStile',f*(t-.042),s*.5+.012,.075,.084,s-.032,.036,'K')
  for(let [a,b] of [[.029,.182],[.846,.984],[1.626,s]]){
    box('storeStile',f*t*.5,(a+b)*.5,.073,t-.019,b-a,.04,'K')
  }
  box('storeStile',f*.034,s*.5+.018,.077,.067,s-.04,.037,'K')
  for(let j=0;j<3;j++){
   let y=.19+j*.823
   cyl('iron',f*(t+.002),y,.086,.009,.101,9)
   cyl('bronze',f*(t+.002),y+.044,.086,.011,.008,9)
  }
 }
 tympanum('storeStile',0,s,.092,t,0,27)
 box('storeGap',0,(h-.03)*.5,.097,.003,h-.038,.002,'K')
 mould('storeEdge',0,s,.084,t-.016,0,.011,26)
 // Fixed steel plate, bolt, handle and round keyhole.
 let x=-t+.058
 box('iron',x,.936,.103,.048,.177,.018,'K')
 box('antiqueSilver',x,.953,.117,.045,.134,.012)
 for(let y of [.906,1.012])sphere('pitch',x,y,.125,.0055,7,5)
 rod('silver',[x,.975,.119],[x,.975,.172],.013,8)
 rod('antiqueSilver',[x,.975,.172],[x+.089,.983,.17],.012,8,.009,true)
 rod('lead',[x,.933,.095],[x,.933,.133],.011,8,.013,true)
 rod('pitch',[x,.933,.133],[x,.933,.135],.007,6,.007,true)
 for(let i of [0,1])cyl('polished',x+i*.008,.861,.131,.004,.056,6)
 // Light leaking under a closed leaf, visible in P260.
 if(lit)lamp(-t+.022,.037,.163,.022,.294,[.62,.799,1])
}
function oldGate(h,r){
 const spring=h-r
 box('storeGap',0,spring/2,0,2*r,spring,.065)
 tympanum('storeGap',0,spring,.031,r,0,23)
 for(let j=-5;j<5;j++){
   let x=r*(j+.5)/5
   let w=.2*r-.0023,top=spring+sqrt(r*r-x*x)-.065
   tint(rand(.876,1.13),()=>box('lacquerGate',x,top*.5,.044,w,top,.034,'K'))
   for(let f of [0,1])sphere('bronze',x,f?spring-.03:.411,.074,.011,7,5)
 }
 for(let f of [-1,1]){
   let x=f*(r-.052)
   box('stairMullion',x,spring*.5,.076,.054,spring,.026)
   for(let j=0;j<3;j++){
     let y=.181+.772*j
     box('iron',x-f*.171,y,.088,.314,.036,.022)
     for(let i=0;i<3;i++)sphere('bronze',x-f*.081*i,y,.106,.009,6,4)
   }
   box('storeStile',f*.024,(h-.055)*.5,.075,.042,h-.054,.038)
 }
 mould('storeStile',0,spring,.057,r-.063,0,.038,23)
 box('bronze',0,.405,.111,2*r,.047,.036)
 box('iron',0,.369,.134,2*r,.029,.019)
 for(let y of [.24,.961,1.446])box('iron',0,y,.098,.25,.048,.037)
}
// Power runs visible in the 2022 photographs. Cable falls are inferred
// between the jamb and slit. Short portions disappear behind the shafts.
function wire(m,p,q,bow,r,n=20){
 const at=t=>plus(interp(p,q,t),mul(bow,4*t*(1-t)))
 for(let j=0;j<n;j++)rod(m,at(j/n),at((j+1)/n),r,6)
}
function fittings(i,h,sill){
 if(i===5||i===11){
   const y=sill+.014
   for(let t=0;t<3;t++){
    const a=[-1.677,i===11?4.016:3.056,.216+.034*t],p=[-1.274,i===11?3.151:2.723,.261],q=[.087,.01+y+.011*t,.069+t*.014]
    const m=t===1?'lampFlex':t===2?'storeEdge':'lead'
    wire(m,a,p,[-.017,-.042,.031],.0098)
    wire(m,p,q,[-.13,i===11?-.286:-.195,.051+t*.013],.0092)
   }
   if(i===11){
    for(let j of [-1,1])wire('lead',[-.686+j*.109,5.629,.104],[-.012+j*.006,y+.011,.147],[.03,-.041,.064],.0042)
    wire('lead',[.047,y,.161],[.026,y-.07,.159],[.022,-.017,0],.009,6)
    box('fossil',.012,y-.138,.131,.183,.19,.049)
    box('leadCap',.012,y-.13,.158,.162,.151,.013,'K')
    box('pool',.015,y-.107,.169,.036,.023,.009)
   }
 }
 if(i===6){
   let y=h+.38
   // Shallow gilt trim around the transom. No emblem is asserted.
   box('polished',0,y-.035,.091,.565,.178,.038)
   mould('polished',0,y+.148,.13,.157,0,.021,17)
   box('gold',0,y+.108,.144,.287,.282,.022)
   tympanum('gold',0,y+.148,.156,.145,0,15)
   for(let f of [-1,1])box('bronze',f*.249,y+.024,.128,.093,.055,.027)
   const p=[.453,h+.061,.396]
   box('bronze',.718,3.689,.045,.073,.103,.087)
   rod('lead',[.718,3.689,.054],[.718,3.651,.124],.013,8)
   wire('lead',[.718,3.651,.124],p,[-.028,-.033,.039],.009)
   rod('bronze',[.452,h+.174,.37],p,.038,12,.029)
   sphere('amber',...p,.054,12,8)
   lamp(.45,h+.03,.51,2.171,.534,[1,.691,.316])
   halo(.45,h+.06,.459,.513,[1,.704,.352],.77)
 }
}
function storage(i){
 let a=core[i].a,b=core[i+1].a,c=(a+b)*.5,w=(b-a)*.5
 const lit=i===5,old=i===6
 let R=11.926+.035*cos(i*3.412)+(old?.102:0),S=R+.578
 const width=2*Math.tan(w)*R+.051
 let r=old?.674:i===11?.486:.467,step=i<8?.104:.102,h=old?2.737:2.449+.019*cos(i*3.179)
 group(0,0,0,c,()=>group(0,step,R,PI,()=>{
   let top=5.521,axis=2.051,z=-(S-R)*.5
   const mid=old?3.049:2.853,sr=old?.124:.144,slit=old?.279:.437
   archWall('beamJoint',0,-step,z,width,mid+step,S-R,r,h-r+step,0,24,'TB')
   box('ligature',0,-.014,-.069,r*2+.087,.063,.374)
   archWall('beamJoint',0,mid,z,width,top-mid,S-R,sr,slit,0,13,'B')
   // Low-relief rings are bonded into the wall. The intrados remains dark.
   const radius=min(width*.452,1.643)
   archBand('dressed',0,axis,.012,radius,.273,.08,0,34)
   archBand('dressed',0,h-r,.002,r,.151,.046,0,26)
   for(let f of [-1,1])box('basilica',f*(radius+.113),axis*.5,.024,.222,axis,.087,'K')
   doorwayLining(i,width,0,top,mid,slit,sr,h,r,axis,radius)
   group(0,.009,-.213,0,()=>old?oldGate(h,r):gate(h,r,lit))
   block('pitch',-sr-.031,sr+.035,mid-.031,mid+slit+.168,-.498,-.47,'')
   windowArch(0,mid,-.421,sr*2,slit+sr,{nx:0,q:0,m:'lead',trim:.012,glass:lit?'swan':'night'})
   if(lit){
     lamp(0,mid+.229,-.161,.167,.328,[.719,.857,1])
     halo(0,mid+.252,.033,.22,[.77,.878,.982],.156)
   }
   fittings(i,h,mid)
   // Narrow stone bands crossing the top four cladding courses.
   for(let [y,H,z] of [[4.412,.069,.045],[4.475,.128,.076],[top-.061,.134,.054]])box('dressed',0,y,z*.6,width+.032,H,z,'K')
   // Return walls and narrow shadow slots below and behind the vault.
   for(let f of [-1,1]){
    let x=f*width/2
    box('basilica',x,top*.5,z-.051,.187,top+.024,S-R+.009)
   }
   const H=8.23-step,post=i===3||i===9?.268:.318
   // Dark pairs in P258 and P260–261. Recess the opening in a
   // second, whitewashed wall behind the limestone parapet.
   const fl=5.658,cap=i===11||i===10?6.019:6.163,depth=-.573
   box('ligature',0,top+.014,.018,width+.059,.059,.151)
   box('lime',0,(fl+top)/2-.025,depth-.161,width+.039,fl-top+.05,.322)
   box('chalkReturn',0,(cap+H)*.5,depth-.17,width+.116,H-cap,.34)
   box('chalkReturn',.013,(cap+fl)/2,depth-.151,post,cap-fl,.302)
   for(let f of [-1,1]){
     let u=width*.38-.061
     box('chalkReturn',f*(width*.5+u)*.5,(cap+fl)*.5,depth-.151,width*.5-u+.042,cap-fl,.302)
     const left=post*.5+f*.013
     box('night',f*(u+left)*.5,(cap+fl)*.5,depth-.238,u-left+.033,cap-fl+.029,.034,'K')
     box('ligature',f*(u+left)*.5,fl+.015,depth,u-left+.018,.041,.071)
     box('lead',f*(u+left)*.5,cap-.033,depth-.042,u-left+.01,.059,.057)
     for(let j=0;j<3;j++)box('storeGap',f*(u+left)*.5,fl+.08+.071*j,depth-.209,u-left,.009,.044)
   }
   box('basilica',0,top-.033,-.471,width+.044,.067,.609)
   lamp(old?.911:.18,6.372,.11,old?1.824:.346,.744,[.816,.878,1])
   if(i===5||i===6)wire('lead',[-width*.507,6.336,.138],[width*.507,6.381,.117],[0,-.054,0],.0057)
 }))
 // Pale paving is raised behind the shafts. The division into short
 // flags is especially legible on both sides of the plinth of shaft 9.
 let R0=i<8?10.223:10.171
 cutRing(0,0,0,step,R0,12.439,9,a,b-a)
 disk('baseSalt',0,step-.0038,0,12.442,14,true,R0,a,b-a,.417)
 tube('caramel',0,0,0,R0,R0,step-.006,14,'',a,b-a,true)
 skin(()=>{
   for(let j=0;j<9;j++){
    let A=mix(a,b,j/9),B=mix(a,b,(j+1)/9)
    for(let k=0;k<5;k++){
     let u=[R0,R0+.274,R0+.681,R0+1.133,R0+1.524,12.307]
     let Y=step+rand(-.0008,.0014)
     tint(k===0?rand(.982,1.068):rand(.918,1.045),()=>disk(k?'ligature':'ivory',0,Y,0,u[k+1]-.0015,2,true,u[k]+.0015,A+.00011,B-A-.00022))
    }
   }
 })
 for(let f of [a,b])if(abs(f-PI*1.5)>.224)group(0,0,0,f,()=>{
  box('dressed',0,4.031,14.132,.383,8.426,4.646,'TB')
 })
}
export function stores(){
 for(let i of [3,4,5,6,8,9,10,11])withSeed(12228+i*782,()=>storage(i))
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

