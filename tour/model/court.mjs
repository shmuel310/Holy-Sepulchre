import {withSeed,cutRing,PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {tuft,match,recorded,pitted,trim} from './parvis.mjs'
import {projectArt} from './ornament.mjs'
import {metochion} from './metochion.mjs'
import {monasteryRoofs} from './monastery.mjs'
import {cypress,palm,olive} from './city.mjs'

// Local fragments of pitted paving on a 1280 × 960 reference grid.
// Each quadrilateral is ordered counterclockwise from the lower left.
// Worn edges are reconstructed with small chips and separately lit arrises.
const patches=[
 [13,670,191,668,242,627,94,626],[272,666,438,662,474,623,337,623],
 [468,662,629,664,639,625,521,624],[643,663,760,659,770,626,671,627],
 [776,642,1132,641,1120,598,800,600],[771,723,1155,721,1147,689,779,689],
 [96,617,266,616,300,601,171,602],[935,905,1155,904,1137,862,950,862],
 [619,775,829,776,809,743,643,742],[834,776,1022,771,1005,737,836,740],
 [351,585,413,584,431,572,389,571],[1057,948,1263,947,1247,922,1052,921],
 [179,720,393,722,424,684,240,686],[1065,765,1249,751,1231,733,1065,734],
 [365,566,537,560,554,545,413,549],[873,548,981,542,980,532,874,533],
 [404,521,533,517,555,502,441,506],[222,699,347,708,414,688,279,681],
 [693,565,755,559,755,551,697,553],[15,732,157,729,207,687,84,688]
]
function flag(x0,x1,z0,z1,fresh){
 let w=x1-x0,d=z1-z0
 let open=fresh?.003:rand(.002,.012)
 let a=x0+open,b=x1-open,c=z0+open,e=z1-open
 let mat=fresh?pick(['aspen','wash','field','lime']):pick(['field','aspen','aspen','dressing','pool','field','field','field','field','aspen','dressing','salmon','aspen'])
 let m=rand()<(fresh?.055:.205)?'parvisstone':mat
 let h=rand(.007,.012),tilt=rand(-.002,.002),edge=fresh?.008:rand(.006,.021)
 let q=pick(patches),flipped=rand()>.5,shift=rand()>.5
 const pt=(u,v,y)=>{
   let tu=flipped?1-u:u,tv=shift?1-v:v
   let X=mix(a,b,u),Z=mix(e,c,v)
   let st=m==='parvisstone'?[mix(mix(q[0],q[2],tu),mix(q[6],q[4],tu),tv)/1280,1-mix(mix(q[1],q[3],tu),mix(q[7],q[5],tu),tv)/960]:[X,-Z]
   return [X,y+u*tilt,Z,...st]
 }
 // Ten-sided outlines retain worn corners while sharing one
 // rectangular bedding joint with their neighbours.
 const here=(x,z)=>pt(x/w,z/d,h),p=[]
 let E=()=>edge*rand(.31,1.6),R=()=>fresh?.006:rand(.014,.12)
 let A=R(),B=R(),C=R(),D=R()
 p.push(here(A,E()),here(w*rand(.44,.56),E()),here(w-B,E()),here(w-E(),B*.81),here(w-E(),d-C),here(w-C*.9,d-E()),here(rand(.36,.64)*w,d-E()),here(D,d-E()),here(E(),d-.82*D),here(E(),A))
 let M=pt(.5,.5,h+rand(-.003,.003)),to=K=>K.slice(0,3),st=K=>K.slice(3)
 let brightness=rand(.812,.992)
 uv(m==='parvisstone'?0:rand(),m==='parvisstone'?0:rand(),()=>tint(brightness,()=>{
  for(let i=0;i<p.length;i++){
   let P=p[i],Q=p[(i+1)%p.length]
   tri(m,to(P),to(Q),to(M),st(P),st(Q),st(M))
  }
 }))
 for(let i=0;i<p.length;i++){
  let P=p[i],Q=p[(i+1)%p.length]
  const low=([x,y,z])=>[x+Math.sign(x-M[0])*edge*.44,-.001,z+Math.sign(z-M[2])*edge*.44]
  tint(brightness*.891,()=>quad(mat,low(P),low(Q),to(Q),to(P),2.3))
 }
}
function parvisFlags(){
 box('grout',22.315,-.261,35.738,20.594,.526,25.117,'B',.61)
 const cols=[12.192,16.421,19.527,26.873,32.593]
 for(let i=0;i<cols.length-1;i++){
  let z=23.691
  while(z<48.068){
   let end=min(48.116,z+(z<28.38?rand(.36,.598):rand(.429,.805)))
   if(end>47.841)end=48.116
   let x=cols[i],right=cols[i+1]
   while(x<right-.031){
    let b=min(right,x+(z<28.38?rand(.62,1.194):rand(.666,1.54)))
    if(b>right-.42)b=right
    flag(x,b,z,end,z<28.38||i===1&&z<34.136)
    x=b
   }
   z=end
  }
 }
 for(let [x,z,d] of [[24.574,34.344,.486],[29.956,30.706,.559],[27.355,45.819,.492],[17.05,39.431,.418],[21.624,46.485,.473]]){
   box('grout',x,.007,z,d+.141,.019,d+.133,'B')
   box('pitch',x,.014,z,d+.033,.013,d+.033,'B')
   box('night',x,.016,z,d,.016,d,'B')
   for(let i=-4;i<=4;i++)box('iron',x+d*i/9,.022,z,.029,.018,d,'B')
   for(let f of [-1,1])box('iron',x,.023,z+d*f*.249,d,.018,.025,'B')
 }
}

function roundSignal(x,y,z,w,lit=false){
 box('iron',x,y,z+.014,.083,w*.74,.073)
 rod('grille',[x,y-.158,z],[x,y+.042,z+.294],.037,5)
 box('lead',x,y+.087,z+.294,w,w*.735,.164)
 box('iron',x,y+.057,z+.384,w*.944,w*.616,.054)
 box(lit?'amber':'blued',x,y+.047,z+.418,w*.831,w*.493,.018)
 for(let f of [-1,1])rod('brass',[x+f*w*.489,y+.038,z+.303],[x+f*w*.509,y+.038,z+.303],.027,6,.029,true)
 if(lit)lamp(x,y-.02,z+.486,.35,.14,[.98,.723,.421],.24)
}
function line(m,x1,y1,x2,y2,z,w=.012,n=8,sag=.056){
 let points=Array.from({length:n+1},(_,i)=>[mix(x1,x2,i/n),mix(y1,y2,i/n)-sag*sin(PI*i/n),z+sin(PI*i/n)*.016])
 coil(m,points,w,5)
}
// The door and triplet of the Armenian Chapel of St John the Evangelist.
// Measured from the calibrated east-wall view. The photographic insets
// follow the frame reveals. Each bronze leaf has its own flared pull.
function armenian(){
 let center=-.184
 group(center,0,.062,0,()=>{
  const base=5.091
  for(let j=-1;j<=1;j++){
   let x=j*1.064
   let r=j?.293:.396,h=j?1.387:1.831
   let [a,b,c,d]=j===-1?[71,138,175,357]:j===1?[474,137,571,357]:[253,67,391,357]
   let S=base+h-r
   frame('ash',x,base,.014,r,h-r,.214,.109,0,22)
   for(let k=0;k<3;k++){
     let R=r+.018+.061*k
     mould(k===0?'dressing':'lime',x,S,.091,R,0,.031,20,6)
     for(let f of [-1,1])cyl('aspen',x+f*R,base,.094,.032,h-r,6)
   }
   for(let i=0;i<9;i++){
     let A=i/9+.002,B=(i+1)/9-.002
     tint(rand(.793,1.037),()=>archBand('aspen',x,S,.047,r,.24,.092,0,2,A,B,'K'))
   }
   projectArt('vineglass',x,base+h/2,.011,r*2,h,[a,b,c,d],1.137,0,(s,t)=>[x+(s*2-1)*r,base+t*(h-r+r*sqrt(max(0,1-(2*s-1)**2))),.011])
   if(j===0){
     // The cross occupies the centre light only.
     rod('rail',[x,base+.246,.045],[x,base+1.677,.045],.013,5)
     rod('rail',[x-.327,base+1.211,.044],[x+.327,base+1.211,.044],.011,5)
   }
   for(let f of [-1,1])for(let k=0;k<3;k++){
    const X=x+f*r*.526,Y=base+.196+k*.303
    let pts=Array.from({length:9},(_,i)=>[X+.089*sin(i*PI/4),Y+.084*cos(i*PI/4),.034])
    coil('rail',pts,.007,4)
   }
  }
  box('wash',0,5.054,.077,3.39,.068,.166)
  box('field',0,5.101,.128,3.355,.036,.111)
  // Pointed hood above the inset tympanum, cut into individual stones.
  const R=.969,H=2.928,track=.517
  let spring=3.018,q=.214
  let head=archRise(R,q)
  block('dressing',-R,R,.026,spring+head+.084,-.42,-.193,'BK')
  for(let f of [-1,1]){
   block('field',f<0?-R:f*.592,f<0?-.592:R,.173,spring,-.346,-.14,'BK')
   pitted('dressing',min(f*R,f*1.42),max(f*R,f*1.42),.067,spring,.39,.398,.474,.094)
   box('aspen',f*1.186,2.887,.331,.481,.39,.19)
   trim(f*1.193,3.125,.253,.549,.204,.462,'dressing')
   rod('field',[f*1.228,2.893,.424],[f*1.228,2.893,.465],.103,12,.102,true)
   for(let i=0;i<8;i++)rod('garnish',[f*1.228,2.893,.473],[f*1.228+.084*sin(i*PI/4),2.893+.084*cos(i*PI/4),.47],.008,4)
   box('dressing',f*1.167,.174,.216,.486,.26,.591)
  }
  box('field',0,2.726,-.189,1.966,.517,.138)
  const nw=1.157,top=2.539,y0=.322,ht=top-y0
  box('night',0,1.406,-.149,nw+.03,ht+.064,.057)
  for(let f of [-1,1]){
   let x=f*nw*.25
   box('green',x,(top+y0)/2,-.114,nw*.494,ht,.075)
   projectArt('armenian',x,(top+y0)/2,-.069,nw*.493,ht,f<0?[161,355,245,692]:[247,355,330,690],1.236)
   box('gilt',f*.028,1.409,-.055,.024,ht,.031)
   for(let k=0;k<3;k++){
    let v=.404+.68*k
    for(let a of [-1,1]){
      sphere('antique',x+.071*a,v+.368,-.053,.038,7,5)
      for(let j=0;j<3;j++)for(let k=0;k<=j;k++){
        let xx=x+a*(.116+.023*(k-j*.5))
        sphere('brass',xx,v+j*.026,-.047,.019,5,4)
      }
    }
   }
   let X=f*.113
   for(let y of [1.273,1.477])rod('lead',[X,y,-.043],[X*.829,y,.017],.021,6)
   rod('iron',[X*.829,1.273,.037],[X*.829,1.477,.037],.024,8)
   for(let y of [1.273,1.477])sphere('iron',X*.829,y,.034,.031,6,4)
  }
  archBand('dressing',0,spring,.105,R,.467,.566,q,28,0,1,'K')
  for(let j=0;j<14;j++){
    let t=j/14
    tint(rand(.76,.996),()=>archBand('field',0,spring,.335,R,.469,.139,q,2,t+.0005,t+.0707,'K'))
  }
  mould('grout',0,spring,.402,1.315,q,.044)
  mould('dressing',0,spring,.412,1.395,q,.036)
  mould('field',0,spring,.425,1.352,q,.031)
  grid('armenian',30,12,(s,t)=>{
   let [x,y]=arc(R,q,s)
   let a=x/R,b=t*(y+.065)
   return [[x,spring-.111+t*(y+.123),-.058],[0,0,1],(.498+a*.291),1-(289-b*131)/750]
  },true)
  box('dressing',0,.072,.29,2.845,.175,1.121)
  box('aspen',0,.185,.266,2.821,.072,1.129)
  box('dressing',0,.239,.003,1.881,.109,.487)
 })
}

function shutter(x,y,z,w,h,arch=false,open=false){
 let m='aspen',th=.054
 if(arch)windowArch(x,y,z,w,h,{nx:0,q:.005,trim:.096,m:'field',fancy:true,glass:'outsideGlass'})
 else{
   for(let f of [-1,1])box('field',x+f*(w/2+.062),y+h/2,z+.094,.145,h+.137,.155,'K')
   box('field',x,y-.075,z+.112,w+.361,.148,.333,'K')
   box('tufa',x,y+h+.081,z+.08,w+.356,.148,.26,'K')
   box('aspen',x,y+h+.123,z+.112,w+.346,.075,.266,'K')
   box('outsideGlass',x,y+h*.488,z+.078,w,h,.088,'K')
 }
 if(open){
   // Small upper and lower ventilation slots.
   for(let j=0;j<2;j++){
    let v=arch?h-w/2:h,sy=j*v/2
    box('aspen',x,y+sy+.323*v,z+.092,w*.999,v*.346,.07,'K')
    box('aspen',x,y+sy+.045*v,z+.092,w*.999,v*.09,.07,'K')
   }
 }else box('aspen',x,y+(arch?h-w/2:h)*.5,z+.091,w,arch?h-w/2:h,.109,'K')
 const H=h-w/2
 if(arch){
   tympanum('aspen',x,y+H,z+.115,w*.493,.005,18)
   for(let j=0;j<13;j++){
     let a=(j+.5)*PI/13
     rod('field',[x,y+H,z+.127],[x+.462*w*cos(a),y+H+.47*w*sin(a),z+.127],.018,4)
   }
 }
 for(let j=0;j<2;j++){
   let x0=x+w*(j*.5-.5)+.005
   let v=arch?H:h,step=v/21
   for(let k=0;k<22;k++){
     let y0=y+k*step
     if(open&&(k%11===2||k%11===3||k%11===4))continue
     box(m,x0+w*.244,y0,z+.127,w*.463,step*.79,.066,'K')
     box('wash',x0+w*.244,y0+.345*step,z+.177,w*.46,step*.169,.083,'K')
   }
   box('aspen',x0,y+v*.5,z+.158,.063,v,.134,'K')
   for(let k=0;k<3;k++)box('field',x0+w*.246,y+k*v/2,z+.179,w*.494,.121,.087)
 }
 box('aspen',x+w*.489,y+(arch?H:h)*.5,z+.158,.079,arch?H:h,.146)
}
function monastery(){
 // Upper private rooms, shuttered loggias and the entrance to the Greek
 // Monastery of Abraham bound the eastern approach to the parvis.
 const a=7.144,b=16.297,c=12.214
 block('rough',a,c,-.024,13.293,-5.934,-.273,'B')
 block('rough',c,b,5.409,13.293,-5.893,-.273,'B')
 pitted('dressing',a,c,.011,10.435,0,.336,.695)
 block('sunstone',c,b,5.427,10.386,-.323,.011,'K')
 box('terrace',11.961,13.232,-3.143,9.623,.184,6.266)
 pitted('grout',a,c,10.489,13.257,.042,.339,.623,.153)
 pitted('wash',c,b,10.421,13.317,.921,.244,.566,.056)
 block('field',c,b,10.299,13.317,-.371,.843)
 let x=8.936
 shutter(x,5.363,.031,1.557,2.894,true,true)
 group(x,0,0,0,()=>{
   for(let f of [-1,1]){
    let a0=f*.871
    box('aspen',a0,1.985,.084,.317,3.299,.385)
    trim(a0,3.41,.113,.474,.23,.461)
    box('grout',a0,.49,.001,.441,.563,.51)
   }
   box('walnut',0,1.959,.037,1.465,2.614,.048)
   lintel('field',0,3.564,.067,2.107,.49,.402)
   lintel('grout',0,3.838,.101,2.101,.097,.517)
   tuft(.682,3.904,.142,.226,8)
   roundSignal(0,3.473,.157,.233)
   for(let i=0;i<4;i++){
    let w=i===0?2.05:1.445
    box('dressing',0,.093*(i+1),.795-i*.209,w,.181*(i+1),.261,'B')
    box('field',0,.168*(i+1),.801-i*.209,w,.061,.266)
   }
 })
 for(let j=0;j<2;j++)shutter(8.452+j*1.398,10.966,.068,1.084,2.018,false,true)
 shutter(14.286,11.116,.951,1.421,2.026)
 for(let f of [-1,1])box('aspen',14.286+f*1.014,12.134,1.113,.433,2.014,.068)
 shutter(14.166,5.782,.048,1.44,2.534,true)
 box('wash',14.193,5.618,.443,4.132,.273,1.067)
 railing('aspen',14.196,5.756,.966,4.092,.954,25)
 for(let f of [-1,1])group(14.19+f*2.036,5.752,.448,PI/2,()=>railing('aspen',0,.005,0,1.091,.953,6))
 lintel('field',11.754,13.519,-.06,9.192,.334,.913)
 block('dressing',7.162,16.672,13.277,14.105,-5.812,.067,'B')
 block('wash',12.182,16.395,13.184,14.061,-.481,.943,'B')
 box('field',11.919,13.957,.108,9.824,.172,.862)
 cruciform('dressing',14.166,8.667,.296,.583,.416,.117,true)
 for(let i=0;i<5;i++)box('aspen',12.581+i*.85,10.421,.604,.083,.13,.901)
 for(let k of [5.826,10.374]){
    let X=14.166
    box('field',X,k,.96,4.161,.133,.148)
    box('iron',15.991,k-.445,.086,.154,.66,.127)
    for(let i=1;i<=7;i++){
      let s=i*PI/14,v=(i+1)*PI/14
      const p=i=>[15.969,k-.131-.657*(1-sin(i)),.097+.613*(1-cos(i))]
      rod('iron',p(s),p(v),.02,5)
    }
    box('twrBand',15.99,k-.192,.426,.051,.048,.854)
 }
 coil('aspen',[[12.349,6.112,.957],[12.354,8.102,.951],[12.413,8.243,.941],[14.376,8.243,.958],[14.489,8.072,.955]],.026,6)
 for(let x of [5.334,5.67,6.006])rod('iron',[x,1.772,.584],[x,1.772,.703],.028,5)
 windowArch(6.14,1.818,.042,.78,1.238,{q:.12,gridMat:'aspen',glass:'night',nx:5})
 frame('field',6.14,1.818,.044,.411,.826,.094,.096,.12)
}
// East wall recedes 3.5 cm per metre toward the two street approaches.
function easternWall(){
 group(32.351,0,35.482,-PI/2+.035,()=>{
   block('rough',-8.096,7.38,-.068,10.622,-4.549,-.359,'B')
   block('terrace',-8.193,7.414,10.62,10.83,-5.161,.012)
   const patch=(a,b,y,Y,high=false)=>{
     block('grout',a,b,y,Y,-.512,-.013,'KBT')
     pitted('dressing',a,b,y,Y,.004,.353,.687,.031,(u,v,l,h,z,g,j)=>{
       let t=(u+v)/2
       // Stop below scaffold covers and avoid projecting other buildings.
       if(l>=1.293&&t> -6.938&&v<5.29&&(h<9.845||h<10.593&&t>1.348)){
         recorded('courteast',u,v,l,h,z,g*1.223)
       }else{
         let X=rand(1064,1136),V=rand(555,637)
         projectArt('courteast',t,(l+h)/2,z,v-u,h-l,[X,V,X+(v-u)*63,V+(h-l)*56],g*1.245)
       }
     })
   }
   patch(-8.08,-6.433,.005,10.626)
   patch(-6.433,-5.038,4.182,10.626)
   patch(-5.038,-1.152,.005,10.626)
   patch(-1.152,.785,4.177,10.626)
   patch(.785,7.391,.005,10.626)
   // A deep, rectangular opening. Threshold and a folding iron grille.
   let l=-5.736
   box('night',l,2.133,-.296,1.438,4.335,.099)
   for(let y of [.2,1.64,2.03])box('grille',l,y,-.003,1.367,.057,.051)
   for(let j=0;j<10;j++){
    let x=l-.652+j*.145
    box('iron',x,1.061,.016,.026,1.971,.031)
   }
   for(let f of [-1,1]){
    box('dressing',l+f*.649,2.172,-.127,.125,4.323,.311)
    box('wash',l+f*.622,3.638,-.125,.208,.204,.307)
   }
   box('dressing',l,4.241,-.035,1.478,.189,.177)
   box('ash',l,.106,.087,1.62,.2,.334)
   armenian()
   line('lead',-7.56,8.71,4.56,8.976,.039,.016,8,.017)
   line('grille',4.56,8.976,5.582,3.046,.046,.023,8,.177)
   line('lead',-7.78,8.273,4.064,8.452,.054,.01,8,.107)
   // A long relieving arch survives in the masonry.
   tint(.784,()=>archBand('dressing',-.831,6.073,-.003,4.114,.389,.05,.071,28,.068,.936,'K'))
   for(let j=0;j<37;j++){
    let a=j*.851/37+.076,b=a+.022
    tint(rand(.807,1.017),()=>archBand('field',-.831,6.073,.025,4.152,.299,.028,.071,1,a,b,'K'))
   }
   tag('roof',()=>{
     parapet('field',-.315,10.829,-.143,15.606,.206,.326,false)
     for(let j=0;j<4;j++){
      let x=-6.168+j*.66,size=rand(.51,1)
      tuft(x,11.082,.035,size,26)
      tuft(x+.226,11.015,.31,size*.673,15)
     }
     tuft(-7.452,10.849,.059,.44,17)
     for(let j=0;j<3;j++){
       let X=-4.961+j*.407
       rod('olive',[X,11.092,.313],[X+.233,10.413,.324],.021,5)
       tuft(X+.173,10.649,.319,.372,9)
     }
   })
   monastery()
 })
}

// Local u runs towards the tower, v towards the court. A least-squares
// line through the lower courses gives the outward face at (15.295,35.164),
// yawed 2.8° from the transept axis. Returns follow the outline of the chapel
// group and the historic plan. The three inner rooms are in western.mjs.
function westChapel(){
 group(15.295,0,35.164,PI/2-.048,()=>{
  const left=-11.415,right=.186,H=4.548
  const courses=(a,b,lo,hi,top=0)=>{
    block('grout',a,b,lo,hi,-2.418,-.075,'BK')
    pitted('dressing',a,b,lo,hi,top,.336,.521,.056,(u,v,l,h,z,g)=>{
      if(l>2.066&&u> -10.791&&h<=7.886&&(u> -1.984||h<=4.47)){
       recorded('courtwest',u,v,l,h,z,g*1.137)
      }else{
       let a=rand(2151,2842),b=rand(2774,3028)
       projectArt('sideapses',(u+v)*.5,(l+h)*.5,z,v-u,h-l,[a,b,a+177*(v-u),b+197*(h-l)],.915*g)
      }
    })
  }
  // Three uneven apertures whose grilles and reveals sit in front of
  // recessed dark frames. The central opening is appreciably taller.
  let x0=left
  for(let [x,y,w,h] of [[-10.544,3.094,.816,1.306],[-5.647,2.947,.83,1.489],[-1.216,3.277,.693,.992]]){
   let a=x-w/2,b=x+w/2
   courses(x0,a,0,H)
   courses(a,b,0,y)
   block('rough',a-.192,b+.133,y,H,-2.427,-.147,'B')
   windowArch(x,y,-.103,w,h,{m:'dressing',q:.112,nx:0,glass:'night',trim:.148})
   archWall('dressing',x,y,-.055,w+.119,H-y,.167,w*.5,h-archRise(w*.5,.112),.112,12,'K')
   let r=w/2,spring=y+h-archRise(r,.112)
   for(let j=0;j<9;j++)tint(rand(.881,1.092),()=>archBand('dressing',x,spring,.031,r,.154,.054,.112,2,j/9+.001,(j+1)/9-.001,'K'))
   for(let j=-2;j<=2;j++){
     let t=j/3,v=spring+sqrt((r*1.112)**2-(r*(abs(t)+.112))**2)
     rod('rail',[x+r*t,y,-.016],[x+r*t,v,-.016],.012,5)
   }
   for(let Y=y+.053;Y<y+h-.036;Y+=.143){
     let v=Y-spring,V=v<=0?r:sqrt((r*1.112)**2-v*v)-r*.112
     rod('rail',[x-V,Y,-.006],[x+V,Y,-.006],.013,5)
   }
   box('aspen',x,y-.037,-.021,w+.12,.087,.134)
   x0=b
  }
  courses(x0,right,0,H)
  box('field',(left+right)*.5,4.805,-.127,right-left,.573,.264)
  for(let j=0;j<14;j++){
   let a=mix(left,right,j/14),b=mix(left,right,(j+1)/14)
   if(a> -10.936)recorded('courtwest',a+.003,b-.003,4.532,5.092,.023,1.092)
   else box('ash',(a+b)*.5,4.787,.016,b-a,.551,.048)
  }
  for(let u of [-10.833,-1.163])roundSignal(u,4.697,.027,.383)
  line('iron',left,4.461,right,4.462,.048,.014,10,.038)
  for(let u of [-8.437,-4.379]){
   box('pitch',u,4.92,.048,.11,.132,.043)
   box('night',u,4.996,.061,.159,.073,.064)
  }
  // Flanking three-sided ends. Their ridge heights differ by 0.4 m.
  for(let [a,b,h] of [[left,-8.728,7.136],[-2.513,right,7.577]]){
   const pale=a===left
   let pts=[[a+.012,-.054],[b-.012,-.054],[b+1.266,-2.344],[a-1.322,-2.344]]
   poly('rough',pts,4.467,h-.067,'B')
   poly('dressing',pts,h-.081,h+.021,'B')
   for(let i=0;i<3;i++){
    let A=pts[(i+3)%4],B=pts[i]
    link(...A,...B,w=>{
     if(i!==1){
      block('rough',-w/2,w/2,0,5.082,-.931,.016,'BK')
      if(a===left&&i===0||b===right&&i===2){
       pitted('dressing',-w/2,w/2,0,5.015,.058,.39,.572,.139)
       line('lead',-w/2,4.46,w/2,4.473,.104,.014,5)
      }
     }
     pitted('grout',-w/2,w/2,5.018,h-.081,.064,.316,.414,pale?.163:.217,(u,v,l,t,z,g)=>{
      if(!pale&&(i===1||i===0))recorded('courtwest',u,v,l,t,z,g*1.282)
      else{
        let X=rand(pale?1941:3027,pale?2101:3283),Y=rand(pale?2051:1611,pale?2139:1763)
        projectArt('sideapses',(u+v)/2,(l+t)/2,z,v-u,t-l,[X,Y,X+(v-u)*222,Y+(t-l)*239],g*1.012)
      }
     })
     trim(0,h-.073,.045,w+.108,.131,.263,'grout')
    })
   }
   if(!pale)tuft(-1.647,h+.011,-.393,.558,28)
   else{
    for(let k=0;k<4;k++)box('dressing',(a+b)*.5,h+.093+k*.172,-1.228,2.478-k*.316,.234,2.253-k*.502)
   }
  }
  // The wall joining them is flush below the windows and recessed above.
  block('rough',-8.759,-2.465,4.003,5.003,-2.285,-.073,'B')
  block('dressing',-8.851,-2.368,5.014,5.101,-2.37,.047)
  block('field',-8.736,-2.35,5.081,5.224,-.416,.037)
  for(let j=0;j<15;j++){
   let x=-8.649+j*.437
   tint(rand(.789,1.13),()=>box('dressing',x,5.195,.004,.432,.197,.067,'K'))
  }
  // High back wall, lower over the main apse.
  let split=-6.496
  block('rough',-13.261,3.489,0,8.248,-11.072,-2.869,'B')
  block('rough',-13.261,split,8.239,13.984,-11.019,-2.813,'B')
  block('terrace',-13.392,split,13.947,14.148,-11.104,-2.174)
  block('ash',split,3.429,8.17,10.747,-3.328,-2.645,'B')
  block('terrace',split,3.295,10.744,10.914,-3.336,-2.123)
  pitted('dressing',-13.257,split,8.019,14.055,-2.338,.386,.647,.132)
  pitted('dressing',split,3.48,8.148,10.818,-2.324,.37,.565,.119)
  // Recessed barrel on the lowest roof, behind the taller south screen.
  windowArch(-9.533,8.813,-2.234,1.16,2.237,{m:'toph',nx:0,glass:'night',q:.105,trim:.086})
  for(let j of [-1,0,1])box('rail',-9.533+.356*j,9.821,-2.18,.043,1.977,.056)
  box('rail',-9.533,10.127,-2.18,1.133,.061,.053)
  // The two recessed arches spring behind the parapet, with ashlar keystones.
  for(let [x,R,spring,q,z0,z1] of [[-5.491,1.965,6.122,.112,-2.633,-2.104],[2.454,1.323,6.643,.132,-2.736,-2.046]]){
   block('rough',x-R-.337,x+R+.337,.077,spring+R*1.324,-3.213,z0-.038,'B')
   pitted('dressing',x-R-.032,x+R+.032,.141,spring+R*1.225,z0,.323,.568,.122)
   archWall('dressing',x,.06,(z0+z1)/2,2*R+1.345,8.715,z1-z0,R,spring,q,26,'KB')
   for(let i=0;i<17;i++){
    let a=i/17,b=(i+1)/17
    tint(rand(.771,1.126),()=>archBand('dressing',x,spring+.06,z1-.203,R-.012,.425,.517,q,2,a+.001,b-.001,'K'))
   }
  }
  tuft(-5.17,5.213,.007,.138,8)
  tuft(-6.203,8.51,-2.183,.319,15)
  tuft(1.743,10.913,-2.264,.64,14)
  tuft(-2.261,3.232,.036,.152,13)
  for(let f of [-1,1]){
   let x=2.415+f*.452
   box('dressing',x,1.261,-2.512,.286,2.542,.42)
  }
  box('weathered',2.411,1.066,-2.461,.978,2.135,.407)
  lintel('field',2.45,2.242,-2.339,1.339,.242,.299)
  // Longer backing visible in the lane.
  pitted('rough',-13.245,-10.711,0,8.982,-2.196,.411,.745,.094)
  block('rough',-13.262,-11.963,0,8.613,-2.91,-2.229,'B')
  parapet('dressing',-9.891,14.084,-2.523,6.747,.324,.589,false)
  parapet('rough',-1.483,10.837,-2.455,9.91,.435,.527,false)
 })
}

// The two public approaches meet on the narrow landing above the parvis.
// In the model their steps remain outside the walking boundary.
function landings(){
  for(let j=0;j<4;j++){
   let z=48.265+j*.435
   block('dressing',12.145,32.727,-.093,.157*(j+1),z-.232,z+.232,'B')
   let x0=12.119,x1=32.763
   while(x0<x1-.014){
    let X=min(x0+rand(.798,1.717),x1)
    if(X>x1-.281)X=x1
    tint(rand(.786,1.011),()=>box('aspen',(x0+X)/2,.157*(j+1),z-.016,X-x0-.009,.061,.465,'B'))
    x0=X
   }
  }
  block('dressing',-1.403,34.772,-.49,.649,49.805,53.073,'B')
  for(let j=0;j<7;j++)for(let i=0;i<33;i++){
    tint(rand(.864,1.083),()=>box('field',i*1.119-.162,.638,49.979+j*.488,1.113,.039,.481,'B'))
  }
  // Gridded temporary ramp and low column stumps at the step line.
  for(let k=0;k<14;k++){
   let x0=20.995+k*.132
   quad('rail',[x0,.056,47.46],[x0+.129,.056,47.46],[x0+.129,.786,49.55],[x0,.786,49.55])
  }
  for(let i=0;i<=18;i++){
   let t=i/18,y=.064+.729*t,z=47.462+2.087*t
   box('grille',21.915,y,z,1.902,.013,.018)
  }
  for(let x of [21.008,22.821])rod('iron',[x,.073,47.48],[x,.804,49.55],.023,6)
  for(let [x,z,h] of [[16.413,48.411,.391],[19.467,48.48,.285],[25.836,48.42,.166],[29.631,48.416,.473]]){
    box('dressing',x,.229,z,.842,.152,.615)
    profile('dressing',x,.296,z,[[0,.32],[.059,.359],[.12,.352],[.155,.304],[.171,.33],[.197,.34],[.223,.291],[.215+h*.191,.299],[.284+h*.32,.304]],16)
    disk('toph',x,.578+h*.32,z,.306,16)
  }
}
function passage(){
 // St Helena Road. The alley rises into an arch under a shallow gallery.
 group(12.114,.65,50.772,PI/2,()=>{
  for(let f of [-1,1]){
   box('rough',f*2.67,4.125,-4.896,1.019,8.43,11.633,'B')
   box('rough',f*2.665,5.718,-10.099,1.291,11.543,3.391,'B')
   for(let j=1;j<5;j++)group(f*2.198,0,-.368-j*2.188,-PI*f/2,()=>{
    windowArch(0,2.813+j*.425,.049,.841,1.516,{q:.077,nx:4,m:'dressing'})
   })
  }
  for(let j=0;j<21;j++){
   let y=.037+j*.147
   box('ash',.024,y*.5,-.333-j*.413,4.431,y,.455,'B')
   box('field',.033,y+.013,-.318-j*.413,4.447,.042,.436)
  }
  archWall('ash',0,3.091,-9.776,5.611,8.465,2.421,1.29,1.637,.089,16)
  frame('field',0,3.105,-8.553,1.291,1.615,.441,.227,.089)
  box('wood',0,4.426,-9.961,2.629,3.198,.138)
  for(let f of [-1,1])windowArch(f*1.216,7.283,-8.492,.969,1.866,{nx:4})
 })
 // Suq ed-Dabbagha, seen looking across the step landing.
 group(33.194,.638,50.773,-PI/2+.035,()=>{
   block('dressing',1.143,3.116,0,4.861,-8.083,.063,'B')
   block('citywall',-2.955,-1.074,.01,4.823,-8.193,-1.109,'B')
   block('ash',-1.206,1.106,-.36,.048,-8.118,-1.957,'B')
   for(let k=0;k<9;k++){
    let a=k*.69,z=-2.169-a
    box('field',0,.032,z,2.118,.058,.665)
    rod('citydark',[-1,2.811,z],[1,2.811,z],.022,5)
    if(k%3===2)continue
    for(let j of [-1,1]){
     box('citydark',.948*j,1.12,z,.204,1.904,.584)
     for(let t of [-1,0,1]){
       let Z=z+t*.185
       box(t===0?'walnut':j>0?'redOchre':'slateDoor',.826*j,1.489,Z,.041,1.054,.161)
       for(let q of [.917,1.118,1.69])box(k%2?'brass':'grille',.792*j,q,Z,.039,.035,.134)
     }
     box('twrBand',.909*j,2.355,z,.316,.032,.661)
    }
   }
   barrel('citywall',0,1.903,-5.216,1.11,5.323,10,1.199)
   archWall('rough',0,0,-1.29,4.52,4.866,2.723,1.095,1.892,.13,18)
   frame('dressing',0,.04,.039,1.08,1.871,.266,.271,.13)
   mould('field',0,1.896,.127,1.333,.124,.073)
   box('night',0,1.651,-7.991,2.51,3.746,.157)
   for(let f of [-1,1])box('aspen',f*1.698,1.037,.022,.234,2.043,.225)
   box('citywall',0,4.154,-4.715,2.361,1.422,5.377)
   windowArch(0,3.315,.098,.828,1.175,{gridMat:'field',nx:4})
 })
}
function southwall(){
 group(22.581,0,52.751,PI-.034,()=>{
  block('dressing',-10.37,9.94,.014,5.595,-2.034,-.211,'B')
  block('rough',-10.441,-2.297,4.52,9.261,-5.624,-.699,'B')
  block('terrace',-10.441,-2.297,9.254,9.433,-5.978,-.529)
  pitted('field',-2.244,9.977,.621,5.497,0,.437,.751,.101)
  // Greek inscription and studded burgundy door into the Gethsemane metochion.
  let x=-1.594
  archWall('dressing',x,.657,.089,3.469,4.871,.385,1.187,2.151,.068,20)
  archBand('aspen',x,2.811,.258,1.177,.336,.165,.07)
  windowArch(x,.731,.011,1.088,2.941,{glass:'night',m:'field',nx:0,q:.04})
  projectArt('gethsemane',x,1.809,.068,.988,2.122,[125,199,290,588],1.02)
  box('field',x,3.099,.083,1.143,.419,.103)
  projectArt('gethsemane',x,3.099,.146,1.096,.38,[108,117,296,183],.973)
  box('aspen',x,.709,.216,1.35,.131,.428)
  for(let j=0;j<12;j++){
   let a=j*tau/12,b=(j+1)*tau/12
   rod('rail',[x+.079*sin(a),2.04+.077*cos(a),.138],[x+.079*sin(b),2.04+.077*cos(b),.138],.011,5)
  }
  for(let X of [2.113,6.194]){
   windowArch(X,2.994,.039,.765,1.269,{q:.011,m:'toph',glass:'night',gridMat:'rail',nx:4,trim:.065})
   box('dressing',X,4.323,.033,1.04,.12,.071)
  }
  windowArch(9.266,.819,.014,1.061,2.307,{nx:0,glass:'slateDoor',trim:.094,m:'wash'})
  for(let X of [2.239,5.487,8.676])roundSignal(X,5.202,.032,.29)
  for(let X of [3.384,7.283]){
    line('iron',X-.439,4.117,X-.236,2.701,.041,.012,6,.046)
    line('lead',X-.236,2.701,X-.166,1.183,.036,.012,7,.07)
  }
  lintel('dressing',3.938,5.064,.003,12.127,.246,.103)
  line('iron',-8.131,4.062,-2.006,4.322,.33,.019,9,.211)
  line('iron',-2.16,4.231,9.703,4.271,.057,.014,12,.064)
  line('rail',-.937,5.147,9.638,5.051,.111,.014,10,.069)
  trim(3.843,5.551,-.039,12.276,.176,.346,'dressing')
  railing('rail',3.827,5.637,-.179,12.316,.941,67)
  tuft(4.51,5.549,.061,.397,11)
  // Higher screen and blind relieving arch to the left of the door.
  let mid=-6.303
  block('rough',-10.302,-2.403,.632,9.202,-1.731,-.913,'B')
  pitted('dressing',-10.162,-2.414,4.593,9.288,-.251,.402,.757,.082)
  archWall('field',mid,.664,-.048,7.846,3.93,.529,2.589,.851,.052,24)
  archBand('dressing',mid,1.518,.174,2.607,.356,.204,.052)
  lintel('dressing',mid,4.616,-.048,7.859,.207,.436)
  for(let j=0;j<2;j++){
    let X=-7.963+j*3.556
    windowArch(X,5.023,-.183,1.119,1.932,{m:'field',glass:'night',nx:4,gridMat:'aspen',trim:.108,q:.047})
    box('aspen',X,5.024,-.08,1.418,.153,.294)
  }
  pitted('dressing',mid-2.612,mid+2.612,.642,4.09,-.093,.515,.826,.07)
  projectArt('metochwall',mid,2.947,-.061,3.674,1.598,[1561,1732,1907,1885],1.28,0,(s,t)=>[mid+3.61*(s-.5),2.275+t*(.718+1.171*sqrt(max(0,1-(s*2-1)**2))),-.061])
  trim(mid,9.358,-.243,8.197,.268,.401,'toph')
  roundSignal(mid,7.227,-.187,.447)
  metochion()
  // Garden level occurs above the court, behind the rail.
  block('terrace',-2.283,9.958,5.411,5.552,-5.661,-1.987,'B')
  block('field',-3.173,9.924,.136,5.437,-5.699,-2.002,'B')
  cypress(2.139,5.209,-2.805,17.199,2.025,true)
  palm(-.375,5.522,-3.447,5.606)
  olive(4.167,5.399,-3.573,1.681,3.718)
  olive(6.249,5.297,-3.513,1.562,3.994)
 })
}
function parvis(){
 tag('ground',()=>{parvisFlags();landings()})
 zone('chapels',()=>{westChapel();easternWall();southwall();passage();monasteryRoofs()})
}
function underside(){
 zone('grounds',()=>tag('ground',()=>{
   // Recessed dark edges below the church. The lower chapels continue east of the model.
   const boundary=[[-18.2,-21.46],[-5.5,-21.46],[-5.5,-26.01],[12.77,-26.01],[12.77,-22.14],[36.55,-22.14],[36.55,-18.976],[41.38,-18.976],[41.38,-13.38],[46.927,-13.38],[47.831,-7.031],[49.897,-3.956],[50.183,2.45],[45.165,2.45],[45.161,6.268],[47.1,8.21],[47,13.549],[42.579,13.549],[42.579,23.651],[36.6,23.651],[36.6,49.919],[31.64,49.919],[31.64,50.471],[13.312,50.471],[13.312,48.47],[2.369,48.47],[2.369,31.251],[1.764,31.251],[1.764,20.795],[-3.93,20.795],[-3.93,18.16],[-9.72,16.21],[-15.54,11.218],[-18.34,5.753],[-21.035,3.949],[-21.035,-4.126],[-18.15,-5.342]]
   grain(2.42,()=>{
    poly('base',boundary,-1.842,-.428,'BT')
    poly('rough',boundary,-.439,-.116,'BT')
    poly('base',boundary.map(([x,z])=>[14+(x-14)*.995,11+(z-11)*.995]),-2.303,-1.797,'TB')
   })
   // Fill only where no descending access is cut
   plane('paving',10.1,-.098,0,51.46,29.11)
   plane('rough',9.382,-.083,-17.128,51.834,8.141)
   plane('rough',14.12,-.113,19.992,24.596,6.104)
   box('rough',6.823,-.32,25.492,10.026,.631,5.236)
   box('rough',35.337,-.31,26.072,10.678,.585,4.917)
  }))
}
export function court(){zone('court',parvis);underside()}
