import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// The silhouette and position of the folds follow Bahnfrend, 2019.
// Control rows refer to the detail at 2x, top left [536,234] in a
// 1280 px working copy. Relief is sculpted along the lines of sight.
// Bronze cross modelled independently from multi-view observations.
const lens={c:[-2.116,1.7502,-.6803],f:1299.8037,k:-.0511,
 r:[[-.196577,.008706,.980451],[.111868,-.993219,.03127],[.974091,.11583,.19432]]}
const bp='castStatue',skin='gown'
function unproject(u,v,d){
 const {c,f,k,r}=lens
 let x=(u*.5-104)/f,y=(v*.5-724.5)/f,A=1
 for(let j=0;j<5;j++)A=1/(1+k*(x*x+y*y)*A*A)
 let q=r[2].map((a,i)=>a+(r[0][i]*x+r[1][i]*y)*A)
 return plus(c,mul(q,(d-c[0])/q[0]))
}
function spline(a,b,c,d,t){
 return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(-a+3*b-3*c+d)))
}
function section(L,t){
 let h=(1-clamp(t))*(L.length-1),i=min(floor(h),L.length-2)
 return L[i].map((b,j)=>spline(L[max(0,i-1)][j],b,L[i+1][j],L[min(i+2,L.length-1)][j],h-i))
}
const outline=[
  // height, left, right, depth at front, crown of the section, depth at back
 [73,298,330,.992,.021,.095],
 [87,281,346,.963,.046,.127],
 [117,261,355,.936,.068,.163],
 [149,239,354,.924,.086,.194],
 [172,222,348,.926,.11,.231],
 [193,203,338,.972,.08,.207],
 [216,179,340,1.012,.075,.202],
 [226,141,332,1.012,.075,.232],
 [252,113,336,.997,.112,.241],
 [283,102,339,.987,.115,.271],
 [337,86,342,.98,.132,.301],
 [396,71,319,.991,.157,.308],
 [445,55,324,.968,.171,.349],
 [501,56,313,.956,.158,.327],
 [548,51,304,.981,.137,.276],
 [595,44,303,.99,.146,.299],
 [645,55,304,.99,.152,.302],
 [706,55,304,.985,.166,.314],
 [757,68,302,.987,.167,.299],
 [807,70,299,1.005,.149,.306],
 [891,69,298,1.013,.143,.289],
 [959,64,290,1.009,.131,.304],
 [1001,63,286,.998,.149,.317],
 [1027,60,285,.986,.148,.33],
 [1043,52,284,.959,.157,.349]
]
const cloth=[
 [342,365,386,.954,.013,.14],
 [355,345,414,.936,.041,.186],
 [384,333,430,.927,.078,.208],
 [423,320,449,.939,.097,.242],
 [481,332,451,.935,.119,.298],
 [538,331,457,.951,.124,.32],
 [580,330,462,.956,.146,.323],
 [595,325,439,.961,.146,.321],
 [617,318,433,.973,.135,.321],
 [647,334,433,.99,.111,.27],
 [661,341,438,1.01,.118,.286],
 [690,374,442,1.024,.13,.308],
 [734,395,451,1.038,.122,.274],
 [762,398,450,1.047,.114,.243],
 [788,408,430,1.062,.057,.234]
]
const hand=[
 [282,328,343,.95,.012,.088],
 [287,314,371,.921,.034,.107],
 [298,286,390,.899,.049,.148],
 [309,236,398,.876,.062,.177],
 [318,207,402,.867,.079,.203],
 [326,196,406,.864,.086,.212],
 [338,194,373,.87,.088,.206],
 [350,198,301,.872,.091,.234],
 [362,206,270,.883,.074,.18],
 [370,217,242,.923,.047,.139]
]
const exp=Math.exp, gaussian=(x,a,b)=>exp(-((x-a)**2)/(2*b*b))
const crease=(dist,w)=>exp(-((dist/w)**2))-.65*exp(-(((dist-1.89*w)/w)**2))

