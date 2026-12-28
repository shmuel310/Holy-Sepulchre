import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {faceX as W,northEdge as start,backWall as end,calHeight as H,southAxis as Z,southArch as G,N,S,curve,treadArcs,northTop,southTop} from './calvaryFrame.mjs'
// A narrow marble facing returns around the edges of four openings.
// The material of the inlaid panels is varied block by block.
const edge=4.141,lip=.059,a=13.995,b=16.538,c=12.14
const gaps=[
 [c,.541,.842,2.552,.184],
 [a,.481,0,1.663,.227],
 [b,.51,.918,2.623,.215],
 [Z,G,6*H/S.n,2.724,.205]
]
function rectangular(x,y,z,w,h,m,d=.02){
 uv(rand(),rand(),()=>tint(rand(.944,1.075),()=>box(m,x,y,z-d*.5,w,h,d,'K')))
}
// Extract clean pieces of the same marble courses from the unobstructed
// area either side of the northern oculus. Keep the tiles on a common
// plane, with shared boundaries around each of the real openings.
function pinkSource(a,b,lo,hi){
 const w=b-a,h=hi-lo,sign=rand()<.51?1:-1,F=rand(.953,1.044)
 const [U,V,A,B]=pick([[264,433,376,579],[445,446,589,595],[310,442,586,509],[450,423,609,543],[284,447,380,572]])
 let k=min((A-U)/max(.002,w),(B-V)/max(h,.002),145),du=k*w,dv=k*h
 let left=rand(U,A-du),top=rand(V,B-dv)
 return (cols,rows,pos,flip=false)=>{
    tint(1.375*F*(1.092-(left+du*.5-300)*.00064),()=>grid('rosePanel',cols,rows,(u,v)=>{
       let p=pos(u,v),s=p[0]-a,t=p[1]-lo
       return [p,[0,0,1],(left+k*(sign<0?w-s:s))/1280,1-(top+dv-t*k)/855]
    },flip,true))
 }
}
function wall(){
 // Fill each interval only to the outer edge of the stone reveal.
 let u=start
 for(let j=0;j<gaps.length;j++){
   let [x,r,Y,s,w]=gaps[j],v=j===3?end:(x+gaps[j+1][0])*.5,R=r+w
   let d=j===0?.166:j===3?.083:.18
   if(Y>0)block('calGrout',u,v,-.018,Y,-d,.006,'B')
   let t=min(x-u,v-x)
   archWall('calGrout',x,Y,-d/2+.003,t*2,edge-Y,d+.006,r+.002,s-Y,0,28,'BT')
   block('calGrout',u,x-t,Y,edge,-d,.006,'BT')
   block('calGrout',x+t,v,Y,edge,-d,.006,'BT')
   u=v
 }
 let h=[0,.366,.819,1.201,1.599,2.061,2.529,2.948,3.331,3.735,edge]
 for(let j=0;j<h.length-1;j++){
   let y=h[j],y1=h[j+1],q=start
   for(let i=0;q<end-.001;i++){
      let p=min(end,q+(i===0&&j%2?.476:rand(.689,1.142)))
      let a=q,b=p,d=.031
      // With a full course crossing two doors, split at the midpoint
      // between their radii before computing the cut.
      let windows=gaps.filter(([x,r,Y,s,w])=>b>x-r-w+.001&&a<x+r+w-.001&&y1>Y&&y<s+r+w)
      if(windows.length===2){
         let [v,t]=windows
         p=(v[0]+v[1]+v[4]+t[0]-t[1]-t[4])*.5;b=p
      }
      const cut=gaps.find(([x,r,Y,s,w])=>b>x-r-w+.001&&a<x+r+w-.001&&y1>Y&&y<s+r+w)
      const add=pinkSource(a-.0009,b+.0009,y-.0007,y1+.0007)
      if(!cut){
        add(4,2,(u,v)=>[mix(a-.0009,b+.0009,u),mix(y-.0009,y1+.0009,v),d])
      }else{
        let [x,r,Y,s,w]=cut
        let f=min(Y,y1),R=r+w-.013
        if(f>y+.0004)add(4,2,(u,v)=>[mix(a-.0009,b+.0009,u),mix(y-.0009,f+.0009,v),d])
        if(y1>f+.003){
          // A separate quad strip follows each curved return, down to
          // the lower bed of each course. Joints remain visible at grazing angles.
          let low=max(y,Y)-.0009,high=y1+.0009
          if(low<high)for(let side of [-1,1]){
             const radial=y=>sqrt(max(0,R*R-max(0,y-s)**2))
             const reach=side>0?b-x:x-a
             if(reach<=0)continue
             let bottom=max(low,reach>=R?low:s+sqrt(R*R-reach*reach))
             let lo=max(0,side>0?a-x:x-b)
             if(high<bottom+.0001)continue
             add(3,high>s?14:2,(u,v)=>{
                let y=mix(bottom,high,v),x0=x+side*mix(max(lo-.0009,radial(y)),reach+.0009,u)
                return [x0,y,d]
             },side<0)
          }
        }
      }
      q=p
   }
 }
 // The rear faces of the jambs and the sill band are continuous.
 for(let [x,r,Y,s,w] of gaps){
   let m=x===Z?'calApricot':'calPink'
   for(let k of [-1,1]){
     let P=x+k*(r+w*.5)
     box(m,P,(s+Y)/2,.003,w,s-Y,.104,'BK')
     if(x===Z){
       tint(.969,()=>grid('wornApricot',4,12,(u,v)=>{
          let f=k>0?704+67*u+2*(1-v):253+73*u
          let g=mix(k>0?798:811,k>0?353:309,v)
          return [[P+(u-.5)*w,mix(Y,s,v),.061],[0,0,1],f/1280,1-g/1707]
       }))
       continue
     }
     for(let j=0,h=Y;h<s-.003;j++){
        let t=min(s,h+rand(.432,.647))
        rectangular(P,(h+t)/2,.059,w-.002,t-h-.0019,j%2?m:'calPink',.017)
        h=t
     }
   }
   archBand(m,x,s,.012,r,w,.084,0,42)
   if(x!==Z){
     for(let j=0;j<7;j++){
       let y=(j===3?.026:0)
       tint(rand(.938,1.091),()=>archBand(m,x,s,.035+y,r,w,.054,0,6,(j+.001)/7,(j+.999)/7,'BK'))
     }
   }
 }
 // Outside corners and the cornice supporting the turned balusters.
 let q=start-.057
 for(let i=0;i<5;i++){
   let p=i===4?end+.02:q+rand(1.79,2.391)
   rectangular((q+p)/2,edge+.153,.097,p-q-.002,.311,'calPink',.419);q=p
 }
 box('calPaper',(end+start)/2,edge+.32,-.153,end-start+.058,.024,.464)
}
function archText(){
 // Lettering over the opening. Map the two halves of the inscription
 // separately around the raised keystone, preserving the original script.
 group(Z,2.724,.057,0,()=>{
    const r=G,w=.205
    for(let j of [0,1]){
       let at=j?.56:.004,to=j?.996:.437
       grid('stepsArch',32,5,(u,v)=>{
         let t=mix(at,to,u)*PI,pt=cos(t),st=sin(t),R=r+w*v
         let U=520+pt*(187+76*v)+st*5,V=326+pt*19-st*(202+77*v)
         return [[R*pt,R*st,.0035],[0,0,1],U/1280,1-V/1707]
       },true)
    }
    archBand('calRed',0,0,.016,r-.006,w+.024,.061,0,12,.437,.561)
    grid('stepsArch',10,6,(u,v)=>{
       let t=mix(.438,.56,u)*PI,R=r-.006+(w+.024)*v,x=cos(t)*R,y=sin(t)*R
       return [[x,y,.047],[0,0,1],(529+cos(t)*(180+73*v))/1280,1-(323+cos(t)*23-sin(t)*(204+78*v))/1707]
    },true)
    // The large cross and the four smaller crosses stand proud of the stone.
    for(let [x,y,d] of [[0,.628,.139],[-.064,.687,.036],[.062,.688,.036],[-.063,.567,.036],[.063,.565,.036]]){
       box('calCross',x,y,.051,d,.139*d,.012)
       box('calCross',x,y,.05,.146*d,d,.011)
       if(!x)for(let f of [-1,1]){
          box('calCross',f*.068,y,.051,.012,.043,.016)
          box('calCross',x,y+f*.068,.051,.043,.012,.016)
       }
    }
    // Wall bracket just below the cornice. Two opposed shades and a
    // suspension link account for the light on the steps.
    box('calCast',0,1.234,.02,.119,.157,.131)
    rod('calCast',[0,1.234,.044],[0,1.234,.436],.016)
    rod('calCast',[0,1.169,.102],[0,1.234,.277],.011)
    rod('iron',[0,1.234,.423],[0,1.082,.423],.017)
    profile('bronze',0,1.053,.423,[[0,.091],[.031,.091],[.076,.043],[.094,.022]],16)
    ellipsoid('vesselFire',0,1.012,.422,.087,.087,.087,19,9)
    lamp(0,.941,.431,1.766,.375,[1,.814,.599],.46)
 })
}
function eyelet(x,y){
 group(x,y,.007,0,()=>{
   const r=.194,h=.299,q=(a,t=1,z=0)=>[r*cos(a)*t,h*sin(a)*t,z]
   grid('night',46,3,(u,v)=>[q(tau*u,v,.034),[0,0,1],u,v],true)
   grid('calGrey',46,3,(u,v)=>{
     let a=u*tau
     return [q(a,1+.034*v,.032+.015*v),[-cos(a),-sin(a),0],u,v]
   })
   coil('calPillar',Array.from({length:47},(_,i)=>q(tau*i/46,1.047,.049)),.011,7)
   for(let j=-1;j<=1;j++){
     let w=r*sqrt(1-(j/2)**2),k=h*sqrt(1-(j/2)**2)
     box('calCast',0,.5*j*h,.056,2*w,.013,.013)
     box('calCast',.5*j*r,0,.057,.014,2*k,.014)
   }
 })
}
function tablet(){
 const r=.491,h=1.629,y=.893
 group(c,y,0,0,()=>{
   // The back of the tablet is approximately 25 cm behind the reveal.
   box('charcoal',0,.756,-.264,1.269,2.268,.079,'BK')
   tympanum('obsidian',0,h,-.218,r+.055)
   quad('obsidian',[-.539,-.055,-.217],[.539,-.055,-.217],[.539,h,-.217],[-.539,h,-.217])
   frame('nero',0,-.04,-.172,r,h+.04,.051,.12,0,28)
   box('nero',0,-.013,-.176,1.077,.107,.131)
   let X=.387
   box('calPaper',0,.866,-.161,2*X,1.491,.101,'BK')
   tympanum('calPaper',0,h,-.114,X)
   archBand('calPaper',0,h,-.16,X-.024,.024,.102,0,34)
   tint(1.014,()=>grid('roseLetter',16,30,(u,v)=>{
      let s=2*u-1,f=sqrt(max(0,1-s*s)),x=s*(X-.015),t=.147+(h-.147+.374*f)*v
      let V=1611-(t-.147)*186.46,U=661+s*59+1.49*v
      return [[x,t,-.105],[0,0,1],U/1280,1-V/1707]
   }))
   // The relief near the arched head is carved on an octagonal pad.
   let P=[[-.114,.206],[.103,.206],[.189,.122],[.189,-.11],[.104,-.201],[-.108,-.201],[-.189,-.109],[-.189,.122]]
   let points=P.map(([u,v])=>[u,1.739+v,-.073])
   for(let j=0;j<8;j++){
      let p=points[j],q=points[(j+1)%8]
      rod('calPaper',p,q,.012,6)
      quad('calPillar',p,q,plus(q,[0,0,-.033]),plus(p,[0,0,-.033]))
   }
   tint(1.057,()=>grid('roseLetter',15,12,(u,v)=>{
      let t=2*v-1,y=t*.201,s=2*u-1,x=s*(.19-.084*max(0,(abs(t)-.562)/.438))
      return [[x,1.738+y,-.072],[0,0,1],(663+177*x)/1280,1-(1313-217*y)/1707]
   }))
   box('calPink',0,-.033,.041,1.406,.124,.057)
 })
}

