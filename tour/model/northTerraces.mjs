import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat,withSeed} from './geom.mjs'
// Roof outlines read from Harvey plate II, rotated to match the two
// drum centres. The terrace levels between the drawn sections and the
// return over the chapel are estimates. Surfaces fall towards outlets.
mat('friaryFlags',0xd2c0a8,'limestonePaving',6.75,{variation:.959,matte:.742})
mat('friaryStone',0xb29c85,'jerusalemStone',5.52,{matte:.775,variation:1.241})
mat('coating',0xc9baa8,'old',2.846,{matte:.753,variation:.703})
mat('capstone',0xb19983,'burn',1.596,{matte:.74,variation:1.067})
mat('flueRust',0x725540,'bronzed',.956,{metal:.21,variation:1.4})
mat('glassHeater',0x3d4b58,'metal',1.964,{metal:.25,bake:3,variation:.66})
mat('metalLip',0xb8b8b9,'metal',2.4,{metal:.368,variation:1.194})
const ash='friaryStone',top='friaryFlags',zinc='roofedge',wire='flueRust'
// Curbs and their light coping, partly displaced on the lower ranges.
function lip(X,Z,x,z,y,h=.453,d=.398,courses=true){
 link(X,Z,x,z,w=>{
   box(ash,0,y+h*.5-.021,0,w+d*.472,h+.074,d,'B')
   if(!courses){box('dressing',0,y+h,0,w+.154,.103,d+.059);return}
   box('capstone',0,y+h-.027,0,w+.119,.093,d+.062,'B')
   for(let i=0,n=ceil(w/.791);i<n;i++){
     let p=y+h+rand(.043,.056)
     tint(rand(.839,1.073),()=>box(pick(['dressing','wash','dressing','lime']),((i+.5)/n-.5)*w,p,.004,w/n-.008,.082,d+rand(.084,.117),'B'))
   }
 })
}
function grille(x,y,z,w,h,dir,n=5){
 group(x,y,z,dir,()=>{
    box('smut',0,0,0,w+.192,h+.273,.091,'K')
    box('night',0,.002,.061,w,h,.042,'K')
    for(let j=0;j<n;j++)box(j%3?'glassHeater':'iron',((j+.5)/n-.5)*w,.006,.096,w/n-.032,h-.056,.01,'K')
    for(let f of [-1,1]){
      box('lead',f*.5*w,0,.112,.059,h+.066,.043,'K')
      box('iron',0,f*h*.485,.106,w,.063,.044,'K')
    }
    box('iron',0,h*.247,.118,w,.041,.034)
    box('aspen',0,-.5*h-.081,.081,w+.288,.113,.203)
 })
}
function outlet(x,y,z,a,h){
 group(x,y,z,a,()=>{
   box('capstone',0,-.06,0,.386,.324,.583)
   rod(zinc,[0,.003,.024],[0,.014,.472],.081,9)
   coil(zinc,[[0,.014,.468],[0,-.171,.416],[0,-.337,.199],[0,-h,.178],[0,-h-.134,.47]],.071,8)
   for(let m=0;m<h-.325;m+=1.643){
     box(wire,0,-m-.362,.084,.089,.054,.158)
     cyl(wire,0,-m-.414,.187,.08,.093,8)
   }
 })
}
function curb(x,y,z,w,d,a=.642){
 box('capstone',x,y+a*.441,z,w,a*.932,d,'B')
 box('coating',x,y+a*.917,z,w+.119,.144,d+.213)
 box('lead',x,y+a-.047,z,w-.063,.142,d-.059)
 box('metalLip',x,y+a+.045,z,w-.042,.033,d-.071,'B')
 for(let i=-1;i<=1;i++)box(zinc,x+i*w*.371,y+a+.064,z,.068,.067,d)
}
function gallery(){
 // The outer returns of the Latin galleries step around the
 // Rotunda gallery rather than making a tangent to the drum.
 const L=[[-18.402,-21.052],[-4.147,-20.767],[-4.099,-22.949],[11.486,-22.949],[11.393,-20.415],[14.921,-20.445],[15.218,-7.201],[10.011,-7.131],[9.24,-11.332],[4.55,-14.373],[-6.803,-15.817],[-12.934,-10.286],[-16.048,-3.987],[-18.696,-3.987],[-18.69,-7.084],[-17.907,-11.122]]
 poly(top,L,15.667,16.154)
 block(ash,-17.928,-3.577,-.117,15.756,-21.018,-17.207)
 block(ash,-18.092,-15.031,-.179,15.793,-19.973,-9.517)
 block(ash,-16.371,-12.847,.016,15.76,-19.714,-13.133)
 poly(ash,[[-17.942,-12.288],[-16.671,-11.235],[-16.584,-4.034],[-18.654,-4.039],[-18.741,-7.112],[-17.846,-11.163]],.027,15.765)
 // The curved room below belongs to the Syriac Chapel.
 block(ash,-18.59,-16.677,6.121,15.792,-4.187,-3.552)
 poly(ash,[[-18.371,-21.049],[-4.033,-20.767],[-4.069,-17.904],[-18.201,-15.913]],-.233,15.982)
 poly(ash,[[-4.134,-22.931],[.218,-22.914],[.229,-21.981],[-1.731,-21.522],[-1.839,-20.273],[-4.173,-20.28]],.002,15.899)
 block('rough',-4.565,-2.561,-.144,15.852,-20.469,-16.991)
 // Ceiling above the narrow blind doorway directly north of the ring.
 block('wash',-3.657,3.029,7.965,8.611,-21.416,-17.267)
 block('ash',11.87,12.085,0,9.361,-23.124,-19.217)
 block('block',11.283,12.91,9.248,16.109,-22.8,-20.008)
 block('terrace',-.052,11.52,15.56,15.994,-29.689,-22.404)
 for(let [i,j,h] of [[0,1,.657],[1,2,.661],[2,3,1.218],[3,4,1.113],[4,5,.589],[12,13,.878],[13,14,.917],[14,15,.944],[15,0,1.065]])lip(...L[i],...L[j],16.154,h,.369)
 // Narrow service parapets above the masonry, flashed at the steps.
 lip(11.518,-22.844,11.587,-29.475,15.991,.61,.415)
 lip(.108,-22.78,.112,-29.411,15.988,.78,.396)
 lip(.085,-29.364,11.509,-29.521,15.981,.57,.393)
 for(let x of [-16.41,-13.15,-9.78,-6.463]){
    for(let y of [3.391,8.18,12.399])group(x,0,-21.029+.0197*(x+18.41),PI-.0197,()=>windowArch(0,y,.038,1.311,2.016,{m:'dressing',nx:3,q:.035}))
 }
 outlet(-17.66,16.174,-20.995,PI,13.71)
 outlet(-7.483,16.174,-20.827,PI,14.02)
 for(let z of [-16.831,-14.007])group(-18.3,0,z,-PI/2,()=>{
   for(let y of [4.771,8.704,12.672])windowArch(0,y,.059,1.037,2.289,{nx:4})
 })
 // Return to the semicircular range. The handrail stops short of
 // the two masonry vents rather than breaking off on the flat flags.
 lip(-10.536,-13.947,-10.577,-16.083,16.152,.493,.338)
 lip(-10.566,-16.138,-12.347,-16.142,16.152,.51,.331)
 curb(-10.565,16.094,-16.164,.931,.943,.885)
 curb(-12.341,16.102,-16.117,.694,.805,.757)
 // Slender shelter for the service stair on the inner west wall.
 group(-15.953,16.109,-16.706,.045,()=>{
   box('coating',0,.328,-.014,3.583,.621,6.918)
   block('dressing',-1.81,1.831,.471,2.738,-3.391,-2.933)
   for(let f of [-1,1])for(let i of [-1,0,1]){
     rod(wire,[f*1.618,.448,3.17*i],[f*1.618,2.826,3.17*i],.063,7)
     rod('iron',[1.656*f,1.972,i*3.17],[.691*f,2.762,i*3.17],.036)
     box('iron',0,2.699,i*3.215,3.473,.113,.178)
   }
   box(zinc,0,2.774,.041,3.741,.093,7.011)
   for(let j=0;j<9;j++)box('metalLip',0,2.848,-3.077+j*.782,3.742,.054,.049)
   for(let i=0;i<14;i++)box(ash,0,.681+i*.083,2.543-i*.346,2.894,.122,.374)
   railing('flueRust',0,.651,3.306,2.81,.986,9)
 })
 curb(10.579,16.123,-17.721,1.099,1.359,1.088)
 for(let [x,z] of [[-12.892,-16.077],[-8.045,-19.781],[-5.989,-18.763],[7.313,-20.838]]){
    cyl('rust',x,16.114,z,.081,.644,9)
    tube('wash',x,16.62,z,.143,.103,.246,11,'T')
 }
}

