import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {votive,iconFrame} from './fixtures.mjs'
import {rect} from './watchWall.mjs'

// Metalwork repeated on the stair, gallery and bridge. Two mirrored
// birds share a scalloped vessel. The stair top rail may rise or fall.
export function screenRail(w,h,n,f=0,m='iron',rail='blackiron'){
 let step=w/n
 const stick=(a,b,r=.009,k=5)=>rod(m,a,b,r,k)
 const hoop=(x,y,r,s,t)=>coil(m,Array.from({length:t+1},(_,i)=>[x+r*sin(tau*i/t),y+s*cos(tau*i/t),0]),.0084,4)
 rod(rail,[-w/2,h,0],[w/2,h+f,0],.029,8)
 stick([-w/2,.092,0],[w/2,f+.092,0],.011)
 for(let i=0;i<=n;i++){
   let x=-w/2+step*i,y=f*i/n
   box(m,x,y+h*.5,0,.019,h+.046,.021)
   if(i===n)continue
   group(x+step*.5,y+.5*(h+f/n+.064),0,0,()=>{
     let r=min(step*.426,.334,(h-abs(f/n)-.094)*.463)
     hoop(0,0,r,r,32)
     stick([-r,-.073,0],[r,-.073,0])
     for(let k=-3;k<=3;k++){
       let a=.233*k
       let x=sin(a)*r
       stick([x,-cos(a)*r,0],[x*1.29,-.073,0],.0065,4)
     }
     for(let s of [-1,1]){
       stick([.67*r*s,.288*r,0],[r*.424*s,r*.469,0],.007)
       let pts=[[.213,.419],[.121,.728],[.154,.784],[.251,.717],[.451,.485],[.716,.364],[.811,.273],[.776,.19],[.667,.166],[.412,.26],[.277,.331],[.18,.294],[.156,.216],[.183,.107],[.412,.062],[.646,.034],[.826,-.028],[.925,-.123]]
       coil(m,pts.map(([a,b])=>[a*r*s,b*r,0]),.0073,4)
       stick([s*.166*r,.683*r,0],[s*.029*r,.612*r,0],.013,5)
       hoop(s*.169*r,-.086*r,.132*r,.11*r,8)
       if(!f)for(let g of [-1,1])hoop(s*(step*.5-.075),g*(h*.5-.139),.058,.058,10)
     }
     if(f)for(let g of [-1,1]){
       let y=.5*g*(h-.24),x=Math.sign(f)*g*(step*.5-.118)
       hoop(x,y,.084,.084,12)
     }
   })
 }
}
function gallery(){
 // The intrados on the face nearest the Stone was traced across
 // the photographs taken from two landings on the climb to Calvary.
 const r=2.738,q=.197,Y=2.394,c=12.306,x=11.069,d=1.103
 group(x,0,c,PI/2,()=>{
   archWall('dressed',0,-.044,0,7.777,6.049,d,r,Y+.044,q,48)
   for(let f of [-1,1]){
     for(let i=0;i<30;i++){
       let m=i%3?'dressed':'basilica'
       tint(rand(.647,.841),()=>archBand(m,0,Y,f*(d*.5+.003),r,.372,.021,q,2,(i+.018)/30,(i+.982)/30,f>0?'K':'F'))
     }
     mould('aspen',0,Y,f*(d*.5+.014),r+.013,q,.024,44)
     for(let s of [-1,1]){
       let dx=s*(r+.19)
       box('ancient',dx,Y-.067,f*.542,.463,.112,.153)
       box('chisel',dx,Y-.135,f*.542,.412,.041,.127)
       for(let h=0;h<5;h++){
         tint(rand(.829,.991),()=>box('ancient',dx-.002*s,.226+h*.438,f*.537,.343,.426,.047))
       }
     }
   }
   // Two unequal gallery bays are set back from the voussoirs.
   for(let [pos,radius,s] of [[-1.841,.904,1],[1.641,.891,-1]]){
     let y=6.004,h=6.903,axis=pos+.089
     archWall('dressed',pos,y,0,3.452,3.797,d,radius,h-y,.038,36,'TLR')
     archBand('dressed',pos,h,.574,radius+.009,.416,.125,.038,32)
     mould('chisel',pos,h,.618,radius+.394,.038,.034,34)
     archBand('basilica',pos,h,.572,radius+.454,.232,.083,.039,32)
     box('dressed',pos+.928*s,6.168,.031,.104,.327,1.081)
     block('aspen',pos-.829,pos+.886,5.962,6.034,-.571,.602)
     group(axis,6.029,.631,0,()=>screenRail(2.941,.824,4))
     votive(pos,7.58,.778,.974,.101,'vessel','oxidised')
   }
   block('basilica',-3.884,-3.559,5.993,12.18,-d*.5,d*.5)
   block('basilica',3.346,3.887,5.985,12.18,-d*.5,d*.5)
   block('basilica',-.159,.268,6.002,9.819,-.537,.494)
   block('basilica',-3.884,3.884,9.712,15.857,-.554,.55)
   box('ancient',-.129,6.157,.594,1.916,.335,.139)
   windowArch(-.125,6.346,.617,.587,1.382,{nx:0,q:0,glass:'walnut',m:'oxidised',trim:.034})
   tint(2.251,()=>{
     panel('bridgeWest',-.129,6.891,.649,.511,1.022,.196,[226/1280,1-334/961,277/1280,1-238/961])
     for(let [s,u,v,l,b] of [[1,876,431,925,526],[-1,388,424,432,501]]){
       let h=s>0?5.127:5.19
       iconFrame('womenWest',s>0?2.364:-2.321,h,.587,.496,.891,'oxidised',rect('womenWest',[u,v,l,b]))
     }
   })
   // Paired paintings attached to the sloping soffits.
   for(let f of [-1,1]){
     let X=r*.997,h=1.086
     let P=(u,v)=>[f*(X-.625*v),Y+.036+1.67*v,u*h-.517]
     grid(f<0?'womenSouth':'bridgeWest',5,7,(u,v)=>{
       let a=407+39*u+51*(1-v),b=505+11*u+122*(1-v)
       if(f<0){a=mix(92,269,u)*(1-v)+mix(43,242,u)*v;b=mix(346+6*u,111+13*u,v)}
       return [P(u,v),unit([-f,-.345,0]),a/1280,1-b/(f<0?850:961)]
     },f<0)
     for(let g of [0,1]){
       rod('walnut',P(g,1),[f*(X-.388),Y+1.706,P(g,1)[2]],.033,6)
       rod('gold',P(0,g),P(1,g),.027,6)
       rod('oxidised',P(g,0),P(g,1),.022,6)
     }
   }
   votive(0,4.494,0,1.134,.139,'vesselHot','oxidised')
   lamp(.092,4.537,0,1.49,.358,[1,.92,.753],.333)
 })
}
function oriel(){
 // Projecting closed wooden gallery and the little doorway below.
 block('dressed',11.581,14.69,-.043,9.741,7.071,8.328)
 for(let j=1;j<=11;j++)block('bedjoint',11.592,14.683,.389*j,.389*j+.005,8.324,8.333,'K')
 group(12.489,0,8.374,0,()=>{
   windowArch(0,.045,0,.857,1.954,{m:'dressed',trim:.094,q:0,nx:0,glass:'honey'})
   for(let i=-3;i<=3;i++){
     let h=1.491+sqrt(.425**2-(i*.112)**2)
     box('ochreDoor',.112*i,h*.5+.076,.016,.103,h-.072,.061)
   }
   for(let y of [.466,1.365])box('honey',0,y,.042,.841,.088,.046)
   sphere('womenCup',.231,.921,.092,.029)
   box('oxidised',.251,.913,.066,.077,.219,.012)
   rod('ochreDoor',[0,2.326,-.018],[0,2.326,.071],.131,19,.13,true)
   cruciform('blackiron',0,2.247,.076,.162,.116,.027,true)
   box('ancient',.668,2.01,-.03,.192,4.04,.099)
   box('aspen',-.624,2.01,-.03,.207,4.04,.099)
 })
 const x0=11.359,x1=14.116,z=9.152,z0=8.167
 let mat='wheat'
 block(mat,x0,x1,4.933,5.814,z0,z)
 block(mat,x0-.027,x1+.032,4.906,5.009,z0,z+.036)
 block('oxidised',x0-.033,x1+.039,5.036,5.073,z0,z+.04)
 block('womenRoof',x0-.043,x1+.034,5.813,5.884,z0,z+.057)
 for(let [a,r,b,w,n] of [[(x0+x1)*.5,z,0,x1-x0,3],[x1,(z0+z)*.5,PI/2,z-z0,1],[x0,(z0+z)*.5,-PI/2,z-z0,1]]){
    group(a,0,r,b,()=>{
      block(mat,-w/2,w/2,5.855,6.961,-.078,.005)
      let h=w*.5+.038
      for(let f of [-1,1]){
        tri(mat,[0,f<0?6.942:7.459,.007],[0,f<0?7.459:6.942,.007],[f*h,6.942,.007])
        rod('womenRoof',[0,7.459,.008],[f*h,6.942,.008],.043)
      }
      for(let i=0;i<n;i++){
        let X=(i+.5-n*.5)*w/n
        windowArch(X,5.895,.026,w/n*.762,1.053,{q:.037,nx:2,m:'wheat',gridMat:'wheat',trim:.039,glass:'bottle'})
      }
    })
 }
 quad('wheat',[x0,6.951,z0],[x1,6.951,z0],[x1,7.364,z],[x0,7.364,z])
 for(let x of [11.55,12.794,13.989]){
   const A=[[0,4.129],[.083,4.351],[.288,4.614],[.556,4.823],[.758,4.946],[0,4.957]]
   poly('wheat',[[x-.117,8.306],[x+.114,8.306],[x+.114,8.355],[x-.117,8.355]],4.117,4.951)
   group(x,0,8.311,0,()=>{
      for(let f of [-1,1]){
        for(let j=1;j<A.length-1;j++)tri('wheat',[.131*f,4.957,0],[.131*f,A[j-(f==-1?1:0)][1],A[j-(f==-1?1:0)][0]],[.131*f,A[j-(f===1?1:0)][1],A[j-(f===1?1:0)][0]])
      }
      for(let j=1;j<A.length;j++)quad('wheat',[-.133,A[j-1][1],A[j-1][0]],[.133,A[j-1][1],A[j-1][0]],[.133,A[j][1],A[j][0]],[-.133,A[j][1],A[j][0]])
      sphere('womenCup',0,4.116,.049,.057)
   })
 }
}
export function watchBridge(){
 withSeed(137170,()=>grain(.499,()=>{
   gallery()
   oriel()
   // Deep soffit and curtain between the bridge and the crossing arch.
   block('basilica',11.072,14.862,9.718,10.161,7.329,16.435)
   groin('dressed',13.222,6.947,11.983,3.822,7.484,2.709)
   block('aspen',10.223,11.203,8.997,15.931,7.974,16.033)
   block('basilica',10.671,11.765,-.035,10.237,7.946,8.637)
   block('dressed',10.178,11.673,.021,5.982,15.026,17.084)
   block('dressed',10.103,15.711,.001,10.266,15.585,17.49)
   block('dressed',12.175,15.644,6.412,10.422,15.141,16.52)
   lamp(10.93,6.748,10.806,7.553,1.296,[.863,.902,1])
   lamp(12.647,6.843,13.888,6.986,1.546,[1,.917,.726])
 }))
}