function walnutPair(){
 const r=.518
 group(b,.919,-.045,0,()=>{
   const h=2.623-.919
   box('walnut',0,.868,-.08,1.064,h+.101,.105,'BK')
   tympanum('walnut',0,h,-.014,r+.017)
   box('calPaper',0,-.08,.001,1.55,.153,.155)
   archBand('calRedWood',0,h,.017,r-.06,.057,.051,0,34)
   for(let f of [-1,1]){
    let x=f*.256
    box('calRedWood',x,h*.496,.015,.499,h*.992,.045,'KB')
    box('calRedWood',f*.021,h*.624,.027,.029,h*1.26,.061,'BK')
    for(let j=0;j<4;j++){
      let y=.264+.413*j
      box('calRedWood',x,y,.042,.396,.385,.012)
      tint(.797,()=>box('calRedWood',x,y,.05,.303,.299,.011,'K'))
      for(let sign of [-1,1]){
         box('calRedWood',x+.161*sign,y,.061,.021,.343,.023,'K')
         box('calRedWood',x,y+sign*.163,.061,.34,.021,.022,'K')
      }
    }
    let points=[]
    for(let i=0;i<16;i++){
       let t=(i/15*.397+.051)*PI
       points.push([f*.419*cos(t),h+.421*sin(t),.039])
    }
    points.push([f*.071,h+.056,.039],points[0])
    coil('calRedWood',points,.023)
    for(let [y,w] of [[.032,.052],[.891,.055],[1.70,.086]])box('calRedWood',x,y,.039,.494,w,.047)
    if(f===1){
       box('bronze',.061,.831,.068,.031,.108,.019)
       rod('bronze',[.063,.868,.066],[.063,.868,.122],.016,9)
       ellipsoid('karat',.096,.861,.127,.064,.015,.013,12,7)
    }
   }
 })
 // The bench along the closed doorway stops just short of the steps.
 for(let x of [16.237,17.449,18.623])box('calPink',x,.223,.244,.129,.426,.402,'B')
 box('calPillar',17.421,.423,.245,2.717,.063,.428)
 box('calPaper',17.417,.451,.249,2.725,.009,.435)
}
function railingWall(){
 const Y=edge+.311
 let t=[start-.023,11.598,14.472,14.955,17.946,18.454,21.052,end]
 for(let i=0;i<7;i++){
   let x=(t[i]+t[i+1])*.5,w=t[i+1]-t[i]
   if(i%2){
     box('calPink',x,Y+.063,-.14,w,.123,.342)
     box('calPink',x,5.226,-.14,w,.162,.318)
     box('calPaper',x,5.317,-.14,w,.043,.354)
     let h=5.144-Y-.119
     for(let j=0;j<9;j++){
        let u=t[i]+w*(j+.5)/9
        const k=rand(.912,1.038),r=.091
        tint(k,()=>profile('calPink',u,Y+.116,-.141,[[0,r],[.048,r],[.063,.068],[.091,.054],[.131,.081],[.166,.099],[.218,.099],[.266,.078],[.293,.053],[.399,.046],[.443,.058],[.468,.082],[.495,.091],[.511,.093],[.538,.103],[h,.098]],16))
        box('calPaper',u,Y+.147,-.141,.202,.057,.203)
        box('calPaper',u,5.124,-.141,.209,.058,.207)
     }
   }else{
     box('calPink',x,(Y+5.247)/2,-.145,w,5.247-Y,.389)
     box('calPaper',x,Y+.047,-.147,w+.041,.094,.411)
     box('calPink',x,5.249,-.142,w+.051,.102,.424)
     box('calPink',x,5.335,-.142,w+.106,.098,.494)
   }
 }
}
function mass(){
 // Under the lower steps is a small, closed room. Split the adjoining
 // stair voids into distinct solids so the walk works on the two levels.
 block('adamGrey',W+.333,23.763,.007,3.116,start,12.369)
 block('adamGrey',25.214,26.374,.004,4.632,start,12.417)
 block('adamGrey',W+.211,24.319,.005,4.288,15.625,18.809)
 block('calPink',W+.379,23.809,.003,H,18.781,20.014)
 block('calPlaster',W+.411,S.x-.019,-.021,H,19.886,20.064)
 block('calPlaster',W+.414,23.721,0,4.473,Z+G,21.687)
 block('calGrey',25.289,25.621,0,H+.107,18.989,21.69)
 block('calPink',W+.084,23.584,2.718,H,12.078,15.479)
 block('calPink',W+.109,23.683,3.402,H,17.832,19.851)
 block('calPlaster',W+.096,23.622,4.304,H,19.71,end)
 // Sill of the landing, behind the low parapet and around both flights.
 block('floor',W,23.69,4.464,H,start,end)
 block('floor',23.578,25.314,4.323,H,14.311,southTop-.019)
 block('floor',23.597,25.377,4.27,H,start,11.296)
 block('floor',25.146,26.278,4.114,H,11.1,18.973)
 block('floor',25.269,26.862,4.268,H,18.81,end)
 block('floor',23.537,23.768,4.174,H,southTop-.121,20.111)
 block('calPlaster',23.738,25.187,4.398,H,11.221,11.855)
 block('calPink',W+.052,23.778,4.172,H,11.195,13.395)
 // The outside wall of the stair and its join with the facade.
 block('dressed',20.865,26.461,0,9.947,end,22.129)
 // Ashlar courses beside the jamb. Use a continuous field with
 // smaller returned pieces at the head, edge and sill.
 group(W,0,end,PI,()=>{
   const segments=[[0,1.085,915,648],[1.085,3.91,923,217],[3.91,5.774,221,734],[5.774,7.211,225,634]]
   for(let [a,b,p,q] of segments)for(let j=0;j<2;j++){
     tint(j===0?1.647:1.508,()=>grid('calRock',9,15,(u,v)=>{
        let l=j?u:1-u
        let U=mix(mix(595,878,l),mix(569,843,l),v*(b-a)/2.825)
        let V=mix(p,q,v)+(p>q?-1:1)*l*(56+45*v)
        return [[1.287*(u+j),mix(a,b,v),.006],[0,0,1],U/1280,1-V/1707]
     }))
   }
   block('calGrey',2.561,2.66,.014,6.708,-.122,.038)
   box('dressed',1.102,7.359,-.163,3.361,.386,.419)
 })
 block('dressed',26.299,29.734,.008,4.463,21.543,22.506)
 block('inner',26.28,37.037,0,4.307,21.485,22.791)
 box('calPlaster',24.631,4.863,21.498,1.583,1.642,.185)
 box('calPlaster',24.669,5.626,20.925,1.655,.312,1.183)
}
function wallset(){
 mass()
 group(W,0,0,-PI/2,()=>{
   wall()
   eyelet(a,2.817)
   eyelet(19.114,2.774)
   walnutPair()
   tablet()
   archText()
   railingWall()
 })
 lamp(21.904,2.782,15.329,3.441,1.514,[1,.805,.637])
 lamp(21.986,2.107,11.944,3.376,1.447,[1,.869,.767])
 lamp(22.179,3.058,18.627,2.197,1.245,[1,.768,.573])
}
export function calvaryWall(){withSeed(2274202,()=>grain(.36,wallset))}