function northStore(){
 // The lower terrace comes around the north side of the apsidal
 // chapels, then steps up to the broad rectangle marked Latin Store.
 block('rough',33.893,37.311,5.285,9.915,-14.11,-11.4)
 block(ash,35.143,38.276,8.832,10.347,-12.93,-7.389)
 block('terrace',37.464,44.782,10.202,10.433,-21.987,-11.131)
 block('terrace',44.193,47.104,10.081,10.37,-15.692,-13.687)
 block('rough',40.751,46.938,-.079,10.241,-14.046,-13.34)
 block(ash,38.067,40.949,4.666,10.297,-19.023,-11.459)
 block('ash',37.329,38.387,9.924,10.448,-17.53,-10.727)
 lip(44.547,-21.733,44.547,-15.487,10.428,.653,.414)
 lip(44.396,-15.527,46.923,-15.524,10.37,.491,.313)
 lip(46.725,-15.503,46.718,-13.515,10.371,.469,.339)
 for(let z of [-16.726,-18.646,-20.746]){
   group(44.981,0,z,PI/2,()=>{
     windowArch(0,6.527,.008,1.105,2.238,{m:'wash',nx:4,q:.019})
   })
 }
 // Block above the arch from the North aisle into the ambulatory.
 block(ash,27.648,37.91,9.669,15.939,-15.627,-7.461)
 block(ash,34.063,37.917,9.463,16.158,-21.264,-15.502)
 block('ash',27.914,37.865,9.119,10.159,-11.421,-7.688)
 block('wash',27.452,28.501,15.006,15.928,-14.719,-7.224)
 block('aspen',37.491,37.871,10.128,16.091,-21.072,-7.447)
 poly(top,[[27.488,-15.222],[37.971,-15.134],[37.923,-7.388],[37.477,-7.206],[27.49,-7.152]],15.864,16.081)
 lip(37.74,-15.14,37.682,-7.392,16.079,.386,.348)
 lip(37.61,-7.47,27.561,-7.302,16.079,.388,.336)
 for(let z of [-9.151,-11.541,-13.914])group(37.934,0,z,PI/2,()=>{
   windowArch(0,11.88,.006,1.203,2.44,{q:.084,m:'dressing',nx:4})
   box('dressing',0,11.743,.059,1.644,.102,.316)
 })
 box('wash',37.901,15.815,-11.082,.293,.161,7.593)
 box('coating',37.847,10.571,-11.022,.273,.266,7.641)
 lip(40.619,-21.565,44.617,-21.605,10.419,.518,.362)
 lip(39.334,-21.392,40.619,-21.565,10.426,.473,.343)
 lip(44.574,-13.561,46.715,-13.557,10.359,.482,.321)
 curb(43.273,10.411,-18.535,1.419,2.631,.619)
 for(let z of [-20.84,-17.817,-15.404]){
    box('aspen',44.566,10.826,z,.53,.879,.542)
    box('wash',44.563,11.266,z,.597,.113,.587)
 }
 outlet(37.946,15.968,-14.989,PI/2,5.125)
 // A narrow return of the parapet by the roof of the transept.
 block(ash,37.413,37.886,10.373,16.179,-20.978,-14.788)
 grille(37.954,13.427,-16.939,1.912,1.51,PI/2,5)
 grille(37.954,13.44,-19.516,1.903,1.485,PI/2,4)
 lip(37.764,-19.525,37.723,-15.053,16.288,.592,.425)
 // The Coptic range runs on an angle to the transept.
 let P=[[22.893,-20.47],[34.008,-21.171],[39.196,-21.214],[39.118,-14.983],[27.667,-14.983],[15.062,-14.947],[11.028,-14.871],[10.569,-20.067]]
 poly(top,P,16.052,16.312)
 block('coating',38.07,39.163,10.305,16.125,-21.079,-15.094)
 block('friaryStone',37.831,39.131,10.333,16.152,-15.439,-15.026)
 outlet(38.821,16.241,-15.014,0,5.468)
 block('aspen',33.738,39.166,10.28,16.1,-21.175,-20.952)
 block('coating',37.894,38.188,10.416,16.199,-21.113,-15.121)
 for(let z of [-19.532,-17.699,-15.848]){
    group(39.179,0,z,PI/2,()=>windowArch(0,11.647,.003,1.013,2.429,{m:'ash',nx:3}))
 }
 for(let [i,j,h,d] of [[7,0,.535,.417],[0,1,.535,.417],[1,2,.574,.437],[2,3,.516,.331],[3,4,.611,.428]]){
    lip(...P[i],...P[j],16.299,h,d)
 }
 lip(27.665,-15.013,27.653,-18.018,16.31,.597,.562)
 lip(14.894,-15.373,14.673,-20.095,16.314,.562,.463)
 // Copings above the Latin gallery and the end of the crossing.
 for(let [x,X,z,Z,level] of [[27.852,37.614,-14.791,-7.729,16.067],[11.328,20.541,-19.551,-15.173,16.288],[23.584,33.517,-19.944,-15.221,16.309]]){
   for(let p of [z,Z]){
     box('capstone',(x+X)*.5,level+.034,p,X-x,.096,.159)
   }
   for(let i=0;i<3;i++){
     let u=mix(x,X,(i+.35)/3)
     box('capstone',u,level+.027,(z+Z)/2,.128,.082,Z-z)
   }
 }
 // A roof hatch stands at a change of level beside the north arm.
 curb(12.891,16.261,-19.035,1.156,1.409,.529)
 for(let x of [29.483,32.597,36.218]){
   let y=16.313
   box('wash',x,y+.039,-18.001,.399,.101,5.392)
   box('dressing',x,y+.083,-17.891,.146,.043,5.423)
 }
 for(let z of [-9.342,-11.421,-13.338]){
   box('dressing',37.766,16.473,z,.445,.328,.408)
 }
}
function chimney(x,y,z,h,r=.298){
 let m=pick(['citydark','lead','flueRust'])
 box(ash,x,y+.207,z,r*2.738,.419,r*2.531,'B')
 profile(m,x,y+.381,z,[[0,r],[h-.581,r],[h-.499,r*1.071],[h-.424,r*1.085],[h-.357,r*.817]],12)
 disk('night',x,y+h-.031,z,r*.869,12)
}
function heater(x,y,z,a,dark=false){
 group(x,y,z,a,()=>{
   // Pairs of blue collector plates on sloping metal frames.
   for(let f of [-1,1]){
      let x=f*.539,w=.489
      let Z=(u,v,d=0)=>[x+u,.182+v*1.111+d,1.612-v*1.398+d]
      quad('glassHeater',Z(-w,0),Z(w,0),Z(w,1),Z(-w,1))
      for(let j=0;j<=4;j++)rod(j===0||j===4?'metalLip':zinc,Z((j*.5-1)*w,0,.015),Z((j*.5-1)*w,1,.015),j%4===0?.023:.009,4)
      for(let j of [0,1])rod(zinc,Z(-w,j),Z(w,j),.034,4)
      rod('citydark',[f*.78,.024,.193],Z(f*.244,1),.036,5)
      box('smut',f*.782,.091,1.511,.173,.189,.133,'B')
   }
   let r=.297
   for(let f of [-1,1]){
      rod('citydark',[f*.227,.093,-.424],[f*.136,1.146,-.441],.027,5)
      rod('metalLip',[f*.683,.118,-.036],[f*.114,1.007,-.474],.022,5)
   }
   let m=dark?'citydark':'lead'
   profile(m,0,.743,-.429,[[0,.241],[.03,r],[1.392,r],[1.459,.257],[1.506,.149],[1.519,.029]],13)
   for(let h of [.792,2.068])cyl('iron',0,h,-.429,r+.011,.033,12)
   coil('metalLip',[[.473,.076,.779],[.469,.264,-.469],[.304,1.032,-.591],[.129,1.009,-.572]],.031,5)
 })
}
function covers(){
 for(let [x,z] of [[-10.88,-32.588],[-6.937,-32.992],[-3.699,-33.058],[-.338,-33.273],[3.588,-33.596],[7.249,-33.536],[10.983,-33.716],[15.085,-33.959]]){
   box('citydark',x,16.614,z,1.449,.413,1.286)
   box('coating',x,16.862,z,1.517,.128,1.395)
   for(let i of [-1,0,1])box('metalLip',x+.427*i,16.939,z,.072,.041,1.392)
 }
}


