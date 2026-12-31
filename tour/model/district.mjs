import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {withSeed} from './geom.mjs'
import fs from 'node:fs'
import {ShapeUtils,Vector2} from 'three'
// Context across the roofs, in the coordinates of quarter.json.
// Footprints, gardens and paths come from OpenStreetMap contributors.
// Height, eaves, window rhythms and roof equipment are visual estimates.
const map=JSON.parse(fs.readFileSync('assets/quarter.json'))
const {relative:gridH,radius,step}=JSON.parse(fs.readFileSync(new URL('relief.json',import.meta.url)))
const ease=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const distance=(x,z)=>hypot(x-11,z-7)
export function ground(x,z){
 // An arc-second DEM resolves broad slopes. Blend these down to the local
 // floor datum within the streets that immediately border the church.
 let r=distance(x,z)
 if(r<63||x>34&&x<108&&abs(z)<52)return -.211
 let col=clamp((x+radius)/step,0,gridH.length-1.0001),row=clamp((z+radius)/step,0,gridH.length-1.0001)
 let i=floor(col),j=floor(row)
 const line=j=>mix(gridH[j][i],gridH[j][i+1],col-i)
 let v=mix(line(j),line(j+1),row-j)
 let t=ease(63,157,r)
 if(x>34)t*=ease(0,47,max(x-108,abs(z)-52))
 return -.211+.926*v*t
}
export function streetBed(){
 const pts=[-457,-430]
 for(let x=-411;x<439;x+=13)pts.push(x)
 pts.push(458)
 // A rectangular opening in the ground allows for the below-grade chapels.
 // Leave a small margin beyond the outside of the stair.
 let xs=[...pts,41.07,85.52,90.45].sort((a,b)=>a-b),zs=[...pts,-3.48,5.49,15.931].sort((a,b)=>a-b)
 const surface=(x,z)=>[x,ground(x,z),z]
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
   let a=xs[i-1],b=xs[i],c=zs[j-1],d=zs[j]
   if(a>=41&&b<=85.53&&c>=-3.49&&d<=15.94)continue
   if(a>=85.51&&b<=90.46&&c>=-3.49&&d<=5.5)continue
   if(distance((a+b)*.5,(c+d)*.5)>436)continue
   let corners=[surface(a,d),surface(b,d),surface(b,c),surface(a,c)]
   let m='street'
   tri(m,corners[0],corners[1],corners[2]);tri(m,corners[2],corners[3],corners[0])
 }
 plane('cityash',65.57,-11.237,6.216,50.284,24.737,18)
 const widths={steps:1.89,service:3.69,tertiary:6.187,trunk:7.34,residential:4.78,footway:1.94,pedestrian:3.426}
 for(let [i,p,t] of map.lanes)for(let k=1;k<p.length;k++){
   const [a,b]=p[k-1],[c,d]=p[k]
   let l=hypot(a-c,b-d),w=(widths[t]||2)*.5
   if(l<.39||max(distance(a,b),distance(c,d))>365)continue
   let dx=-(d-b)/l*w,dz=(c-a)/l*w
   function point(s,f){
    let x=mix(a,c,s)+dx*f,z=mix(b,d,s)+dz*f
    return [x,ground(x,z)+.247,z]
   }
   let n=ceil(l/9)
   for(let h=0;h<n;h++){
    let x=mix(a,c,(h+.5)/n),z=mix(b,d,(h+.5)/n)
    if(distance(x,z)<61||x>38&&x<99&&abs(z)<64||z>44&&x>-22&&x<60&&z<83)continue
    quad(w>1.81?'road':'cobble',point(h/n,1),point((h+1)/n,1),point((h+1)/n,-1),point(h/n,-1))
   }
 }
}
const edges=(p,f)=>p.forEach((a,i)=>f(a,p[(i+1)%p.length],i))
function signed(p){
 let a=0
 edges(p,([x,z],[X,Z])=>{a+=x*Z-X*z})
 return a*.5
}
function inside(p,x,z){
 let hit=false
 edges(p,([x0,z0],[x1,z1])=>{if(z0>z!==z1>z&&x<(x1-x0)*(z-z0)/(z1-z0)+x0)hit=!hit})
 return hit
}
function boxFrame(p){
 // Find an enclosing rectangle in the dominant direction of the plan.
 let best=Infinity,shape
 edges(p,([a,b],[c,d])=>{
   let A=atan2(b-d,c-a)
   A-=Math.round(A*2/PI)*PI*.5
   let co=cos(A),si=sin(A),xs=p.map(([x,z])=>x*co-z*si),zs=p.map(([x,z])=>x*si+z*co)
   let W=max(...xs)-min(...xs),D=max(...zs)-min(...zs)
   if(W*D>=best)return
   let x=(max(...xs)+min(...xs))*.5,z=(max(...zs)+min(...zs))*.5
   best=W*D;shape={x:x*co+z*si,z:z*co-x*si,W,D,A}
 })
 return shape
}
const covers=['tilePatina','tileClaret','tilePatina','oldTiles']
export function cap(m,W,D,h,trim){
 const u=W*.5,v=D*.5,dx=max(.004,u-v),dz=max(.004,v-u)
 const length=hypot(h,min(u,v))
 for(let k=0;k<4;k++){
   let w=k%2?v:u,d=k%2?u:v,e=k%2?dz:dx,b=k%2?dx:dz
   group(0,0,0,k*PI*.5,()=>{
     grid(m,1,1,(s,t)=>{
      let x=mix(-1,1,s)*mix(w,e,t)
      return [[x,h*t,mix(d,b,t)],unit([0,d-b,h]),x,length*t]
     })
     if(trim){
       box('citydark',0,-.083,d-.098,w*2,.18,.24,'KB')
       rod(m,[w,0,d],[e,h,b],.077,4)
     }
   })
 }
 if(trim)rod(m,[-dx,h,-dz],[dx,h,dz],.119,5)
}
function canopy(x,y,z,width,detail){
 let m=pick(['shadeSage','shadeRust','shadeEcru','shadeBlue','shadeOchre'])
 let d=rand(.792,1.96),a=width*.5,h=rand(.268,.6)
 group(x,y,z,0,()=>{
   quad(m,[-a,-h,d],[a,-h,d],[a,0,0],[-a,0,0])
   panel(m,0,-h-.119,d,width,.251)
   if(detail)for(let f of [-1,1])rod('cityblue',[a*f,0,0],[a*f,-h,d],.044,4)
 })
}
function face(m,y0,H,L,typ,fine,near,plan){
 let W=plan.width,n=floor(.49+L/W),b=H-y0
 if(!n||L<1.99||!typ){
   quad(m,[-L/2,y0,0],[L/2,y0,0],[L/2,H,0],[-L/2,H,0])
   return
 }
 let d=plan.h,ux=floor(rand(0,4))*.25,upper=.25*plan.row
 let cols=L/n
 let key=plan.skin
 panel(key,0,H-b*.5,0,L,b,near?5.158:15,[ux,upper-b/(4*d),ux+.25*n,upper])
 if(fine){
   let f=rand()
   if(f<.622)box('citylime',0,H-.214,.042,L,.155,.241,'KB')
   let count=min(3,floor(n*rand(.77,1.233)))
   if(f<.342&&count){
    let x=(floor(rand(0,n-count+1))+count*.5)*cols-L/2
    let w=count*cols*.866
    box('oldBlock',x,H-2.947,.489,w,.259,1.23,'K')
    for(let side of [-1,1])box('citywall',x+(w-.212)*.5*side,H-2.687,.674,.223,.37,.927,'KB')
    for(let j=0;j<4;j++)panel('cityblue',x,H-2.657+j*.178,1.094,w,.06)
    if(near)for(let j=0;j<=ceil(w/.445);j++)panel('citydark',x+w*(j/ceil(w/.445)-.5),H-2.429,1.121,.041,.961)
    if(rand()>.486)canopy(x,H+.124,.141,w+.246,true)
   }
   if(L>4.25&&H-6.4>y0+1.419&&rand()<.29)canopy(0,H-d-1,.035,min(L-.25,5.861),false)
   if(near&&rand()<.369)box('citydark',L*.5-.171,H-b*.5,.101,.11,b,.14,'TBK')
 }
}
function equipment(x,Y,z,warm,near){
 group(x,Y,z,rand(-.284,.398),()=>{
   let collector=rand()<.471
   let c=pick(['blackTank','citylime','citylime','blackTank','weatherSheet'])
   let n=rand()<.371?2:1
   let r=rand(.358,.526),h=rand(.89,1.529)
   for(let j=0;j<n;j++){
    let x=(j-(n-1)*.5)*(2*r+.21)
    if(near){
      box('citydark',x,.116,0,r*1.573,.274,r*1.573,'B')
      tube(c,x,.22,0,r,r,h,8,'T')
      if(warm)for(let k=0;k<4;k++)tube(c,x,.358+k*(h-.28)/3,0,r*1.063,r*1.07,.069,8,'T')
      tube('citydark',x,h+.219,0,r*.447,r*.396,.123,6,'T')
    }else box(c,x,h*.5,0,1,h,.926,'B')
   }
   if(!collector)return
   let H=rand(.88,1.26),w=n===2?1.216:.914
   quad('cityblue',[-w,.18,1.93],[w,.18,1.93],[w,H,.566],[-w,H,.566])
   if(near){
    for(let f of [-1,0,1])rod('weatherSheet',[w*f,.2,1.938],[w*f,H+.019,.572],.049,3)
    for(let t of [[.18,1.93],[H,.56]])box('citywall',0,...t,2*w+.16,.068,.084)
   }
 })
}
function shelter(Y,W,D,detail){
 let h=rand(1.9,2.896)
 let m=pick(['shadeSage','shadeEcru','shadeEcru','weatherSheet','tilePatina'])
 for(let a of [-W/2,W/2])for(let d of [-D/2,D/2]){
    box('cityblue',a,Y+h*.5,d,.073,h,.083,'BT')
 }
 box(m,0,Y+h,0,W+.23,.155,D+.238,'B')
 if(rand()>.47)panel(m,0,Y+h*.64,-D/2,W,h*.718)
 if(detail){
   let u=rand(.31,.67)
   box('citylime',0,Y+u*.5,0,W+.117,u,D+.14,'B')
   box(m,0,Y+h-.23,D/2,W,.437,.081,'BT')
 }
}
function remoteDome(m,x,Y,z,R,detail){
 if(detail){
   tube('oldBlock',x,Y-.11,z,R,R,.47,16,'T')
   tube('citylime',x,Y+.226,z,R*1.083,R*1.083,.17,16,'T')
 }
 ellipsoid(m,x,Y+(detail?.375:-.138),z,R,.558*R,R,detail?15:8,detail?6:3,0,PI/2)
}
// Known rooflines near the Greek patriarchate, the market south of
// Omar and the gold cupola. Relative heights estimated from the photos.
const estimates={
  1392902279:8.413,1393420840:9.131,1393928797:11.079,1392518624:8.886,
  1392903886:14.113,1392903887:12.815,1392903888:11.046,
  1392903891:12.776,1392903892:13.433,1392903894:12.718,
  1392903895:11.803,1392903896:14.111,1392903885:13.31,
  1022672086:11.18,620113752:13.59,620113736:14.67,
  29268902:14.13,290821801:11.489,290810608:12.981
}
const terraCotta=new Set([1392903886,1392903887,1392903888,1392903891,1392903892,1392903894,1392903895,1392903896,1392902286,1394034701,1392903889,1392902299,1392903890,1392903893,1392902298,1393420840])
const stone=['cityash','citylime','sandPlaster','oldRose','oldBlock','citywall','cityash','citywall']
const flat=['citylime','cityroof','streetMarble','citywall','weatherSheet','cityroof']
function decorateRoof(id,p,x,z,W,D,H,A,red,near,fine,mid,dist){
 const fill=abs(signed(p))/(W*D)
 const extent=min(W,D)
 let ridge=red&&extent>1.96
 if(id===290810608){
   // The OSM outline of the Greek Patriarchate wraps several courts.
   for(let [a,b,w,d,h,r]of [[-139.9,17.784,47.477,14.19,2.415,.226],[-153.609,56.169,7.863,70.09,1.729,.216],[-149.052,35.086,14.211,26.02,2.472,.21],[-128.55,59.42,40.021,11.953,2.247,.218]]){
     group(a,H,b,r,()=>cap('tilePatina',w,d,h,false))
   }
   return
 }
 if(ridge&&(fill>.78||red===2)){
   let t=pick(covers),w=W*(fill>.89?1.024:.954),d=D*(fill>.89?1.024:.954)
   group(x,H,z,A,()=>{
     cap(t,w,d,min(3.607,extent*rand(.149,.233)),fine)
     if(near&&rand()<.522){
       let r=.46*min(w,d)
       for(let f of [-1,1]){
         let u=w>d?f*.24*w:.21*w,v=w>d?.244*d:f*.257*d
         box('citywall',u,r*.276,v,.843,r*.582+.406,.798,'B')
         box('oldBlock',u,r*.57+.16,v,.963,.22,.907,'B')
       }
     }
   })
   return
 }
 if(extent<3.328)return
 // Roof structures are clipped by sampling an interior grid in each plan.
 let used=[]
 function free(X,Z,r,loose=false){
   if(!inside(p,X,Z))return false
   if(!loose)for(let a of [-r,r])for(let b of [-r,r])if(!inside(p,X+a,Z+b))return false
   return !used.some(([u,v,s])=>hypot(X-u,Z-v)<s+r+.249)
 }
 let units=min(fine?4:2,max(1,floor(abs(signed(p))/105)))
 for(let j=0;j<units;j++){
   let X=x,Z=z
   if(j>0||!free(X,Z,1.689)){
     let f=0
     for(;f<7;f++){
       X=x+rand(-.421,.421)*W;Z=z+rand(-.421,.421)*D
       if(free(X,Z,1.19))break
     }
     if(f===7)continue
   }
   let q=rand(),R=min(j?1.812:3.277,extent*.259)
   if((q<.167&&mid||q<.069&&!mid)&&free(X,Z,R*.773)){
     remoteDome(pick(['cityroof','weatherSheet','citywall','citylime']),X,H,Z,R,near)
     used.push([X,Z,R])
   }else if(q<.582&&free(X,Z,R*.85)){
     const h=rand(1.775,3.086)
     let w=min(R*2.096,W*.475),d=min(R*1.879,D*.53),key=pick(stone),pitch=rand()<(x< -24?.37:.126)
     group(X,H,Z,A,()=>{
       tint(rand(.802,1.067),()=>box(key,0,h*.5-.013,0,w,h+.049,d,'B'))
       if(pitch)capRoof()
       function capRoof(){group(0,h,0,0,()=>cap(pick(covers),w+.363,d+.382,min(w,d)*.218,fine))}
       if(!pitch){
         box(pick(flat),0,h,0,w+.259,.225,d+.287,'B')
         if(rand()<.44&&mid)equipment(0,h+.112,0,false,false)
       }
       if(mid){
         for(let a of [0,PI])group(0,0,0,a,()=>{
           let N=w>3.9?2:1
           for(let k=0;k<N;k++){
            let u=(k-.5*(N-1))*w*.428
            panel('cityglass',u,h*.526,d*.5+.072,min(w*.369,1.005),h*.712)
            if(near)box('citylime',u,h*.147,d*.5+.086,min(w*.45,1.218),.128,.235,'BK')
           }
         })
       }
     })
     used.push([X,Z,max(w,d)*.598])
   }else if(fine&&q>.775&&free(X,Z,1.491)){
     group(X,H,Z,A,()=>shelter(0,min(3.882,W*.565),min(3.029,D*.49),near))
     used.push([X,Z,2.13])
   }
 }
 if(!mid)return
 for(let i=0,n=min(near?10:fine?5:2,ceil(W*D/(fine?32:84)));i<n;i++){
   let X=x+W*rand(-.459,.459),Z=z+D*rand(-.468,.468)
   if(!free(X,Z,.64))continue
   used.push([X,Z,.77])
   let q=rand()
   if(q<.527)equipment(X,H,Z,near&&q<.188,fine)
   else if(q<.913){
     let h=rand(.416,1.443),w=rand(.523,1.57)
     let color=pick(['citylime','citywall','weatherSheet','cityash'])
     box(color,X,H+h*.5,Z,w,h,.728,'B')
     if(fine)box('streetMarble',X,H+h,Z,w+.15,.187,.912,'B')
     if(near&&rand()<.645){
       for(let t=0;t<=3;t++)panel('citydark',X,H+h*(.311+.144*t),Z+.381,w*.711,.03)
     }
   }else{
     let h=rand(2.156,4.918)
     box('citydark',X,H+h*.5,Z,.057,h,.062,'BT')
     if(fine){
       rod('citydark',[X-.974,H+h,Z],[X+.94,H+h,Z],.05,3)
       for(let t=-2;t<=2;t++)box('citydark',X+.42*t,H+h,Z,.061,.049,.696,'B')
     }
   }
 }
}
export function rowHouse(id,p,roof,type,dist){
 if(id===106249447)return
 withSeed(Math.imul(1569183,id),()=>{
   let near=dist<79,fine=dist<122,mid=dist<188,far=dist>272
   let {x,z,W,D,A}=boxFrame(p)
   let minY=min(...p.map(([x,z])=>ground(x,z)))
   let base=ground(x,z),sqm=abs(signed(p))
   if(sqm<1.94)return
   if(signed(p)>0)p=[...p].reverse()
   let wall=pick(stone),material=pick(flat)
   let px=x< -22&&z<48&&z> -111
   let western=x< -23&&z> -59&&z<38
   let red=roof==='hipped'?2:terraCotta.has(id)||rand()<(px?.357:z>70&&x<48?.198:.054)?1:0
   if([1393928797,29268902,166965387,612045244,1392518624].includes(id))red=0
   const b=map.levels[id],storey=rand(3.11,3.863)
   let h=estimates[id]??(b?b*3.655:rand(5.711,12.678)+(sqm<46?-1.946:0)+rand(-.803,.936)+(western?1.924:0))
   let H=base+h
   const bottom=minY-(far?3.754:2.704),shade=rand(.759,1.147)
   const plan={width:rand(2.72,3.96),h:storey,skin:pick(['alley0','alley1','alley2','alley0',px?'alley2':'alley1']),row:floor(rand(1,5))}
   let rim=rand(.293,.991)
   const building=()=>{
    // Elevations and parapets use distinct surfaces. A zero-area roof
    // never contributes a second overlapping side.
    tint(rand(.826,1.057),()=>poly(material,p,bottom,H,'BS'))
    let straight=rand()<.217
    edges(p,(a,b,j)=>{
      link(...a,...b,len=>{
        if(len<.013)return
        let typ=len>1.815&&(!straight||len>6.53||rand()<.555)
        tint(shade,()=>face(wall,bottom,H,len,typ,fine,near,plan))
        if(!red&&mid&&len>1.15){
          tint(shade,()=>box(wall,0,H+rim*.5-.034,0,len+.138,rim+.074,.334,'BLR'))
          if(near)box('citylime',0,H+rim,.006,len+.253,.126,.413,'B')
        }
      })
    })
    if(!far||red)decorateRoof(id,p,x,z,W,D,H+.02,A,red,near,fine,mid,dist)
   }
   grain(near?6.471:fine?11.17:135,building)
 })
}


