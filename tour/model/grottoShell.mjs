import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,cutRecord} from './geom.mjs'
import {bed} from './helenaWalls.mjs'
import {u0,v0,angle,apseU,apseV,apseSkew} from './grottoFrame.mjs'
const plaster='coquina',rock='ochrerock',mortar='rubblebed',ore='underledge',cut='pedestalBase'
const PI2=PI*.5
// Coordinate-coherent distortion across adjacent faces. The wide planes,
// lower ledge and bounding returns follow the two published sections.
// The local relief outside the photographed apse is interpretive.
function seam(x,y,z){
 return .0377*sin(4.18*x+1.34*y+2.9*z)*cos(2.67*z+5.14*y)+
  .0142*cos(17.17*y+7.61*z+12.3*x)+.0124*sin(16.6*x-19*y+2.63*z)+
  .0068*sin(32.66*x+43.47*z-8.3*y)+.0044*sin(52.66*y+47.3*z+51*x)
}
function relief(P,k){
 const [x,y,z]=P
 return [x+k*seam(x,y,z),y+.783*k*seam(z,x,y),z+k*seam(y,z,x)]
}
function surface(m,F,a,b,f=false,k=.8,step=.06,texture=null){
 const n=ceil(a/step),l=ceil(b/step)
 const eps=.018/max(a,b)
 const face=(s,t)=>relief(F(s,t),k)
 grid(m,n,l,(s,t)=>{
   const P=face(s,t)
   const X=minus(face(min(1,s+eps),t),face(max(0,s-eps),t))
   const Y=minus(face(s,min(1,t+eps)),face(s,max(0,t-eps)))
   const N=unit(crossP(X,Y))
   return [P,mul(N,f?-1:1),...(texture?texture(s,t):[s*a+.01*sin(6*t+9*s),t*b+.014*sin(31*t+16*s)])]
 },f)
}
function tiles(){
 block('caveGrout',-7.911,2.121,-.291,-.004,-3.441,5.783,'B',.29)
 const palette=['sienna','honeyflag','caveTile','caveTile','caveTile','caveTile','caveTile','caveTile','caveTile']
 for(let i=-18;i<4;i++){
  const x=.407*i+.01
  for(let j=-8;j<14;j++){
    const z=.398*j-.139
    if(x>-.591&&z>-1.991&&z<1.118)continue
    if(x>0&&z<-2.012||x>.991&&z>1.611)continue
    const w=.4057,d=.3967,h=rand(-.00065,.00065)
    const m=pick(palette)
    uv(rand(),rand(),()=>tint(rand(.861,1.046),()=>grid(m,4,4,(s,t)=>{
       let v=min(s,t,1-s,1-t),a=x+w*s,b=z+d*(1-t)
       return [[a,h-(v===0?.0027:0),b],unit([s===0?-.017:s===1?.017:0,1,t===0?.017:t===1?-.017:0]),a,-b]
    })))
  }
 }
}
// Shallow recess on the left of the altar. The wall and the apse
// are not perpendicular. The lowest courses continue into the recess.
function north(){
 const r=.913,s=1.864,q=.097
 const joint='oldgrout'
 archWall(joint,0,-.088,-.365,3.008,3.303,.73,r,s+.088,q,32,'B')
 block(rock,-1.269,1.23,-.066,3.213,-.864,-.762,'B')
 for(let f of [-1,1]){
    let x=f*(r+.104),y=0
    while(y<s-.024){
      let h=min(s-y,rand(.239,.394))
      if(y+h>s-.131)h=s-y
      uv(rand(),rand(),()=>tint(rand(.819,.986),()=>box(pick(['carving','whiteBush','mutedstone']),x,y+h*.5,-.172,.249,h-.003,.512,'TB')))
      y+=h
    }
 }
 // Alternating depths where the voussoirs enter the wall.
 const N=15
 for(let i=0;i<N;i++){
   const d=rand(.474,.529)
   uv(rand(),rand(),()=>tint(rand(.875,.996),()=>archBand(pick([cut,'carving','whiteBush',cut]),0,s,.095-d*.5,r-.026,.233,d,q,2,(i+.004)/N,(i+.996)/N,'K')))
 }
 const courses=(a,b,y,h)=>{
   let Y=y
   while(Y<h-.001){
    let H=min(rand(.29,.46),h-Y)
    if(Y+H>h-.18)H=h-Y
    let x=a
    for(;x<b-.021;){
      let U=min(x+rand(.346,.782),b)
      if(U>b-.198)U=b
      let w=U-x,p=pick(['burn','burn','chisel',cut,'shellstone'])
      uv(rand(),rand(),()=>tint(rand(.831,1.032),()=>grid(p,7,5,(s,t)=>{
        let k=min(s,1-s,t,1-t),px=x+s*w+.004*sin(21*t+s*6),py=Y+H*t+.014*sin(5*s+t*6)
        let z=.038+.006*sin(7*px+5*py)+.004*sin(51*px-31*py)
        return [[px,py,k===0?.025:z],[.062*(s-.5),.251*(t-.5),1],px,py]
      })))
      x=U
    }
    Y+=H
   }
 }
 const face=6.581
 block(joint,-3.114,2.27,3.191,face+.017,-.418,.021,'TB')
 block(joint,-3.114,-1.494,-.092,3.216,-.416,.023,'B')
 block(joint,1.47,2.227,-.097,3.219,-.415,.023,'B')
 for(let f of [-1,1])courses(f<0?-3.062:1.15,f<0?-1.15:2.117,-.026,3.124)
 courses(-3.093,2.181,3.113,face)
 // The blocked arch shows rough masonry through a surviving lower coat.
 group(0,0,-.69,0,()=>{
    courses(-.978,.977,.059,2.976)
    block(joint,-1.009,.994,-.02,2.965,-.024,.024,'BT')
    surface('burn',(s,t)=>[mix(-.946,.948,s),mix(-.04,1.116+.119*cos(7*s)+.253*sin(PI*(s+.067))+.126*sin(16*s),t),.091+.022*sin(PI*t)*cos(7*s)],1.994,1.444,false,.651)
    block('chisel',-.987,.987,-.087,.119,-.203,.161)
 })
 tag('furnish',()=>{
    const A=[0,2.795,-.201],P=[.003,2.621,-.142],Q=[.041,2.606,-.026]
    rod('blackiron',A,P,.012,6)
    rod('windowsteel',P,Q,.033,9,.051,true)
    rod('spot',Q,interp(P,Q,1.012),.047,10,.047,true)
    for(let i=0;i<4;i++)box('iron',.054*(i-1.5),2.747,-.117,.019,.113,.061)
    lamp(.033,2.541,.249,.734,.861,[.798,.851,1])
 })
 // The masonry ring under the semi-vault.
 block('carving',-3.054,2.213,face-.084,face+.044,-.317,.072,'BT')
}

