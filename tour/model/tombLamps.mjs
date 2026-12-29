// Forty-three sanctuary lamps in the burial chamber. Sizes and positions
// reconstructed from photographs across several years (lampFit.py).
// See the plates for the collective layout and the Jerusalem Patriarchate
// for the total. Metalwork, suspension hardware, placements and glass
// colours vary. No assignment of a particular vessel to a community.
import {PI,tau,sin,cos,sqrt,pow,abs,mix,clamp,max,min,group,
  keepGrid,ring,tint,withSeed,rand,rod,box,ellipsoid,sphere,disk,profile,
  lamp,halo} from './geom.mjs'
import {bead,cat,sheet} from './shrineKit.mjs'
import {linkChain,raised,ballDrops,torus,finish} from './vessels.mjs'
const {ag,au,dark,gold}=finish
const warm='brassLamp',iron='forged',bronze='chased',enamel='glassBrim'
const turn=(m,p,r,t)=>rod(m,[-.5*r,p,t],[.5*r,p,t],.107*r,5)
const ruby='glassRuby',blue='glassLapis',amber='glassGold',milk='glassCream',wine='glassClaret'
export const tombRows=[
 // Count, axis, height, row centre, pitch, radius, metal, glass
 [5,-.723,2.568,-.19,.173,.071,ag,wine],
 [6,-.524,2.529,-.222,.167,.073,bronze,wine],
 [7,-.335,2.5,-.207,.144,.064,ag,wine],
 [4,-.153,2.478,-.19,.201,.076,ag,ruby],
 [4,.036,2.461,-.189,.225,.08,ag,amber],
 [5,.234,2.506,-.193,.215,.081,ag,amber],
 [4,.42,2.552,-.164,.228,.079,ag,blue],
 [4,.609,2.551,-.139,.284,.081,gold,milk],
 [4,.795,2.589,-.124,.246,.073,gold,ruby]
]
// Body-relative profile of the glass and the lining at its rim.
// The cool fold over the amber glass appears as a green line when
// looking up through it. The cloth wick floats just above the oil.
function tulip(r,m,glass,b,h,w,style=0){
 const n=style===1?8:12,L=style===2?.059:.024
 const f=(s,t,q=0)=>{
   const a=tau*s,d=w*(style===2?.726+.27*t:
     .75+.159*sin(3.412*t)+.299*pow(t,4))+.026*cos(a*n)*t*t-q
   return [r*d*sin(a),r*(b+t*h+L*cos(a*n)*pow(t,8)),r*d*cos(a)]
 }
 const lip=glass===milk?'amber':glass===amber&&style===1?'glassLime':style===2?gold:glass
 const uv=(p,s,t)=>[s*r*tau,.2*t]
 keepGrid(12,4,()=>sheet(glass,n*4,7,f,false,uv))
 bead(lip,t=>f(t,1),r*.028,n*4,5)
 if(style===2){
   for(let t of [.115,.18,.914])bead(gold,s=>f(s,t),.018*r,28,4)
   ring(0,0,0,0,14,(i,a)=>{
     bead(enamel,t=>[r*.123*sin(t*tau),r*(b+h*(.522+.219*cos(t*tau))),
       r*w*(.869+.058*cos(t*tau))],.016*r,9,4)
   })
 }
 const wick=r*(b+h-.053)
 disk('amber',0,wick,0,r*w*.961,24,true)
 rod(dark,[0,wick-.003,0],[0,wick+.009,0],.0012,4)
 ellipsoid('flame',0,wick+.014,0,.0034,.0081,.0037,7,5)
 const bright=glass===milk,heat=glass===ruby||glass===wine
 halo(0,wick-.003,0,r*(bright?1.977:1.494),bright?[1,.786,.399]:
    heat?[1,.191,.056]:glass===blue?[.36,.549,1]:[1,.563,.23],bright?.338:.132)
}
function drop(m,r,y,wide=false){
 // A flattened equal-armed cross with splayed ends, connected by an eye.
 const h=r*(wide?.326:.26)
 linkChain(m,[0,y+.005,0],[0,y-h*.68,0],.00142)
 group(0,y-h*1.35,0,.244,()=>{
   for(let i=0;i<4;i++){
     const a=i*PI/2
     const at=(x,k,z)=>[h*(x*cos(a)+k*sin(a)),h*(k*cos(a)-x*sin(a)),h*z]
     sheet(m,4,4,(s,t)=>{
        let k=t*(.99-.143*cos((s-.5)*tau))
        return at((s-.5)*(.25+.439*k),k,.106+.077*(1-abs(s-.5)*2))
     })
     bead(au,t=>at(.325*(t*2-1),.924-.083*cos((t-.5)*tau),.121),.071*h,6,4)
     rod(m,at(0,-.167,0),at(0,.913,0),.154*h,5)
   }
   sphere(au,0,0,.131*h,.218*h,7,4)
 })
}
function neck(m,r,rows){
 for(const [level,d,w=.024]of rows)torus(m,r*d,r*level,r*w,22)
}
// Winged relief with a head over two panels, folded lower feathers
// and a row of studs on the breast. Three repeat around each bowl.
// A second, smaller medallion carries a five-cross device.
function badge(r,m,body){
 const T=(a,q,d)=>{
   // Roll the crest just past the bulge. Its wings and face are
   // mounted on the lower hemisphere, so their legs are foreshortened
   // looking sideways and visible when seen directly from beneath.
   const t=.68*q-.267+.175*q*q
   let v=0
   while(v<body.length-2&&body[v+1][0]<t)v++
   let [y0,r0]=body[v],[y1,r1]=body[v+1]
   const u=1.12-1.74*(t+.512)+.201*cos(4*t+1.02),k=1/Math.hypot(1,u)
   let R=mix(r0,r1,clamp((t-y0)/(y1-y0)))+d*k
   return [r*R*sin(a),r*(t-d*k*u),r*R*cos(a)]
 }
 for(const side of [-1,1]){
   const path=(s,t,dep=0)=>{
     let angle=.341+.335*pow(t,.721)+.047*sin(t*3*PI)
     let u=angle-(.218+.157*sin(PI*t))*max(.23,1-.55*t)*s
     let y=-.931+1.451*t+.012*s-.123*sin(s*PI)*t*t
     let d=dep+.046+.044*sin(PI*s)+.022*sin(PI*t)
     return T(side*u,y,d)
   }
   keepGrid(3,6,()=>sheet(m,7,18,(s,t)=>path(s,t),side>0))
   bead(m,t=>path(0,t,.009),r*.035,17,6)
   bead(m,t=>path(1,t,.004),r*.028,17,5)
   // Feather tips. Alternating ridges turn under the palm at the top.
   for(let i=0;i<12;i++){
     const u=(i+.31)/13
     bead(m,t=>path(t,.075+u+.046*t-.027*sin(PI*t),.008),s=>r*(.018+.013*sin(s*PI)),5,4)
   }
   bead(m,t=>T(side*(.113+.405*t),.107+.301*t+.156*sin(t*PI),.067),.028*r,9,5)
 }
 const fan=(s,t)=>{
    const a=(2*s-1)*(.153+.655*t)
    return T(a,-.611-.423*t+.302*abs(s-.5),.054+.037*sin(PI*t))
 }
 sheet(m,16,6,fan,true)
 for(let i=-5;i<=5;i++)bead(m,t=>fan(.5+.091*i,t),s=>r*(.014+.016*s),6,4)
 bead(m,s=>fan(s,1),.028*r,10,5)
 const chest=(s,t)=>T((2*s-1)*(.169-.028*sin(t*PI)),-.625+.856*t,.051)
 keepGrid(2,4,()=>sheet(m,5,11,chest))
 for(let u of [0,1])bead(m,t=>chest(u,t),.024*r,11,5)
 for(let i=0;i<4;i++){
    bead(m,t=>chest(t,i*.251+.038),.021*r,5,4)
    for(let j of [-1,0,1]){
      const t=i*.247+.135
      bead(m,s=>T(.092*j,-.625+.856*t+.089*(s-.5),.071+.025*sin(PI*s)),.018*r,4,4)
    }
 }
 const centre=T(0,.451,.045)
 group(...centre,0,()=>{
    ellipsoid(m,0,-.018*r,.051*r,.121*r,.133*r,.109*r,10,7)
    bead(m,s=>[sin(tau*s)*.218*r,.186*r*cos(tau*s),
      r*(.068+.011*cos(tau*s))],r*.036,16,5)
    for(let d of [-1,1]){
      bead(m,s=>[d*(.021+.093*s)*r,(.041+.017*sin(s*PI))*r,.166*r-.019*r*s],.018*r,5,4)
      ellipsoid(dark,d*.068*r,-.009*r,.149*r,.023*r,.012*r,.012*r,6,4)
    }
    rod(m,[0,.037*r,.143*r],[0,-.043*r,.186*r],.027*r,5)
    turn(bronze,-.086*r,.074*r,.141*r)
    for(let i=-1;i<=1;i++){
      rod(m,[0,.149*r,.117*r],[i*.197*r,(.261-abs(i)*.031)*r,.106*r],.03*r,5,.048*r)
    }
 })
}
function seal(r){
 const X=.0032*r
 const surf=(s,t,h=.017)=>[s*r,t*r,r*(.027-2.71*(s*s+t*t)+h)]
 sheet(au,16,4,(s,t)=>surf(.19*cos(s*tau)*t,.19*sin(s*tau)*t),true)
 bead(au,t=>surf(.189*sin(tau*t),.189*cos(tau*t),.027),r*.02,16,4)
 const bar=(x,y,a,b,t)=>rod(gold,surf(x,y,.039),surf(a,b,.039),t*r+X,5)
 bar(-.132,0,.132,0,.016)
 bar(0,-.126,0,.126,.017)
 for(let f of [-1,1])for(let v of [-1,1]){
   let x=f*.089,y=v*.083
   bar(x-.032,y,x+.032,y,.007)
   bar(x,y-.034,x,y+.034,.007)
 }
}
function winged(r,m,g){
 const seq=[[-.992,.012],[-.974,.097],[-.95,.147],[-.904,.193],[-.859,.247],
  [-.814,.277],[-.766,.337],[-.725,.426],[-.692,.509],[-.656,.58],
  [-.602,.676],[-.497,.802],[-.412,.881],[-.265,.956],[-.105,.986],
  [.021,.995],[.161,.959],[.291,.907],[.401,.861],[.493,.776],[.538,.687],[.551,.649],
  [.584,.654],[.601,.618],[.62,.581],[.663,.549],[.715,.547],[.797,.574],[.896,.674],
  [.924,.695],[.964,.718],[.982,.706],[1.018,.606]]
 raised(m,r,seq,32)
 neck(m,r,[[.548,.666],[.914,.68,.037]])
 ring(0,0,0,0,3,()=>badge(r,m,seq))
 ring(0,.027*r,0,.979*r,3,()=>seal(r),PI/3)
 ellipsoid(m,0,-.962*r,0,.103*r,.063*r,.103*r,9,5)
 torus(m,.086*r,-.993*r,.013*r,18)
 tulip(r,m,g,.907,.616,.748,1)
}