// The highlights on the fabric are narrow irregular ogees. Keep a
// separate surface for the embroidered cloth in front of the stipes.
function tailoring(u,v){
 let billow=.013*cos(.139*(u-.08*v))+.02*sin(.083*u+.012*v)
 let d=-billow*gaussian(u,395,42)*gaussian(v,463,124)
 d-=.016*crease(u-346+.081*(v-450),14)
 return d
}
function drape(u,v){
 let d=0
 if(v<264){
    // Face and veil
    d-=.032*gaussian(u,297,31)*gaussian(v,158,32)
    d-=.022*gaussian(u,299-(v-156)*.315,6.1)*gaussian(v,165,11.6)
    d-=.009*gaussian(u,289,9.8)*gaussian(v,178,4.7)
    d+=.014*gaussian(u,315,8.8)*gaussian(v,152,4.9)
    d+=.014*gaussian(u,293,8.1)*gaussian(v,145,4.5)
    d-=.014*crease(u-265+(v-133)*.638,8.36)*gaussian(v,152,57)
    d-=.013*crease(u-352+(v-122)*.296,8.61)*gaussian(v,148,52)
    d-=.009*crease(v-94-(u-309)**2*.0136,8.43)*gaussian(u,319,27)
 }
 if(v>191&&v<591){
   // Rolled edge of the outer robe and the voluminous right sleeve
   d-=.032*crease(u-126+.00179*(v-371)**2-.006*max(0,302-v)**2,15)*gaussian(v,335,112)
   d-=.023*crease(u-174-.0039*(v-371)**2,16)*gaussian(v,369,88)
   d-=.021*crease(u-91+.318*(v-328),12)*gaussian(v,416,99)
   d-=.017*crease(v-258-(u-218)*.071,8.56)*gaussian(u,178,47)
   d-=.033*crease(v-462+(u-223)**2*.0038,13.7)*gaussian(u,223,72)
 }
 // Folds crossing the knee. Their edges are raised independently of
 // the registered albedo so that reflections move with the observer.
 if(v>419){
   let V=v+.00319*(u-201)**2
   d-=.024*crease(V-501,16)*gaussian(u,195,79)
   d-=.026*crease(V-560-(u-199)*.313,16)*gaussian(u,196,61)
   d-=.014*crease(V-602-(u-199)*.342,12)*gaussian(u,186,48)
   d-=.037*gaussian(u,171,53)*gaussian(v,667,74)
   d-=.022*crease(v-772+(u-170)**2*.0059,13)*gaussian(u,176,53)
   d-=.017*crease(v-804+(u-173)**2*.0065,12)*gaussian(u,164,48)
   let B=sin((u-91+.128*(v-799)+.0037*max(0,v-976)**2)*.121)
   d-=.032*crease(u-269+.378*(v-601),12)*gaussian(v,713,106)
   d-=.024*crease(u-252+.245*(v-813)+.0016*max(0,v-934)**2,18.5)*gaussian(v,818,174)
   d-=.012*crease(u-227+.164*(v-716),12)*gaussian(v,855,120)
   d-=.019*B*(.91*gaussian(u,81,23)+gaussian(v,1010,66))
 }
 return d
}
function sculpt(rows,displace,n,k){
 function point(s,t,back){
   let [v,l,h,d,f,b]=section(rows,t)
   let theta=(s-.5)*PI
   let u=mix(l,h,.5+.5*sin(theta)),c=cos(theta)
   if(rows===outline){
     if(t<.09)v-=max(0,1-t*11.5)*(9.7*sin((u-91)*.04)+4*sin(u*.112)+10)
   }
   let x=d+f*(1-c)
   if(back){
      // Align the semicircular back sections in elevation instead of
      // projecting the back of the figure from the same direction.
      let p=unproject(u,v,d+f)
      return plus(p,[c*(b-f+.063+.014*sin(u*.153+v*.005)),.012*c,c*.033])
   }
   x+=c*displace(u,v)
   return unproject(u,v,x)
 }
 for(let back of [false,true]){
    let p=(s,t)=>point(clamp(s),clamp(t),back)
    grid(back?bp:skin,back?ceil(n*.34):n,back?ceil(k*.54):k,(s,t)=>{
       let a=p(s,t),r=minus(p(s+.0017,t),p(s-.0017,t)),v=minus(p(s,t+.0008),p(s,t-.0008))
       let normal=unit(back?crossP(v,r):crossP(r,v))
       let [h,l,u]=section(rows,t),x=mix(l,u,.5+.49*sin((s-.5)*PI))
       if(back)return [a,normal,s*.438,t*.689]
       if(rows===outline&&t<.09)h-=max(0,1-t*11.5)*(9.7*sin((x-91)*.04)+4*sin(x*.112)+12)
       return [a,normal,(536+x*.5)/1280,1-(234+h*.5)/1917]
    },back)
 }
 for(let t of [0,1]){
    let N=[0,2*t-1,0]
    grid(bp,n,3,(s,v)=>[interp(point(s,t,false),point(s,t,true),v),N,s*.44,v*.319],!t)
 }
}
function staff(){
 const x=1.0884,z=.1597,a=-.1041,d=.122
 group(x,0,z,a,()=>{
   // The measurements refer to the near side of the squared beam.
   block(bp,0,d,2.572,4.282,-.0616,.0616,'B')
   for(let f of [-1,1]){
      let z1=f*.0613,z2=f*.421
      block(bp,.0004,d-.0004,3.871,4.0156,min(z1,z2),max(z1,z2))
   }
 })
}
function empress(){
 // Base and folds behind the post, under her sleeve at the right
 tube(bp,1.147,2.563,.001,.252,.243,.049,22,'T')
 ellipsoid(bp,1.149,2.606,-.004,.232,.049,.232,20,7)
 ellipsoid(bp,1.228,2.937,.17,.118,.338,.097,18,20)
 sculpt(outline,drape,53,124)
 sculpt(cloth,tailoring,27,46)
 sculpt(hand,(u,v)=>-.007*gaussian(u,382,26)*cos(.497*v),22,14)
 // Narrow points on the crown
 cyl(bp,1.049,3.941,.068,.058,.062,16)
 ring(1.049,3.989,.068,.046,7,i=>{
    tube(bp,0,-.021,0,.025,.007,.058,7,'T')
    sphere(bp,0,.038,0,.007,7,4)
 })
 ellipsoid(bp,.985,3.585,.145,.131,.072,.065,16,14)
 ellipsoid(bp,.979,3.532,.073,.091,.069,.098,16,11)
 ellipsoid(bp,1.007,3.58,-.028,.097,.118,.074,16,14)
 for(let j=0;j<4;j++){
   let y=3.574+j*.017
   let p=[.961,y,.192-j*.004],q=[1.021,y-.008,.214],r=[1.077,y-.013,.205]
   rod(bp,p,q,.011,10,.0097)
   rod(bp,q,r,.01,10,.008)
   sphere(bp,q[0],q[1],q[2],.01,8,4)
 }
}
export function bronzeHelena(){
 staff()
 empress()
}