const vaultH=7.717, spring=6.542, lip=1.721
function vault(){
 const joints=[[-2.197,.449],[-.608,.387],[1.36,.392]]
 // Three ventilation shafts described by Gibson & Taylor, p. 23.
 // Centres carried onto the profile using finding42. The upper ends
 // beyond view are closed with dark inset surfaces.
 const A=.548,B=.751
 const profile=(x,t)=>[x,spring+(vaultH-spring)*sin(t*PI2),lip*(1-cos(t*PI2))]
 function part(x,u,lo,hi){
    const n=max(2,ceil((u-x)/.168)),l=max(2,ceil(18*(hi-lo)))
    grid('burn',n,l,(s,t)=>{
      const k=mix(lo,hi,t),v=mix(x,u,s),a=k*PI2
      return [profile(v,k),unit([0,-lip*sin(a),(vaultH-spring)*cos(a)]),v,2.24*k]
    })
 }
 let x=-3.792,end=3.411
 for(let [a,w] of joints){
    let l=a-w/2,h=a+w/2
    part(x,l,0,1)
    part(l,h,0,A)
    part(l,h,B,1)
    let corners=[[l,A],[l,B],[h,B],[h,A]]
    for(let j=0;j<4;j++){
       const p=profile(...corners[j]),q=profile(...corners[(j+1)%4])
       quad('channel',q,p,[p[0],8.327,p[2]],[q[0],8.327,q[2]],.225)
    }
    const z=profile(l,A)[2],Z=profile(l,B)[2]
    block('obsidian',l,h,8.319,8.414,z,Z)
    x=h
 }
 part(x,end,0,1)
 for(let k=1;k<=5;k++){
   let f=.108*k
   let [_,y,z]=profile(0,f)
   box('channel',-.466,y,z,.54,.012,.017)
 }
 // Stepped floor and ceiling of the quarry, fig. 14A. The rock ceiling
 // meets the curved masonry above a vertical return c. 1.35 m deep.
 const rim=s=>1.642+.14*sin(5.4*s-1.13)+.13*cos(4*PI*s+.92)
 surface(rock,(s,t)=>[
    mix(-3.775,3.387,s),mix(6.176+.138*sin(s*9),7.963,t),
    rim(s)-.194*sin(PI*t)+.066*sin(26*s+t*2.684)
 ],7.161,1.943,true,1.256,.089)
 surface(rock,(s,t)=>[
    mix(-3.856,3.382,s),
    6.322+.095*sin(s*7)+.083*sin(6*t+11*s)+.127*cos(7*t+19*s)+.016*cos(17*t+3*s),
    mix(rim(s)-.145,5.871,t)
 ],7.236,4.453,false,1.429,.082)
 // Positive cross engraved high over the arch.
 const centre=2.112,f=.324
 const mark=(a,b)=>{
    let p=profile(centre+a,f+b/2.443)
    return [p[0],p[1]-.017,p[2]+.016]
 }
 for(let [a,b] of [[0,.071],[.186,.139],[-.129,.122]]){
    rod('bronzeshade',mark(-b,a),mark(b,a),.008,5)
 }
 for(let i=-4;i<4;i++)rod('bronzeshade',mark(0,i*.064),mark(0,(i+1)*.064),.009,5)
 lamp(1.824,6.297,.592,4.672,.994,[.762,.825,1])
}
function upperShell(){
 // A second body behind the visible surfaces connects the coarse
 // and full detail meshes continuously around the crown of the apse.
 group(apseU,0,apseV,apseSkew,()=>{
 block(mortar,-.279,.421,5.736,8.183,-2.319,2.048,'B')
 surface('burn',(s,t)=>[-.373+.018*sin(17*s+.42),mix(5.798-.844*abs(s-.464)*2,8.119,t),mix(1.833,-2.149,s)],3.994,2.452,true,.433,.093)
 block('coquina',-.077,.452,3.571,6.106,1.294,2.035,'TB')
 block('coquina',-.103,.626,-.131,5.932,-2.317,-1.54,'TB')
 })
 // Close the changing line at the south shoulder up to the cut rock.
 block(mortar,-.566,.431,1.717,6.312,1.242,2.011,'B')
 // The western end of the ceiling passes over the narrow throat of the stair.
 group(u0,0,v0,angle,()=>{
    north()
    vault()
 })
}


