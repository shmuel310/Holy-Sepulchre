import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {ribVault} from './ribbed.mjs'
import {domeX,domeZ} from './crossPhotos.mjs'
import {crossSpring as H} from './pendentives.mjs'
// Harvey II and IV with *interior* estimates adjusted against the shared
// image stations in the upper crossing. Y is above the Rotunda pavement.
// Lower returns toward the galleries are interpolated between sections.
function rebate(x,y,z,w,h,q,n,m,deep,glass){
 group(x,0,z,PI,()=>{
    const r=w/2,s=h-archRise(r,q)
    // glass and grille at depth from the forward edge of the reveal
    windowArch(0,y+.046,-deep+ .023,w+.009,h-.021,{q,nx:n,m:'lead',trim:.038,glass,gridMat:'iron',n:18})
    archBand(m,0,y+s,.006,r-.015,.159,.217,q,24)
    mould('aspen',0,y+s,.127,r+.139,q,.034,24)
    for(let f of [-1,1]){
       box(m,f*(r+.072),y+s*.5,-.027,.165,s,.28)
       box('fossil',f*(r+.083),y+s-.037,.029,.254,.119,.273)
    }
    box(m,0,y-.049,.025,w+.435,.098,.3)
    if(n>0){
       railing('iron',0,y+.051,.017,w,.76,ceil(w/.171))
       lamp(0,y+h*.493,.63,2.48,.93,[1,.959,.87])
    }
 })
}
export function lights({start,end,bottom,top,inside,outside,at,low,height,width,light='opal',material='dressed',q=.113,n=4}){
 // Retain the jamb returns at the corner. The perpendicular
 // wall meets the inner face, leaving part of the side visible.
 const d=outside-inside,k=(inside+outside)*.5
 let a=start
 block(material,start,end,bottom,low,inside,outside,'B')
 const h=height-archRise(width*.5,q)
 for(let j=0;j<at.length;j++){
    let x=at[j],b=j===at.length-1?end:(x+at[j+1])*.5
    let W=min(b-x,x-a)
    archWall(material,x,low,k,W*2,top-low,d,width*.5,h,q,22,'T')
    if(x-W-a>.0001)block(material,a,x-W,low,top,inside,outside,'BT')
    if(b-x-W>.0001)block(material,x+W,b,low,top,inside,outside,'BT')
    rebate(x,low,inside,width,height,q,n,'basilica',min(d*.568,.532),light)
    if(j===0)block('sunstone',start,end,bottom,low,outside-.105,outside+.042,'BKT')
    archWall('sunstone',x,low,outside-.014,W*2,top-low,.109,width*.5,h,q,22,'TK')
    if(x-W-a>.0001)block('sunstone',a,x-W,low,top,outside-.089,outside+.041,'BTK')
    if(b-x-W>.0001)block('sunstone',x+W,b,low,top,outside-.089,outside+.041,'BTK')
    windowArch(x,low,outside+.041,width,height,{q,nx:n,trim:.123,n:24,m:'sunstone',glass:n?'glass':'inner',gridMat:'lead'})
    a=b
 }
}
// Grille with a quatrefoil spiralling towards the rosette in each bay.
// Captured in oblique views along the ledge above the Stone of Unction.
function railFlowers(w,h,ornate){
 const iron='iron',m=ornate?'antique':iron
 const n=Math.round(w/(ornate?.639:.569)),step=w/n
 for(let [y,b] of [[.031,.046],[h-.146,.042],[h-.025,.068]])box(iron,0,y,0,w,b,b)
 for(let i=0;i<=n;i++){
    let x=(i-n/2)*step
    box(iron,x,h*.49,0,i%3?.026:.054,h,.045)
    if(i%3===0)box(m,x,h-.137,0,.085,.103,.075)
    if(!i)continue
    let X=x-.5*step,j=h*.441
    const p=(u,v,d=0)=>[X+u*.489*step,j+v*(h-.164)*.5,d]
    if(!ornate){
      for(let a of [-1,1])coil(iron,[p(-1,0),p(0,a),p(1,0)],.017,4)
    }else{
      // elliptical wreath around the radiating petals
      let cp=(a,q=1)=>p(cos(a)*q,sin(a)*.934*q)
      let pts=[]
      for(let k=0;k<=14;k++)pts.push(cp(tau*k/14))
      coil(m,pts,.018,4)
      for(let k=0;k<6;k++){
         let a=tau*k/6
         coil(m,[cp(a-.309,.065),cp(a-.42,.719),cp(a,.922),cp(a+.428,.721),cp(a+.324,.065)],.014,4)
      }
      box(m,X,j,0,.108,.147,.066)
    }
 }
}
function leaves(x,y,z,w,extent){
 group(x,y,z,0,()=>{
   box('aspen',0,-.08,-.044,w,.278,.252)
   for(let [h,r] of [[-.227,.107],[.108,.151]])box('fossil',0,h,-.104,w+.06,.073,r+.203)
   if(!extent)return
   let n=Math.round(w/.276),r=w/n
   tag('furnish',()=>{
    for(let i=0;i<n;i++){
      let X=(i-(n-1)/2)*r
      let tip=[X,.042,-.197],base=[X,-.185,-.21]
      for(let s of [-1,1]){
        let a=[X+s*r*.412,.022,-.179],b=[X+s*r*.424,-.092,-.188]
        tri('fossil',base,b,tip)
        rod('palechalk',base,a,.031,5)
      }
      rod('honey',base,tip,.0214,5)
    }
   })
 })
}
export function balustrade(x,y,z,w,south){
 group(x,y,z,0,()=>{
   leaves(0,-.107,0,w,south)
   tag('furnish',()=>railFlowers(w,.973,south))
 })
}
function upperArcades(x,y,z,w,d,h,south,number=1,open=false){
 group(x,0,z,0,()=>{
   const wi=w/number
   let r=wi*.5-(number===2?.32:.435)
   let high=h-y,qs=.123,rise=archRise(r,qs),s=high-rise
   for(let i=0;i<number;i++){
     const U=(i+.5)*wi-w*.5
     archWall('dressed',U,y,d*.5,wi,15.827-y,d,r,s,qs,30,'BT')
     archBand('aspen',U,y+s,-.024,r-.045,.218,.214,qs,32)
     mould('fossil',U,y+s,-.136,r+.144,qs,.033,32)
     for(let f of [-1,1]){
       const C=U+f*(r+.123)
       box('basilica',C,y+s/2,-.023,.264,s,.219)
       box('aspen',C,y+s-.102,-.074,.331,.228,.31)
     }
     // Wall beyond the arcade. Light falls along it from the court.
     if(!open){
       group(U,0,d+.962,PI,()=>{
         block('inner',-wi*.5,wi*.5,y-.03,h+.365,-.404,.003)
         for(let v of (number===2?[0]:[-1,1])){
            let width=r*.651
            windowArch(v*r*.461,y+.058,.021,width*1.082,min(high-.792,2.917),{m:'aspen',trim:.086,glass:'walnut',nx:0,q:.065})
         }
         lamp(0,y+1.716,.512,1.358,1.216,[1,.843,.646])
       })
     }
   }
   if(number===2){
     group(0,0,.153,0,()=>column(0,y,0,.257,s+.098,'aspen','aspen',2,16))
   }
   block('floor',-.5*w,.5*w,y-.267,y,-.213,open?d+.14:d+1.281)
   balustrade(0,y+.029,-.23,w+.015,south)
 })
}

