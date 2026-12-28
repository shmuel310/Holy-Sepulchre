import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {pierLine} from './choirFrame.mjs'
import {projectArt,patera,vigil,altarCandle,seasonedFrame} from './ornament.mjs'
// Four risers with the ogee returning to the plinth on either side.
// The faces diminish from approximately 1.85 m to 0.67 m at the crown.
const tops=[.161,.321,.484,.645],depth=[1.854,1.493,1.101,.69]
function topLine(x,i){
 x=abs(x)
 let a=depth[i],d=[1.129,.777,.375,-.117][i]
 if(x<.58)return a
 if(x<2.32){
   let r=(x-.58)/1.74
   return mix(d,a,(1+cos(PI*r))*.5)
 }
 return d+.208*sin((x-2.32)*PI*.633)
}
function layers(){
 for(let j=0;j<4;j++){
   let y=tops[j],b=j>0?tops[j-1]:-.028
   // A separate, rounded projecting bullnose on every tread.
   let shape=[[b,-.018],[b+.033,-.018],[y-.052,-.018],[y-.039,.016],[y-.019,.022],[y-.006,.014],[y,0]]
   let n=78
   const sample=(i,o=0)=>[i*11.7/n-5.85,topLine(i*11.7/n-5.85,j)+o]
   for(let i=0;i<n;i++){
    let t=(a,k)=>[sample(a)[0],shape[k][0],sample(a,shape[k][1])[1]]
    let m=pick(['crema','crema','breccia','travertino'])
    for(let k=0;k<6;k++){
      let tex=k===0&&!j?'nero':k===1?'honey':k>3?'ligature':'peach'
      quad(tex,t(i,k),t(i+1,k),t(i+1,k+1),t(i,k+1))
    }
    let [x,z]=sample(i),[xx,zz]=sample(i+1)
    let a=j===3?-1.383:topLine(x,j+1)-.031,c=j===3?-1.383:topLine(xx,j+1)-.031
    tint(rand(.916,1.058),()=>quad(m,t(i,6),t(i+1,6),[xx,y,c],[x,y,a],.36))
   }
 }
 for(let f of [-1,1]){
   for(let x of [1.62,3.104,4.634]){
    disk('green',x*f,.65,-.675,.278,28)
    disk('pearl',x*f,.651,-.675,.232,28,true,.198)
    disk('porphyry',x*f,.652,-.675,.124,24)
   }
 }
}
// The burgundy runner appears in 2014, a black runner in other images.
// The weave of a single rectangular medallion follows the stair nosings.
function runner(){
 function strip(a,b,uv){
   const [h,z]=a,[t,w]=b
   let [x1,y1,x2,y2,X1,Y1,X2,Y2]=uv
   const normal=unit([0,z-w,t-h])
   grid('templon',12,2,(s,k)=>[[mix(-.561,.561,s),mix(h,t,k),mix(z,w,k)],normal,mix(mix(x1,x2,s),mix(X1,X2,s),k)/1280,1-mix(mix(y1,y2,s),mix(Y1,Y2,s),k)/854])
   for(let sign of [-1,1])rod('brass',[.565*sign,h-.011,z-.008],[.565*sign,t-.011,w-.008],.013,5)
 }
 const q=[[.006,2.122],[.024,2.078],[.051,2.059],[.069,2.047]]
 for(let j=0;j<4;j++){
   let y=tops[j],d=depth[j]
   q.push([y-.146,d+.024],[y-.024,d+.038],[y+.002,d+.033],[y+.018,d+.019],[y+.022,d-.014])
 }
 q.push([.664,-.416],[.664,-1.279],[.66,-1.912])
 for(let i=0;i<q.length-1;i++){
   let j=(i+1)%5
   let ext=i<4||i>=23
   let image=ext?[538,756,684,756,565,716,664,716]:
     [[539,808,692,808,544,781,687,781],
      [544,781,687,781,544,779,687,779],
      [544,779,687,779,545,777,687,777],
      [545,777,687,777,545,774,687,774],
      [536,842,692,842,541,812,687,812]][j]
   if(i===22)image=[534,842,691,842,540,812,687,812]
   strip(q[i],q[i+1],image)
   if(j===4&&i>=4&&i<22){
     let h=q[i+1][0],z=q[i+1][1]+.002
     rod('bronze',[-.585,h,z],[.585,h,z],.008,7)
   }
 }
}
// The two icon stands have a sloped top, openwork faces and a recessed base.
function desk(x,z,dir){
 group(x,0,z,dir,()=>{
  const m='gilt'
  for(let [y,a,h] of [[.03,.532,.079],[.11,.488,.114],[.202,.42,.077],[.694,.379,.909],[1.131,.445,.074]]){
    box(y===.694?'walnut':m,0,y,0,a,h,a)
  }
  for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
    projectArt('templon',0,.656,.196,.407,.875,[[226,713],[280,714],[281,834],[224,834]],1.15)
    for(let f of [-1,1])profile('brass',f*.194,.199,.191,[[0,.031],[.028,.037],[.067,.021],[.837,.021],[.891,.037],[.931,.036]],8)
    mould('gilt',0,.771,.204,.163,0,.014,12)
    for(let f of [-1,1])rod('gold',[.161*f,.231,.209],[.161*f,.784,.209],.013)
  })
  let nh=.214
  const point=(s,t,y=0)=>[(s-.5)*.557,1.192+nh*t+y,.263-t*.588]
  // Front normal points up and west.
  let n=unit(crossP(minus(point(1,0),point(0,0)),minus(point(0,1),point(0,0))))
  const pixels=x<0?[[252,668],[301,668],[281,695],[232,695]]:[[952,670],[1004,670],[1019,696],[970,696]]
  grid('templon',6,6,(s,t)=>{
    let [a,b]=[0,1].map(i=>mix(mix(pixels[3][i],pixels[2][i],s),mix(pixels[0][i],pixels[1][i],s),t))
    return [point(s,t),n,a/1280,1-b/854]
  })
  // Suspended in a dark wood cradle with a double gilded lip.
  for(let r of [.063,.086]){
    let pp=[[r,r],[1-r,r],[1-r,1-r],[r,1-r],[r,r]]
    for(let k=1;k<5;k++)rod('gilt',point(...pp[k-1],.003),point(...pp[k],.003),r<.08?.0092:.0055,6)
  }
  let K=[[0,0],[1,0],[1,1],[0,1],[0,0]]
  for(let j=0;j<4;j++){
   let p=K[j],q=K[j+1]
   rod('walnut',point(...p),point(...q),.052,6)
   rod(m,point(...p,.048),point(...q,.048),.009,6)
   quad('cedar',point(...q),point(...p),point(...p,-.25),point(...q,-.25))
  }
  box('wood',0,1.092,0,.456,.115,.411)
 })
}
export function solea(){
 layers()
 runner()
 for(let f of [-1,1])desk(2.554*f,1.93,-.089*f)
}
