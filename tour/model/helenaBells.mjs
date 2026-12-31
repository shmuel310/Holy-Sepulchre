// Four reused capitals at St Helena. The local envelopes follow sections
// through the photographic cloud, while the undercut leaves are an
// interpretation of the photographs, including matpc.06581 and .14838.
// For each course store absolute level, half face in plan, fraction of
// the change from round to square and the setback behind the carving.
import {PI,tau,sin,cos,abs,max,min,pow,atan2,hypot,sqrt,unit,minus,crossP,tint,
        group,grid,profile,cutRecord,keepGrid,mix,clamp,ellipsoid} from './geom.mjs'
const ivory='helLeaf',well='helWell',worn='helReturn'
const profiles=[
 [[2.61,.27,0,0],[2.635,.28,0,0],[2.661,.302,0,0],[2.697,.314,0,0],
  [2.712,.31,0,0],[2.925,.411,0,0],[2.947,.418,0,0],[2.967,.419,0,.004],
  [3.011,.424,0,.027],[3.119,.426,.037,.039],[3.216,.438,.164,.042],
  [3.279,.446,.4,.045],[3.378,.463,.726,.042],[3.501,.478,.963,.048],
  [3.592,.516,1,.049],[3.67,.544,1,.023],[3.735,.562,1,.006]],
 [[2.673,.288,0,0],[2.694,.293,0,0],[2.724,.322,0,0],[2.754,.335,0,0],
  [2.765,.333,0,0],[2.932,.391,.118,0],[3.074,.424,.298,0],
  [3.127,.441,.345,.022],[3.207,.463,.451,.034],[3.304,.493,.546,.041],
  [3.398,.498,.7,.047],[3.49,.51,.963,.047],[3.589,.526,1,.039],
  [3.662,.559,1,.025],[3.733,.57,1,.006]],
 [[2.476,.276,0,0],[2.5,.294,0,0],[2.54,.313,0,0],[2.588,.338,0,0],
  [2.601,.347,0,0],[2.685,.399,0,0],[2.764,.438,0,0],[2.84,.473,0,0],
  [2.88,.491,0,.012],[2.93,.503,0,.034],[3.062,.523,.04,.053],
  [3.195,.506,.129,.037],[3.239,.511,.203,.021],[3.272,.505,.422,.03],
  [3.38,.52,.78,.043],[3.48,.53,.967,.054],[3.59,.549,1,.042],
  [3.673,.572,1,.017],[3.726,.588,1,.006]],
 [[2.47,.262,0,0],[2.491,.284,0,0],[2.524,.321,0,0],[2.548,.332,0,0],
  [2.561,.329,0,0],[2.656,.398,0,0],[2.761,.452,0,0],[2.924,.5,.05,0],
  [2.962,.506,.073,.032],[3.065,.51,.091,.048],
  [3.202,.504,.207,.026],[3.242,.515,.357,.02],[3.29,.514,.525,.031],
  [3.398,.521,.899,.043],[3.478,.532,.978,.048],[3.593,.564,1,.05],
  [3.681,.576,1,.015],[3.741,.585,1,.01]]
]
function body(j){
 const data=profiles[j]
 function radius(a,y,recess=false){
   let i=1
   while(i+1<data.length&&y>data[i][0])i++
   const [l,w,r,b]=data[i-1],[h,W,R,B]=data[i],s=clamp((y-l)/(h-l))
   const q=max(abs(cos(a)),abs(sin(a)))
   return (mix(w,W,s)-(recess?mix(b,B,s):0))/(1-mix(r,R,s)*(1-max(.732,q)))
 }
 const at=(a,y,d=0,recess=false)=>{
   const r=radius(a,y,recess)+d
   return [sin(a)*r,y,cos(a)*r]
 }
 // Continuous stone beneath the drilled relief.
 for(let i=1;i<data.length;i++){
   const [y,r,b,d]=data[i-1],[Y,R,B,D]=data[i]
   const m=D<.016?worn:well
   keepGrid(16,1,()=>grid(m,72,2,(s,t)=>{
     const a=tau*s,q=mix(y,Y,t)
     return [at(a,q,0,true),unit(crossP(minus(at(a+.001,q,0,true),at(a-.001,q,0,true)),
            minus(at(a,Y,0,true),at(a,y,0,true)))),s*3.06,q]
   }))
   cutRecord(10,0,y,0,Y-y,r-d,R-D,b,B)
 }
 return {at,radius}
}
function relief(m,n,l,pos,w,h,retain=false){
 const patch=()=>grid(m,n,l,(s,t)=>{
    const ds=minus(pos(s+.00031,t),pos(s-.00031,t)),dt=minus(pos(s,t+.00031),pos(s,t-.00031))
    return [pos(s,t),unit(crossP(ds,dt)),s*w,t*h]
 })
 if(retain)keepGrid(3,3,patch)
 else patch()
}
// Taper the folded ribs of a leaf from a single root. The central ridge,
// concave blade and edge turn outwards below the tips. The intervals
// between adjacent ribs open to the shaded body of the capital.
function fronds({at},start,end,n,phase,kind){
 const span=tau/n
 const upright=kind==='upper',fan=kind==='fan',tall=kind==='crown'
 for(let i=0;i<n;i++){
   const a=phase+span*i
   const delta=.005*sin(29*i+34*phase),h=end-start+delta
   const base=start+.0085*cos(i*27)
   const u=(x,y,r)=>at(a+x*span,base+h*y,r)
   const tile=(s,t)=>{
     const k=2*s-1,width=(.066+.037*t)*(.88+.115*cos(6*t))
     const y=t*(.993-.044*k*k)-.053*pow(max(0,t),12)
     return u(k*width,y,-.027+.027*(1-k*k)+.016*cos(k*PI*2)*sin(PI*t)+.036*pow(max(0,t),6))
   }
   tint(.944+.055*cos(i*9.84),()=>relief(ivory,6,8,tile,.09,h,true))
   // Pairs of lobes at each level. The lower cuts turn down. The tips
   // of the uppermost pair fold back over the carved channels.
   const count=fan?5:4
   for(let f of [-1,1]){
    for(let k=0;k<count;k++){
      const b=k/(count-1),L=fan?.01+.155*b:.03+.501*b
      const V=(fan?.31+.615*b:.322+.606*b)*(1+.021*cos(a*9+f))
      const D=pow(1-b,.578)*(fan?.4:.262)+(fan?.115:.185)
      const blade=(s,t)=>{
        const z=s*2-1,q=clamp(t)
        const tilt=(1-q)*q,crest=pow(q,6)
        const twist=f*(.026+D*pow(max(.00001,t),fan?1.38:1.63)+.09*tilt)
        const width=(.041+tilt*.196+crest*.016)*(.96+.105*sin(PI*t*2))
        let x=twist+z*width
        const y=L+(V-L)*t-abs(z)**1.65*.051*t-f*z*width*mix(.17,.62,q)-crest*.017
        const relief=-.025+.026*sin(PI*t*.818)+.031*crest-.016*abs(z)**1.3+.008*cos(6.28*z)*sin(PI*t)-.037*pow(abs(z),7)
        return u(x,y,relief)
      }
      tint(.94+.061*sin(i*6.87+f*k),()=>relief(k%3===1?worn:ivory,6,7,blade,span*.097,h*(V-L),k===2))
    }
    // A curled return at the free end of each fan.
    if(fan||tall){
      const scroll=(s,t)=>{
        const k=2*s-1,w=1.53*PI*t-.38
        const rho=(.133-.071*t)*(1+k*.293)
        const x=f*(.27+rho*sin(w)),y=.824+rho*.742*cos(w)
        return u(x,y,-.02+.04*sin(PI*s)+.008*sin(PI*t)-.021*pow(k,6))
      }
      // A pair of raised edges around the smaller lobes avoids a flat
      // triangular end. Each stem curls up and over a drilled opening.
      const rib=(s,t)=>{
       const r=2*s-1,w=.162*cos(PI*t*.84)
       return u(r*.037+f*(.263+w),.478+.331*t+.01*r,.034-.012*r*r-.035*r**6-.013*cos(2*t))
      }
      relief(worn,4,7,rib,.03,.177)
      tint(.976,()=>relief(ivory,4,10,(s,t)=>scroll(f===-1?s:1-s,t),.031,.157))
    }
   }
   if(!fan){
     // The overhang turns downward far enough to cast a distinct edge.
     const ledge=(s,t)=>{
       const q=1-2*s,l=PI*(t-.54)
       const x=q*(.133+.06*cos(l))
       const y=.853+.085*cos(l)-.025*q*q
       const r=.003+.044*sin(l)+.006*cos(PI*q*4)-.01*q*q-.023*pow(q,8)
       return u(x,y,r)
     }
     relief(upright?ivory:worn,8,8,ledge,.127,.071,true)
   }
 }
}
function braid({at},bottom,top,n){
 const span=tau/n,h=top-bottom
 // The opposing strands meet at as many as four crossings in one run.
 for(let i=0;i<n;i++)for(let f of [-1,1]){
   const pos=(s,t)=>{
     const k=2*s-1,sw=3.22*(t-.5),a=(i+f*sw+.227*k)*span
     const groove=.0025*cos(k*2*PI)-.005*k*k-.016*pow(k,8)
     const r=.007+.0111*f*cos(2*PI*sw)+groove-.019*pow(abs(2*t-1),6)
     return at(a,mix(bottom,top,t),r)
   }
   tint(.927+.084*cos(i*3.721+f),()=>relief(ivory,6,25,pos,.031,h*1.177,true))
 }
 // Cord under the projecting rim.
 for(let i=0;i<4;i++)relief(worn,64,6,(s,t)=>{
   const z=(s+i)*PI/2,a=2*PI*t
   return at(z,top+.008+.019*sin(a),.007+.022*cos(a)+.003*sin(89*z+2*a))
 },.82,.107,true)
}
function abacus(j,Y){
 const widths=[.552,.591,.599,.593]
 const w=widths[j],depth=j===0?.041:.049
 const y=[3.642,3.662,3.657,3.653][j],h=Y-y
 const bands=[[0,.893],[.08,.967],[.127,.973],[.15,.991],[.2,.995],
  [.275,.999],[.305,.99],[.401,.959],[.485,.95],[.675,.971],
  [.729,.981],[.79,1.024],[.828,1.046],[.973,1.047],[1,1.038]]
 // Slightly hollow faces with the corners carried out to a point.
 for(let k=0;k<4;k++)group(0,0,0,k*PI/2,()=>{
   for(let i=1;i<bands.length;i++){
     const [l,a]=bands[i-1],[L,b]=bands[i]
     keepGrid(4,1,()=>grid(i===7?worn:ivory,18,1,(s,t)=>{
       const u=2*s-1,x=mix(a,b,t)*w,d=depth*(1-u*u)
       const n=unit([-2*depth*u/x,-(b-a)*w*(1-2*depth*u*u/x)/(h*(L-l)),1])
       return [[u*x,y+mix(l,L,t)*h,x-d],n,s*1.14,mix(l,L,t)*h]
     }))
   }
   for(let side of [0,1])grid(worn,16,1,(s,t)=>{
     const u=s*2-1,X=w*bands[(bands.length-1)*side][1]
     const v=(X-depth*(1-u*u))*t+.001*(1-t)
     return [[u*mix(.00092,X,t),y+h*side,v],[0,2*side-1,0],u*X,v]
   },!!side)
 })
 // Volume for the section view.
 for(let i=1;i<bands.length;i++){
   const [a,b]=bands[i-1],[c,d]=bands[i]
   cutRecord(11,0,y+h*a,0,(c-a)*h,b*w,d*w,depth)
 }
}
export function capital(j,Y){
 const stone=body(j)
 if(j===0){
  fronds(stone,2.95,3.352,12,.071,'lower')
  fronds(stone,3.233,3.696,16,.025,'upper')
 }else if(j===1){
  fronds(stone,3.071,3.514,12,.008,'fan')
  fronds(stone,3.345,3.715,12,.257,'crown')
 }else{
  braid(stone,j===2?2.879:2.93,3.23,j===2?53:55)
  fronds(stone,3.243,3.709,12,j===2?.012:-.017,'fan')
 }
 abacus(j,Y)
}

