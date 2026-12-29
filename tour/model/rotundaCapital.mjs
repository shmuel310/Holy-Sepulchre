import {PI,tau,sin,cos,hypot,abs,max,min,mix,minus,unit,crossP,ring,group,grid,disk,box,cutRecord,profile,ellipsoid,tint} from './geom.mjs'

// An interpretation of the current carved capitals, particularly the
// view from below (photograph dome10) and the south and northwest bays.
// The scale is set separately by each shaft and the common spring line.
const marble='capitalBell',shade='bellBacking'
function patch(m,n,k,at,flip=false){
 const e=.00013
 grid(m,n,k,(s,t)=>{
   let ds=minus(at(min(1,s+e),t),at(max(0,s-e),t))
   let dt=minus(at(s,min(1,t+e)),at(s,max(0,t-e)))
   let leaf=m==='bellFlutes'
   return [at(s,t),unit(flip?crossP(dt,ds):crossP(ds,dt)),leaf?.025+s*.95:s*.44,leaf?.025+t*.95:t*.62]
 },flip)
}
// Scalloped edge of a palm. At the root the six fingers are tightly
// furled. Each lifts from a common stalk and flares outwards to its own
// tip. Double arrises separate the hollows, including under the return.
const edge=[
 // angular reach, height, projection, width where the stem meets the stalk
 [0,.887,-.016,0],[.142,.912,-.01,.158],[.206,.947,.003,.234],
 [.225,.946,.006,.253],[.237,.941,-.002,.26],[.246,.936,-.009,.267],
 [.301,.987,.011,.311],[.358,1,.019,.36],[.385,.983,.018,.393],
 [.459,.934,.011,.421],[.487,.896,-.004,.44],[.494,.873,-.013,.446],
 [.553,.916,.007,.491],[.621,.925,.019,.55],[.654,.918,.018,.581],
 [.714,.89,.009,.626],[.744,.852,-.005,.637],[.747,.834,-.012,.644],
 [.813,.833,.013,.708],[.876,.827,.022,.745],[.908,.81,.019,.777],
 [.937,.772,.007,.81],[.952,.755,-.008,.824],[.945,.733,-.014,.841],
 [.986,.726,.009,.866],[1,.715,.013,.88],[.985,.702,.006,.892],
 [.945,.679,-.013,.904],[.903,.624,.004,.928],[.941,.592,.018,.946],
 [.965,.537,.013,.967],[.999,.451,-.003,.98],[1,.414,-.017,1]
]
const N=edge.length-1
function datum(s){
 const q=min(N,s*N),i=min(N-1,Math.floor(q))
 return edge[i].map((p,j)=>mix(p,edge[i+1][j],q-i))
}
function palmette(R,a,h,low,corner){
 const k=a/.706
 const origin=low?.088:.276,top=low?.405:corner?.736:.651
 const rise=top-origin,l=low?.396:corner?.383:.403
 const base=R+(low?.061:.111)*k
 const end=low?R+.169*k:corner?a*1.274:a*1.083
 for(let sign of [-1,1]){
  function skin(s,t){
   const [w,y,d,foot]=datum(s)
   const curl=max(0,(t-.858)/.142)
   const spread=t*t*(1.475-.475*t)
   const A=sign*l*mix(foot*(low?.447:.477),w,spread)
   const stalk=max(0,1-w/.226)
   const main=low?.018:corner?.02:.025
   // The inside flutes run farther than the two ones at the edge.
   // Keeping the rib a little lower makes room for the rounded knuckle.
   const arc=w**1.62,reach=corner?-.128:low?-.018:-.039
   let r=mix(base,end,.412*t+.588*t**2.28)
   r+=k*(reach*arc*t*t+d*(.37+.335*t)+.013*sin(t*PI)+main*stalk*stalk*curl)
   const v=origin+rise*(t*y+(.058+.377*arc)*sin(t*PI)*.565-.036*(.75+stalk)*curl**2)
   return [sin(A)*r,v*h,cos(A)*r]
  }
  patch('bellFlutes',N,12,skin,sign<0)
  patch(marble,N,3,(s,t)=>{
    const [x,y,z]=skin(s,1),r=hypot(x,z)
    let f=mix(1,(R+.032*k)/r,.118*t+.882*t**1.86)
    let H=(.049+.094*s)*h
    return [x*f,y+H*(t+.224*sin(PI*t)),z*f]
  },sign<0)
  patch(shade,2,11,(s,t)=>{
    let [x,y,z]=skin(1,t),r=hypot(x,z),f=mix(1,(R+.023*k)/r,s)
    return [x*f,y+.059*h*s*t,z*f]
  },sign<0)
 }
 // Undercut roll at the head of the central rib. The drill sockets
 // on either side separate it from the flared points of the leaves.
 const H=origin+.874*rise,w=(low?.042:corner?.047:.051)*k
 const z=end+.018*k
 tint(.929,()=>ellipsoid(marble,0,H*h,z,w,w*.828,w*.477,16,8))
 if(corner){
   // Short bands at 45 degrees carry the projecting tip of the abacus.
   patch(marble,14,8,(s,t)=>{
     const u=2*s-1,X=(.079+.074*t)*u*k
     return [X,h*(.673+.21*t+.016*sin(2*PI*t)),k*(.878+.103*t-.114*u*u-.005*cos(2*PI*u))]
   })
 }
}
// The stone between the stems opens into a little arch with a diamond
// crest just above the neck ring.
function spandrel(R,h,k){
 for(let d of [-1,1]){
   patch(marble,6,7,(s,t)=>{
     let A=s*.196*d
     const l=1-s
     let u=mix(.107+.046*Math.sqrt(max(0,1-s*s)),.155+.111*l**.73,t)
     let r=R+k*(.051+.006*sin(t*PI)+.014*l+.022*(1-t)+.026*l**5*sin(t*PI))
     return [sin(A)*r,u*h,cos(A)*r]
   },d<0)
   patch(shade,6,3,(s,t)=>{
     const A=s*.196*d,r=R+k*(.073+.014*(1-s)-.058*t)
     let u=.107+.046*Math.sqrt(max(0,1-s*s))+.018*t
     return [sin(A)*r,h*u,cos(A)*r]
   },d>0)
   for(let j=0;j<2;j++)patch(marble,4,6,(s,t)=>{
     const A=(s+.023+j*.974)*.107*d,r=R+k*(.049+.022*sin(PI*s))*(1-.194*t)
     let u=.079+.084*t*(1-.142*s-.163*j)
     return [sin(A)*r,h*u,cos(A)*r]
   },d<0)
 }
}
function scroll(a,h,k,d){
 const x=d*a*.765,y=.741*h,rad=.135*k
 // An arched stem, swept outward into a round eye on a tilted face.
 patch(marble,6,11,(s,t)=>{
   let ang=.026+1.495*t
   let X=.119*k+(.44+.109*s)*k*(1-cos(ang))
   let Y=h*(.46+(.38-.091*s)*sin(ang))
   let Z=k*(.548+.153*t+.035*sin(PI*s)+.013*s)
   return [d*X,Y,Z]
 },d<0)
 const sections=[[0,.079],[.364,.073],[.429,.064],[.454,.057],[.46,.042],[.493,.034],[.57,.031],[.592,.052],[.836,.048],[.916,.043],[.964,.036],[1,.018],[1,-.068]]
 grid(marble,22,sections.length-1,(s,t,i,j)=>{
     let [r,p]=sections[j]
     const A=tau*s,dx=sin(A),dy=cos(A)
     const [r0,z0]=sections[max(0,j-1)],[r1,z1]=sections[min(j+1,sections.length-1)]
     let Y=dy*r*rad,Z=p*k,ct=.966,st=.258
     let q=unit([(z0-z1)*dx,(z0-z1)*dy,(r1-r0)*rad])
     let P=dx*r*rad,D=st*Y+ct*Z,N=st*q[1]+ct*q[2],c=.922,u=-.387*d
     return [[x+P*c+u*D,y+ct*Y-st*Z,.996*a+c*D-u*P],[c*q[0]+u*N,ct*q[1]-st*q[2],c*N-u*q[0]],s*.59,t*.18]
 })
}
// Five curved flutes rise over each abacus from a rounded corbel.
function crest(a,h,k){
 patch(marble,16,7,(s,t)=>{
   let u=2*s-1
   let r=mix(.632,.792,t**1.491)*k
   return [u*k*(.13+.095*t),h*(.663+.194*t-.025*u*u),r-.072*k*u*u]
 })
 patch(marble,24,9,(s,t)=>{
   let u=2*s-1,v=abs(u),y=.845+.161*t
   let x=u*(.153+.042*cos(t*PI)-.021*sin(PI*t)+.018*v*t*t)*k
   let z=k*(.756+.044*t-.081*v*v+.014*cos(u*4.8*PI)+.016*sin(t*PI))
   return [x,h*y,z]
 })
}
export function rotundaCapital(y,R,h,width){
 const a=.5*width,k=a/.706
 group(0,y,0,0,()=>{
  // Narrow fillet and the projecting rounded necking.
  profile(marble,0,0,0,[[0,R*.989],[.005*h,R+.025*k],[.012*h,R+.066*k],[.022*h,R+.085*k],[.037*h,R+.096*k],[.064*h,R+.099*k],[.079*h,R+.094*k],[.091*h,R+.084*k],[.098*h,R+.067*k],[.101*h,R+.026*k],[.109*h,R+.02*k]],48)
  grid(shade,80,10,(s,t)=>{
    let A=tau*s,x=sin(A),z=cos(A)
    let fac=1/max(abs(x),abs(z))
    let r=mix(R+.044*k,a*(.97+.718*(min(1.377,fac)-1)),t**1.88)
    return [[r*x,h*(.064+.846*t),r*z],unit([x,-.422*t,z]),s*3.67,t]
  })
  profile(shade,0,0,0,[[.091*h,R+.048*k],[.223*h,R+.051*k],[.326*h,R+.064*k],[.526*h,R+.102*k],[.762*h,a*.954],[.882*h,a*.981]],48)
  cutRecord(1,0,h*.09,0,h*.815,R*1.019,a*.969,32,0)
  ring(0,0,0,0,8,i=>{
    spandrel(R,h,k)
    palmette(R,a,h,false,i%2===1)
    group(0,0,0,PI/8,()=>palmette(R,a,h,true,false))
  })
  ring(0,0,0,0,4,()=>{
    // Broadening square capitals, deeply hollowed abacus faces
    // between the projecting mitres.
    let P=[[.485,.684,.03],[.616,.826,.063],[.706,.902,.084],[.808,.958,.16],[.85,.994,.157],[.87,1.052,.154],[.885,1.057,.154],[.892,1.047,.154],[.897,1.035,.154],[.917,1.034,.154],[.923,1.056,.154],[.937,1.066,.154],[.948,1.061,.154],[.956,1.049,.154],[.965,1.075,.154],[.984,1.084,.154],[1,1.081,.154]]
    for(let i=1;i<P.length;i++){
      let [B,X,L]=P[i-1],[T,Z,W]=P[i]
      patch(marble,12,1,(s,t)=>{
        let u=2*s-1,d=a*mix(X,Z,t)
        return [d*u,h*mix(B,T,t),d-a*(1-u*u)*mix(L,W,t)]
      })
    }
    for(let d of [-1,1])scroll(a,h,k,d)
    crest(a,h,k)
  })
  box(shade,0,.974*h,0,width*.926,.052*h,width*.926,'FBKLR')
  disk(shade,0,.864*h,0,.924*a,32,false,R*.892)
 })
}