// Arises from the edge visible in views 18, 52 and 59. Each station
// is [x, z, height at the arris, x and z at the back, soffit height].
// The ledge turns in sharply at the stair and ends in a broad pier.
const bank=[
  [-.194,1.561,1.91,.793,1.717,1.526],
  [-.676,1.657,1.957,.774,2.942,1.674],
  [-1.073,1.892,2.174,.786,4.828,1.562],
  [-1.793,2.432,2.312,-1.354,4.934,1.569],
  [-2.598,2.796,2.511,-2.495,5.106,1.681],
  [-2.871,2.531,2.744,-3.445,5.167,1.945],
  [-4.508,2.428,2.988,-5.021,5.284,2.036],
  [-5.587,2.236,3.149,-6.348,3.423,2.218],
  [-5.781,1.132,3.376,-7.291,1.622,2.391],
  [-5.752,-.391,3.461,-7.073,.168,2.642],
  [-6.386,-.967,3.437,-6.39,-.888,2.986]
]
function scarp(){
 const segments=bank.length-1
 for(let j=0;j<segments;j++){
   let a=bank[j],b=bank[j+1],at=(s,k)=>mix(a[k],b[k],s)
   const w=hypot(a[0]-b[0],a[1]-b[1]),W=hypot(a[3]-b[3],a[4]-b[4])
   let D=max(hypot(a[0]-a[3],a[1]-a[4]),hypot(b[0]-b[3],b[1]-b[4]))
   const corner=(s,t)=>{
     let X=at(s,0),Z=at(s,1),L=at(s,2)
     const u=mix(X,at(s,3),t),v=mix(Z,at(s,4),t)
     const round=sin(PI*t)
     let y=mix(L,at(s,5),t)+(.085*cos(6*u+v)*sin(8*v+.072*u)-.138)*round
     if(j<5)y+=.096*sin(2.3*u+v)*round
     return [u,y,v]
   }
   const slab=(s,t)=>{
     let y=mix(at(s,2),6.937,t),x=at(s,0),z=at(s,1)
     let shift=sin(PI*t)*.095*cos(x*5+1.679*y)+.027*sin(y*14+6*z)*clamp(7*t)
     const r=clamp((y-3.421)/2.47)
     let e=clamp(1-(j+s)*.21)
     // Over the apse the rock approaches the crown of the arch.
     return [x+shift*.517,y,max(j<=1?1.457-.243*r:-4.38,z+shift-.41*r*e+.064*cos(2*x+y)*r)]
   }
   surface(rock,slab,w+abs(b[2]-a[2])*.53,6.916-at(.5,2),false,.818,.061)
   surface(ore,corner,max(w,W),D,true,.927,.054)
   let m=j>=2&&j<=8?'untouched':rock
   const face=(s,t)=>{
      const u=at(s,3),v=at(s,4),y=at(s,5)
      let c=sin(t*PI)*(.026+.037*sin(11*t+5*u-2*v)+.009*sin(11*v-2*y+27*t))
      return [u+.652*c,mix(-.125,y+.126,t),v+c]
   }
   // A public domain view gives the pattern of pale and dark patches
   // along the protected side of the cave. Keep the glazing out of the
   // projected areas. Each crop falls between the iron uprights.
   const patches=[
    [[127,432,239,652],[270,433,374,648]],
    [[417,376,514,641],[541,374,618,629]],
    [[654,375,716,619]],
    [[749,368,820,625],[861,364,937,642]],
    [[979,367,1073,644],[1113,367,1219,679]],
    [[1122,371,1221,712],[1004,371,1071,654]],
    [[872,370,940,622],[768,391,819,606]]
   ][j-2]
   if(patches){
     const n=patches.length
     for(let l=0;l<n;l++){
        const [x,y,u,v]=patches[l]
        let front=(s,t)=>face((s+l)/n,t)
        tint(j<6?.947:.836,()=>surface('wallPatch',front,W/n,at(.5,5)+.195,false,.972,.046,(s,t)=>[mix(x,u,s)/1280,1-mix(v,y,t)/853]))
     }
   }else surface(m,face,W,at(.5,5)+.195,false,1.011,.049)
   // Floor and coarse wall close small gaps between the three rough surfaces.
   link(a[3],a[4],b[3],b[4],len=>{
     box(mortar,0,1.811,-.444,len+.667,3.879,.263,'B')
   })
   let fill=[[a[0],a[1]],[b[0],b[1]],[b[3],b[4]],[a[3],a[4]]]
   // Set the upper mass behind the projecting face so the visible
   // surface retains real relief even under grazing light.
   let C=fill.map((p,i)=>{
     let q=fill[3-i],d=hypot(p[0]-q[0],p[1]-q[1])
     let t=i>=2?-.23:min(.372,.274/d)
     return [mix(p[0],q[0],t),mix(p[1],q[1],t)]
   })
   poly(mortar,C,max(a[2],b[2])+.138,6.921,'T')
   // A small lip at the bottom of each face.
   surface(ore,(s,t)=>interp(corner(s,.072*(1-t)),slab(s,t*.021),t),max(.14,w),.215,false,.967,.051)
 }
 // Small suspended pair of lamps at the outer change of direction.
 for(let i of [-1,1]){
    let x=-2.996+i*.094
    rod('blackiron',[x,2.499,2.518],[x,2.823,2.594],.012,6)
    cyl('blackiron',x,2.452,2.514,.039,.131,8)
    disk('spot',x,2.45,2.514,.028,8,false)
 }
 lamp(-2.997,2.357,2.453,.223,.913,[1,.742,.545])
 lamp(.434,1.214,3.239,.564,.791,[1,.731,.455])
 // Behind the painted panel.
 block('untouched',-.008,1.079,.008,2.081,1.479,2.472,'BT')
}
export function caveShell(){
 withSeed(64598,()=>{
   tiles()
   upperShell()
   scarp()
 })
}

