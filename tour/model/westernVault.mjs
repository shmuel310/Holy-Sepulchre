import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'
import {stoneFace,dressed,bonds,stones,frieze,ashlar} from './westernStone.mjs'
import {fabric} from './courtKit.mjs'
import fs from 'node:fs'

// The cylindrical coordinates match studies5/jordanVault.py. Use the
// inverse of the development at every vertex. The signed values in the
// file are radial offsets in tenths of a millimetre, not survey precision.
const field=fs.readFileSync(new URL('johnIntrados.bin',import.meta.url))
const data=new Int16Array(field.buffer,field.byteOffset,129*333)
function delta(s,t){
 let u=clamp(s)*128,v=clamp(t)*332
 let i=min(127,floor(u)),j=min(331,floor(v)),n=j*129+i
 return .0001*mix(mix(data[n],data[n+1],u-i),mix(data[n+129],data[n+130],u-i),v-j)
}
const spring=1.826+.807*2.032
export function soffit(s,t){
 let X=3.47+5.99*s,u=wellU+.807*(X-.84),v=wellV+.807*(.019-.052*(X-6))
 let a=PI*(t-.5),r=.807*5.012+delta(s,t)
 return [u,spring+r*cos(a),v+r*sin(a)]
}
const p='chYork',m='chLime',metal='chSteel',iron='chIron'
function shoulders(){
 keepGrid(26,62,()=>fabric('johnVault',128,332,soffit,([x,y,z],s,t)=>[s,1-t],false,.596))
 // Vary the shoulder with the measured skew of the long axis.
 for(let i of [0,1]){
   let A=soffit(0,i),B=soffit(1,i)
   let axis=(X)=>wellV+.807*(.019-.052*(X-6))
   A[2]=axis(3.47)+(i?1:-1)*4.042
   B[2]=axis(9.46)+(i?1:-1)*4.042
   if(i)[A,B]=[B,A]
   link(A[0],A[2],B[0],B[2],w=>{
      block(p,-w*.501,w*.501,spring-.116,7.973,-.879,.009,'BTK')
      block(dressed,-w*.504,w*.504,spring-.174,spring+.067,-.953,.036,'K')
      block(m,-w*.504,w*.504,spring-.244,spring-.161,-.901,.015,'KT')
      stones(-w*.503,w*.503,spring-.205,spring+.036,.048,.529,.275,{wear:.011})
      for(let j=0;j<12;j++){
         let X=w*(j/12-.497),Z=X+w*.082
         tint(rand(.874,1.062),()=>block(m,X,Z,spring-.421,spring-.238,-.842,-.022,'KT'))
         let L=-.046+rand(-.05,.022)
         tint(rand(.891,1.052),()=>block(dressed,X+.012,Z-.017,spring-.474,spring-.401,-.8,L,'KT'))
      }
   })
 }
 group(8.499,0,35.764,-PI/2,()=>{
   archWall(p,0,.024,.041,9.745,8.314,.368,4.013,spring-.024,-.006,48,'TB')
   frieze(0,spring,.261,3.971,.354,.367,-.006,39,m)
   for(let i of [-1,1]){
     stones(i<0?-4.771:3.976,i<0?-3.974:4.771,.115,spring-.026,.244,.573,.39)
     box(m,i*4.352,spring-.066,.049,.868,.173,.593)
     box(m,i*4.375,spring-.213,.036,.838,.138,.552)
     box(dressed,i*4.355,spring-.309,.038,.723,.047,.492)
   }
 })
}
// The eastern recess is narrower than the hall. The semicircle begins
// beyond a straight return behind the iconostasis. The vault of the
// small apse is only visible between the crowning carvings.
export function eastConch(v,x,r,h,l,y=.16,rise=r,wall=p,roof='chJoint'){
 group(x,0,v,-PI/2,()=>{
    block(m,-r-.036,r+.036,.058,y,-l-r,.137,'B')
    for(let i of [-1,1])box(wall,(r+.172)*i,(y+h)/2,-l/2,.349,h-y,l+.142,'TB')
    barrel(roof,0,h,-l*.5,r,l+.105,36,rise)
    // The arc runs from north to south, with its midpoint due east.
    tube(wall,0,y,-l,r,r,h-y,36,'',PI/2,PI,true)
    grid(roof,36,13,(s,t)=>{
       let a=PI*(s-.5),b=t*PI/2,u=sin(a)*cos(b),w=-cos(a)*cos(b)
       return [[r*u,h+rise*sin(b),-l+r*w],unit([-u,-sin(b)*r/rise,-w]),a*r,b*r]
    })
    for(let i of [-1,1]){
      box(m,r*i,h-.068,-l*.5,.089,.169,l+.062)
      box(m,r*i,h-.178,-l*.5,.063,.069,l+.062)
    }
    for(let yy of [h-.184,h-.065])tube(m,0,yy-.06,-l,r-.045,r-.045,.122,36,'',PI/2,PI,true)
 })
}
function returnEast(){
 group(13.298,0,wellV+.003,-PI/2,()=>{
    // Open to the conch down to the level of the screen doors. The
    // passage to the parvis crosses only the north return below 3.1 m.
    archWall(p,0,.027,-.234,4.985,7.928,.518,1.646,5.694,.022,32,'TBK')
    block(p,-4.86,-2.405,3.078,8.027,-.53,.025,'TBK')
    block(p,2.41,4.862,2.632,8.027,-.53,.025,'TBK')
    block(p,2.41,4.862,.023,2.632,-.67,-.571,'TBK')
    block(p,2.41,4.862,.023,.912,-.619,.025,'TBK')
    let omit=(x,X,y,Y)=>max(0,1.636**2-max(0,y-5.706)**2)>min(x*x,X*X)||x<0&&X>0&&y<7.37
    stones(-4.607,4.631,5.781,7.778,.061,.632,.395,{omit,back:false,padding:.006,wear:.015})
    frieze(0,5.721,.064,1.626,.23,.152,.022,25,m)
    for(let i of [-1,1])stones(i<0?-4.641:1.682,i<0?-1.682:4.64,3.07,5.781,.054,.758,.397,{back:false})
 })
 eastConch(wellV+.003,13.291,1.647,5.718,1.206,.211,1.621,p,'chJoint')
}

