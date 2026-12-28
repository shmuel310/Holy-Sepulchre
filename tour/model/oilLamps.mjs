import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// Eight sanctuary lamps at the Stone of Unction. The rail is not level
// in every view. Model the assembled, largely symmetrical arrangement.
const y0=1.319
const m='karat'
function rail(){
 const a=1.55
 for(let f of [-1,1])group(f*a,0,-.01,0,()=>{
   box('oxidised',0,.032,0,.218,.039,.214,'B')
   box('sunny',0,.059,0,.166,.018,.178)
   profile('sunny',0,0,0,[[.067,.09],[.081,.075],[.091,.082],[.109,.074],
     [.116,.048],[1.288,.044],[1.303,.059],[1.315,.071],[1.329,.072],
     [1.333,.076],[1.354,.066],[1.363,.065],[1.376,.042],
     [2.536,.042],[2.562,.061],[2.571,.063],[2.58,.047]],16)
   tube('oxidised',0,2.561,0,.065,.109,.126,4,'BT',PI*.25)
   sphere('karat',0,2.79,0,.026,10,5)
 })
 box('oxidised',0,2.744,-.01,3.257,.109,.103)
 box('sunny',0,2.784,-.01,3.247,.019,.111)
 for(let f of [-1,1])box('sunny',0,2.696,f*.048-.01,3.239,.012,.012)
}
function linkLoop(m,x,y,z,rx,ry,wire,n=12){
 grid(m,n,4,(s,t)=>{
   let a=tau*s,b=tau*t,N=[sin(a)*cos(b),cos(a)*cos(b),sin(b)]
   return [[x+sin(a)*rx+wire*N[0],y+cos(a)*ry+wire*N[1],z+wire*N[2]],N,s*.11,t*.027]
 },true)
}
function egg(i,gilt){
 ellipsoid(gilt,0,2.418,0,.027,.008,.027,10,5)
 profile(gilt,0,0,0,[[2.416,.011],[2.429,.017],[2.436,.006],[2.486,.005],[2.49,.014]],10)
 linkLoop(gilt,0,2.66,0,.009,.023,.0038,8)
 group(0,0,0,PI/2,()=>linkLoop(gilt,0,2.685,0,.013,.021,.0031,8))
 const form=(u,v,r=0)=>{
    let a=PI*(v-.5),h=cos(a)*(.052-.009*sin(a))+r
    let N=unit([sin(u)*cos(a)*1.23,sin(a)+.112,cos(u)*cos(a)*1.23])
    return [[sin(u)*h,2.554+.075*sin(a),cos(u)*h],N,u*.049,v*.177]
 }
 let plain=i==1||i==3||i==4||i==7
 grid(plain?'sunny':i==2?'aventurine':'opaline',16,10,(s,t)=>form(s*tau,t))
 if(!plain){
   let col=i==2?'opaline':'aventurine'
   for(let j of [.232,.712])grid(i==5?'gilt':col,16,2,(s,t)=>form(s*tau,j+.046*t,.001))
   if(i!=5)for(let j=0;j<5;j++){
      // Alternating blue and white petals around the ovoid.
      let a=j*tau/5
      grid(col,7,5,(s,t)=>{
        let d=tau*s,sc=.87+.14*cos(4*d)
        return form(a+.486*t*sin(d)*sc,.46+.15*cos(d)*t*sc,.0016)
      })
      let p=form(a,.46,.002)[0]
      sphere('karat',...p,.008,6,4)
   }
 }
}
function vessel(i){
 const lit=[1,0,2,1,0,3,2,0][i], h=y=>y0+y
 let glass=lit==3?'vesselHot':lit==2?'vesselFire':lit?'vesselWarm':'vessel'
 let bowl=[
  [0,.062],[.022,.065],[.072,.072],[.117,.084],[.164,.104],[.205,.121],
  [.241,.131],[.28,.133],[.309,.128],[.333,.119],[.357,.099],
  [.377,.071],[.389,.064],[.422,.061],[.445,.062],[.45,.053],[.39,.053]
 ]
 // Cubic Hermite interpolation through the measured changes of radius.
 let slope=j=>j==0||j==13?0:(bowl[j+1][1]-bowl[j-1][1])/(bowl[j+1][0]-bowl[j-1][0])
 const radius=t=>{
   let j=clamp(floor(t),0,12),s=clamp(t-j)
   let [a,b]=bowl[j],[c,d]=bowl[j+1]
   let f=s*s*(3-2*s),g=s*(1-s)*(c-a)
   return mix(b,d,f)+g*((1-s)*slope(j)-s*slope(j+1))
 }
 grid(glass,32,26,(u,v)=>{
   let t=v*13,j=min(floor(t),12)
   let y=mix(bowl[j][0],bowl[j+1][0],t-j)
   let slope=(radius(t+.001)-radius(t-.001))/(.002*(bowl[j+1][0]-bowl[j][0]))
   let r=radius(t),a=u*tau
   return [[r*sin(a),h(y),r*cos(a)],unit([sin(a),-slope,cos(a)]),u,y]
 })
 tube('ivory',0,h(.422),0,.061,.062,.023,24)
 cyl('iron',0,h(.436),0,.054,.006,14,'T')
 let g=i==1||i==4?'chased':m
 disk('smoke',0,h(.387),0,.054,12,true)
 profile(g,0,y0,0,[[.436,.057],[.441,.069],[.45,.068],[.454,.059]],16)
 ring(0,h(.447),0,0,8,()=>{
   coil(g,[[0,0,.056],[0,.026,.041],[0,.045,.016],[0,.046,0]],.0042,4)
 })
 profile(g,0,h(.49),0,[[0,.021],[.011,.016],[.022,.005]],9)
 if(i==1||i==4||i==6){
   rod(g,[0,h(.505),0],[0,h(.565),0],.005,5)
   rod(g,[-.022,h(.54),0],[.022,h(.54),0],.005,5)
 }
 // The embossed red or blue cross on the opaline globe.
 const color=i==3?'lapiscross':'lampcross'
 ring(0,h(.267),0,.133,4,(j,at)=>{
   if(!j&&(i==0||i==6)){
     // Red enamel scrolls surmounted by a cross.
     for(let f of [-1,1]){
       let chain=[[0,.022],[f*.023,.039],[f*.031,.032],[f*.026,.025],[f*.016,.027],[f*.01,.003],[f*.033,-.009],[f*.04,-.023],[f*.035,-.041],[f*.016,-.048],[f*.001,-.034],[f*.018,-.027],[f*.025,-.033]]
       coil(color,chain.map(([x,y])=>[x,y,.003-x*x*3.65]),.0043,4)
     }
     rod('karat',[0,.033,.003],[0,-.034,.003],.0048,6)
     rod(color,[-.011,.015,.005],[.011,.015,.005],.0036,6)
   }else{
     // Trefoil ends sit on stubs which meet the curved glass.
     let f=i==1||i==4?.782:.926
     rod(color,[0,-.048*f,0],[0,.032*f,.001], .0061,7)
     rod(color,[-.03*f,.006,.001],[.03*f,.006,.001],.0059,7)
     for(let [x,y] of [[-.029,.006],[.029,.006],[0,.032],[0,-.048]])sphere(color,x*f,y*f,0,.0074,7,4)
   }
 },i==2||i==7?.365:i!=0&&i!=6?-.161:.055)
 // Foot, gallery, hanging drop and the three supporting chains.
 profile(g,0,y0,0,[[-.068,.007],[-.052,.013],[-.047,.023],[-.028,.019],
    [-.025,.031],[-.018,.039],[-.015,.074],[-.009,.077],[.008,.077],[.013,.072],[.016,.073]],16)
 ring(0,y0,0,.066,6,()=>{
    ellipsoid(g,0,.029,.005,.0064,.022,.0066,6,4)
    for(let f of [-1,1])rod(g,[0,.019,.003],[f*.017,.042,.006],.005,5)
    sphere(g,0,-.012,.01,.0069,6,4)
 },i*.221)
 rod(g,[0,h(-.066),0],[0,h(-.109),0],.0041,5)
 if(i==0||i==3||i==5||i==6||i==7){
   linkLoop(g,0,h(-.074),0,.009,.011,.0032,8)
   ellipsoid('gilt',0,h(-.105),0,.015,.021,.003,8,6)
   tube('gilt',0,h(-.136),0,.0004,.012,.023,5)
 }else sphere(g,0,h(-.119),0,.009,8,5)
 let turn=[1.015,.16,-.116,-.021,.067,1.039,.136,.984][i]
 ring(0,0,0,0,3,()=>{
   let z=.147
   let hook=[[0,y0,.072],[0,h(.112),.093],[0,h(.187),.138],[0,h(.216),z]]
   coil(g,hook,.0041,4)
   rod(g,hook.at(-1),[0,2.414,.013],.0038,4)
   for(let s of [-1,1]){
     coil(g,[[0,h(.17),.128],[s*.021,h(.191),.131],[s*.035,h(.184),.129],[s*.046,h(.197),.123]],.0045,4)
   }
   ellipsoid(g,0,h(.218),.148,.008,.015,.006,6,4)
   for(let j=0;j<9;j++){
      let t=(j+.35)/9,p=[0,mix(h(.219),2.413,t),mix(z,.013,t)]
      let r=j>1&&j<7?.023:.016
      rod(g,[-r,p[1],p[2]],[r,p[1],p[2]],.0046,5)
      if(j%2===1)rod(g,[0,p[1],p[2]],[0,p[1]-.026,p[2]+.005],.0054,5)
   }
 },turn)
 if(lit>1){
   // Diffuse light around the lower bowl, kept out of the solid vessel.
   lamp(0,h(-.053),0,lit==2?.076:.177,.295,[1,.492,.231])
   halo(0,h(.109),.118,lit==3?.275:.203,[1,.59,.323],.316)
 }
}
export function lamps(){
 rail()
 for(let k=0;k<8;k++){
    let dy=[.016,.017,-.004,.008,.016,.012,.02,-.011][k]
    group(.009+(k-3.5)*.3334,dy*.24,-.01,0,()=>{
       egg(k,k==0||k==4?'silver':'sunny')
       group(0,dy*.72,0,0,()=>vessel(k))
    })
 }
}
