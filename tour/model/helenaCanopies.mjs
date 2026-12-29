import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed,cutRecord} from './geom.mjs'
import {york,medal} from './helenaRail.mjs'
import {projectArt,patera,leafScroll,vigil} from './ornament.mjs'
const pale='ivory',chalk='dressed',core='crema',ecru='sugar',shallow='cloudstone'
const metal='polished',brass='brass',light='chasedbrass',old='crownGold'
const main={front:6.363,axis:.031,R:.869,r:.707,H:2.332,low:.272,side:1.198,depth:2.339,
 top:3.784,shoulder:3.009,apex:3.814,drum:4.441,spire:5.432,orn:5.762}
const little={front:6.611,axis:-5.189,R:.731,r:.563,H:2.132,low:.273,side:.904,depth:1.819,
 top:3.312,shoulder:2.819,apex:3.407,drum:4.308,spire:5.088,orn:5.391,small:true}
// The gabled canopy and the low, flat canopy are distinct structures.
// Coordinates relative to the vertical outer face, looking into the apse.
function support(p){
 let {H,R,r,low,small}=p
 let shaft=small?'blackH':'graniteH'
 let base=low-.001,h=H-base,w=.77*(R-r)
 group(0,base,0,0,()=>{
    box(shallow,0,.031,-.009,.334,.062,.337,'B')
    box(pale,0,.057,0,.317,.012,.311)
    profile(pale,0,0,0,[[.066,.143],[.084,.139],[.09,.131],[.099,.129],[.107,.139],[.122,.137],[.138,.12],[.149,w]],17)
    uv(.33,.619,()=>grid(shaft,29,11,(s,t)=>{
       let a=s*tau,L=mix(.143,h-.181,t),q=w*(1-.058*t+.026*sin(PI*t))
       return [[q*sin(a),L,q*cos(a)],unit([sin(a),.015,cos(a)]),a*w+.049*L,L]
    }))
    cutRecord(1,0,.139,0,h-.319,w,w*.95,22,0)
    profile(shallow,0,h,0,[[-.206,w*.95],[-.196,w*1.061],[-.183,w*1.073],[-.171,w],[-.163,w*1.027],[-.146,w*.982]],18)
    if(small){
       profile(core,0,h,0,[[-.152,w],[-.135,w*1.011],[-.051,w*1.216],[-.042,w*1.246]],18)
       ring(0,h-.159,0,w,12,()=>{
          for(let j of [-1,1]){
            let a=[0,.007,.001],b=[.029*j,.084,.021],c=[.033*j,.099,.041]
            rod(pale,a,b,.0071,5,.012)
            rod(chalk,b,c,.012,5,.008)
          }
          leafScroll(ecru,0,.003,-.001,.114,.043,.003,.013)
       })
    }else{
       // The cap has an almost semicircular face with a low relief cross.
       grid(pale,22,9,(s,t)=>{
         let a=s*tau,b=t*PI*.496
         let r=(R-p.r)*min(1.386,1/max(abs(sin(a)),abs(cos(a))))
         let u=sin(a),v=cos(a)
         return [[r*u*sin(b),h-.035-.142*cos(b),r*v*sin(b)],unit([u*sin(b),-cos(b),v*sin(b)]),a*.16,b*.16]
       })
       york(0,h-.099,.155,.064,'shaft')
    }
    box(pale,0,h-.037,.001,.324,.043,.326)
    box('crema',0,h-.016,.001,.334,.015,.341)
    box(ecru,0,h-.006,.001,.336,.012,.339)
 })
}
function steppedRoof(p){
 const {small,depth,side,shoulder,top,apex,drum,spire,orn,H}=p
 const x=0,z=-.498*depth,R=small?.508:.679,S=PI*.125
 // Cross vault below the octagon, with a shallow pavilion roof.
 groin(core,0,H+.003,z,2*(side-.217),depth-.46,top-H-.113,22)
 // The squared transition rises high enough to hide the clearance
 // to the conical cap when looking up through the flanks.
 const Y=small?2.992:3.305
 box(pale,0,.5*(Y+top),z,side*2-.498,top-Y,depth-.475,'BT')
 box(core,0,top-.116,z,2*side-.332,.209,depth-.291)
 box(pale,0,top-.179,z,2*side-.425,.213,depth-.397)
 disk(chalk,0,apex-.005,z,R*1.074,8,false,0,S)
 for(let j=0;j<4;j++)group(0,0,z,j*PI/2,()=>{
    const w=j%2?.5*depth-.132:side-.149,d=j%2?side-.149:.5*depth-.132
    quad(chalk,[-w,top-.02,d],[w,top-.02,d],[R*.753,apex+.014,R*.759],[-R*.753,apex+.014,R*.759])
    quad(pale,[-w,top-.153,d],[w,top-.153,d],[w,top-.02,d],[-w,top-.02,d])
 })
 const D=drum-apex
 const P=(a,b)=>[D*a,R*b]
 // The lower and upper bands follow the eight flat faces, including
 // the shallow lozenge frieze and the little teeth under the eaves.
 profile(core,0,apex-.012,z,[P(0,1.04),P(.095,1.031),P(.132,1.016),P(.157,.962),P(.482,.964),P(.52,.995),P(.746,.994),P(.78,.956),P(.88,.962),P(.917,1.065),P(1,1.069)],8,S)
 for(let j=0;j<8;j++)group(0,0,z,j*PI*.25,()=>{
    let w=R*sin(S)*2,U=R*cos(S)*.99
    for(let k=-2;k<=2;k++){
       const X=k*w*.196,Y=apex+.601*D,a=.09*w,b=min(.077,.078*D)
       let P=[[X-a,Y,U],[X,Y+b,U+.009],[X+a,Y,U],[X,Y-b,U+.009]]
       for(let i=0;i<4;i++)rod(chalk,P[i],P[(i+1)%4],.0101,4)
       sphere(shallow,X,Y,U+.006,.012,5,3)
    }
    for(let k=-4;k<=4;k++)box(pale,k*w*.108,drum-.076,U+.014,.032,.033,.035,'BK')
 })
 disk(pale,0,drum-.01,z,R*1.069,8,true,0,S)
 let h=spire-drum
 for(let j=0;j<4;j++){
    const low=drum+.25*h*j,ra=R*(1-.247*j),rb=R*(.753-.247*j)
    tube(pale,0,low-.008,z,ra,rb+.022,h*.254,8,'',S)
    tube(chalk,0,low+.23*h,z,rb+.029,rb+.012,.0245,8,'T',S)
    cutRecord(1,0,low,z,.25*h,ra,rb+.022,8,S)
 }
 cutRecord(1,0,apex,z,drum-apex,R,R,8,S)
 sphere(old,0,spire+.014,z,.044,9,6)
 cruciform(brass,0,spire+.035,z,orn-spire-.035,.182,.026,true)
}
function trim(x,y,z,u,v,h,d,m){
 // Sawn fascia along the straight rake of the gable.
 let a=[x,y,z],b=[u,v,z],q=mul(unit([y-v,u-x,0]),h)
 const c=plus(b,q),l=plus(a,q),w=[0,0,-d]
 quad(m,a,b,c,l)
 quad(chalk,c,plus(c,w),plus(l,w),l)
 quad(pale,a,plus(a,w),plus(b,w),b)
 quad(chalk,a,l,plus(l,w),plus(a,w))
 quad(chalk,b,plus(b,w),plus(c,w),c)
}