// A shallow iron gallery returns around the cut in the old floor. The
// panel under the handrail is sheet metal. Above it one sees into the
// side passage between the uprights.
function balcony(x,z,X,Z,d){
 link(x,z,X,Z,w=>{
    let L=-w/2,R=w/2,h=3.809
    block('wornFlags',L-.037,R+.037,h-.189,h,-d,.026,'K')
    for(let i of [0,1]){
       let y=h-.038-i*.209
       box(metal,0,y,.062,w+.034,.025,.159)
    }
    block('chSheet',L-.006,R+.006,h-.241,h-.02,.011,.042)
    box('chSheet',0,h+.231,.034,w+.053,.491,.034)
    let n=ceil(w/.139)
    for(let j=0;j<=n;j++){
       let u=mix(L,R,j/n),k=j%9===0||j===n
       box(k?metal:'chRail',u,h+.436,.066,k?.022:.013,1.183,k?.023:.012)
       if(k){
         box('chSteel',u,h-.117,.093,.046,.193,.019)
         for(let y of [h-.053,h-.167])sphere('bolt',u,y,.108,.011,6,3)
       }
    }
    box(metal,0,h+1.031,.065,w+.021,.036,.043)
    box(metal,0,h+.47,.069,w+.021,.019,.023)
    for(let j=0;j<ceil(w/.861);j++){
       let u=L+(j+.5)*w/ceil(w/.861)
       box('chSheet',u,h-.234,.017-d*.5,.037,.106,d,'T')
       box('chRail',u,h-.292,.017-d*.5,.086,.025,d,'T')
    }
 })
}
function grille(x,z,X,Z,y,k=false){
 // Long wrought ties, lapped corners and the finer bird screen above.
 link(x,z,X,Z,w=>{
    let u=k?.024:.009
    box(iron,0,y,0,w,k?.052:.022,u)
    if(k){
       box(metal,0,y+.027,0,w,.009,.057)
       box(iron,0,y-.027,0,w,.009,.057)
       for(let X of [-w*.456,w*.456])box('chIron',X,y,0,.051,.096,.071)
    }
 })
}
function shaft(){
 // The west face of the hall steps forward above the gallery. The
 // exposed sides of the light well extend to the surface of the roof.
 const lo=3.211,hi=8.736,u=5.024,v=33.232,b=38.04,e=8.551
 balcony(u,b,u,v,1.316)
 balcony(u,v,7.826,v,2.241)
 balcony(7.791,b,u,b,2.282)
 group(0,0,0,0,()=>{
    block(p,3.699,3.991,3.391,8.204,30.915,40.429,'TB')
    group(3.957,0,wellV,PI/2,()=>{
       stones(-4.591,4.583,3.479,7.479,.056,.591,.368)
       // Narrow arched recess centred above the well.
       windowArch(-.03,5.131,.069,.437,.949,{m:'chLime',glass:'chJoint',nx:0,q:0,trim:.092})
       frieze(-.03,5.861,.154,.217,.126,.092,0,9)
       box(m,-.03,5.089,.167,.721,.091,.21)
       for(let y of [6.956,7.011,7.074])box(m,0,y,.049,9.356,.063,.19+y*.015)
    })
    for(let south of [false,true]){
       let z=south?b:v
       let side=south?1:-1
       group(6.093,0,south?40.195:31.114,south?PI:0,()=>{
          block(p,-2.456,2.456,lo-.211,8.081,-.274,.011,'TB')
          stones(-2.306,2.304,lo,7.21,.036,.594,.393)
          windowArch(0,3.815,.041,1.048,2.507,{m:dressed,q:.04,nx:0,trim:.164,glass:'chClose'})
          frieze(0,5.778,.167,.524,.163,.116,.04,13)
          box('chRail',0,4.833,.122,1.032,2.016,.048)
          for(let j of [-1,1])for(let i of [0,1])box('chSteel',j*.24,4.314+1.007*i,.152,.417,.897,.031)
          for(let j=-4;j<=4;j++)box('chRail',j*.124,4.862,.195,.024,2.125,.031)
          for(let y of [4.036,4.975,5.924])box('chRail',0,y,.203,1.309,.043,.028)
          box('chRail',0,6.002,.039,4.635,.019,.021)
       })
       // The vault under the balcony is independent of the high web.
       group(6.141,0,z,south?PI:0,()=>{
          block(p,-2.273,2.294,6.818,8.677,-2.518,-.006,'BT')
          box(m,0,6.932,.028,4.548,.122,.241)
          stones(-1.248,2.322,7.026,8.624,.016,.477,.396,{gain:.913})
          for(let y of [7.934,8.428,8.612])box('chLime',0,y,.039,4.785,.165,.231)
       })
       block(p,4.948,8.545,7.987,8.691,z+(south?0:-1.047),z+(south?1.07:0),'B')
    }
 })
 block(p,3.669,5.033,6.819,8.684,30.873,40.302,'TB')
 block(p,8.368,8.709,7.574,8.695,30.871,40.308,'TB')
 for(let [x,h,r] of [[5.026,6.922,.121],[8.412,7.573,.157]])box(m,x,h,wellV,r,.153,5.108)
 group(5.047,0,wellV,PI/2,()=>{
    stones(-2.422,2.438,6.889,8.697,.013,.58,.34)
    for(let y of [7.044,8.586])box(m,0,y,.024,4.99,.111,.194)
 })
 for(let i=0;i<=6;i++){
   let x=mix(u,8.465,i/6)
   grille(x,v-.036,x,b+.038,7.791,i%3===0)
 }
 for(let i=0;i<=10;i++){
   let z=mix(v,b,i/10)
   grille(u-.057,z,8.547,z,7.756,i%5===0)
 }
 // Finer screen. Use thin strips here to limit geometric aliasing
 // in the distance. Each strand is tied to a bar of the grid.
 for(let i=1;i<68;i++){
    let x=mix(u,8.447,i/68)
    quad('chIron',[x-.0018,7.84,v],[x+.0018,7.84,v],[x+.0018,7.84,b],[x-.0018,7.84,b],5)
 }
 for(let i=1;i<96;i++){
    let z=mix(v,b,i/96)
    quad('chIron',[u,7.842,z-.0018],[8.447,7.842,z-.0018],[8.447,7.842,z+.0018],[u,7.842,z+.0018],5)
 }
 // New lip in the opening of the previously uninterrupted roof.
 for(let [x,z,X,Z] of [[u,v,8.503,v],[8.503,v,8.503,b],[8.503,b,u,b],[u,b,u,v]]){
    link(x,z,X,Z,w=>{
       box('twrAsh',0,8.641,-.096,w+.291,.229,.338)
       box('twrBand',0,8.742,-.071,w+.168,.046,.186)
       for(let i=0;i<=ceil(w/.429);i++){
          let x=mix(-.493,.493,i/ceil(w/.429))*w
          rod(metal,[x,8.751,-.08],[x,8.816,.009],.009,5)
       }
    })
 }
}