function coils(m,r,profile,y0,y1,count,kind=0){
 const point=(s,t,h=0)=>{
   const y=mix(y0,y1,t)
   let n=0
   while(n<profile.length-2&&profile[n+1][0]<y)n++
   const [b,d]=profile[n],[e,f]=profile[n+1]
   const r0=mix(d,f,clamp((y-b)/(e-b)))+h
   return [r*r0*sin(s*PI/count),r*y,r*r0*cos(s*PI/count)]
 }
 ring(0,0,0,0,count,(i,a)=>{
    if(kind===0){
      // Paired opposing volutes in pierced metal.
      for(const f of [-1,1]){
        const crl=[[.011,.991],[.563,.914],[.793,.644],[.731,.284],[.432,.226],[.233,.338],[.371,.539],[.477,.413]]
        const c=t=>{
          const [s,w]=cat(crl,t)
          return point(s*f,w,.027)
        }
        bead(m,c,t=>(.044-.021*t)*r,12,5)
      }
      bead(m,t=>point(.914,.004+t*.992,.015),.028*r,7,5)
    }else if(kind===1){
      // Banded acanthus and an alternating scalloped inner fan.
      bead(m,t=>point(.961,t,.018),t=>r*(.029+.016*sin(PI*t)),8,6)
      for(const f of [-1,1]){
        const c=t=>point(f*(.59*sin(PI*t)+.063*sin(PI*t*2)),.063+t*.836,.044)
        bead(m,c,t=>r*(.021+.019*sin(PI*t)),8,5)
        bead(gold,t=>point(f*.359*t,.219+.414*t,.033),.023*r,5,4)
      }
      ellipsoid(m,...point(0,.58,.013),r*.065,r*.109,r*.041,6,4)
    }else{
      // Segmented rope between fleurons.
      for(const f of [1,-1])bead(m,t=>point(.064*cos(14*t+f*PI/2)+.94,t,.027),
        .038*r,17,4)
      const top=i%2
      for(const f of [1,-1]){
        const c=[[.03,.056],[.472,.249],[.71,.458],[.621,.677],[.432,.734],[.25,.589],[.391,.501]]
        bead(m,t=>{
          const [a,u]=cat(c,t)
          return point(a*f,top?u:1-u,.046)
        },t=>r*(.048-.023*t),12,5)
      }
      bead(warm,t=>point(.364*sin(t*tau),.49+.323*cos(t*tau),.027),.019*r,11,4)
    }
 })
}
function rosette(r,m,glass){
 // Silver with deep embossed rosettes, fluted ribs, contrasting
 // lower disc and a short foxtail of fine hanging loops.
 const p=[[-1.251,.041],[-1.214,.159],[-1.146,.199],[-1.109,.224],[-1.083,.287],
  [-1.05,.281],[-1.023,.366],[-.957,.471],[-.883,.526],[-.79,.592],[-.774,.613],
  [-.806,.664],[-.738,.725],[-.66,.81],[-.536,.899],[-.342,.971],[-.113,.994],
  [.089,.983],[.261,.918],[.438,.816],[.552,.736],[.616,.741],[.643,.668],[.721,.586],
  [.76,.594],[.818,.671],[.851,.688],[.923,.642]]
 raised(m,r,p,36)
 coils(ag,r,p,-.767,.59,8,2)
 coils(m,r,p,-1.049,-.778,7,1)
 neck(gold,r,[[-1.085,.279,.026],[-.779,.621],[.594,.75],[.874,.673,.036]])
 ballDrops(ag,r,[-1.077,.238],11,.073)
 tulip(r,m,glass,.902,.746,.72)
 for(let i=0;i<3;i++){
   const a=i*tau/3
   const p=[.079*sin(a)*r,-1.203*r,.079*cos(a)*r],t=[p[0]*1.391,p[1]-r*(.331+i*.092),p[2]*1.392]
   linkChain(m,p,t,.00157)
   ellipsoid(m,...t,.0024,.0047,.0024,6,4)
 }
}
function scallop(r,m,glass){
 const seq=[[-1.97,.028],[-1.938,.085],[-1.891,.113],[-1.854,.094],
 [-1.802,.164],[-1.754,.199],[-1.601,.281],[-1.446,.419],[-1.337,.474],
 [-1.231,.486],[-1.128,.409],[-1.071,.306],[-.971,.293],[-.901,.356],[-.764,.536],
 [-.638,.701],[-.481,.846],[-.351,.924],[-.188,.974],[-.022,.966],[.203,.874],
 [.336,.721],[.39,.628],[.46,.566],[.498,.567],[.529,.613],[.57,.584],
 [.627,.633],[.726,.705],[.864,.745],[.966,.737],[1.047,.667],[1.097,.617],
 [1.136,.643],[1.231,.742],[1.286,.739],[1.327,.645]]
 raised(m,r,seq,40,8,.031)
 for(const [a,b,n,style]of [[-1.739,-1.106,7,1],[-.771,.359,8,1],[.623,1.079,8,0]]){
   coils(m,r,seq,a,b,n,style)
 }
 neck(m,r,[[-1.843,.119],[-1.039,.327],[-.248,.979],[.521,.601],[1.103,.645],[1.263,.738]])
 ballDrops(m,r,[-1.778,.137],9,.051)
 tulip(r,m,glass,1.256,.604,.736)
 ellipsoid(m,0,-1.961*r,0,.081*r,.112*r,.081*r,9,5)
}
function pierced(r,m,g,type){
 const old=type===0
 const crest=old?.979:.782
 const base=[[-1.956,.015],[-1.935,.092],[-1.879,.181],[-1.762,.263],[-1.694,.354],
  [-1.651,.351],[-1.592,.297],[-1.496,.325],[-1.339,.438],[-1.295,.509],[-1.26,.526],
  [-1.233,.481],[-1.171,.488],[-1.086,.552],[-1.035,.588],[-1.012,.636],[-.981,.657],
  [-.956,.626],[-.889,.671],[-.824,.727],[-.721,.742],[-.647,.771],[-.578,.761],
  [-.546,.749],[-.49,.848],[-.471,.893],[-.424,.926],[-.291,.964],[-.164,.992],
  [-.029,1],[.147,.957],[.302,.874],[.414,.758],[.471,.666],[.493,.581],
  [.543,.621],[.597,.621],[.618,.568],[.656,.556],[.718,.634],[.753,.726],[.783,.756],
  [.804,.718]]
 const p=base.map(([y,r])=>[y*(y<0?(old?.827:.818):crest/.8),r])
 // The bowl behind the filigree is stepped back so that the piercings
 // read as a pattern of dark openings against lit, polished edges.
 const body=p.map(([y,w])=>[y,w*(y>-.377&&y<.456?.946:1)])
 raised(m,r,body,32)
 const band=p.map(([y,d])=>[y,d*.958])
 raised(dark,r,band.slice(26,34),26)
 coils(old?gold:m,r,p,-.351,p[33][0],old?6:7,0)
 neck(m,r,[[p[25][0],.882,.036],[p[15][0],.641],[p[10][0],.524],[p[37][0],.603],[p[41][0],.743,.041]])
 ballDrops(old?ag:gold,r,[p[12][0],.504],14,.049)
 ring(0,0,0,0,12,()=>{
   for(const [i,j]of [[2,5],[7,10],[17,21]]){
     const [a,b]=p[i],[c,d]=p[j]
     bead(m,t=>[.04*r*sin(PI*t),r*mix(a,c,t),r*(mix(b,d,t)+.041*sin(PI*t))],.027*r,5,4)
   }
 })
 tulip(r,m,g,crest-.043,type===8?.736:.671,.822,type===8?1:0)
 drop(m,r,p[0][0]*r)
}
function wide(r,m,g){
 const seq=[[-1.586,.057],[-1.521,.101],[-1.487,.164],[-1.414,.184],
  [-1.382,.169],[-1.336,.221],[-1.231,.246],[-1.076,.393],[-1.021,.391],
  [-.982,.333],[-.946,.316],[-.88,.391],[-.791,.522],[-.678,.713],[-.552,.841],
  [-.396,.917],[-.279,.931],[-.247,.968],[-.184,.982],[-.143,.961],[-.092,.954],
  [.08,.943],[.167,.892],[.208,.814],[.263,.709],[.32,.657],[.351,.712],
  [.387,.701],[.47,.642],[.515,.621]]
 raised(m,r,seq,36)
 coils(gold,r,seq,-.883,-.258,10,2)
 coils(m,r,seq,-1.361,-1.04,7,1)
 coils(m,r,seq,-.174,.232,9,0)
 neck(gold,r,[[-1.447,.189],[-1.066,.392,.032],[-.973,.338],[-.246,.952,.044],[-.146,.967,.032],[.416,.698]])
 ballDrops(m,r,[-1.368,.194],10,.043)
 tulip(r,m,g,.472,.791,.978,2)
 drop(au,r,-1.552*r,true)
}


