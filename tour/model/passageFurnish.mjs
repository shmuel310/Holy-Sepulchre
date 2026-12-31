import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {low,high,entranceX,entranceZ,exitX,exitZ,exitSlope,exitLevel,stairZ,stairWidth,turnX,turnWidth,footX,lastX,rises,rise,tread,footY,treadX} from './passageFrame.mjs'
import {fabric,smooth,hammerStone} from './courtKit.mjs'

import {mount} from './passageScreens.mjs'
const C='angelCedar',D='angelDark',A='angelGesso',B='angelLeaf',S='angelNickel',W='angelEdge',L='angelLinen',K='angelRelief',F='angelFelt'
const G='angelRail',I='angelInk',M='angelRuby',J='angelGarnet',R='angelScarlet',P='angelPearl',U='angelPeacock',T='angelThread',SB='angelBack',SE='angelSeat'
function scatter(m,x,y,a,w,d,n){
 // Use one strip per full repeat. UV coordinates stay in the source map.
 for(let i=0;i<n;i++){
   let z=a+(i+.5)*d/n
   quad(m,[x-w/2,y,z+d/n*.501],[x+w/2,y,z+d/n*.501],[x+w/2,y,z-d/n*.501],[x-w/2,y,z-d/n*.501],.215,[0,0,1,1])
 }
}
function paving(upper){
 let back=upper?14.675:6.22
 if(!upper){
    for(let i=-1;i<=1;i++)scatter('mikaelGround',i*1.725,.004,.038,1.726,6.176,4)
    scatter('mikaelGround',0,.042,-3.385,1.911,3.462,2)
    block('angelBinding',-.798,.836,.004,.016,.715,6.248,'B')
    scatter('mikaelRunner',.019,.017,.732,1.601,5.502,4)
    for(let i of [-1,1]){
      for(let j=0;j<3;j++)box(j===2?T:'angelBinding',.019+i*(.811-j*.009),.019,3.486,.006,.008,5.509)
    }
    for(let i=0;i<117;i++){
      let x=mix(-.792,.829,i/116)
      rod(T,[x,.019,.741],[x+rand(-.008,.009),.009,.673+rand(-.01,.011)],.004,3,.002)
    }
 }else{
    block('angelFloorRed',-1.548,1.697,-.018,.007,.023,back,'B')
    block('angelWorn',-2.701,-1.533,-.054,0,.046,back,'B')
    block(I,-.632,.439,.006,.016,.029,8.727,'B')
    scatter('tetraRunner',-.096,.018,.038,1.039,8.676,8)
    scatter('mikaelRunner',0,.04,-3.3,1.795,3.337,2)
    for(let i of [-1,1]){
      rod(T,[-.096+i*.513,.018,.044],[-.096+i*.513,.018,8.708],.009,6)
    }
    // A fold across the central aisle is recorded in Eichmann's view.
    fabric('angelBinding',16,8,(s,t)=>[-.628+1.072*s,.012+.046*sin(t*PI)*(.781+.219*sin(7*s)),3.218-.156*t+.096*s],([x,y,z])=>[x,-z])
 }
}
export function shield(x,y,z,k,m){
 // Four arms carry groups of small lozenges and a foot. Also used in
 // low relief on the sides of the episcopal chair.
 const P=(a,b,d=0)=>[x+a*k,y+b*k,z+d*k]
 for(let u=0;u<4;u++){
   let a=PI*u*.5
   let place=(v,w)=>P(v*cos(a)-w*sin(a),v*sin(a)+w*cos(a))
   const bead=(v,w,r)=>{
     let b=place(v,w)
     let h=plus(b,[0,0,r*k*.316])
     const vtx=i=>plus(b,[cos(i*PI/2)*r*k,sin(i*PI/2)*r*k,0])
     for(let i=0;i<4;i++)tri(m,h,vtx(i),vtx(i+1))
   }
   bead(.47,0,.203);bead(.698,0,.19);bead(.239,.239,.166);bead(.47,.207,.12);bead(.47,-.207,.12)
   rod(m,place(.172,.312),place(.587,-.089),k*.042,4)
   rod(m,place(.172,-.312),place(.587,.089),k*.042,4)
 }
 rod(m,P(0,-.478),P(0,-1.267),k*.057,4)
 rod(m,P(-.243,-1.278),P(.243,-1.278),k*.079,4)
 box(m,x,y,z,k*.229,k*.229,k*.038)
}
function cover(upper,x,y,z,w,h,d){
 let m=upper?'tetraBrocade':'mikaelBrocade',e=upper?'angelThread':'angelFelt'
 box(e,x,y+h*.558,z,w*.985,h*.854,d*.93,'BF')
 group(x,y,z,0,()=>{
  for(let k=0;k<4;k++)group(0,0,0,k*PI*.5,()=>{
    let a=k%2?d:w,b=k%2?w:d
    function draw(u,v){
      let s=u-.5,px=s*(a+.052*(1-v)),py=v*h+.018*sin(u*29)*(1-v)
      let depth=.019*sin(tau*(7*u+.093*cos(v*4)))+.007*sin(tau*15*u+4*v)+.019
      return [px,py,b*.5+depth*(1-v*v)]
    }
    fabric(m,75,11,draw,(p,u,v)=>[u,v])
    fabric(e,63,2,(s,t)=>plus(draw(s,t*.037),[0,0,.006]),([x,y])=>[x,y])
    for(let i=0;i<40;i++){
       let p=draw((i+.5)/40,0)
       rod(T,p,minus(p,[rand(-.005,.005),rand(.023,.041),0]),.002,3)
    }
  })
  scatter(m,0,h+.001,-d*.5,w,d,1)
 })
}
function sanctuary(upper){
 // Modelled for views through the central arch. The unrecorded sides
 // of the altar are an interpretation of the front cloth and canopy.
 let z=upper?-1.317:-1.469,w=upper?1.077:1.2
 let h=upper?1.031:1.017,d=.736,a=z-d*.5,b=z+d*.5
 let wood=upper?C:K
 block('angelBinding',-.774,.774,.042,.093,a-.44,b+.336)
 scatter('mikaelRunner',0,.094,a-.435,1.51,1.489,1)
 cover(upper,.016,.116,z,w,h-.116,d)
 let x=upper?.016:.117
 let X=upper?.528:.593
 let top=upper?1.821:1.969
 for(let q of [-1,1])for(let y of [a-.013,b-.068]){
   let p=[0,.031],HH=top-h
   let steps=[[0,.049],[.031,.049],[.034,.037],[.063,.037],[.08,.029],[.234,.024],[.25,.038],[.276,.04],[.29,.035],[.315,.029],[.36,.033],[.393,.028],[.442,.031],[.471,.023],[.488,.028],[.49,.036],[.51,.037],[.533,.026],[.807,.024],[.832,.029],[.879,.044],[.897,.041],[.908,.029],[.992,.036],[1,.046]]
   profile(wood,q*X,h,y,steps.map(([b,r])=>[b*HH,r]),10)
   for(let f of [.084,.31,.525,.886])tube(B,q*X,h+f*HH,y,.037,.037,.013,11)
 }
 box(wood,0,top+.058,z,w+.196,.138,d+.213)
 for(let f of [-1,1])box(A,0,top+.064+.062*f,b+.092,w+.248,.023,.05)
 for(let j=-2;j<=2;j++)cruciform(B,j*.214,top+.014,b+.111,.096,.065,.007)
 mount(upper?'tetraLight':'mikaelMary',x,h+.436,a-.104,.578,.787,.073,B)
 rod(B,[x-.094,h+.072,z+.164],[x+.084,h+.072,z+.164],.007,6)
 profile(B,x,h+.004,z+.165,[[0,.064],[.014,.064],[.021,.048],[.065,.022],[.076,.026],[.083,.027],[.106,.014],[.179,.008],[.193,.018],[.218,.009]],10)
 cruciform(B,x,h+.189,z+.165,.177,.132,.009,true)
 for(let sign of [-1,1]){
   let xx=x+sign*.338
   profile(A,xx,h,z+.127,[[0,.033],[.021,.03],[.037,.014],[.112,.012],[.123,.028],[.139,.033],[.142,.018]],9)
   tube('angelWax',xx,h+.129,z+.127,.011,.01,.187,9,'T')
   ellipsoid('angelLamp',xx,h+.333,z+.127,.007,.021,.006,7,5)
 }
 lamp(.179,h+.559,b-.127,.685,.297,[1,.887,.611])
 lamp(-.372,h+.036,b+.379,.572,.496,[1,.847,.557])
 // A second curtain, pulled back from the opening.
 for(let s of [-1,1]){
   fabric(upper?'angelGarnet':M,29,13,(u,v)=>[s*(.344+.087*sin(PI*v))+(u-.5)*.165,.038+v*1.736,-.201+.032*sin(u*29+v*3)],([x,y])=>[x,y])
 }
 // Fine, slack chain attached within the doorway.
 let chain=t=>[mix(-.374,.374,t),1.023-.129*(1-(2*t-1)**2),.206+.015*cos(PI*t)]
 for(let i=0;i<29;i++){
   let u=i/29,v=(i+1)/29
   let p=chain(u),q=chain(v)
   let shift=i%2?[0,.004,0]:[0,0,.004]
   for(let g of [-1,1])rod(S,plus(p,mul(shift,g)),plus(q,mul(shift,g)),.0017,4)
   rod(S,minus(p,shift),plus(p,shift),.0016,4)
 }
}
export function crossStand(x,y,z,m,k=.146){
 tube(m,x,y,z,.036,.028,.017,10,'T')
 tube(m,x,y+.013,z,.012,.008,.107,9)
 shield(x,y+k*.931,z,k*.36,m)
}
function lectern(upper,left){
 let x=left?(upper?-.846:-.738):upper?.764:.951
 let z=left?.455:.694
 let m=left?(upper?L:R):(upper?F:C)
 let height=left?1.005:1.026
 let w=left?.464:.542,d=left?.348:.406
 group(x,0,z,left?-.061:.051,()=>{
    for(let f of [-1,1])for(let e of [-1,1]){
      box(D,f*w*.41,.062,e*d*.41,.067,.11,.074)
    }
    for(let [y,b,c,k] of [[.109,.098,.093,m],[.551,.85,0,m],[.973,.086,.051,m],[1.013,.031,.083,left?D:m]]){
       box(k,0,y,0,w+c,b,d+c)
    }
    if(!left){
       let front=d*.5+.01
       for(let q of [-1,1]){
         box(m,q*(w*.5-.019),.568,front,.038,.868,.034)
         box(m,0,.568+q*.368,front,w,.039,.046)
       }
       box(m,0,.48,front,w-.116,.439,.019)
       box(m,0,.559,front+.02,w-.032,.02,.026)
       for(let i=0;i<3;i++){
         let y=1.05+i*.031
         box(i===0?I:J,-.081,y,.064,.194,.031,.132)
         box('linen',-.084,y,.072,.185,.019,.128)
       }
    }
    profile(C,0,1.03,-.051,[[0,.107],[.027,.077],[.041,.067],[.072,.03],[.141,.035],[.165,.044],[.179,.037],[.229,.091]],14)
    let y0=1.157,Y=1.367
    let slope=(u,v)=>[w*1.021*(u-.5),mix(y0,Y,v),mix(.183,-.139,v)]
    fabric(D,7,4,slope,([x,y,z])=>[x,-z])
    for(let i=0;i<7;i++){
       let t=i/6
       if(!left)rod(C,slope(t,0),slope(t,1),.023,6)
    }
    box(C,0,y0+.005,.177,w*1.092,.061,.071)
    box(C,0,Y,-.134,w*1.029,.046,.054)
    if(left){
       function drape(u,v){
         let X=(u-.5)*(w+.062+.021*sin(v*8)),v0=left&&upper?.579:.049
         return [X,mix(v0,1.219,v)+.015*cos(u*9)*(1-v),d*.5+.086+.016*cos(u*19+v*2)]
       }
       fabric(m,29,12,drape,([x,y])=>[x,y])
       fabric(m,27,6,(u,t)=>[mix(-.262,.262,u),mix(1.216,Y+.047,t),mix(d*.5+.086,-.163,t)+.012*cos(u*19+2)],([x,y,z])=>[x,-z])
       for(let f of [-1,1]){
         fabric(m,15,12,(u,v)=>[f*(.259+.01*cos(24*u+v*2)),mix(upper?.585:.051,1.197+.18*u,v),mix(.265,-.16,u)],([x,y,z])=>[-z,y],f<0)
         let p=drape(.5+f*.362,upper?.436:.231);p[2]+=.012
         shield(...p,upper?.029:.035,I)
       }
       let p=drape(.514,.619);p[2]+=.015
       shield(...p,upper?.065:.103,I)
       if(upper){
          // A coloured cloth draped below the white embroidered cover.
          fabric(U,44,9,(u,v)=>[(u-.5)*(.901-v*.344),.122+v*.528+.027*sin(7*u),.321-.084*v+.027*sin(u*31+v)],([x,y])=>[x,y])
          for(let j=-6;j<=6;j++)shield(j*.059,.281+.027*sin(j*3),.379,.026,j%2?R:L)
          for(let s of [-1,1]){
            for(let i=0;i<4;i++){
               let p=drape(.5+s*.413,.35+.147*i);p[2]+=.009
               shield(...p,.027,M)
            }
          }
       }
    }else{
       crossStand(0,Y+.019,-.141,B,.177)
    }
 })
}
export function bench(x,z,w,lowSeat=false){
 let h=lowSeat?.708:.842,d=.36
 let rear=z+.194
 for(let sign of [-1,1]){
   let q=x+sign*(w*.5-.044)
   box(SB,q,h*.5,rear,.042,h,.054)
   box(SE,q,.218,z-.136,.056,.425,.066)
   box(SB,q,.234,z+.012,.044,.051,d)
   box(SE,q,.066,z+.025,.086,.102,d+.135)
 }
 for(let k=0;k<3;k++){
   let Z=z-.12+.116*k
   tint(.95+.068*k,()=>box(SE,x,.446,Z,w,.044,.112))
 }
 box(D,x,.398,z+.142,w-.078,.062,.04)
 box(SE,x,.398,z-.161,w-.071,.06,.037)
 box(SB,x,h-.022,rear,w,.071,.047)
 box(SB,x,h-.163,rear,w-.033,.117,.031)
 box(SE,x,h+.013,rear,w+.006,.013,.054)
}
function curls(x,y,z,w,r=.009){
 // A pair of C-scrolls rolled back from an iron upright, made from
 // short flat strips. The full section is kept at hand height.
 for(let sign of [-1,1]){
   function P(t,side){
    let q=t*1.17*tau-PI*.5,R=.286*w*(1-t*.654)+side*r*.5
    return [x+sign*w*.231+sign*R*cos(q),y-.259*w-R*sin(q),z]
   }
   fabric(S,16,1,(t,u)=>P(t,2*u-1),([x,y])=>[x,y],sign<0)
   fabric(S,16,1,(t,u)=>plus(P(t,1),[0,0,u*.01-.011]),([x,y])=>[x,y],sign>0)
   let p=P(.997,0)
   rod(S,p,plus(p,[0,0,-.012]),r*.721,5,r*.738,true)
 }
}
export function rail(a,b,z,h=1.026,posts='both',high=false){
 let w=b-a,ct=ceil(w/.151),s=w/ct
 keepGrid(1,1,()=>{
  for(let i=0;i<=ct;i++)box(G,a+s*i,h*.5,z,.012,h-.008,.013,'BT')
  for(let sign of [-1,1]){
    let x=sign<0?a:b
    if(posts==='both'||posts===sign){
      box(S,x,(h+.096)*.5,z,.036,h+.068,.031)
      profile(A,x,h+.044,z,[[0,.023],[.013,.021],[.063,.014],[.093,.032],[.109,.028]],9)
      sphere(A,x,h+.168,z,.042,10,6)
    }else box(G,x,h*.5,z,.029,h,.04)
  }
  for(let y of [.043,h]){
     box(S,(a+b)*.5,y,z,w,.016,.026)
  }
 })
 for(let i=0;i<ct;i++){
    curls(a+s*(i+.5),h-.011,z+.016,s)
 }
 if(high){
   box(S,(a+b)*.5,h+.006,z,w,.029,.04)
   for(let t of [a+.149,b-.074]){
     rod(G,[t,h,z],[t,h+.951,z],.009,5)
     rod(G,[t,h+.951,z],[t,h+.951,z+.988],.009,5)
   }
   rod(G,[a+.149,h+.951,z],[b-.074,h+.951,z],.009,5)
 }
}
export function furnishing(upper){
 paving(upper)
 sanctuary(upper)
 lectern(upper,true)
 lectern(upper,false)
 if(upper){
   for(let i=0;i<4;i++){
     let z=3.767+i*.965
     bench(-1.024,z,.971,i===2)
     bench(1.069,z,1.027,i===3)
   }
   rail(-1.521,-.476,2.818,1.036,1)
   rail(.398,1.625,2.818,1.036,-1)
   group(-1.59,0,.056,-PI/2,()=>rail(.046,6.887,.004,1.107,'both',true))
   // Chain, open on the left aisle where the old passage continues.
   for(let j=0;j<22;j++){
      function p(t){return [mix(-.476,.398,t),1.016-.059*sin(PI*t),2.82]}
      rod(S,p(j/22),p((j+1)/22),.005,5)
   }
 }else{
   rail(-2.314,-.479,2.381,1.031,1)
   rail(.749,2.577,2.381,1.031,-1)
   group(-2.307,0,.037,-PI/2,()=>rail(.003,2.348,0,1.388,1))
   bench(-1.349,2.879,1.913,true)
   bench(1.698,2.904,1.652,true)
 }
}
