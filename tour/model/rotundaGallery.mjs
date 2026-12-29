// The parapet, handrail and surfaces facing into the Rotunda can be
// seen in photographs. Passage, vaults, paving and small fittings behind
// them are an interpretation for the virtual visit, not an access map.
import {PI,sin,cos,sqrt,abs,mix,rand,withSeed,cutRing,group,grain,uv,tint,grid,quad,block,box,tube,profile,cyl,rod,disk,sphere,unit,plus,minus,crossP,lamp} from './geom.mjs'
import {windowArch,archWall,archBand} from './arch.mjs'
import {tile} from './ashlar.mjs'
import {galleryBays as bays,galleryFloor as y} from './ring.mjs'

const P=(a,r,Y)=>[r*sin(a),Y,r*cos(a)]
const A=bays[0]-.005,B=bays.at(-1)
function flags(){
 const m='beamJoint',radius=[10.785,11.178,11.846,12.559,13.235,13.94,14.665,15.083,15.784]
 cutRing(0,8.959,0,.079,10.661,15.714,43,A,B-A)
 disk(m,0,y-.014,0,15.741,60,true,10.662,A,B-A)
 disk('dressed',0,8.959,0,12.743,54,false,10.669,A,B-A)
 for(let j=0;j<radius.length-1;j++){
   let r=radius[j],R=radius[j+1],N=[18,15,15,16,17,18,21,18][j]
   const M=j===0||j===6?'veinstone':j===4?'ligature':'floor'
   let ends=Array.from({length:N+1},(_,i)=>mix(A,B,(i+(i>0&&i<N?rand(-.071,.082)+(j%2?.135:-.191):0))/N))
   for(let k=0;k<N;k++){
     let left=ends[k]+.00011,right=ends[k+1]-.00011
     // All top faces meet the same walking plane. Thin mortar joints
     // run below the rounded corners.
     uv(rand(),rand(),()=>tint(rand(.82,1),()=>grid(M,6,5,(s,t,i,j)=>{
       let u=i===0?0:i===6?1:.012+.976*(i-1)/4
       let v=j===0?0:j===5?1:.011+.978*(j-1)/3
       let a=mix(left,right,u),d=mix(r+.001,R-.001,v)
       let U=!i?-1:i===6?1:0,V=!j?-1:j===5?1:0
       let p=P(a,d,y+(U||V?-.0058:0)+.001)
       let N=unit([.41*(U*cos(a)+V*sin(a)),1,.41*(V*cos(a)-U*sin(a))])
       return [p,N,p[0],-p[2]]
     },true)))
   }
 }
 // A narrow rear step where the skirting turns into each jamb.
 profile('ligature',0,0,0,[[y-.07,15.376],[y+.147,15.376],[y+.171,15.416],[y+.301,15.424],[y+.314,15.536]],54,A,.827-A,true)
}
function web(a,b){
 // Four curved webs over one bay. Each pair has an identical profile
 // along its diagonal. Ends of the groins die into the plaster.
 const p=(u,v,Y)=>P(mix(a,b,(1+u)*.5),13.625+v*1.814,Y)
 for(let face=0;face<4;face++){
   const R=(u,v)=>face===0?[u,v]:face===1?[v,-u]:face===2?[-u,-v]:[-v,u]
   function pos(s,t){
     let U=cos(s*PI),V=mix(abs(U),1,t)
     return p(...R(U,V),13.287+1.867*sin(s*PI))
   }
   grid('dressed',32,7,(s,t)=>{
     const q=pos(s,t),v=s>.999?.999:s<.001?.001:s
     const n=unit(crossP(minus(pos(v+.0001,t),pos(v-.0001,t)),minus(pos(v,t-.0001),pos(v,t+.0001))))
     return [q,n,s*6.368,(13.626-q[1])*.237+1.84*mix(abs(cos(s*PI)),1,t)]
   },true)
 }
}
function ribs(a,i){
 group(0,0,0,a,()=>{
   group(0,0,13.614,PI/2,()=>{
     archWall('dressed',0,13.226,0,3.653,2.271,i?.416:.573,1.739,.067,0,34)
     archBand('ligature',0,13.303,0,1.693,.095,.455,0,32)
   })
   box('dressed',0,11.163,15.44,.541,4.298,.668)
   for(let f of [11.973,15.217]){
     box('ligature',0,13.266,f,.725,.133,.548)
     box('floor',0,13.172,f,.65,.082,.461)
   }
   box('ligature',0,9.154,15.368,.692,.271,.719)
   box('ligature',0,9.302,15.394,.603,.047,.697)
 })
}
function piers(a,i){
 // Dress the back of the two intermediate piers and the last corner.
 const S=11.962,half=(i===0?.902:.587)/10.49
 for(let side of [-1,1])for(let j=0;j<18;j++){
    const lo=mix(y,15.436,j/18),hi=mix(y,15.436,(j+1)/18)
    tile((s,t,z)=>P(a+half*(s+side*.5-.5),S+z,mix(lo,hi,t)),.192,j<2?.871:.971,1)
 }
 group(0,0,0,a,()=>{
   let width=2*S*half
   for(let [lo,hi,w,d,m] of [[9,9.132,.106,.131,'floor'],[9.13,9.203,.048,.101,'ligature'],[9.191,9.238,.074,.056,'ligature'],[13.175,13.264,.038,.072,'ligature'],[13.263,13.32,.082,.094,'alabaster']]){
     block(m,-(width+w)/2,(width+w)/2,lo,hi,S-.064,S+d)
   }
 })
}
function door(){
 const m='storeStile',n='walnut'
 group(2.424,y,13.538,PI/2,()=>{
  box('ligature',0,.025,.082,1.352,.101,.262)
  box('pitch',0,1.167,.01,1.224,2.342,.062)
  for(let f of [-1,1]){
   let x=.265*f
   box(m,.591*f,1.15,.069,.133,2.291,.142,'K')
   box('loftCase',.539*f,1.15,.134,.026,2.291,.038,'K')
   for(let z of [-1,1])box(n,x+.226*z,1.105,.064,.08,2.156,.068,'K')
   for(let b of [0,1]){
     let lo=b?.986:.187,hi=b?2.062:.852
     box(m,x,(lo+hi)/2,.061,.392,hi-lo,.057,'K')
     box('darkGate',x,(lo+hi)/2,.088,.306,hi-lo-.101,.019,'K')
     for(let j of [-1,1]){
       box(m,x+.162*j,(lo+hi)/2,.095,.026,hi-lo-.076,.028)
       box(m,x,(lo+hi)/2+j*((hi-lo)*.5-.046),.095,.335,.029,.028)
     }
   }
   for(let b of [.123,.925,2.126])box(n,x,b,.07,.39,.143,.071)
   for(let b of [.328,1.144,1.864]){
     cyl('iron',.513*f,b,.108,.023,.092,9)
     box('iron',.444*f,b+.044,.11,.134,.031,.019)
   }
  }
  box(n,0,2.232,.078,1.274,.135,.131)
  box(m,0,2.329,.067,1.417,.074,.179)
  box(m,0,2.388,.06,1.46,.039,.204)
  box('blackiron',.065,.994,.111,.053,.19,.014)
  rod('brass',[.065,.98,.116],[.065,.98,.164],.017,9)
  sphere('brass',.065,.98,.164,.038,11,7)
  rod('brass',[.065,.924,.115],[.065,.924,.124],.01,9)
 })
}
function ends(){
 // Close off the rear above the stair vault, returning the edge of
 // the slab into the existing outside wall. Keep the church roof intact.
 block('dressed',2.313,9.816,9,15.741,15.627,16.841)
 block('dressed',9.551,10.645,9.006,15.718,9.664,15.997)
 block('dressed',10.18,10.701,8.984,15.716,5.218,9.939)
 block('dressed',1.993,2.422,8.994,15.729,11.21,15.871)
 block('ligature',2.29,2.513,8.999,9.232,11.253,15.492)
 block('ligature',9.462,9.821,8.974,9.23,9.656,12.421)
 block('ligature',10.083,10.273,8.963,9.237,5.665,9.762)
 // Arched recess on the return, visible over the railing.
 group(9.527,0,10.718,-PI/2,()=>{
    windowArch(0,11.658,.002,1.295,2.566,{m:'dressed',glass:'walnut',gridMat:'loftCase',trim:.122,nx:5,q:0})
    for(let i=0;i<15;i++)box('loftCase',0,11.737+i*.12,.019,1.283,.083,.037)
    box('ligature',0,11.59,.076,1.697,.106,.206)
 })
 door()
}
export function galleryWalk(){
 withSeed(764323,()=>grain(.526,()=>{
   flags()
   for(let i=0;i<3;i++){
     let a=bays[i],b=bays[i+1]
     web(a,b)
     ribs(a,i)
     piers(a,i)
   }
   ends()
   lamp(4.337,11.994,12.992,2.79,1.374,[.92,.959,1])
   lamp(7.582,11.726,10.766,2.119,1.167,[.919,.95,1])
   lamp(9.088,12.794,7.86,1.718,.976,[.897,.945,1])
 }))
}
