import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {low,high,entranceX,entranceZ,exitX,exitZ,exitSlope,exitLevel,stairZ,stairWidth,turnX,turnWidth,footX,lastX,rises,rise,tread,footY,treadX} from './passageFrame.mjs'
import {fabric,smooth,hammerStone} from './courtKit.mjs'

const M='angelMirror',C='angelCrystal',P='angelFlint',S='angelNickel',I='angelTin',G='angelBronze',B='angelBulb',T='angelChain',F='angelGlass'
function chain(x,z,foot,top,mat=T){
 // Single inner core remains when the ring detail drops out.
 let d=top-foot,n=ceil(d/.066),k=d/n
 keepGrid(4,1,()=>rod(mat,[x,foot,z],[x,top,z],.0034,5))
 for(let j=0;j<n;j++){
   let y=foot+k*(j+.5)
   group(x,y,z,PI*.5*j,()=>{
      let R=k*.221,H=k*.582
      grid(mat,9,3,(a,b)=>{
        let t=a*tau,u=b*tau,m=cos(t),l=sin(t)
        let n=unit([l*H,m*R,0])
        return [[R*l+n[0]*.0038*cos(u),H*m+n[1]*.0038*cos(u),.0038*sin(u)],[n[0]*cos(u),n[1]*cos(u),sin(u)],a*k,b*.02]
      },true)
   })
 }
}
const materials=[P,C,C,S,M,C,M,P]
function drop(x,y,z,r,h,seed=0,dark=false){
 // Two triangular cuts on every side of a bevel. The polished facets
 // each carry a different environment direction when walking past.
 const p=(k,t,H)=>[x+k*r*cos(t),y-H*h,z+k*r*sin(t)]
 let u=[x,y,z],b=[x,y-h,z]
 for(let i=0;i<6;i++){
   const f=(j,d=.0)=>tau*(j+d)/6+seed
   let a=p(.669,f(i),.391),a2=p(.669,f(i+1),.391)
   let c=p(1,f(i,.5),.67),c2=p(1,f(i+1,.5),.67)
   tri(dark?P:i%3?C:M,u,a,a2)
   tri(materials[(i+3)%8],a,c,a2)
   tri(i%5!==0?C:(dark?S:'angelJewel'),a2,c,c2)
   tri(i%2?C:M,b,c2,c)
 }
}
function lampCup(mat,y,k,bright){
 profile(mat,0,y,0,[[0,.009*k],[.009*k,.028*k],[.015*k,.031*k],[.021*k,.022*k],[.055*k,.026*k],[.065*k,.033*k],[.071*k,.032*k]],10)
 let m=bright?B:F
 profile(m,0,y,0,[[.068*k,.016*k],[.093*k,.02*k],[.141*k,.041*k],[.158*k,.039*k],[.168*k,.026*k],[.169*k,0]],12)
 if(bright){
   halo(0,y+.13*k,0,k*.206,[.845,.907,1],.76)
   halo(0,y+.13*k,0,k*.078,[.888,.953,1],1.31)
 }
}
function fringe(r,y,j,k,n,h,bright){
 ring(0,y,0,r,n,i=>{
    let len=h*(.952+.105*cos(j*i*PI/n))
    let y=0
    for(let m=0;m<k;m++){
       ellipsoid((m+i)%3?C:M,0,y,0,.012,.016,.009,6,4)
       y-=.0271
    }
    drop(0,y,0,min(.022,len*.229),len,rand(0,1),!bright)
 },j*.151)
}
function wheel(x,y,z,k,top,bright,n=8,two=false){
 let mat=bright?S:I
 chain(x,z,y+.223*k,top)
 group(x,y,z,0,()=>{
   const core=[[0,.016],[.032,.021],[.071,.071],[.089,.061],[.126,.063],[.138,.084],[.145,.091],[.158,.051],[.183,.071],[.21,.038],[.241,.019],[.254,.031],[.312,.021],[.335,.041],[.354,.049],[.378,.037],[.417,.016],[.433,.011]]
   profile(mat,0,0,0,core.map(([y,r])=>[y*k,r*k]),14)
   for(let f of [.112,.14,.274,.303,.375])tube(G,0,f*k,0,.029*k,.046*k,.014*k,10)
   function tier(r,h,n,step){
    ring(0,0,0,0,n,(i,a)=>{
      let line=t=>{
         let d=k*r,y0=sin(PI*t)
         return [sin(t*PI*1.5)*.037*k,(.151+h+.083*t-.098*y0+.034*sin(t*tau))*k,(.049*k+d*t)+.044*k*sin(PI*2*t-PI*.25)]
      }
      let q=line(1)
      for(let m=0;m<9;m++)rod(mat,line(m/9),line((m+1)/9),k*.0088,6)
      group(...q,0,()=>{
         lampCup(mat,0,k*.866,bright)
         tube(G,0,.003*k,0,.047*k,.044*k,.008*k,10,'B')
         fringe(.042*k,.001,1,1,4,.044*k,false)
      })
      for(let t of [.44,.75]){
        let p=line(t),b=plus(p,[0,-.067*k,0])
        rod(I,p,b,.0027*k,4)
        ellipsoid(M,...b,.008*k,.013*k,.009*k,6,4)
        drop(b[0],b[1]-.007,b[2],.013*k,.063*k,a,!bright)
      }
    },step)
   }
   tier(.324,.0,n,.038)
   if(two)tier(.191,.238,5,PI/5)
   fringe(.054*k,.059*k,2,3,7,.083*k,bright)
   drop(0,-.035*k,0,.026*k,.126*k,0,!bright)
   if(bright){
     lamp(0,.327*k,.049*k,1.337*k,.451*k,[.941,.949,1])
     lamp(0,-.048*k,.103*k,.512*k,.483*k,[1,.864,.741])
   }
 })
}
function basket(){
 let x=-.416,z=3.151
 chain(x,z,4.026,4.94)
 group(x,3.573,z,0,()=>{
    // A shallow flared open basket of vertical glass prisms and three
    // rows of suspending wires. The upper fitting is unlit in et23.
    for(let [r,y,d,k] of [[.213,.191,.023,G],[.239,.167,.014,S],[.208,-.081,.023,G],[.162,-.093,.02,I],[.115,-.146,.009,I],[.093,-.191,.018,S],[.048,-.233,.021,G],[.041,.348,.017,I]]){
      tube(k,0,y,0,r,r*.971,d,36)
      disk(k,0,y,0,r,36,false,r-.014)
    }
    rod(I,[0,-.311,0],[0,.499,0],.007,8)
    profile(S,0,0,0,[[-.321,.018],[-.284,.019],[-.254,.029],[-.221,.026],[-.211,.021],[-.19,.081],[-.113,.049],[.239,.015],[.277,.042],[.327,.023],[.383,.036],[.417,.032],[.427,.016]],14)
    ring(0,0,0,0,27,(i,a)=>{
       let p=[-.009,.153,.236],q=[.003,-.068,.187]
       rod(i%2?P:C,p,q,.019,6,.015)
       let L=[.012,.151,.236]
       rod(M,L,q,.005,5,.006)
       for(let j=0;j<6;j++){
         let t=j/5
         let X=.015,R=.013+j*.00034
         ellipsoid((i+j)%3?C:M,X,mix(.132,-.073,t),mix(.235,.177,t),R,R*.965,R*.817,6,4)
       }
       for(let t of [-.01,.001]){
         let prev
         for(let j=0;j<=7;j++){
            let u=j/7,p=[t,.193+.088*sin(PI*u),.23-.164*u]
            if(prev)rod(G,prev,p,.0026,4)
            prev=p
         }
       }
       drop(0,.199,.235,.014,.042,a,false)
    })
    for(let [r,y,n,h] of [[.219,.224,23,.054],[.195,-.064,23,.043],[.15,-.092,22,.059],[.113,-.158,17,.051],[.091,-.194,16,.05],[.045,-.232,12,.045],[.049,-.262,6,.077]])fringe(r,y,1,1,n,h,false)
    ring(0,.357,0,.047,12,(i,a)=>{
      rod(I,[0,.02,-.023],[0,.052,.017],.0032,5)
      rod(S,[0,.052,.017],[0,.013,.035],.0027,5)
      drop(0,.012,.032,.015,.058,a)
    })
    for(let s of [-1,1]){
       rod(T,[.039*s,.397,.046],[.095*s,1.422,.069],.0029,4)
    }
    lamp(.037,.223,.147,.32,.521,[.789,.914,1])
 })
}
function ceiling(){
 let x=(low.south+low.north)*.5-low.origin,z=(low.east-low.west)*.5
 // A battered painted disk below the crown. A short segment of chain
 // and the scar that partly covers the paint are visible in the source.
 let r=.437
 grid('angelCrown',53,9,(s,t)=>{
   let a=tau*s,v=r*(1-t*.999),u=sin(a)*v,w=cos(a)*v
   return [[x+u,7.822-.21*v*v,z+w],unit([-.42*u,-1,-.42*w]),.5+u/(2*r),.5+w/(2*r)]
 },true)
 for(let j=0;j<3;j++){
   let d=r+.017*j
   tube(j===1?'angelWorn':'angelRib',x,7.772+.014*j,z,d,d+.016,.017,48)
 }
 for(let s of [-1,1])for(let e of [-1,1]){
   for(let j=0;j<12;j++){
      let point=u=>{
        let a=mix(.066,.966,u)
        let m=.142,angle=Math.acos(m/(1+m))*(1-a)
        let X=(1+m)*cos(angle)-m,Y=(1+m)*sin(angle)
        return [x+X*s*3.304,4.722+3.187*Y/archRise(1,.142),z+X*e*3.126]
      }
      rod('angelWear',point(j/12),point((j+1)/12),.017,5)
   }
 }
 lamp(x,7.055,z,1.076,.941,[.779,.876,1])
}
export function lights(upper){
 if(!upper){
   ceiling()
   wheel(-.648,3.847,3.126,1.372,7.826,true,11,true)
   wheel(-.104,2.999,.545,.649,6.928,false,6)
 }else{
   wheel(-.16,2.745,.959,.851,4.814,false,8)
   basket()
   wheel(-.264,2.987,7.011,1.155,4.864,true,7)
   wheel(-.311,3.162,11.097,.957,4.874,false,6)
   chain(-1.216,.292,1.928,3.22)
   profile(G,-1.216,1.91,.292,[[0,.014],[.071,.031],[.09,.023],[.114,.041],[.162,.023]],10)
   sphere('glassRuby',-1.216,2.068,.292,.024,10,6)
   halo(-1.216,2.074,.292,.067,[1,.211,.091],.967)
 }
}