function letters(p){
 // Texture only the band containing the letters. Omit arcs hidden by
 // the lamp rather than interpolate any characters. The lamps hang
 // independently from two small hooks under the finial.
 let {small,H,r}=p
 let bands=small?[[.162,.318],[.544,.842]]:[[.012,.443],[.521,.99]]
 for(let [a,b] of bands){
    tint(small?.991:.962,()=>grid(small?'hlittle':'hmain',40,3,(s,t)=>{
       let A=PI*mix(b,a,s),R=r+mix(small?.086:.033,small?.145:.101,t)
       let x=cos(A),y=sin(A)
       let V=small?mix(247,266,t):mix(271,302,t)
       let q=small?[269+372+x*V,674+357-y*V]:[191+451+x*V,466+599-y*V]
       return [[R*x,H+R*y,.0057],[0,0,1],q[0]/1280,1-q[1]/1920]
    }))
 }
}
function architrave(p,isFront){
 const {r,R,H,small,apex,shoulder}=p
 let w=R+(R-r),h=shoulder,d=isFront?.27:.238
 let gable=!small
 // Rectangular side cheeks, with a change of masonry at the spring.
 // Join the voussoirs to a triangular gable with a flat-topped crest.
 let A=small?.143:.253
 const top=x=>gable?max(h-.043,apex-.047-max(0,abs(x)-A+.048)):(isFront?3.229:3.195)
 for(let f of [-1,1]){
   let R0=f*r,W=f*w
   grid(pale,9,5,(s,t)=>{
      let X=mix(R0,W,s)
      return [[X,mix(H,top(X),t),0],[0,0,1],X,H+t]
   },f<0)
   grid(shallow,9,5,(s,t)=>{
      let X=mix(R0,W,s)
      return [[X,mix(H,top(X),t),-d],[0,0,-1],X,H+t]
   },f>0)
   let v=top(f*w)
   box(shallow,f*(w-.008),.5*(H+v),-d*.5,.017,v-H-.002,d-.003)
 }
 for(let back of [0,1]){
   grid(pale,44,7,(s,t)=>{
     const x=r*cos((1-s)*PI),Y=r*sin(s*PI)
     let y=mix(H+Y,top(x),t)
     return [[x,y,back?-d:0],[0,0,back?-1:1],x,y]
   },back===1)
 }
 archBand(core,0,H,-d*.48,r-.003,.026,d-.013,0,44)
 archBand(ecru,0,H,.001,r-.007,.029,.007,0,44,0,1,'KT')
 archBand(shallow,0,H,-d+.002,r-.011,.059,.034,0,36,0,1,'T')
 archBand('travertino',0,H,-d*.73,r-.025,.024,.035,0,36)
 cutRecord(2,0,H,-d*.5,apex-H,r,0,d*.5)
 if(gable){
    // Crest tablet and stepped string course.
    box('vellum',0,apex-.119,-.041,2*A,.238,.114)
    box(chalk,0,apex-.028,-.043,A*2+.008,.061,.135)
    for(let f of [-1,1]){
       let U=f*(w-.16),V=f*(A-.037),Q=apex-.156
       if(f>0)trim(V,Q,.018,U,h-.047,.066,d+.035,pale)
       else trim(U,h-.047,.018,V,Q,.066,d+.035,pale)
       let x=(U+f*w)/2
       box(ecru,x,h-.031,.002,.219,.063,.065)
       box(pale,f*(A-.029),apex-.081,-.046,.06,.148,.125)
       for(let j=0;j<=14;j++){
          let s=j/14
          let u=mix(U,V,s),v=mix(h-.047,Q,s)
          ellipsoid(shallow,u-f*.023,v-.021,.009,.023,.021,.013,6,4)
       }
       for(let j=0;j<5;j++)box(chalk,x+.036*(j-2),h-.079,.012,.024,.047,.021)
    }
    cruciform(isFront?'cloudstone':old,0,apex-.383,.032,.299,.193,.029,true)
 }else{
    box(pale,0,3.25,-d*.5,.315,.277,d+.024)
    box(chalk,0,3.382,-d*.5,.333,.05,d+.041)
    for(let f of [-1,1]){
       let u=f*(w-.124)
       box(ecru,u,h,.005,.347,.026,.029)
       box(shallow,u-f*.2,h+.16,.004,.268,.023,.033)
       for(let j=-3;j<=3;j++)sphere(core,u+j*.041,h-.021,.001,.014,6,3)
    }
    for(let k=0;k<40;k++){
       let a=(k+.5)*PI/40
       ellipsoid(chalk,(r+.046)*cos(a),H+(r+.046)*sin(a),.006,.021,.021,.007,6,3)
    }
 }
 if(isFront)letters(p)
}
function wings(p){
 const {side,H,depth,small,low,r}=p
 let rear=-depth+.155,forward=-.304
 const D=.5*(forward-rear),mask=(forward+rear)*.5,Y=small?1.176:1.38
 for(let f of [-1,1]){
   let w=small?.171:.231
   group(f*side,0,mask,f*PI/2,()=>{
      architrave({...p,r:D-.222,R:D-.066,shoulder:small?2.811:3.012},false)
      for(let a of [-1,1]){
         let u=a*(D-.118)
         block(core,u-w*.57,u+w*.57,low,H,-.248,-.009,'B')
         for(let j=0;j<6;j++){
           let L=mix(low,H-.19,j/6),T=mix(low,H-.19,(j+1)/6)
           tint(rand(.952,1.056),()=>box(j%2?core:pale,u,(L+T)/2,-.131,.251,T-L-.003,.268,'BT'))
         }
         box(shallow,u,H-.108,-.126,.27,.176,.283)
         for(let i=-2;i<=2;i++)patera(pale,u+i*.047,H-.097,.011,.026,5)
         box(ecru,u,H-.037,-.116,.27,.046,.301)
      }
      box(pale,0,(Y+low)/2,-.132,D*2-.222,Y-low,.197)
      for(let j=0;j<5;j++){
         let v=mix(low,Y,(j+.5)/5)
         for(let k of [-1,1]){
            let l=D-.177
            tint(rand(.946,1.033),()=>box(j%2?core:pale,l*k*.5,v,-.091,l-.002,(Y-low)/5-.002,.172))
         }
      }
      box(chalk,0,low+.058,-.089,D*2,.116,.22)
      box(pale,0,Y+.027,-.109,D*2-.091,.053,.232)
   })
 }
 block(shallow,-side+.111,side-.111,low,p.top-.118,-depth,-depth+.175,'B')
}


