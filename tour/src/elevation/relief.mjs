// Fitted placement plus conjectural craftsmanship. Keep these objects
// out of the signed distance and tour triangle indices.
import {casting,analysis,guides,PI,tau,sin,cos,hypot,abs,round,sqrt,max,min,
    plus,at,minus,dot,mul,cross,unit,along,dist,mix,rail,sequence,
    up,east,north,photoUV} from './casting.mjs'

export const upper=rail(guides.arch),lower=rail(guides.pelmet)
export const first=guides.arch[0][0],last=guides.arch.at(-1)[0]
export const themes=[
  [1,13,'The thirteen paintings'],[20,20,'Chased arch'],[21,21,'Valance and cross'],
  [31,36,'Standing lamps'],[41,46,'Tapers'],[51,59,'Suspended lamps']
]
export function labelOf(id){
 if(id<=13)return id===7?'Central painting · 7 of 13':'Painting '+id+' of 13'
 if(id===20)return 'Chased arch'
 if(id===21)return 'Valance and cross'
 if(id>=51)return 'Hanging lamp '+(id-50)+' of 9'
 if(id>=41)return 'Taper '+(id-40)+' of 6'
 return 'Standing lamp '+(id-30)+' of 6'
}
export function plane(o,f=1){
 const {angle:a,xyz}=o
 const X=[cos(a),-sin(a),0],Y=[sin(a),cos(a),0]
 const p=(x,y,z=0)=>at(xyz,(x*X[0]+y*Y[0])*f,(x*X[1]+y*Y[1])*f,z)
 return {p,X,Y}
}
export function makeRelief(options={}){
 const {part,grid,turn,tube,wire,ring,ellipsoid,finish}=casting()
 const dense=!options.simple
 const disc=(name,p,r,side=8)=>ellipsoid(name,p,r,r,r,side,dense?5:3)
 const bead=(name,p,r)=>ellipsoid(name,p,r,r,r,dense?7:5,dense?4:3)
 const row=(name,p,r,g,n=24)=>ring(name,p,r,r,g,north,east,n,dense?6:5)
 const band=(p,r,h,c='gold',n=24)=>turn(c,p,[[-h*.5,r],[h*.5,r]],n)
 function scroll(name,fn,scale=1){
   const pts=sequence(dense?17:11,t=>{
     const r=(1-t*.843)*scale
     const a=2.77*PI*t-.94
     return fn(r*cos(a),r*sin(a),t)
   })
   tube(name,pts,t=>.0014+.0029*(1-t)**.63,dense?8:5)
   bead('rim',pts.at(-1),.0037)
 }
 function petal(p,X,Y,length,width,rise,material){
   const point=(u,v)=>{
     const t=(u-.5)*2,base=.08+.92*sin(PI*v)**.71
     const x=width*t*base,y=length*v,z=rise*(.15+sin(PI*v)*(.36+.45*abs(t)**.4)+v*.34)
     return at(plus(plus(p,X,x),Y,y),0,0,z)
   }
   grid(material,dense?6:4,dense?8:4,point,null,false,dot(cross(X,Y),east)<0)
   if(dense)tube('rim',sequence(7,t=>point(.5,t)),t=>.00114-.0005*t,5)
 }
 function picture(o){
   part(o.id,labelOf(o.id))
   const {p,X,Y}=plane(o),[w,h]=o.axes
   const frame=(a,r,z)=>p((w+r)*cos(a),(h+r)*sin(a),z)
   // Back, chased flange, fillets and a slightly convex painted surface.
   const n=dense?72:40
   const rim=(s,t)=>frame(s*tau,.016+.004*cos(t*PI),-.028+t*.03)
   grid('back',n,4,rim)
   grid('shade',n,4,(u,v)=>frame(u*tau,-.002+.021*v,-.0005),null,false,true)
   grid('back',n,1,(u,v)=>p((w+.020)*cos(u*tau)*v,(h+.020)*sin(u*tau)*v,-.028),()=>[0,0,-1])
   grid('art',n,dense?15:7,(u,v)=>p(w*v*cos(u*tau),h*v*sin(u*tau),.001+.006*(1-v*v)),
     (u,v)=>unit([.012*v*cos(u*tau+PI-o.angle)/w,.012*v*sin(u*tau+PI-o.angle)/h,-1]),true,true)
   for(const [r,z,g,key]of [[.0003,.002,.0026,'rim'],[.0135,.001,.003,'rim'],[.017,-.003,.002,'gold']])
     ring(key,p(0,0,z),w+r,h+r,g,X,Y,n,dense?8:5)
   const count=o.id===7?42:34
   for(let j=0;j<count;j++){
     const theta=tau*(j+.5)/count
     const q=frame(theta,.007,.003)
     ellipsoid(j%4?'gold':'rim',q,.005,.0052,.0046,dense?10:6,dense?6:4)
     if(dense){
       bead('rim',frame(theta,.007,.0072),.00156)
       bead('shade',frame(theta+PI/count,.007,.001),.002)
     }
   }
   for(const dir of [-1,1]){
     scroll('gold',(x,y,t)=>p(dir*(w*.78+.014*x),h*.845+.015*y,-.011+.004*t))
     petal(p(w*.23*dir,h+.008,-.012),X,unit(plus(Y,X,.37*dir)),.023,.008,.009,'gold')
   }
   petal(p(0,h+.012,-.011),X,Y,.023,.012,.009,'rim')
   // The folded bridge sits behind the painting.
   const bottom=upper(o.xyz[0])
   wire('shade',p(0,-h*.75,-.020),at(bottom,0,-.021,-.017),.012,9)
 }
 function arch(){
   part(20,labelOf(20))
   const sections=dense?168:88
   function screen(x,dy=0,z=0){
     const p=upper(x)
     const slope=(upper(x+.001)[1]-upper(x-.001)[1])*500
     return at(p,0,dy*hypot(1,slope),z)
   }
   const P=(s,lift,z=0)=>screen(mix(first,last,s),lift,z)
   // Solid substrate behind the gilded work. The depth of its rear edge
   // is a modelling choice, as is the gauge of each chased leaf.
   // A shallow screen of the chased ground closes the gaps. The crest
   // follows the trace of the backs. The outer finials sit on that ridge.
   const anchor=analysis.frames.map(o=>o.xyz)
   const guide=rail(anchor)
   const ground=(s,t)=>{
     const x=mix(anchor[0][0],anchor[12][0],s),p=guide(x),u=s*2-1
     const sign=u<0?-1:1
     const tip=at(p,sign*.028*abs(u)**3,.049-.012*abs(u)+.012*cos(24*PI*s),-.042)
     return along(at(upper(x),0,-.029,-.026),tip,t)
   }
   grid('shade',152,5,ground)
   tube('gold',sequence(152,t=>ground(t,1)),.005,dense?8:5)
   for(let j=0;j<12;j++){
     const p=ground((j+.5)/12,.85)
     for(const k of [-1,1])scroll('gold',(x,y,t)=>at(p,k*(.029+.019*x),.019*y,.008+.007*t))
   }
   grid('chasing',sections,7,(u,v)=>P(u,.003-(1-v)*.091,.002*sin(v*PI)),null,true)
   grid('back',sections,2,(u,v)=>P(u,.003-(1-v)*.091,-.048),null,false,true)
   for(const dy of [.003,-.088]){
     grid('shade',sections,2,(u,v)=>P(u,dy,-.048+v*.048),null,false,dy>0)
     for(const [k,a,g] of [['rim',.004,.0058],['gold',-.042,.0043]]){
       tube(k,sequence(sections,t=>P(t,dy,a)),g,dense?10:7)
     }
     tube('gold',sequence(sections,t=>P(t,dy+(dy>0?-.007:.007),.006)),.0022,6)
   }
   for(const t of [0,1])grid('shade',4,5,(u,v)=>P(t,.003-(1-v)*.091,-.048+u*.048),null,false,!!t)
   // Place motifs by length along the band, avoiding a squeeze at the ends.
   const arc=sequence(450,s=>P(s,-.041))
   const lengths=[0]
   for(let i=1;i<arc.length;i++)lengths.push(lengths.at(-1)+dist(arc[i],arc[i-1]))
   const motifs=19,total=lengths.at(-1),delta=total/motifs
   function byLength(l){
     const k=max(1,lengths.findIndex(q=>q>=l))
     return mix(arc[k-1][0],arc[k][0],(l-lengths[k-1])/(lengths[k]-lengths[k-1]))
   }
   for(let j=0;j<motifs;j++){
     const x=byLength((j+.5)*delta),p=screen(x,-.042,.008)
     const T=unit(minus(screen(x+.001,-.042),screen(x-.001,-.042)))
     const N=unit([-T[1],T[0],0])
     const L=(a,b,z=0)=>at(plus(plus(p,T,a),N,b),0,0,z)
     for(const sign of [-1,1]){
       scroll('gold',(u,v,t)=>L(sign*(.032-.023*u),.002+.024*v,.002+.009*t))
       petal(L(.002*sign,-.026),T,unit(plus(N,T,.4*sign)),.047,.008,.012,'gold')
       bead('rim',L(.041*sign,-.024,.005),.0043)
       if(dense){
          petal(L(.05*sign,.020),N,mul(T,-sign),.027,.006,.009,'rim')
          tube('gold',sequence(9,s=>L(sign*(.052-.008*sin(s*PI)),.026-s*.05,.002+.005*s)),.0028,6)
       }
     }
     if(j!==9){
       ellipsoid('gold',L(0,-.013,.007),.011,.015,.011,11,7)
       bead('rim',L(0,-.011,.016),.004)
       petal(L(0,.002,.001),T,N,.034,.010,.016,'rim')
     }
   }
   for(let i=1;i<analysis.frames.length;i++){
     const a=analysis.frames[i-1].xyz,b=analysis.frames[i].xyz
     const p=along(a,b,.5),T=unit(minus(b,a)),N=unit([-T[1],T[0],0])
     const root=at(plus(p,N,-.078),0,0,-.016)
     wire('shade',root,plus(p,N,.03),.009,7)
     for(const s of [-1,1]){
       petal(root,T,unit(plus(N,T,.35*s)),.036,.008,.013,'rim')
       petal(plus(root,N,.011),T,unit(plus(N,T,.21*s)),.042,.009,.014,'gold')
     }
     petal(root,T,N,.045,.009,.019,'gold')
   }
 }
 function crosslet(q,s,name='white'){
   const pt=(x,y,z=0)=>at(q,x*s,y*s,z*s)
   for(const [x0,y0,x1,y1,w] of [[0,-.083,0,.048,.007],[-.04,0,.04,0,.008]]){
     wire(name,pt(x0,y0),pt(x1,y1),w*s,9)
   }
   const stems=[[0,.047],[-.041,0],[.041,0],[0,-.081]]
   for(const [x,y]of stems){
     const d=x?Math.sign(x):Math.sign(y),a=x?.012:0,b=y?.012:0
     for(const side of [-1,1]){
       const stem=pt(x-a*d,y-b*d)
       const top=pt(x+b*side,y+a*side)
       wire(name,stem,top,.004*s,6)
       disc(name,top,.0057*s,7)
     }
     disc(name,pt(x+a*.26*d,y+b*.26*d),.007*s,8)
   }
   ring(name,q,.012*s,.015*s,.003*s,north,up,14,6)
   disc('gold',at(q,0,0,.006*s),.0078*s,8)
 }
 function valance(){
   part(21,labelOf(21))
   const a=guides.pelmet[0][0],b=guides.pelmet.at(-1)[0]
   const curve=(u,v)=>at(lower(mix(a,b,u)),0,.003+(v-1)*.139,
      -.006*sin(18*PI*u)*(.45+.5*(1-v)))
   grid('cloth',116,10,curve,null,true)
   for(const v of [0,1]){
     tube('rim',sequence(116,t=>curve(t,v)),.0054,8)
     tube('gold',sequence(116,t=>curve(t,v?.939:.059)),.0019,5)
   }
   for(const u of [0,1])tube('gold',sequence(8,v=>curve(u,v)),.006,8)
   const med=at(lower(-.066),0,-.058,.011)
   ring('rim',med,.082,.088,.006,north,up,42,8)
   grid('cloth',64,12,(s,t)=>at(med,.082*t*cos(s*tau),.088*t*sin(s*tau),.007*(1-t*t)),
        ()=>[0,0,-1],true,true)
   for(let k=1;k<13;k++){
     const t=k/13
     if(abs(t-.5)<.1)continue
     tube('gold',sequence(8,v=>at(curve(t,.1+.8*v),0,0,.001)),.0019,5)
   }
   const centre=at(upper(-.055),0,-.042,.035)
   crosslet(centre,1.065)
   wire('shade',centre,at(centre,0,0,-.037),.012,10)
 }
 function standing(){
   for(const [i,p]of guides.glass.entries()){
     part(31+i,labelOf(31+i))
     const f=i===0||i===5?1.028:1
     const rows=(name,seq)=>turn(name,p,seq.map(q=>q.map(x=>x*.001*f)),dense?36:22)
     rows('silver',[[-147,1],[-141,8],[-138,8],[-133,13],[-126,14],[-122,12],
        [-115,13],[-110,19],[-106,22],[-102,21],[-98,22],[-92,34],[-87,38],
        [-84,39],[-82,46],[-76,49],[-63,48],[-56,46],[-49,42],[-41,34],
        [-37,32],[-35,40],[-30,43],[-25,43],[-23,34]])
     for(const [h,r,g] of [[-34,42,2],[-72,49,1.8],[-83,44,3],[-104,23,2.3],[-126,14,1.7]]){
       row('gold',at(p,0,h*.001*f),r*.001*f,g*.001,26)
     }
     rows('glass',[[-32,30],[-28,41],[-22,48],[-14,51],[14,55],[22,54],
        [29,52],[31,49],[27,46],[-20,43],[-23,.1]])
     row('shade',at(p,0,.025*f),.053*f,.0017,32)
     if(dense)for(let j=0;j<22;j++){
       const a=j*tau/22
       const L=(y,r)=>at(p,r*f*sin(a),y*f,r*f*cos(a))
       tube('silver',[L(-.05,.040),L(-.061,.048),L(-.07,.048)],.00136,5)
     }
     const foot=at(p,0,-.08,-.023)
     wire('shade',foot,at(foot,0,-.006,-.11),.007,8)
     const x=upper(p[0])
     wire('shade',at(x,0,-.033,-.052),at(foot,0,-.006,-.11),.0065,8)
   }
   for(const [i,p]of guides.candles.entries()){
     part(41+i,labelOf(41+i))
     const q=at(p,0,-.048)
     turn('gold',q,[[-.047,.004],[-.037,.009],[-.032,.009],[-.026,.016],[-.012,.016],
       [-.009,.022],[-.005,.024],[-.003,.018],[.009,.017],[.012,.020],[.016,.020]],18)
     row('rim',at(q,0,.015),.019,.0026,16)
     const height=[.054,.059,.058,.058,.052,.053][i],h=.012
     turn('wax',p,[[-.046,h],[-.028,h],[height-.009,h*.97],[height,.009],[height-.001,.003]],18)
     wire('tip',at(p,0,height-.003),at(p,.001,height+.005),.001,5)
     const foot=at(q,0,-.04)
     wire('shade',foot,at(foot,0,-.009,-.059),.0088,7)
     const x=upper(q[0])
     wire('shade',at(x,0,-.02,-.022),at(foot,0,-.009,-.059),.009,8)
   }
 }
 function links(a,b){
   const v=minus(b,a),len=hypot(...v),Y=mul(v,1/len)
   const X=unit(cross(Y,east)),Z=unit(cross(X,Y))
   const n=round(len/.0074)
   if(!dense){
     wire('links',a,b,.00126,5)
     for(let i=0;i<n;i+=2)bead('silver',along(a,b,(i+.5)/n),.00241)
     return
   }
   for(let i=0;i<n;i++){
     const C=along(a,b,(i+.5)/n),axis=i%2?X:Z
     ring('links',C,.00256,len/n*.601,.00081,axis,Y,9,4)
   }
 }
 function drop(i){
   const hp=guides.mounts[i],p=guides.metal[i],lit=i===4
   part(51+i,labelOf(51+i))
   const f=lit?1.021:.953
   const sides=dense?32:20
   const lathe=(name,seq)=>turn(name,p,seq.map(q=>q.map(t=>t*.001*f)),sides)
   const radial=(a,r,h)=>at(p,sin(a)*r*f,h*f,cos(a)*r*f)
   const rim=(y,r,g,m='white')=>row(m,at(p,0,y*.001*f),r*.001*f,g*.001,sides)
   const cap=at(hp,0,-.003)
   turn('silver',cap,[[-.01,.013],[-.009,.029],[-.005,.034],[0,.031],[.004,.023],
     [.005,.015],[.011,.01],[.017,.006],[.021,.004]],24)
   row('white',at(cap,0,-.006),.031,.0023)
   const roof=at(upper(cap[0]),0,-.077)
   const arm=at(cap,0,.029)
   ring('silver',arm,.011,.012,.0026,north,up,16,6)
   wire('shade',roof,at(arm,0,.008),.0035,7)
   lathe('silver',[[-94,.002],[-90,9],[-86,13],[-83,17],[-81,16],[-78,23],[-73,26],
         [-68,24],[-61,21],[-58,16],[-53,14],[-47,13],[-38,15],[-35,20],[-32,21],
         [-31,26],[-25,29],[-21,33],[-20,33]])
   lathe('glass',[[-20,30],[0,32],[16,28]])
   lathe('silver',[[16,31],[18,25],
         [22,23],[25,27],[31,30],[36,30],[38,27]])
   for(const [y,r,g,m]of [[-83,16,1.5],[-75,26,1.8],[-55,16,1.3,'links'],
      [-38,17,2,'links'],[-31,26,2.1],[-23,33,1.2],[-20,35,1.5,'links'],
      [16,31,1.9],[21,24,1.5],[32,31,1.3],[37,30,2]])
     rim(y,r,g,m)
   const light=lit?'ruby':'glass',high=lit?.093:.064
   turn(light,p,[[.035,.024],[.038,.03],[.047,.033],[high-.007,.037],
        [high,.037],[high+.002,.034],[high-.003,.031],[.037,.025]],sides)
   row(lit?'ruby':'recess',at(p,0,high),.035,.0015)
   if(lit){
     turn('ruby',p,[[.059,.032],[.077,.035],[.082,.036]],sides)
     ellipsoid('fire',at(p,0,.074,.035),.003,.007,.003,9,7)
   }
   // Each openwork section has an outer frame, interlaced tendrils
   // and a recessed glass insert to keep the cut-outs dark.
   for(let j=0;j<9;j++){
     const a=(j+.14)*tau/9,T=[cos(a),0,-sin(a)],N=[sin(a),0,cos(a)]
     const root=radial(a,.035,-.003)
     const fine=radial(a,.024,-.067)
     const rib=(c,r,h,b)=>ring('white',c,r,h,b,T,up,dense?12:8,dense?5:4)
     rib(root,.0108,.0171,.0021)
     rib(fine,.0065,.008,.0013)
     const half=tau/18
     tube('silver',sequence(9,t=>radial(a+half+.025*sin(t*tau),.033+.002*sin(t*PI),-.02+.036*t)),.0027,6)
     for(const q of [-1,1]){
       const base=radial(a+q*.26,.033,-.017)
       tube('silver',[base,radial(a+q*.16,.035,-.011),radial(a+q*.27,.034,-.006)],.0019,5)
       bead('silver',radial(a+q*.122,.035,.0065),.0038)
     }
     const point=(x,y,z)=>plus(plus(plus(root,T,x),up,y),N,z)
     for(const sign of [-1,1]){
       if(dense){
         tube('silver',sequence(9,t=>point(.006*sin(t*PI)*sign,(t-.5)*.024,.0012)),.00182,6)
         tube('white',sequence(9,t=>point(.007*sign+.0034*cos(t*1.6*PI),.009+.0047*sin(t*1.6*PI),.002)),.00121,5)
       }
       wire('white',point(0,.002,.002),point(.006*sign,-.006,.003),.00138,5)
     }
     if(dense)disc('silver',point(0,.001,.0035),.0029,7)
   }
   for(let j=0;j<3;j++){
     const a=tau*(j+.22)/3+PI
     const handle=(x,y)=>radial(a,x,y)
     const line=(c,d)=>{
       tube('white',sequence(14,t=>{
          const a=2.21*PI*t,r=.015*(1-.74*t)
          return handle(c+r*cos(a),d+r*sin(a))
       }),.0025,6)
     }
     const Q=handle(.052,.016)
     tube('silver',sequence(12,t=>handle(.035+.019*sin(PI*t),-.032+.055*t)),.0032,7)
     line(.05,.02);line(.046,-.027)
     ring('white',at(Q,0,.01),.004,.0058,.0017,[sin(a),0,cos(a)],up,12,5)
     const top=at(hp,.026*sin(a),-.008,.026*cos(a))
     links(at(Q,0,.015),top)
   }
   const stem=at(p,0,-.095*f)
   wire('silver',stem,at(stem,0,-.015),.0019,5)
   crosslet(at(stem,0,-.018,.0002),.202,'white')
 }
 arch();valance()
 for(const item of analysis.frames)picture(item)
 standing()
 for(let i=0;i<guides.metal.length;i++)drop(i)
 return finish()
}