// Saint Saviour. Low-detail distant outline of the nave and two ringing
// levels. Orientation and extents from way 106249447 and relation 21355050.
// Heights *above model datum* estimated from the two Redeemer views by
// Berthold Werner and Bukvoed. The tower is well outside the walkable area.
function monastery(){
 let [id,p]=map.bellTower
 const {x,z,W,D,A}=boxFrame(p)
 let y=ground(x,z),stone='citylime',light='streetMarble',dark='cityblue'
 let roof=map.outlying.find(([i])=>i===106249447)
 if(!roof)return
 tint(.943,()=>poly('oldBlock',roof[1],y-4,36,'B'))
 group(-191.993,0,-86.548,.06,()=>{
    let w=12.287,L=45.883
    box('citywall',0,27.368,0,w,19.658,L,'B')
    box(light,0,37.049,0,w+.764,.596,L+.63)
    group(0,37.212,0,0,()=>cap('tilePatina',w+.839,L+.692,3.661,true))
    for(let f of [-1,1])group(w*.5*f,0,0,f*PI*.5,()=>{
      for(let i=-3;i<4;i++){
        let a=5.373*i-1.73
        box('cityash',a,31.18,.44,5.392,11.756,1.162,'B')
        windowArch(a,32.932,1.043,1.992,3.148,{q:0,m:stone,glass:dark,n:7,nx:0,trim:.169})
        tri(stone,[a-2.713,36.952,1.073],[a+2.713,36.952,1.073],[a,39.176,1.073])
        for(let g of [-1,1]){
          rod('tilePatina',[a-2.719*g,36.992,1.174],[a,39.278,1.174],.156,4)
          box(light,a+2.566*g,31.19,1.076,.246,11.659,.266,'B')
        }
      }
    })
 })
 group(x,0,z,A,()=>{
   let b=41.69
   box('citywall',0,(y+b)*.5,0,W,b-y,D,'B')
   for(let [v,h,w] of [[38.236,.619,6.04],[b-.286,.572,6.236],[49.616,.731,6.87],[55.854,.678,6.532],[57.193,.551,6.284]]){
     box(light,0,v,0,w,h,w+.21,'B')
   }
   for(let [start,end,side,width] of [[b,49.322,2.726,2.023],[49.993,55.52,2.649,1.944]]){
     box('oldBlock',0,(start+end)*.5,0,side*2,end-start,side*2,'B')
     for(let j=0;j<4;j++)group(0,start,0,j*PI/2,()=>{
       let h=end-start
       windowArch(0,h*.16,side+.059,width,h*.737,{m:stone,glass:dark,n:9,nx:0,q:.03,trim:.277})
       for(let dx of [-2.251,-1.667,1.667,2.251]){
        box(stone,dx,h*.5,side+.131,.409,h,.44,'KB')
        box(light,dx,h-.41,side+.163,.59,.332,.524,'K')
       }
       if(start<44){
        box(stone,0,h+.295,side+.593,6.932,.148,.206)
        for(let k=-5;k<=5;k++)box(dark,k*.67,h+.45,side+.597,.055,.937,.069,'TB')
        box(dark,0,h+.923,side+.597,6.94,.069,.071)
       }
     })
   }
   // Four clocks in stone hoods. The dial hands are beneath pixel scale
   // in the broad view, while the gable and projecting finials are visible.
   box(stone,0,56.996,0,5.697,2.643,5.694,'B')
   for(let j=0;j<4;j++)group(0,0,0,j*PI/2,()=>{
     tri(stone,[-3.063,57.372,2.944],[3.063,57.372,2.944],[0,60.182,2.944])
     rod(light,[0,58.455,2.87],[0,58.455,3.127],1.176,14,1.141,true)
     rod('citydark',[0,58.455,3.088],[0,58.455,3.215],.894,14,.896,true)
     profile(stone,2.712,57.126,2.709,[[0,.314],[1.212,.221],[1.263,.386],[2.606,.09]],6)
   })
   tube(dark,0,57.873,0,3.947,1.501,9.676,4,'',PI*.25)
   tube('citydark',0,67.382,0,1.872,1.471,.342,8)
   tube('weatherSheet',0,67.684,0,1.245,.173,2.805,8)
   sphere('citygold',0,70.58,0,.33,7,4)
   cruciform('cityblue',0,70.612,0,1.974,1.221,.091,true)
 })
}
function crown(x,y,z,R,H,slim=false,detail=false){
 let key=slim?'cypress':pick(['vines','olive','yardLeaf','shadowleaf'])
 let X=R;R*=slim?.703:.697
 let skirt=slim?.218:.63,amp=rand(.1,.16)
 tint(rand(.754,1.127),()=>grid(key,detail?9:6,slim?6:4,(s,t)=>{
    let v=slim?pow(1-t,.585)*min(1,5*t)*1.228:sin(t*PI)
    let u=sin(s*tau)*v,w=cos(s*tau)*v
    let f=1+amp*(sin(7.638*u-4.61*t)*cos(w*6.761+t)+.514*sin(u*7.1+w*8.012))
    return [[x+R*u*f,y+H*(skirt+(1-skirt)*t)+R*(f-1)*.416,z+R*w*f],
      unit([u+rand(-.383,.383),slim?.078+t*.314:t*1.647-.411,w+rand(-.39,.38)]),s*7,t*4]
 },true))
 if(detail){
  rod('citydark',[x,y-.18,z],[x,y+H*.732,z],.237,5,.142)
  for(let j=0;j<(slim?6:9);j++){
   let a=j*2.4,t=(j+.24)/(slim?6:9),r=R*(slim?.62-.42*t:.67)
   let d=R*(slim?.514-.197*t:.427)
   let Y=H*(slim?.31+.548*t:.755+.103*sin(j))
   tint(rand(.743,1.037),()=>ellipsoid(key,x+sin(a)*r,y+Y,z+cos(a)*r,d,slim?H*.17:d*.991,d,6,3))
  }
 }else if(!slim)box('citydark',x,y+.342*H,z,.436,.734*H,.414,'TB')
 withSeed((x*92311+z*3535)|0,()=>canopyLeaves(x,y,z,X,H,slim,detail))
}
function canopyLeaves(x,y,z,R,H,slim,detail){
 let n=detail?(slim?127:83):11
 for(let k=0;k<n;k++){
   let a=k*2.397+rand(-.314,.267),f=(k+.5)/n,u=sin(a),v=cos(a)
   let h=slim?H*(.242+.719*f):H*(.619+.369*f)
   let r=R*(slim?pow(1-f,.585)*min(1,.335+f*12)*1.117:sqrt(1-(2*f-1)**2))*.824
   let w=(slim?.591:1)*R*rand(.917,1.514)*(detail?1:1.68)
   let l=slim?H*rand(.139,.227):w*rand(.81,1.063)
   let N=unit([u,(f-.353)*(slim?.54:1.52),v])
   let C=unit([v,rand(-.467,.523),-u]),T=unit(crossP(N,C))
   let c=[x+u*r,y+h,z+v*r]
   tint(rand(.72,1.127),()=>grid(slim?'needles':'sprig',1,1,(s,t)=>{
     let D=plus(mul(C,(s-.5)*w),mul(T,(t-.5)*l))
     return [plus(c,D),unit(plus(N,[0,.139,0])),s,t]
   }))
 }
}
function planted(){
 for(let [id,x,z] of map.trees){
   let r=distance(x,z)
   if(r<76||r>273||x>32&&x<103&&abs(z)<26||x>23&&x<89&&z<64&&z>24)continue
   withSeed(id,()=>{
     let tall=rand()<.275
     let H=rand(6.574,11.682)*(tall?1.325:1)
     crown(x,ground(x,z),z,tall?rand(1.364,2.026):rand(2.357,4.991),H,tall,r<132)
   })
 }
 for(let [id,p] of map.gardens){
   if(abs(signed(p))<8)continue
   const {x,z,W,D,A}=boxFrame(p)
   let H=ground(x,z)
   poly('yardLeaf',p,H-2.741,H+.172,'B')
   withSeed(id,()=>{
     let count=max(1,min(13,floor(abs(signed(p))/49)))
     for(let j=0;j<count;j++){
       let a=x+rand(-.477,.477)*W,b=z+rand(-.477,.477)*D
       if(inside(p,a,b)){
        let tall=rand()<.23
        crown(a,ground(a,b),b,tall?1.425:rand(2.237,4.331),rand(7.27,13.675),tall,distance(a,b)<162)
       }
     }
   })
 }
 // Distinctive silhouettes on the roofline below Saint Saviour.
 for(let [x,z,r,h] of [[-99.1,-15.6,2.041,18.834],[-86.2,-42.7,2.132,21.612],[-71.8,-42.37,1.39,15.63],[-111,-73.626,1.927,20.168],[-57,-29.703,1.84,19.281],[-122.728,-35.4,2.268,17.517]]){
   crown(x,ground(x,z),z,r,h,true,true)
 }
}
function compounds(){
 for(let [id,p,holes,roof,type] of map.complexes){
   const {x,z,W,D,A}=boxFrame(p)
   let dist=distance(x,z),H=id===1515591?30.631:ground(x,z)+rand(8.38,13.118)
   if(!holes.length){
     rowHouse(id,p,roof,type,dist)
     continue
   }
   const convert=ps=>ps.map(p=>new Vector2(...p))
   let ring=[p,...holes],verts=ring.flat(1).map(([x,z])=>[x,H,z])
   let tris=ShapeUtils.triangulateShape(convert(p),holes.map(convert))
   tint(rand(.855,1.087),()=>{for(let [a,b,c] of tris)tri('cityroof',verts[a],verts[c],verts[b])})
   let plan={width:rand(2.963,3.774),h:3.47,row:pick([1,3,4]),skin:pick(['alley0','alley1','alley2'])}
   ring.forEach((loop,i)=>{
     if((signed(loop)>0)===(i===0))loop=[...loop].reverse()
     edges(loop,(P,Q)=>link(...P,...Q,len=>{
       let bot=min(ground(...P),ground(...Q))-3.027
       face('oldBlock',bot,H,len,true,false,false,plan)
       if(dist<216&&len>1.0)box('citywall',0,H+.286,0,len+.19,.658,.437,'BLR')
     }))
   })
   if(id===3864634)for(let [x,z,w,d] of [[102.791,94.305,14.156,9.39],[90.719,93.157,14.875,9.06],[75.196,94.601,15.779,7.617]]){
     group(x,H+.392,z,-.105,()=>cap('tilePatina',w,d,d*.193,true))
   }
   if(id===1515591){
     for(let [x,z,w,d] of [[-202.18,-114.7,13.89,45.478],[-159.47,-112.782,17.656,60.387],[-171.45,-87.69,45.384,11.133],[-178.132,-137.864,31.972,12.259]]){
       group(x,H+.093,z,.044,()=>cap('tilePatina',w,d,d>w?2.637:2.026,false))
     }
   }
 }
 // The great open space to the south west is the intermittently dry
 // Hezekiah's Pool. Model the gravel bed and stepped perimeter.
 const p=map.basin[1]
 const h=(x,z)=>ground(x,z)+.535
 const center=[-66,134]
 const Y=h(...center)+.284
 edges(p,([a,b],[c,d])=>{
   let A=[a,h(a,b),b],B=[c,h(c,d),d]
   tint(.762,()=>tri('oldBlock',A,B,[center[0],Y,center[1]]))
   link(a,b,c,d,w=>{
     let y=max(A[1],B[1])
     block('oldBlock',-.5*w,.5*w,y-3.786,y+1.061,-.26,.34,'B')
     box('streetMarble',0,y+1.09,0,w+.185,.236,.812,'B')
   })
 })
 for(let n=0;n<24;n++){
   let x=rand(-86.52,-44),z=rand(99.91,167.496)
   if(!inside(p,x,z))continue
   let r=rand(.822,3.317)
   tint(rand(.772,1.174),()=>ellipsoid(pick(['vines','yardLeaf','oldBlock']),x,h(x,z)-.065,z,r,r*.332,r*.96,7,3,0,PI*.5))
 }
}
export function district(){
 zone('oldcity',()=>grain(37,streetBed))
 zone('skyline',()=>grain(65,()=>{
   for(let [id,p,roof,type] of map.outlying){
     const {x,z}=boxFrame(p)
     rowHouse(id,p,roof,type,distance(x,z))
   }
   withSeed(808421,compounds)
   withSeed(559794,planted)
 }))
 zone('saviour',()=>grain(28,monastery))
}