function retable(p,y,z){
 const {small}=p
 const w=small?.573:.712,rise=small?.53:.681
 const h=small?.432:.405,F=y+h
 box(shallow,0,y+.002,z-.068,w*2+.029,.072,.197)
 box(core,0,y+.5*h,z-.098,w*2,h,.176)
 archBand('bronze',0,F,z-.057,w-.043,.067,.159,0,30)
 // Painted image in a gilt surround. Use separate UVs for the curved
 // and vertical parts of the frame, taken from the corresponding altar.
 const u=small?641:633,v=small?1056:1102,
   W=small?187:220.5,V=small?186:224,k=small?'hlittle':'hmain'
 const form=(x,t)=>{
   let q=x/w,b=t-F
   return [[x,t,z+.008],[0,0,1],(u+q*W)/1280,1-(v-b*(t<F?(small?125:142)/h:V/rise))/1920]
 }
 tint(.804,()=>{
    grid(k,36,11,(s,t)=>form((s*2-1)*w,y+t*h))
    grid(k,38,14,(s,t)=>form(-w*cos(s*PI),F+t*rise*sin(s*PI)))
 })
 const inner=w*.681
 for(let j=0;j<2;j++){
    const d=small?.195:.115,R=j?inner:w,m=j?light:old
    frame(m,0,y+(j?d:.01),z+.015,R-.016,h-(j?d:.01),.021,.034,-.029,34)
    box(m,0,y+(j?d:.018),z+.014,2*R,.017,.029)
 }
 // Three-dimensional beading on the gilded vine scroll.
 for(let n of [-1,1]){
    for(let i=0;i<11;i++){
       let t=(i+.5)/11
       let a=t*PI*.5,R=w*(.861+.072*cos(i*2.249))
       let A=n*R*cos(a),B=F+R*.966*sin(a)
       ellipsoid(i%2?metal:light,A,B,z+.021,.024,.022,.015,7,4)
       let u=n*(R-.046)*cos(a)
       leafScroll(metal,u,B,z+.012,.073,.046,1.392*n-a*n,.07)
    }
    for(let i=0;i<4;i++){
       let X=(.817+.063*cos(i*3.07))*w*n,Y=F-h*(i+.61)/4
       ellipsoid(metal,X,Y,z+.023,.029,.031,.019,7,4)
    }
 }
 box('green',0,y-.01,z+.025,w*2+.024,.029,.009)
}
function stick(x,y,z,r,h){
 profile(metal,x,y,z,[[0,r],[.019,r],[.024,r*.769],[.067,r*.319],[.111,r*.273],[.163,r*.241],[.182,r*.421],[.207,r*.283],[h-.04,r*.251],[h-.027,r*.519],[h,r*.479]],9)
 cyl('white',x,y+h,z,.009,.249,7,'T')
}
function mensa(p){
 const {small,low,depth,side,R}=p
 const y=small?1.197:1.376,w=small?.724:.898
 let a=-depth+.127,b=-.403
 block(pale,-w,w,low,y-.018,a,b)
 box(core,0,low+.054,b+.015,2*w+.017,.108,.059)
 for(let j=0;j<5;j++){
    let L=mix(low+.11,y-.023,j/5),V=mix(low+.11,y-.023,(j+1)/5)
    for(let k of [-1,1])tint(rand(.923,1.041),()=>box(j%2?pale:core,w*k*.5,(L+V)/2,b+.005,w-.002,V-L-.003,.02,'BT'))
 }
 block(pale,-w-.026,w+.026,y-.019,y+.042,a,b+.04)
 box('ocre',0,y-.049,b+.016,2*w,.008,.012)
 if(!small){
    medal(chalk,0,.806,b+.018,.139,.169,.016,26)
    york(0,.806,b+.031,.135,'white',true)
    for(let j=0;j<16;j++){
       let a=j*PI/8
       sphere(shallow,.153*cos(a),.806+.153*sin(a),b+.031,.009,5,3)
    }
 }else{
    cyl(shallow,0,low,-.259,.519,.071,29,'T')
    cyl(pale,0,low+.063,-.259,.51,.024,29,'T')
 }
 const step=small?.147:.158
 const Y=y+.041+3*step
 const z=a+.105
 retable(p,Y,z)
 for(let i=0;i<3;i++){
    let X=w-.04*(i+1),v=y+.041+i*step,K=z+.898-.211*i
    block(i%2?core:pale,-X,X,v,v+step,a,K,'B')
    box(chalk,0,v+step-.012,K,X*2+.013,.021,.015)
    if(i<2)for(let f of [-1,1])stick(f*(X-.136),v+step,K-.105,.063,.268)
 }
 // Light-coloured cross on a carved footing.
 let U=z+.271
 box(core,0,Y+.017,U,.346,.047,.223)
 box(pale,0,Y+.054,U,.265,.035,.147)
 cruciform(small?shallow:pale,0,Y+.046,U,small?.425:.467,.273,.04,small)
 for(let f of [-1,1]){
    ellipsoid(shallow,.069*f,Y+.078,U,.089,.043,.036,9,5)
    patera(ecru,.069*f,Y+.087,U+.053,.036,7)
 }
 const mark=y+(small?.998:1.067)
 vigilia(0,mark,z+.332,.058,small?.536:.611)
 rod('bronzeshade',[0,mark+.491,z+.332],[0,mark+.985,z+.332],.004,4)
 lamp(-.152,mark+.183,z+.577,1.984,.49,[1,.694,.341])
}
function vigilia(x,y,z,r,d){
 profile('brass',x,y,z,[[-2*r,.12*r],[-r,.573*r],[-.834*r,.972*r],[-.427*r,1.11*r],[0,1.108*r],[.092*r,r]],10)
 tube('opal',x,y,z,r*.768,r*.791,r*1.519,10,'T')
 ring(x,y,z,r*1.039,3,()=>rod(metal,[0,0,0],[0,d,-r*1.039],.003,4))
 sphere(metal,x,y+d,z,.017,6,4)
 halo(x,y+.056,z,.313,[1,.741,.315],.6)
}
function canopy(p){
 group(p.front,0,p.axis,-PI/2,()=>{
   const {small,H,side,depth,R,low,drum,apex}=p
   for(let f of [-1,1])group(f*R,0,-.164,0,()=>support(p))
   architrave(p,true)
   wings(p)
   steppedRoof(p)
   mensa(p)
   // Lamp suspended from the face just below the apex.
   const A=small?2.929:3.216
   vigil(0,A,.173,apex-A,.104,metal,'opaline',true)
   tube('opal',0,A+.079,.173,.056,.057,.167,10,'T')
   rod(brass,[0,apex-.012,.174],[0,apex-.014,-.08],.012)
   halo(0,A+.156,.189,.744,[1,.721,.396],.46)
   lamp(.126,A+.153,.389,.627,.527,[1,.763,.511])
 })
}
export function altars(){
 withSeed(50089,()=>{
   canopy(main)
   canopy(little)
 })
}

