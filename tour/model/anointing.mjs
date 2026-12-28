import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// The centre follows the four balls of the setting in the entrance
// adjustment. Dimensions are estimates from the image bundle, in metres.
// The paths below were read on the close view by mukund76. The
// sloping fractures are visible marks, not an estimate of their depth.
export const stoneCenter=[18.447,0,11.889]
export const stoneYaw=-.0057
function line(data,x){
 for(let i=1;i<data.length;i++)if(x<=data[i][0]){
   let [u,v]=data[i-1],[a,b]=data[i]
   return mix(v,b,clamp((x-u)/(a-u)))
 }
 return data.at(-1)[1]
}
const cut1=[[-1.032,-.097],[-.735,-.09],[-.399,.0202],[-.104,.062],[.0695,.0911],[.277,.1216],[.407,.16],[.5075,.247]]
const cut2=[[.303,-.337],[.387,-.176],[.496,-.035],[.596,.144],[.672,.249],[.715,.332]]
const cut3=[[.426,-.303],[.684,-.165],[.863,-.0797],[.929,-.065],[1.006,-.029]]
const edgeN=[[-1.028,-.336],[-.56,-.326],[-.439,-.302],[-.254,-.274],[-.137,-.285],[-.051,-.314],[.033,-.322],[.196,-.321],[.317,-.323],[.38,-.316],[.696,-.312],[.903,-.32],[.976,-.325],[1.007,-.321]]
const edgeS=[[-1.03,.311],[-.86,.322],[-.52,.328],[-.21,.321],[.193,.325],[.349,.314],[.439,.311],[.583,.283],[.66,.264],[.703,.257],[.721,.308],[.75,.325],[.798,.329],[.849,.321],[.932,.311],[1.006,.309]]
function calcHeight(x,z){
 let h=.272+.0015*cos(x*9+z*3)+.0012*sin(z*20)
 for(let d of [cut1,cut2,cut3]){
   if(x<d[0][0]||x>d.at(-1)[0])continue
   h-=.0057*max(0,1-abs(line(d,x)-z)/.009)
 }
 return h
}
// Texture coordinates from the four corners of the actual slab.
// A narrow missing corner outside the source is continued inward.
function stoneUV(x,z){
 let w=-.151187354*x+.068421347*z+.418702883
 let u=(-221.439453*x-253.734184*z+280.927781)/w
 let v=(106.879519*x+4.013984*z+243.356505)/w
 return [(6+abs(u-6))/1280,1-v/1707]
}
function tablet(){
 // Rounded and broken rim, four sides generated from the same boundary.
 let n=152,m=54,surface=[]
 for(let i=0;i<=n;i++){
   let row=[]
   for(let j=0;j<=m;j++){
     let s=i/n,t=j/m,sharp=pow(abs(2*t-1),13),end=pow(abs(2*s-1),24)
     let x=mix(-1.024,1.001,s)+end*(rand(-.004,.004)+.003*sin(j*.33))
     let z=mix(line(edgeS,x),line(edgeN,x),t)+sharp*rand(-.006,.006)
     let h=calcHeight(x,z)+rand(-.00089,.00094)
     if(i==0||i==n||j==0||j==m)h-=rand(.001,.0075)
     row.push([x,h,z])
   }
   surface.push(row)
 }
 const get=(i,j)=>surface[clamp(i,0,n)][clamp(j,0,m)]
 tint(1.236,()=>grid('slabstone',n,m,(s,t,i,j)=>{
   let p=get(i,j),a=minus(get(i+1,j),get(i-1,j)),b=minus(get(i,j+1),get(i,j-1))
   return [p,unit(crossP(a,b)),...stoneUV(p[0],p[2])]
 }))
 for(let [count,id,nx,nz] of [[n,i=>get(i,0),0,1],[m,i=>get(n,i),1,0],[n,i=>get(n-i,m),0,-1],[m,i=>get(0,m-i),-1,0]]){
   tint(.893,()=>grid('crumb',count,4,(s,t,i,j)=>{
     let [x,h,z]=id(i),d=t==1?0:rand(-.002,.004)
     return [[x+d*nx,mix(.231,h,t),z+d*nz],unit([nx+rand(-.3,.3),j==4?.346:rand(-.34,.19),nz+rand(-.23,.27)]),s*count*.013,t*.049]
   }))
 }
 box('cassis',-.009,.191,-.005,2.112,.087,.755,'B',.13)
}

