import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
import {foot,floret,spot} from './bondsStone.mjs'
import {facing} from './magRoom.mjs'
import {cast} from './greekLights.mjs'
const pale='bondsPale',ash='bondsAsh',face='bondsFace',bronze='bondsIron',lip='bondsLip',gold='bondsGilt',gold2='brLight'
mat('bondsPier',0xffe6cd,'bondsPier',1,{art:true,metal:.206,glow:.133})
mat('bondsHigh',0xe1b492,'bondsHigh',1,{art:true,metal:.234,glow:.059})
export function painting(m,x,y,z,w,h){
 group(x,y,z,0,()=>{
    box('magTimber',0,0,0,w+.061,h+.067,.091)
    panel(m,0,0,.049,w,h,.171)
    for(let f of [-1,1]){
      let H=(w+.026)*.5
      box(lip,H*f,0,.051,.033,h+.051,.036)
      box(lip,0,(h+.026)*f*.5,.051,w,.033,.036)
      box(gold,(H-.012)*f,0,.068,.008,h+.001,.009)
      box(gold,0,(h+.002)*f*.5,.068,w-.017,.008,.009)
      let X=w*.373*f
      box(bronze,X,-h*.5-.097,-.031,.09,.161,.194)
      ellipsoid(lip,X,-h*.5-.084,.027,.056,.078,.066,9,5)
      sphere(ash,X,-h*.5-.169,.009,.016,7,4)
    }
 })
}
function sideScreen(x,w){
 let h=.588,r=(w-.241)*.25
 group(x,0,4.813,0,()=>{
   box(ash,0,.056,0,w,.095,.213)
   box(pale,0,.103,0,w+.008,.019,.222)
   box(pale,0,.921,0,w,.083,.234)
   box(ash,0,.96,0,w+.017,.017,.253)
   let s=(w-.226)*.25
   for(let f of [-1,1]){
     group(f*s,0,0,0,()=>{
       archWall(pale,0,h-.013,0,2*s,.326,.171,s-.023,.037,.027,20)
       for(let d of [-1,1]){
         archBand(ash,0,h+.023,.091*d,s-.034,.034,.028,.027,22)
         floret(0,.852,.091*d,.023)
       }
     })
   }
   for(let i of [-1,0,1])foot(i*s*2,.115,0,.619,.042,'bondsRose',true)
   floret(0,.784,.096,.056,ash,10)
   for(let f of [-1,1]){
     let u=(w/2-.057)*f
     box(pale,u,.552,0,.126,.896,.211)
     box(ash,u,.996,0,.123,.03,.207)
     // Four interlaced strands form a return at both ends of a post.
     group(u,0,0,0,()=>{
       let m=ash
       for(let i of [-1,1]){
         let p=[]
         for(let j=0;j<=72;j++){
           const a=PI*j/6
           p.push([.0347*i*cos(a),.203+j*.00923,.108+.007*i*sin(a)])
         }
         coil(m,p,.0084,4)
         rod(m,[i*.035,.203,.109],[0,.166,.108],.009,4)
         rod(m,[i*.035,.867,.109],[0,.904,.108],.009,4)
       }
       for(let i of [-1,1]){
         box(ash,.048*i,.553,-.104,.011,.805,.024)
       }
     })
   }
 })
}
function panelRow(start,end,y0,y1,z){
 facing(start,end,y0,y1,z,.361,.577,.814,['ntBlock',face,'ntLight',face,'ntSkin'],.452)
}
export function entry(){
 // The arch faces the aisle to the west. Its southern pier meets
 // the last gallery abutment and a narrow cupboard behind.
 const A=-.142,r=1.545,H=1.638,w=4.839,z=4.777,q=.168
 archWall(face,A,0,z,w,9.61,.496,r,H,q,42)
 for(let i=0;i<21;i++){
   let a=(i+.016)/21,b=(i+.982)/21
   uv(rand(),rand(),()=>archBand(pick([ash,face,'ntLight',face,'ntBand']),A,H,z,r-.018,.191,.536,q,3,a,b))
 }
 for(let f of [-1,1]){
   panelRow(f<0?-2.296:1.403,f<0?-1.689:2.019,.014,3.819,5.024)
 }
 panelRow(-2.289,2.018,3.818,8.169,5.024)
 box(ash,-2.152,1.634,4.675,.061,3.274,.586)
 box(face,-.029,4.608,4.429,4.891,.496,.286)
 sideScreen(-1.179,1.017);sideScreen(.919,.929)
 spot(-1.884,5.276,.021,.057,[1,.858,.584],.579)
 spot(1.474,5.236,.021,.059,[1,.827,.59],.673)
 painting('bondsPier',-.238,5.139,5.134,.936,1.894)
 lamp(-.973,4.525,6.392,1.054,.654,[1,.901,.677])
}
export function corona(){
 let R=.648,n=16
 group(.05,3.023,2.521,0,()=>{
   let m=bronze,g=gold,br=lip
   // Main band. The closed chain terminates at the crown of the
   // barrel. Viewed from below the inner edge has a separate lip.
   for(let y of [0,.148]){
     profile(m,0,y,0,[[-.016,R-.017],[-.016,R+.007],[-.011,R+.017],[.004,R+.017],[.012,R+.008],[.022,R+.004],[.022,R-.016]],48)
     tube(br,0,y-.014,0,R-.018,R-.018,.037,48,'',0,tau,true)
     tube(g,0,y-.004,0,R+.018,R+.018,.006,48)
   }
   ring(0,0,0,R,n,(j,a)=>{
     cyl(br,0,.018,0,.012,.122,8)
     sphere(g,0,-.011,0,.022,7,5)
     ellipsoid(br,0,-.041,0,.014,.028,.014,7,5)
     let p=(t,y)=>[(R+.006)*sin(t),y,(R+.006)*cos(t)-R]
     let w=tau/n
     for(let h of [1,-1]){
       let q=[]
       for(let i=0;i<=16;i++){
         let t=i/16,a=2.334*PI*t,b=(1.-t*.789)
         q.push(p(w*(.5+h*(.227+.211*cos(a)*b)),.077+.067*sin(a)*b))
       }
       coil(br,q,.008,5)
     }
     rod(br,p(w*.5,.022),p(w*.5,.149),.012,6)
     if(j%2){
       let C=[0,.341,.019]
       for(let f of [-1,1]){
         let Q=[[0,.08,.021],[.073*f,.11,.013],[.081*f,.191,.018],[.054*f,.257,.021],C]
         coil(br,Q,.009,5)
       }
       ellipsoid(gold2,0,.183,.011,.053,.079,.018,10,6)
       floret(0,.192,.032,.047,br)
       sphere(g,0,.338,.012,.016,7,4)
     }else{
       cast(br,[[.129,.009],[.166,.018],[.184,.021],[.191,.053],[.211,.063],[.259,.041],[.269,.053],[.276,.004]],12)
       cyl('ivory',0,.263,0,.017,.062,8)
       if(j%4===0){
         rod(m,[0,.263,-.034],[0,1.312,-R+.054],.008,6)
         for(let i=0;i<11;i++){
            let f=(i+.213)/11
            ellipsoid(br,0,.279+f*1.038,-.034+f*(-R+.088),.012,.024,.012,6,4)
         }
       }
     }
   })
   cast(br,[[1.214,.021],[1.25,.057],[1.278,.081],[1.294,.114],[1.348,.131],[1.372,.157],[1.4,.166],[1.467,.082]],22,true,.103,13)
   rod(m,[0,1.262,0],[0,1.514,0],.016,7)
   lamp(0,-.181,-.09,1.704,.928,[1,.827,.607])
   lamp(-.122,.772,.147,.963,.685,[1,.883,.724])
 })
}
