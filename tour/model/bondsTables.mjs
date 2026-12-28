import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {mat} from './geom.mjs'
import {foot,capital,floret} from './bondsStone.mjs'
const p='bondsPale',edge='ivory',s='bondsAsh',rock='bondsPoros',dark='bondsIron',br='bondsLip',gold='bondsGilt'
mat('bondsSmall',0xffd9a5,'bondsSmall',1,{art:true,metal:.18,glow:.156})
mat('bondsBed',0x9c8264,'chipping',.531,{variation:1.18,matte:.784})
mat('bondsHoles',0x66503b,'rock',.24,{variation:1.15,matte:.838})
mat('bondsLetter',0xf1e4c6,'grain',.051,{variation:.543,matte:.563})
const l=.412,d=.239
function stock(){
 // Paired recesses inside the glazed case. The form at the base of
 // each socket cannot be recovered from the photograph.
 const z=.861,h=.171,r=.114
 for(let f of [-1,1]){
  let x=f*l*.5
  group(x,h,z,0,()=>{
    const point=(i,t)=>{
      let a=t*tau-PI/4,dx=sin(a),dz=cos(a)
      let R=1./max(abs(dx)/(l*.5),abs(dz)/d)
      let a0=r*(1+.081*sin(a*2+f)+.039*cos(a*3.016)+.029*sin(8*a))
      let a1=r*(.684+.047*cos(a*5)+.023*sin(a*11))
      let b=a0+.015+.0035*sin(a*12),T=.022*pow(abs(cos(a*1.5)),1.4)
      let q=[[R,-.064],[R,-.006],[R-.021,-.004],[mix(R,b,.56),.003+.002*cos(6*a)],[b,.007-.0024*cos(a*14)],[a0,-.009],[a0-.006,-.035-T],[a1,-.068],[a1*.986,-.113],[a1*.884,-.154],[0,-.155]]
      let [w,y]=q[i]
      return [w*dx,y,w*dz]
    }
    for(let [from,to,m]of [[0,6,'bondsBed'],[6,10,'bondsHoles']]){
      grid(m,44,to-from,(s,t,i,j)=>{
        let k=from+j,a=point(k,s),B=point(k,s+.007),C=point(k,s-.007)
        let T=minus(point(min(10,k+1),s),point(max(0,k-1),s))
        let N=k===10?UP:unit(crossP(minus(B,C),T))
        return [a,N,a[0],-a[2]]
      })
    }
    for(let i=0;i<(f<0?8:2);i++){
      group(rand(-.031,.031),-.128+i*.0036,rand(-.034,.037),rand(0,6.25),()=>{
        box('bondsLetter',0,0,0,.047,.008,.029)
        for(let j=0;j<3;j++)box('ntDark',j*.004-.01,.0049,.004,.0007,.001,.014)
      })
    }
  })
 }
 box('bondsBed',0,.078,z,.847,.068,.487)
}
function reliquary(){
 box(p,0,.044,.622,1.311,.067,1.062)
 box(edge,0,.08,.608,1.277,.023,1.043)
 stock()
 let w=.891,h=.626
 group(-.014,.119,1.069,0,()=>{
   // Four openwork corner ornaments on the front, just inside the
   // mitres. The transparent case and the stone are independent.
   panel('plateGlass',0,h*.5,0,w,h,.15)
   for(let f of [-1,1]){
    group(f*w*.5,0,-.264,PI*f*.5,()=>panel('plateGlass',0,h*.5,0,.524,h,.21))
    for(let X of [-1,1]){
      box(dark,w*.5*X,h*.5,f<0?-.55:.015,.049,h+.017,.036)
      box(br,(w*.5-.023)*X,h*.5,f<0?-.541:.032,.006,h+.007,.005)
      box(dark,.5*w*X,.5*h*(1+f),-.259,.041,.05,.584)
      let x=X*(w*.5-.041),y=h*(1+f)/2-.04*f
      group(x,y,.021,0,()=>{
        let P=(a,b)=>[-X*a,-f*b,.004]
        let points=[]
        for(let j=0;j<=20;j++){
          let a=j/20*tau*.91
          points.push(P(.036+.037*cos(a),.032+.037*sin(a)))
        }
        coil(br,points,.0097,5)
        for(let i=0;i<2;i++){
          let path=[]
          for(let j=0;j<=11;j++){
            let a=j*.437,r=.037-.019*(j/11),u=.098+r*cos(a),v=.017+r*sin(a)
            path.push(i?P(u,v):P(v,u))
          }
          coil(dark,path,.0068,5)
          let R=path.at(-1)
          sphere(gold,...R,.0113,8,5)
        }
        floret(-X*.039,-f*.035,.006,.055,br,6)
      })
    }
    box(dark,0,(1+f)*h*.5,.015,w+.056,.049,.037)
    box(br,0,(1+f)*h*.5-f*.021,.034,w-.035,.007,.011)
    box(dark,0,(1+f)*h*.5,-.55,w+.049,.047,.036)
   }
   box('magTimber',0,.329,-.47,.701,.541,.027)
   panel('bondsSmall',0,.329,-.449,.634,.479,.095)
   for(let f of [-1,1]){
      box(gold,f*.322,.331,-.437,.014,.49,.009)
      box(gold,0,.331+f*.242,-.437,.653,.014,.009)
   }
   box('bondsWax',0,.55,-.17,.476,.014,.037)
   lamp(.117,.502,-.124,.211,.184,[1,.799,.372])
   lamp(-.148,.294,-.175,.214,.217,[1,.771,.423])
 })
}
function shelf(x,z,w,right){
 group(x,0,z,0,()=>{
   let t=.795,d=.962,h=right?.092:.022
   box(p,0,t+.03,.61,w,.061,d,'',.19)
   box(edge,0,t-.007,.61,w-.018,.031,d-.022,'',.16)
   box(p,0,t+.072,.61,w+.024,.026,d+.035,'',.156)
   box('plateGlass',0,t+.09,.61,w-.067,.006,d-.093,'B')
   for(let f of [-1,1])for(let j of [-1,1]){
      let X=f*(w*.5-.117),Z=.612+.391*j
      foot(X,h,Z,t-.021,.052,'bondsRose',j===1)
      box(p,X,h+.011,Z,.197,.041,.196)
   }
   for(let i=0;i<29;i++){
     let u=(i-14)*(w-.04)/29
     ellipsoid(p,u,t,.610+d*.5,.015,.013,.0074,7,4)
     if(i%2===0)ellipsoid(edge,u,t-.004,.615+d*.5,.0045,.017,.0061,6,4)
   }
   if(right){
     reliquary()
     lamp(-.33,.371,.401,.097,.273,[1,.816,.497])
   }
   else{
     group(.073,t+.099,.703,-.098,()=>{
       box('magTimber',0,.004,.003,.307,.015,.228)
       box('bondsLetter',0,.016,0,.274,.016,.207)
       box('brOutline',0,.027,.002,.303,.009,.231)
       box('brLight',0,.034,.002,.006,.002,.082)
       box('brLight',0,.035,-.018,.054,.002,.006)
     })
     spotLow(-.166,.409,.304)
     spotLow(.281,.455,.229)
   }
 })
}
function spotLow(x,z,i){
 cyl('brass',x,.017,z,.044,.027,12)
 disk('bondsWax',x,.046,z,.035,12)
 halo(x,.137,z,.258,[1,.613,.183],.392)
 lamp(x,.225,z,i,.268,[1,.817,.489])
}
export function tables(){
 shelf(-1.616,0,1.322,false)
 shelf(1.663,0,1.413,true)
}