import {projectArt} from './ornament.mjs'
const courses=[
 [0,.704],[.032,.703],[.042,.688],[.047,.701],[.066,.687],
 [.081,.664],[.091,.647],[.105,.643],[.106,.632],[.114,.636],
 [.126,.621],[.132,.606],[.153,.591],[.165,.589],[.179,.593],
 [.181,.58],[.275,.58],[.279,.571],[.288,.569],[.302,.555],
 [.31,.536],[.313,.523],[.31,.508],[.3,.491],[.277,.469],[.237,.467]
]
function edge(j){
 const along=j%2==0,main=j==0
 const halfD=d=>along?d:d+.744,halfW=d=>along?d+.744:d
 const w=halfW(.58)
 group(0,0,0,j*PI/2,()=>{
    for(let i=0;i<courses.length-1;i++){
      let [y,d]=courses[i],[h,e]=courses[i+1]
      let a=halfW(d),b=halfW(e),p=halfD(d),q=halfD(e)
      let facet=i==15
      let mat=facet&&main?'slabfront':facet&&j==2?'slabreturn':'jerusalemrose'
      let gain=main?[1.02,1,1.024]:[.998,.982,.984]
      let len=along?96:44
      // The worn cavetto on the long side has lost several chips.
      function erode(u,v){
        if(!main||v<.215)return 0
        let x=(u-.5)*2
        let val=(p,l)=>max(0,1-abs(x-p)/l)
        return max(0,(v-.222)/.091)*(.006*(.5+.5*cos(x*36))+.03*val(.609,.141)+.021*val(-.352,.064)+.023*val(-.09,.093)+.014*val(.148,.111))
      }
      tint(facet&&along?(main?1.61:1.282):gain,()=>grid(mat,len,1,(s,t)=>{
        let zz=mix(p,q,t),x=mix(a,b,t)*(2*s-1),y1=mix(y,h,t)
        let loss=erode(s,y1)
        let n=unit([0,p-q,h-y])
        let u=along?x:x+.43,v=y1
        if(facet&&main){
           u=mix(177,1147,s)/1280
           v=1-mix(785+4*sin(PI*s),749+3*sin(PI*s),t)/960
        }else if(facet&&j==2){
           let f=s/(1.884-.884*s)
           u=mix(336,737,f)/1280
           v=1-mix(mix(469,695,f),mix(445,651,f),t)/960
        }
        return [[x,y1-loss,zz],n,u,v]
      }))
    }
    if(j==1){
      projectArt('slabend',-.296,.228,1.325,.534,.094,[[873,625],[1109,448],[1108,498],[879,665]],1.648)
      for(let i=0;i<3;i++){
        let a=[[-.516,.178],[-.521,.126],[-.489,.088],[-.512,.019]][i]
        let b=[[-.521,.126],[-.489,.088],[-.512,.019]][i]
        rod('wine',[a[0],a[1],1.336+.043*i],[b[0],b[1],1.379+.044*i],.0039,4)
      }
    }else if(j==3){
      projectArt('slabreturn',-.202,.228,1.325,.71,.094,[[762,662],[1001,586],[1001,621],[762,705]],.923)
      projectArt('slabreturn',.488,.228,1.325,.149,.094,[[1052,570],[1090,556],[1090,580],[1050,598]],.936)
    }
    if(along)box('anointcream',0,.226,.42,2.422,.023,.094,'B',.141)
    else{
      box('anointcream',0,.218,1.128,.749,.037,.169,'B',.167)
      for(let f of [-1,1])box('cassis',f*.419,.224,1.129,.099,.028,.172,'B')
    }
    if(main)plane('jerusalemrose',0,.121,0,2.689,1.193)
 })
}
function finial(x,z){
 group(x,0,z,0,()=>{
   profile('sunny',0,.299,0,[[.004,.039],[.011,.047],[.017,.043],[.018,.034],[.027,.02],[.038,.014],[.047,.017],[.056,.031]],14)
   ellipsoid('copperball',0,.392,0,.044,.043,.044,20,12)
   tube('bronze',0,.389,0,.0448,.045,.004,18)
   ellipsoid('chased',0,.434,0,.019,.0033,.019,11,4)
 })
}


function paving(){
 // Black perimeter and narrow strips between the rose panels. The
 // horizontal paving was changed during the recent conservation work.
 const xx=[-2.846,-2.62,-1.749,-1.486,-.66,-.413,.401,.664,1.473,1.727,2.632,2.868]
 const zz=[-2.117,-1.886,-.974,-.714,.701,.944,1.882,2.111]
 plane('charcoal',.011,.009,-.003,5.715,4.228,.235)
 const patches=[
   [[329,515],[403,459],[471,492],[371,564]],
   [[404,588],[507,509],[578,554],[480,639]],
   [[512,654],[616,574],[696,618],[586,701]],
   [[870,690],[886,629],[930,598],[895,673]]
 ]
 for(let r=0;r<zz.length-1;r++)for(let c=0;c<xx.length-1;c++){
   const x=xx[c]+.001,z=zz[r]+.001,w=xx[c+1]-x-.001,d=zz[r+1]-z-.001
   let a=(c%2===1),b=(r%2===1)
   let plain=()=>plane('jerusalemrose',x+w*.5,.016,z+d*.5,w,d,.237)
   if(!a||!b){
     tint([.86,.855,.839],()=>plane('cassis',x+w*.5,.015,z+d*.5,w,d,.164))
   }else if(c>1&&c<9&&r==3){
     plain()
   }else{
     let j=r==5?(c-1)/2:(c+2*r+2)%3
     if(j==0||j==4){tint(.863,plain);continue}
     let p=patches[1+(j+1)%2]
     let angle=(c*37+r*103)%4,level=rand(.807,.918)
     tint([level*1.07,level*.961,level*.873],()=>grid('slabframe',7,7,(s,t)=>{
       let a=angle<2?s:1-s,b=angle<2?t:1-t
       let u=angle%2?b:a,v=angle%2?1-a:b
       let f=k=>mix(mix(p[0][k],p[1][k],u),mix(p[3][k],p[2][k],u),v)
       return [[x+w*s,.016,z+d*(1-t)],UP,f(0)/1280,1-f(1)/720]
     }))
   }
 }
}
function setting(){
 for(let j=0;j<4;j++)edge(j)
 tablet()
 for(let f of [-1,1])for(let g of [-1,1])finial(1.24*f,.522*g)
}
import {standards} from './standards.mjs'
import {lamps} from './oilLamps.mjs'
export function anointing(){
 group(...stoneCenter,stoneYaw,()=>{
   paving()
   group(0,.016,0,0,setting)
   lamps()
   standards()
   lamp(0,2.934,1.624,3.85,1.744,[1,.851,.697])
 })
}