// Residual painting and grate on the inner face of the octagon.
// Work from the same vertices as exterior.mjs to avoid moving the
// roof outline relative to the independently checked belfry.
function octagon(){
 const A=chapelUV(3.178,40.127),B=chapelUV(.709,37.63),C=chapelUV(.783,34.268),D=chapelUV(2.273,32.696)
 link(...A,...B,w=>{
   const r=w*.429
   windowArch(0,8.866,.039,r*2,3.344,{m:'chLime',glass:'chJoint',nx:0,trim:.18,q:.112})
   let top=10.632
   grid('westRemnant',22,9,(s,t)=>{
      let [x,y]=arc(r,.112,1-s),h=(top+y-8.858)*t
      return [[x,8.858+h,.077],[0,0,1],.535+.463*x/r,.026+.901*h/3.452]
   })
   frieze(0,top,.196,r,.173,.154,.112,21)
   for(let f of [-1,1])stones(f<0?-w*.486:r,f<0?-r:w*.486,8.821,10.634,.146,.214,.376)
   box(m,0,8.816,.044,w+.153,.197,.435)
 })
 link(...B,...C,w=>{
    windowArch(0,8.936,.037,.983,2.47,{m:dressed,nx:0,glass:'pitch',trim:.211,q:-.213})
    frieze(0,11.039,.149,.486,.193,.126,-.213,11)
    for(let i=-3;i<=3;i++)box('chIron',i*.145,9.97,.118,.023,2.076,.024)
    for(let i=0;i<=11;i++){
       let y=8.948+i*.2
       box('chIron',0,y,.156,y>11.12?.821:1.027,.031,.056)
    }
    for(let y of [8.937,9.894,10.933])box('chSteel',0,y,.127,1.079,.085,.063)
    box(m,0,8.797,.032,w+.138,.177,.327)
 })
 link(...C,...D,w=>{
   const r=w*.356
   windowArch(0,8.856,.318,r*2,3.643,{m:m,nx:0,glass:'chClose',trim:.213,q:.138})
   frieze(0,12.499-archRise(r,.138),.462,r,.176,.154,.138,21)
   box(m,0,8.828,.042,w+.197,.161,.487)
 })
}
export function johnVault(){
 tag('shell',()=>{
   shoulders()
   returnEast()
   shaft()
   octagon()
 })
}