const crossBar=3.512,support=crossBar-.022
function suspender(i,r,m,height){
 const wings=i>=4&&i<=6,palm=i===2,wide=i===7
 const join=min(height-.173,(palm?.639:wings?.537:.611))
 const shoulder=(wings?.667:wide?.239:palm?.816:.602)*r
 const anchor=(wings?.792:wide?.971:palm?.784:.914)*r
 ring(0,shoulder,0,0,3,()=>{
   const pt=(y,z)=>[0,r*y,z*r+anchor]
   const hook=wings?[[0,-.018],[.062,.043],[.115,.044],[.139,-.007],
     [.119,-.057],[.051,-.053],[.026,.012]]:
     [[-.354,-.031],[-.275,.126],[.005,.197],[.117,.132],
     [.121,.027],[.063,-.002],[.027,.063],[.068,.104]]
   const at=t=>pt(...cat(hook,t))
   bead(m,at,.036*r,13,5)
   const startZ=anchor+(wings?0:.086)*r
   linkChain(m,[0,.086*r,startZ],[0,join-shoulder,.012],.00171)
   if(!wings){
     bead(m,[[0,-.073*r,startZ-.138*r],[0,.06*r,startZ-.124*r],[0,.129*r,startZ],
       [0,.165*r,startZ+.024*r],[0,.186*r,startZ]],r*.025,8,4)
   }
 })
 keepGrid(5,1,()=>profile(m,0,join,0,[[-.031,.008],[-.023,.022],[-.017,.026],[-.006,.024],[.014,.009]],12))
 const egg=i===1||wings||i===7
 if(egg){
   const y=join+.088
   rod(m,[0,join+.004,0],[0,y-.033,0],.003,5)
   keepGrid(6,4,()=>ellipsoid(i===1?'ivoryEgg':'copperEgg',0,y,0,.044,.057,.044,14,9))
   for(let f of [-1,1])torus(gold,.022,y+f*.049,.003,15)
   linkChain(bronze,[0,y+.054,0],[0,height,0],.0021)
 }else linkChain(bronze,[0,join+.006,0],[0,height,0],.0022)
 bead(iron,t=>[0,height+.012*sin(tau*t),.014*cos(tau*t)],.0032,10,4)
}
// Black rail and loose loops on the south side. The fisheye photograph
// constrains three of the falls at this end. Complete the far end by
// repetition. There is no claim about their precise routing in the vault.
function haul(){
 const z=.9,y=2.022
 const iron='blackiron',bronze='caseIron'
 keepGrid(1,1,()=>box(iron,0,y,z,1.973,.075,.038))
 for(let d of [-1,1]){
    rod('forged',[-.989,y+.0323*d,z-.02],[.989,y+.0323*d,z-.02],.0061,7)
    box('forged',d*.964,y,z+.004,.044,.114,.069)
    box(iron,d*.965,y,.956,.049,.074,.093)
 }
 const loop=(m,x,h,z,s,d,f=1)=>{
    const p=t=>{
       const a=tau*t
       return [x+s*sin(a),h+d*cos(a),z+f*s*.24*sin(a)]
    }
    bead(m,p,.00365,15,5)
 }
 const chain=(m,a,b)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    const n=Math.round(Math.hypot(dx,dy,dz)/.032)
    for(let i=0;i<n;i++){
       const u=(i+.5)/n,k=i%2?.263:.962,f=i%2?.917:.159
       const p=t=>{
          let c=cos(tau*t),s=sin(tau*t),w=u+.671*c/n
          return [a[0]+dx*w+k*.009*s,a[1]+dy*w,a[2]+dz*w+f*.009*s]
       }
       bead(m,p,.0034,10,5)
    }
 }
 const points=[[-.064,-.022],[-.014,.004],[.02,.009],[.039,.051],
     [.024,.093],[.002,.095],[-.009,.057],[.036,.001],[.095,-.014]]
 for(let [i,row]of tombRows.entries()){
    const x=row[1]+rand(-.029,.029),q=row[1]
    const X=x+.043*cos(i*8.334),h=y+.165+.064*sin(i*3.573)
    const m=i%3===1?bronze:iron
    const A=[x,y+.06,z-.049],B=[X,h,z-.059]
    loop(m,x,y+.026,z-.041,.021,.052)
    chain(m,A,B)
    const end=[q,support,.4]
    for(let s of [-1,1]){
       const a=[X+.004*s,h-.009,z-.059],b=[end[0]+.009*s,end[1],end[2]]
       keepGrid(4,1,()=>rod(i===1||i===5?'bedPin':bronze,a,b,.00343,5))
    }
    if(i%3===2){
      // A length of slack chain loops back around the supporting rail.
      const mid=[x+.065,y-.103,z-.029]
      chain(m,[x,y+.041,z-.056],mid)
      chain(m,mid,[x+.117,y+.036,z-.034])
      loop(m,x+.111,y+.028,z-.024,.019,.029,-1)
    }
    group(x,0,z,0,()=>{
        const at=t=>{
          const [a,b]=cat(points,t)
          return [a,y-.007+.012*sin(PI*t),-b+.011]
        }
        bead(iron,at,.00463,21,6)
    })
 }
 for(let x of [-.697,-.013,.731]){
   box(iron,x,y,z+.035,.036,.062,.067)
   ellipsoid(bronze,x,y,z-.021,.012,.011,.007,8,5)
 }
}
function rack(){
 for(let z of [-.697,.385]){
   const stop=z<0?.861:.986
   keepGrid(5,1,()=>rod(iron,[-stop,crossBar,z],[stop,crossBar,z],.014,8))
   for(let f of [-1,1]){
     const x=f*(stop-.094)
     keepGrid(4,1,()=>rod(iron,[x,crossBar,z],[x,4.767+.897*sqrt(max(0,1-(x*x+z*z-.219**2)/(1.277**2-.219**2)))+.011,z],.0063,6))
     box(iron,x,crossBar,z,.057,.044,.043)
   }
 }
}
function row(i,[n,x,y,z,pitch,R,metal,glass]){
 const wing=i>=4&&i<=6
 const rackRear=i===8?-.712:i===0?-.701:-.752
 keepGrid(5,1,()=>rod(iron,[x,support,rackRear],[x,support,.412],.0094,7))
 for(const rowEnd of [-.697,.385]){
   if(rowEnd<rackRear)continue
   box('rail',x,support+.005,rowEnd,.034,.027,.034)
 }
 for(let j=0;j<n;j++){
   const r=R*rand(.968,1.013),Z=z+((n-1)*.5-j)*pitch+rand(-.004,.004)
   const Y=y+rand(-.016,.016)
   const angle=((i+j*.365)*3.331+.471)%tau
   let m=i===0&&j%2===1||i===3&&j===2?gold:metal
   let g=wing&&i===5&&j===0?blue:i===6&&j===2?amber:glass
   const total=support-Y
   group(x,Y,Z,angle,()=>{
      tint(rand(.911,1.056),()=>{
        if(wing)winged(r,m,g)
        else if(i===2)scallop(r,m,g)
        else if(i===1)rosette(r,m,g)
        else if(i===7)wide(r,m,g)
        else pierced(r,m,g,i)
        suspender(i,r,m,total)
      })
      // Nearby cups are clustered for the indirect illumination pass.
      if(j%2!==i%2)return
      const flameY=([1.588,1.586,1.849,1.449,1.526,1.526,1.526,1.234,1.421][i])*r
      const c=g===blue?[.632,.715,1]:g===amber?[1,.594,.261]:
        g===milk?[1,.784,.479]:g===ruby?[1,.382,.166]:[1,.519,.314]
      lamp(0,flameY+.029,0,g===milk?.042:g===amber?.032:g===wine?.016:.023,.155,c)
   })
 }
}
export function tombLamps(){
 withSeed(202212,()=>{
   withSeed(201422,haul)
   rack()
   tombRows.forEach((rowData,i)=>row(i,rowData))
 })
}