function head(x,y,z,w,r,high,d,mat='dressed'){
 const q=.5*(((high-y)/r)**2-1)
 archWall(mat,x,y-.031,z+d*.5,w,10.061-y,d,r,.031,q,38,'T')
 archBand('basilica',x,y,z-.048,r-.049,.268,.295,q,38)
 mould('aspen',x,y,z-.195,r+.207,q,.038,38)
}
// West and east windows seen through the deep reveals above the gallery.
function lateral({L,R,A,B,top,side0,side1,south,Y},f){
 let x=f<0?L:R,wall=f<0?side0:side1
 const w=B-A,m=(A+B)*.5,d=abs(x-wall)
 const east=(f>0)===south
 group(x,0,m,PI*.5*f,()=>{
    lights({start:-w*.5-.114,end:w*.5+.078,
            bottom:15.802,top,inside:0,outside:d,at:[south?-.309:.061],
            low:south?16.126:16.008,height:south?2.843:2.144,width:south?1.257:1.033,
            light:!east&&!south?'inner':'opal',n:!south&&!east?0:4})
    let h=south?(east?15.301:15.649):(east?15.48:15.153)
    let inner=south&&east
    if(inner)block('dressed',-.5*w,.5*w,9.891,15.82,.782,d)
    else upperArcades(0,Y,0,w,d,h,south,east?2:1)
    if(!inner){
       const s=south?6.036:5.465
       // In the west wall of the south transept the arch springs
       // further back than its upper storey. See the return at the screen.
       head(0,s,south?.826:0,w,w*.5-(south?.677:.545),south?9.736:8.918,south?d-.664:d)
       if(south)block('basilica',-w*.5,w*.5,9.816,10.058,.009,.899)
    }
    for(let j of [-1,1]){
       let X=j*(w*.5-.26)
       box('aspen',X,11.551,-.145,.555,3.553,.436,'BT')
       box('fossil',X,H-.173,-.114,.643,.313,.673,'T')
       box('aspen',X,H-.023,-.137,.74,.076,.713)
       if(!inner){
          let s=south?6.036:5.465
          box('basilica',X,.5*(s+Y),south?.73:-.072,.591,Y-s,.369,'BT')
          box('aspen',X,s-.05,south?.672:-.131,.746,.195,.574)
       }
    }
    box('sunstone',0,top-.271,d-.114,w+.065,.513,.417)
    parapet('sunstone',0,top-.024,d-.11,w+.215,.387,.37)
    // Horizontal dripstone steps around the buttress at either end.
    for(let j of [-1,1]){
      let X=(w*.5-.146)*j
      box('sunstone',X,(top+15.95)*.5,d+.067,.614,top-15.85,.423,'B')
      box('lime',X,top+.026,d+.114,.688,.119,.425)
    }
 })
}
function outer({L,R,A,B,Y,south,Z,top,side0,side1}){
 let x=.5*(L+R),w=R-L,d=Z-B
 lights({start:side0,end:side1,bottom:15.807,top,inside:B,outside:Z,
         at:[x-1.035,x+1.035],low:south?16.513:16.324,height:south?2.787:2.472,
         width:south?1.216:1.163,n:5})
 // The outermost quoin returns along the short end of the wall.
 for(let [j,k] of [[side0,-1],[side1,1]]){
    for(let i=0,n=11;i<n;i++){
      const t=(top-16.202)/n,c=t*(i+.5)+16.202
      const w=i%2?.739:.451,l=i%2?.419:.793
      box('sunstone',j-k*w*.5+k*.064,c,Z+.071-l*.5,w,t-.008,l,'BT')
    }
 }
 let count=south?2:1
 upperArcades(x,Y,B,w,d,south?15.135:15.303,south,count,true)
 if(south){
   // The two unequal arches spring from the double column below.
   // See model/calvaryBays for the continuation of the transept.
   // The soffits continue above the paired lancets of the parvis.
   for(let f of [-1,1]){
      let X=x+f*w*.249
      groin('basilica',X,12.676,B+d+2.538,w*.52,5.716,2.886,14)
   }
 }else{
   // Returns above the Byzantine double arcade to the north.
   block('dressed',L,R,9.161,Y,B,B+d,'T')
 }
 for(let f of [-1,1]){
    let i=f>0?R:L,tx=side0,ty=side1
    if(f<0)ty=L+.032
    else tx=R-.032
    block('basilica',tx,ty,south&&f>0?10.012:6.09,15.839,B,Z)
    let U=i-f*.134
    box('aspen',U,(H+Y)*.5,B-.087,.441,H-Y,.574,'BT')
    box('fossil',U,H-.155,B-.127,.551,.243,.655)
    box('aspen',U,H-.043,B-.127,.629,.108,.749)
    box('sunstone',U,(top+16.474)*.5,Z+.094,1.047,top-16.448,.361)
    box('wash',U,top+.048,Z+.129,1.211,.157,.464)
 }
 parapet('sunstone',.5*(side0+side1),top-.02,Z-.109,side1-side0+.045,.382,.399)
 for(let f of [-1,1])group(f<0?side0:side1,0,.5*(B+Z),f*PI*.5,()=>{
    parapet('sunstone',0,top-.02,-.108,d+.073,.378,.393)
 })
}
function walks(south){
 let l=16.301,r=25.675,z=south?6.864:6.659
 group((l+r)*.5,0,south?z:-z,south?0:PI,()=>{
    box('wash',0,10.128,0,r-l,.216,.886)
    box('aspen',0,10.243,.004,r-l+.127,.077,.94)
    if(!south){
       box('basilica',0,9.904,-.001,r-l,.205,.826)
       for(let x of [-4.014,-1.477,1.338,3.969]){
          rod('iron',[x,10.173,.119],[x,10.814,.119],.029,5)
          rod('iron',[x,9.445,.278],[x,9.445,1.192],.037,5)
       }
       box('iron',0,10.794,.12,r-l,.048,.049)
       box('iron',0,10.481,.12,r-l,.035,.043)
    }
 })
}
function arm(south){
 const p=south?
 {L:-4.571,R:4.377,A:7.028,B:15.826,Z:17.471,Y:10.052,top:22.525,side0:-6.553,side1:6.187,
   ridge:[18.904,20.033,19.986,20.067],peak:20.862,center:[-.127,11.353]}:
 {L:-4.346,R:4.551,A:7.109,B:13.642,Z:14.985,Y:9.766,top:21.95,side0:-6.433,side1:6.033,
   ridge:[19.038,19.343,19.451,19.26],peak:19.971,center:[.069,10.239]}
 let {L,R,A,B,Z,top,side0,side1,ridge,peak,center}=p
 p.south=south
 group(domeX,0,domeZ,south?0:PI,()=>{
   tint(south?.946:.851,()=>ribVault([[L,A],[R,A],[R,B],[L,B]],H,ridge,peak,{center,rad:south?.163:.143,depth:.212,boss:south?.206:.156,material:'rubblebed'}))
   for(let f of [-1,1])lateral(p,f)
   outer(p)
   block('terrace',side0-.032,side1+.032,top-.675,top,6.682,Z+.015)
   // Far end of the barrel is defined by a slightly smaller opening.
   let d=south?-.133:.133
   archWall('basilica',d,H-.049,A+.029,R-L+.669,8.042,.074,south?4.349:4.326,.049,south?.221:.279,64,'TIK')
   let xx=(R+L)*.5,zz=(A+B)*.5
   lamp(xx,15.831,zz,south?14.36:8.64,3.288,[1,.942,.863])
   if(!south){
      // Crosses of wrought metal with a suspension wire to the boss.
      rod('lead',[.086,10.239,7.114],[.086,11.028,7.114],.026,6)
      rod('lead',[-.145,10.766,7.114],[.313,10.766,7.114],.02,5)
      rod('iron',[.069,6.932,10.239],[.069,peak,10.239],.016,4)
   }
 })
 walks(south)
}
export function transepts(){
 arm(true);arm(false)
}