function friary(){
 // The friary service roof lies behind the measured galleries. Heights
 // derived from the parallax of the two elevated photographs, most
 // uncertain around the water tanks and the covered stair.
 const S=[[-13.621,-31.482],[-6.479,-31.461],[-6.308,-30.484],[24.911,-30.635],[24.804,-36.842],[-13.72,-36.428]]
 poly('citywall',S,-2.36,16.301,'B')
 poly('cityroof',S,16.287,16.472,'B')
 for(let j=0;j<S.length;j++)lip(...S[j],...S[(j+1)%S.length],16.471,j===2?.15:.257,.201,false)
 for(let x of [.822,4.786,8.486,12.372,16.245])heater(x,16.521,-35.031,.112,rand()<.184)
 heater(-10.921,16.477,-35.247,.029,true)
 box('citywall',22.961,16.966,-34.873,3.329,1.063,3.393)
 box('cityroof',22.935,17.553,-34.889,3.551,.153,3.441)
 grille(23.283,17.052,-33.18,1.846,.763,.02)
 chimney(23.465,17.534,-34.183,1.437,.219)
 covers()
 // Two lengths at different levels on the facade above the sacristy.
 for(let [x,z,w] of [[-10.038,-31.421,7.15],[9.384,-30.515,31.374]]){
   for(let i=0;i<floor(w/3.384);i++){
     let N=floor(w/3.384),u=x+(i+.463-N/2)*w/N
     grille(u,14.279,z-(u-x)*.005,2.407,1.513,.006)
     for(let y of [6.44,9.88])grille(u,y,z-(u-x)*.005,1.583,1.257,.006,3)
   }
   outlet(x-w*.448,16.587,z,.01,14.329)
   outlet(x+w*.45,16.58,z-.056,.01,13.825)
 }
 for(let z of [-35.166,-32.871])for(let y of [7.972,11.188,14.346])grille(-13.725,y,z,1.432,1.729,-PI*.5,3)
 for(let x=-11.183;x<24;x+=2.898)for(let y of [9.532,13.059]){
    grille(x,y,-36.513-x*.0111,1.21,1.916,PI,4)
    if(y>12&&x<8){
       box('cityash',x,12.173,-36.988-x*.0111,2.321,.221,.975)
       railing('citydark',x,12.257,-37.417-x*.0111,2.239,.858,7)
    }
 }
 // Narrow roofs to the east, sloping canopy behind two tanks.
 let E=[[26.125,-28.514],[43.382,-28.739],[43.245,-40.683],[26.743,-41.025]]
 poly('cityash',E,-1,15.319,'B')
 poly('cityroof',E,15.313,15.483,'B')
 for(let j=0;j<E.length;j++)lip(...E[j],...E[(j+1)%E.length],15.478,j===0?.35:.296,.255,false)
 for(let x of [27.032,30.986,34.981,38.597,41.659]){
   let z=-28.478-(x-26.12)*.014
   box('citydark',x,16.346,z,.093,1.748,.107)
   rod('citydark',[x,15.723,z-.683],[x,16.814,z],.038,5)
   for(let h of [6.191,10.092,13.006])group(x,0,z,.014,()=>windowArch(0,h,.052,1.178,1.952,{m:'cityash',nx:3,q:.046}))
 }
 for(let t of [.162,.611])for(let h of [16.291,17.015]){
   let f=s=>[mix(26.99,41.673,s),h-.133*sin(s*PI*4)**2,-28.498-s*.202]
   coil('citydark',Array.from({length:11},(_,i)=>f((t<.4?0:.5)+i/20)),.019,4)
 }
 for(let z=-39.272;z<=-29.;z+=2.827)for(let y of [7.836,11.234,13.71])grille(43.407,y,z,1.646,1.387,PI*.5)
 block('cityash',26.687,43.303,15.407,16.093,-40.723,-33.087,'B')
 block('metalLip',26.491,43.388,16.06,16.202,-40.801,-32.983,'B')
 for(let j=0;j<6;j++)box('citydark',27.883+2.592*j,15.837,-33.019,1.301,.346,.194)
 for(let [x,z] of [[39.31,-37.542],[41.1,-37.812],[38.392,-39.165]]){
   cyl('citydark',x,16.179,z,.558,1.101,12)
   tube('lead',x,17.265,z,.575,.217,.084,12,'T')
 }
}
export function northTerraces(){
 grain(1.314,()=>{
   gallery()
   northStore()
   // Solid portions immediately behind the chapel apse and behind the
   // door to the closed sacristy. Leave the upper gallery lights clear.
   block(ash,11.836,25.862,-.185,8.241,-27.369,-20.788)
   block(ash,26.173,39.468,-.535,8.106,-27.682,-21.217)
   block(ash,39.346,44.644,-.359,6.995,-24.842,-21.122)
   block(ash,11.863,24.911,-.203,8.855,-20.894,-20.17)
   block(ash,25.688,34.629,-.253,8.679,-21.517,-20.864)
   block('terrace',11.873,25.979,8.051,9.174,-27.43,-20.259)
   block('terrace',25.964,39.575,8.014,9.367,-27.743,-20.98)
   block('terrace',39.322,44.763,6.808,7.269,-24.899,-21.053)
   lip(11.851,-27.191,25.639,-27.175,9.17,.527,.33)
   lip(26.266,-27.562,39.271,-27.527,9.36,.427,.327)
   group(-3.413,0,-22.419,PI,()=>{
     windowArch(0,12.369,.552,1.3,2.166,{nx:5})
   })
 })
 // These roofs form the near part of the urban context. Excluding
 // them from a section view reveals the measured nave and chapels.
 tag('context',()=>zone('precinct',()=>withSeed(247651,()=>grain(2.137,friary))))
}

