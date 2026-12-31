import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'
import {sample,cast,scroll} from './greekLights.mjs'
import {indexedSurface} from './geom.mjs'
import {ShapeUtils,Vector2} from 'three'
const A='chRim',B='chDeepGilt',C='chCarving',D='chDark',E='chGlint',G='chVines',R='chRust',S='chPearl',T='chTeal',W='chIvory',V='chWash'

// Templates for the three icon screens. Coordinates on each rectified
// elevation run to the right and down the picture. Local +Z projects
// into the room. The doors, balusters, cornices, recesses and lights
// have independent depths. The photographs supply no hidden faces.
// See studies5/westArt.py for the individual sources and the masks.
export function chart(m,w,h,k,l,c,f){
 const x=u=>(u-c)*k,y=v=>(f-v)*l
 const pos=(a,b,d)=>[x(a),y(b),d]
 const uv=([a,b,e,g])=>[a/w,1-g/h,e/w,1-b/h]
 const rect=(a,b,e,g,d,z,mat,omit='')=>block(mat,x(a),x(e),y(g),y(b),z,d,omit)
 function piece(a,b,e,g,d=0,z=-.128,wood=D,src=[a,b,e,g]){
   if(z<d-.001)rect(a,b,e,g,d-.0013,z,wood,'F')
   panel(m,x((a+e)*.5),y((b+g)*.5),d,(e-a)*k+.00066,(g-b)*l+.00066,.195,uv(src))
 }
 function trim(a,b,e,g,d,r=2,t=.019,mat=A){
   for(let i of [a,e])rect(i-r*.5,b-r,i+r*.5,g+r,d,d-t,mat,'K')
   for(let i of [b,g])rect(a,i-r*.5,e,i+r*.5,d,d-t,mat,'K')
 }
 function ledge(a,b,e,d,h=3,mat=A,t=.051){rect(a,b-h*.5,e,b+h*.5,d,d-t,mat,'K')}
 // source rectangle on the plane of an irregular outline. Use each
 // perimeter twice for an independent image face and a shaded wood edge.
 function shape(P,d,thick=.028,wood=B,paint=m,U=w,H=h){
    let arr=P.map(([a,b])=>new Vector2(x(a),y(b)))
    let faces=ShapeUtils.triangulateShape(arr,[]).flat()
    let start=faces[0],p=P.map(([a,b])=>[pos(a,b,d),[0,0,1],a/U,1-b/H])
    if(start){
       p=[...p.slice(start),...p.slice(0,start)]
       faces=faces.map(i=>(i+p.length-start)%p.length)
    }
    indexedSurface(paint,p,faces,faces)
    const side=ShapeUtils.isClockWise(arr)
    for(let i=0;i<P.length;i++){
       let j=(i+1)%P.length,L=P[side?j:i],M=P[side?i:j]
       quad(wood,pos(...L,d),pos(...L,d-thick),pos(...M,d-thick),pos(...M,d),.282)
    }
    if(thick>.027){
       let F=[]
       for(let i=0;i<faces.length;i+=3)F.push(faces[i],faces[i+2],faces[i+1])
       indexedSurface(wood,p.map(([[u,v,z]])=>[[u,v,z-thick],[0,0,-1],-u,v]),F,F)
    }
 }
 function rail(a,b,e,g,d,r=.005,mat=A,n=6){
   rod(mat,pos(a,b,d),pos(e,g,d),r,n)
 }
 return {k,l,x,y,pos,piece,rect,ledge,trim,shape,uv,rail}
}
export function rose(x,y,z,r,mat=A,bg=B,n=9){
 ellipsoid(bg,x,y,z,r,r,r*.203,11,6)
 for(let i=0;i<n;i++){
    let a=i*tau/n
    grid(mat,4,4,(s,t)=>{
       let v=a+(.934*tau/n)*(s-.5)*(1.1-t*t*.74),u=r*(.185+.815*t),d=sin(t*PI)*sin(s*PI)
       return [[x+u*cos(v),y+u*sin(v),z+r*(.173+.21*d)],unit([sin(v)*cos(s*PI),-cos(v)*cos(s*PI),.829-cos(t*PI)*.331]),s*.065,t*r]
    },true)
 }
 ellipsoid(mat,x,y,z+r*.274,r*.23,r*.23,r*.197,9,4)
}
// Turned or fluted shaft. On the two gilded screens a red or gold
// ribbon travels round the shaft, through a series of small leaves.
export function flute(x,y,z,r,h,style,slender=false){
 group(x,y,z,0,()=>{
    const ivory=style===0,small=slender,m=ivory?W:style===2?R:B
    let head=ivory?V:A,ringMat=ivory?G:E
    let foot=min(r*1.39,h*.106),top=h-min(r*1.55,h*.138)
    let w=1.56*r
    box(head,0,foot*.12,0,w*1.94,foot*.24,w*1.93)
    cast(head,[[0,w],[.161*foot,w],[.328*foot,w],[.48*foot,1.13*r],[.53*foot,1.252*r],[.65*foot,1.3*r],[.764*foot,1.135*r],[foot,1.024*r]],small?11:17,!small)
    cyl(ringMat,0,foot*.36,0,1.34*r,foot*.12,12,'')
    let H=top-foot,twist=ivory?0:1,teeth=ivory?12:5
    keepGrid(8,3,()=>grid(m,small?20:ivory?48:30,ivory?5:small?15:41,(s,t)=>{
      let a=s*tau,theta=teeth*a-twist*t*tau*(small?3.13:9)
      let u=r*(1.045-t*.084+.061*cos(theta)),b=a-.476*sin(theta)
      return [[sin(a)*u,foot+t*H,cos(a)*u],unit([sin(b),twist*.216*sin(theta),cos(b)]),s*tau*r,t*H]
    }))
    if(!ivory){
      let turns=small?2.35:5.516
      const wrap=(start,amp)=>t=>{
        let a=start+t*tau*turns,u=r*(1.039-t*.068)*amp
        return [sin(a)*u,foot+H*t,cos(a)*u]
      }
      for(let i=0;i<2;i++){
       scroll(i||style>1?A:R,wrap(i*PI,1.004),r*(small?.14:.154),small?28:74,5,!small)
       if(!small){
         let pos=wrap(i*PI+.181,1.035)
         for(let j=0;j<43;j++){
           let q=pos((.5+j)/43)
           if(q[2]<-.018)continue
           ellipsoid(i?E:style===2?T:A,...q,r*.211,r*.26,r*.233,6,4)
         }
       }
      }
    }
    let a=h-top
    group(0,top,0,0,()=>{
       cast(head,[[0,r],[a*.093,r*1.104],[a*.156,r*1.11],[a*.222,r*.94],[a*.625,r*1.274],[a*.726,w],[a*.818,w],[a*.898,w*.89],[a*.98,w*.879]],small?12:17,!small)
       cyl(ringMat,0,a*.182,0,r*1.093,a*.105,12,'')
       if(!small)ring(0,0,0,r*1.046,10,()=>{
         grid(ivory?G:E,4,5,(s,t)=>{
           let b=(s-.5)*r*.633*sin(PI*t*.966)
           return [[b,a*(.228+t*.57),r*(.061+t*.375+.12*sin(PI*t)*sin(PI*s))],unit([(s-.5)*1.658,-.113,.714]),s*r,t*a]
         })
         ellipsoid(head,0,a*.781,r*.394,r*.204,r*.216,r*.21,7,4)
       })
       box(head,0,a*.929,0,w*1.98,a*.179,w*1.982)
    })
 })
}
export function scrollwork(x,y,z,r,mat,side=1){
 const at=t=>{
   let a=(t*1.152-.204)*tau
   let s=(1.117-.909*t)*r
   return [x+side*cos(a)*s,y+sin(a)*s*.876,z+r*(.18*sin(PI*t)+.093*cos(3*PI*t))]
 }
 scroll(mat,at,t=>r*(.097-.057*t+.032*sin(PI*t)),19,6,false)
 let p=at(.988)
 sphere(mat,...p,r*.104,7,4)
}

// Shape of the crest is traced from each of the three distinct images.
// A few scrolls are repeated where chains cross the outlines.
function crest(i,cx,base,z){
 const W=1024,H=1920
 const [k,l,u,v,o,shaft]=[
   [.007137,.00609,446,486,0,G],
   [.005717,.005932,416,536,524,A],
   [.003997,.004095,522,625,1146,T]
 ][i]
 const {x,y,shape,piece,rail,rect,trim}=chart('westCrowns',W,H,k,l,u,v+o)
 const poly=(P,d=.061,s=.069,m=A)=>shape(P.map(([a,b])=>[a,o+b]),d,s,m)
 const bar=(a,b,e,g,d,r,m=E)=>rail(a,b+o,e,g+o,d,r,m)
 group(cx,base,z,0,()=>{
    if(i===0){
      poly([[441,78],[449,98],[465,92],[456,112],[462,122],[485,131],[463,140],[476,166],[453,151],[453,202],[467,189],[470,218],[498,217],[488,190],[509,210],[518,178],[528,207],[547,192],[540,217],[555,234],[538,250],[544,274],[529,264],[521,297],[512,262],[496,277],[504,252],[467,251],[479,282],[461,271],[463,367],[474,381],[493,388],[473,395],[462,411],[446,415],[426,400],[406,388],[427,378],[435,366],[431,271],[411,283],[421,252],[380,252],[392,274],[375,258],[365,294],[359,261],[337,271],[348,248],[321,237],[344,229],[338,203],[356,216],[366,174],[375,211],[395,195],[383,218],[414,219],[402,188],[431,202],[427,154],[410,168],[419,144],[392,132],[417,122],[415,103],[432,109]],.094,.092,B)
      for(let x0 of [314,581]){
         poly([[x0-32,397],[x0-37,326],[x0-30,303],[x0-20,286],[x0-10,301],[x0,267],[x0+17,298],[x0+29,286],[x0+33,310],[x0+38,338],[x0+31,397],[x0+14,410],[x0,422],[x0-22,411]],.065,.071)
         bar(x0,401,x0,474,.021,.021,G)
      }
      poly([[48,479],[154,449],[212,448],[255,459],[300,423],[360,430],[389,419],[410,428],[446,407],[480,428],[506,416],[551,438],[578,416],[626,445],[663,441],[727,460],[799,482],[792,488],[48,488]],.109,.136,G)
      for(let s of [-1,1]){bar(445+s*12,269,445+s*14,365,.1,.0074);bar(444+s*30,224,444+s*62,224,.097,.0043)}
      for(let s of [-1,1])for(let j=0;j<4;j++)scrollwork(s*(.386+j*.398),.254-.043*j,.124,.162-j*.021,G,s)
    }else if(i===1){
      poly([[393,30],[410,67],[432,52],[423,92],[465,116],[422,131],[423,170],[454,151],[444,187],[474,188],[467,157],[486,177],[493,143],[505,180],[536,163],[519,193],[562,206],[518,218],[536,243],[502,231],[496,270],[483,231],[459,247],[471,222],[442,221],[457,255],[435,244],[442,300],[428,374],[437,395],[491,405],[437,419],[420,447],[437,460],[423,474],[403,474],[381,462],[396,444],[378,418],[341,406],[387,396],[380,368],[370,308],[374,241],[345,256],[363,223],[338,223],[351,244],[323,236],[320,267],[305,235],[283,248],[289,223],[249,211],[286,196],[276,173],[303,184],[318,147],[330,176],[353,163],[342,190],[370,189],[345,151],[379,169],[378,129],[341,117],[372,93],[353,65],[385,73]],.095,.119,B)
      for(let [a,b] of [[188,290],[641,296]]){
         let c=a<300?.025:.045
         poly([[a-37,b+48],[a-29,b+27],[a,b-10],[a+28,b+20],[a+42,b+55],[a+41,b+145],[a+30,b+161],[a,b+173],[a-30,b+154],[a-37,b+139]],.079,.088)
         trim(a-33,b+53+o,a+32,b+138+o,.087,2,.014,E)
         bar(a,b+163,a,b+224,c,.025)
      }
      poly([[354,486],[376,478],[399,465],[422,468],[453,486],[467,479],[509,489],[546,472],[593,501],[624,469],[660,480],[689,486],[696,536],[342,536]],.085,.101)
      const q=[[447,489],[477,486],[519,477],[568,498],[623,480],[646,471],[671,496],[696,492],[696,534],[441,534]]
      let N=q.map(([a,b])=>new Vector2(x(819-a),y(b+o))),F=ShapeUtils.triangulateShape(N,[]).flat(),off=F[0]
      let vs=q.map(([a,b])=>[[x(819-a),y(b+o),.076],[0,0,1],a/W,1-(b+o)/H]);F=F.map(i=>(i+q.length-off)%q.length)
      indexedSurface('westCrowns',[...vs.slice(off),...vs.slice(0,off)],F,F)
      for(let a of [188,641])bar(a,430,a,516,.045,.026,B)
      for(let s of [-1,1]){
        for(let j=0;j<4;j++)scrollwork(s*(.244+j*.381),.161+(j==2?.05:0),.098,.182-j*.012,A,s)
        for(let j=0;j<3;j++)scrollwork(s*(.574+j*.356),.237,.084,.101,B,-s)
        const x=s*2.056
        group(x,0,0,0,()=>{
         cast(B,[[0,.067],[.032,.104],[.119,.089],[.206,.042],[.261,.063],[.548,.091],[.663,.062],[.733,.018],[.751,.008]],15,true,.25,7)
         ring(0,.437,0,.066,7,()=>ellipsoid(A,0,0,.019,.029,.096,.036,6,5))
        })
      }
    }else{
      poly([[519,59],[541,80],[566,75],[561,97],[594,128],[556,143],[554,195],[587,191],[580,217],[624,216],[652,183],[685,206],[711,214],[741,249],[695,274],[660,309],[625,284],[619,278],[592,281],[594,302],[583,301],[590,454],[567,457],[565,475],[606,476],[625,494],[606,504],[567,498],[552,525],[520,540],[485,519],[475,499],[425,506],[456,476],[489,479],[480,452],[455,452],[455,292],[432,304],[438,280],[400,279],[384,313],[359,283],[329,296],[300,253],[332,216],[366,213],[376,186],[398,216],[443,216],[441,206],[454,190],[479,199],[480,140],[455,134],[438,114],[466,86],[481,94]],.068,.119,R)
      poly([[141,462],[164,275],[202,268],[227,239],[249,262],[292,281],[278,482],[251,499],[226,536],[174,534],[183,501],[146,486]],.064,.099,R)
      poly([[766,329],[781,282],[812,272],[827,247],[845,272],[913,284],[895,310],[928,463],[906,483],[881,485],[876,533],[829,534],[815,499],[777,488]],.064,.099,R)
      // Paired red wings, the dated tablet and the green curled tails.
      poly([[169,531],[202,549],[223,536],[227,557],[252,562],[257,535],[294,510],[349,506],[323,542],[370,550],[409,564],[429,553],[447,536],[484,537],[489,523],[568,531],[581,541],[627,550],[614,567],[669,548],[723,544],[702,511],[749,502],[784,514],[802,543],[829,563],[831,544],[862,550],[884,536],[872,570],[886,588],[860,606],[799,620],[695,605],[650,614],[590,609],[585,622],[429,626],[408,603],[358,619],[289,607],[203,618],[168,592]],.101,.147,'chBird')
      piece(485,1702,567,1759,.113,.092,A)
      trim(484,1702,569,1761,.119,3,.028,B)
      for(let s of [-1,1]){
        let a=s<0?185:862
        ellipsoid('chBird',x(a),y(1717),.113,.039,.05,.024,10,5)
        sphere(E,x(a),y(1717),.13,.009,7,4)
        for(let n=0;n<4;n++)bar(525+s*(205+7*n),508+12*n,525+s*(245+6*n),521+11*n,.11,.005,R)
      }
    }
    // Back leg and individual small rays at the terminal medallions.
    rect(u-9,v+o-97,u+9,v+o,0,-.105,shaft)
    for(let [a,b,r] of [
        [[366,237,22],[521,237,22],[439,129,22],[447,388,17]],
        [[403,211,16],[401,112,23],[316,209,22],[491,208,22],[406,404,22]],
        [[377,246,27],[660,247,29],[514,124,27],[518,488,31]]
       ][i]){
       for(let n=0;n<10;n++){
          const q=n*tau/10
          ellipsoid(E,x(a+r*cos(q)),y(o+b+r*sin(q)),i===2?.074:.105,.011,.011,.011,6,4)
       }
    }
 })
}


// Flexible curtains span the space behind the movable double doors.
// The carved door shoulders are set in front of the pleated cloth.
function cloth(x,y,z,w,h,m,rect,n=9){
 let [a,b,c,d]=rect
 grid(m,n*8,14,(s,t)=>{
    let r=tau*n*s+.318*sin(6.17*s+3*t),u=.788+.127*cos(t*3.4+17*s)
    let p=(sin(r)+.187*sin(2*r))*u*(.826+.162*t)
    let q=(cos(r)+.374*cos(2*r))*u*n*tau*.032/w
    return [[x+w*(s-.5),y+h*t,z+p*.032],unit([-q,.07*sin(r),1]),mix(a,c,s),mix(b,d,t)]
 })
}
function shrineCase(Q){
 const {x,y,rect,trim,piece,pos}=Q
 rect(934,395,1050,545,-.417,-.483,D)
 piece(956,431,1026,523,-.393,-.421,D,[72,358,188,515])
 trim(956,431,1026,524,-.371,3.6,.036,B)
 trim(951,427,1031,528,-.348,5,.039,C)
 for(let s of [-1,1]){
    let X=x(991+s*45.5)
    group(X,y(479),-.186,PI*s*-.5,()=>{
       box(D,0,0,-.027,.492,1.036,.078,'F')
       box(C,-.011,0,0,.367,.755,.039)
       for(let t of [-1,1]){
          box(A,.164*t,0,.025,.008,.706,.018)
          box(B,0,t*.351,.026,.335,.009,.019)
       }
    })
 }
 box(D,x(991),y(540),-.182,.822,.09,.48)
 box(W,x(991),y(535),-.183,.799,.038,.473)
 archWall(D,x(991),y(536),-.184,.872,1.17,.472,.367,.85,-.335,20,'FBT')
 archBand(B,x(991),y(431),.061,.364,.019,.032,-.335,24)
 piece(945,342,1036,398,.016,-.18)
 for(let a of [946,1035])railG(a)
 function railG(a){rod(G,[x(a),y(540),.051],[x(a),y(427),.051],.009,6)}
 trim(945,342,1036,398,.027,2.5,.028,A)
 // Shaped soffit and a crown of the case below the smaller panel.
 archWall('chBird',x(991),y(536),.019,.78,1.118,.047,.377,.847,-.364,18,'B')
 rose(x(991),y(406),.05,.027,B,A,6)
 for(let f of [-1,1])scrollwork(x(991+f*33),y(410),.047,.032,B,f)
}
export function johnScreen(){
 // 100 px per recovered scene unit. The v-axis of this room was
 // determined from the plan symbol of the cistern, not the door.
 const k=.00807,c=571,Q=chart('jordanScreen',1152,720,k,k,c,667)
 const {x,y,piece,rect,rail,ledge,trim,pos,uv,shape}=Q
 const frame=V
 group(13.104,bapt.y+.162,wellV,-PI/2,()=>{
    block('angelTread',x(216),x(1139),-.171,-.008,-.741,.475,'B')
    box(W,x(677),-.021,.466,7.447,.036,.056)
    for(let [u,v] of [[220,555],[676,1127]]){
       piece(u,507,v===1127?944:v,666,.007,-.193,frame)
       if(v===1127){
         piece(1039,507,1127,666,.007,-.193,frame)
         piece(942,540,1042,666,.007,-.193,frame)
         piece(948,555,1034,644,.018,-.019,W,[75,537,186,641])
         trim(947,554,1036,645,.034,2.6,.019,W)
       }
       for(let [q,h,d,d0,m] of [[658,18,.056,.07,V],[665,4,.071,.026,W],[646,3,.026,.03,G],[548,8,.039,.049,W],[541,3,.063,.05,V],[537,3,.054,.04,G],[511,5,.05,.05,W]]){
          if(q===511&&v===1127){ledge(u,q,944,d,h,m,d0);ledge(1040,q,v,d,h,m,d0)}
          else ledge(u,q,v,d,h,m,d0)
       }
       rect(u,332,v===1127?944:v,511,-.037,-.199,W,'T')
       if(v===1127)rect(1038,332,v,511,-.037,-.199,W,'T')
    }
    const cols=[229,304,426,551,684,812,934,1056,1121]
    for(let j=0;j<cols.length;j++){
       let u=cols[j],last=j===8,w=last?7:11
       piece(u-w-2,531,u+w+2,665,.076,.031,W,last?[1045,533,1068,665]:[1044,539,1069,667])
       for(let [q,h,d,m] of [[663,5,.113,V],[653,11,.095,W],[546,7,.092,V],[539,4,.127,W],[535,3,.13,G]])
         ledge(u-w-4,q,u+w+4,d,h,m,.054)
       flute(x(u),y(535),.048,last?.044:.061,y(311)-y(535),0)
       if(!last){
          piece(u-8,251,u+8,310,.047,-.016,V)
          ledge(u-11,311,u+11,.098,4,G,.093)
          box(V,x(u),y(258),.061,.126,.087,.125)
          rose(x(u),y(284),.067,.037,G,W,6)
       }
    }
    for(let [a,b] of [[244,292],[319,410],[440,533],[700,794],[824,915],[1067,1110]]){
       piece(a-6,336,b+6,513,-.013,-.052,W)
       piece(a,345,b,505,.01,-.029,frame)
       trim(a,345,b,505,.017,2.9,.025,B)
       trim(a-3,341,b+3,509,.025,2.7,.044,W)
       for(let i of [a-4,b+4])rail(i,339,i,511,.033,.0043,G,5)
       if(a>310&&a<925){
          piece(a,554,b,642,.018,.007,W,[75,537,186,641])
          trim(a,554,b,642,.029,2,.027,W)
          trim(a+3,557,b-3,639,.031,1.14,.021,V)
          for(let s of [-1,1])for(let t of [-1,1])scrollwork(x((a+b)/2+s*17),y(598+t*16),.025,.092,G,s*t)
          rose(x((a+b)/2),y(598),.03,.037,G,W,7)
       }
    }
    // The old right-hand cabinet has a deep reveal below the small painting.
    rect(945,399,1038,539,-.068,-.42,D,'FK')
    shrineCase(Q)
    // Remove the infill at the central doors. The cloth stands behind.
    cloth(x(616),y(663),-.078,1.086,2.748,'jordanScreen',uv([560,340,670,665]),9)
    for(let s of [-1,1]){
        let a=616+54*s
        let P=[[616+s,452],[616+s*8,467],[616+s*22,488],[616+s*45,508],[a,526],[a,666],[616+s,666]]
        shape(P,.04,.084,W)
        for(let b of [582,625]){
           let u=x(616+s*29)
           grid(G,26,6,(s,t)=>{
             let i=s*tau,j=t*tau,p=.162+.01*cos(j)
             return [[u+cos(i)*p,y(b)+sin(i)*p,.047+.01*sin(j)],[cos(i)*cos(j),sin(i)*cos(j),sin(j)],s,t*.072]
           })
        }
        rail(a,525,a,661,.045,.0098,W)
        rail(616+s*2,465,616+s*2,663,.047,.012,V)
        for(let i=0;i<3;i++)scrollwork(x(616+s*(16+11*i)),y(497+8*i),.058,.049,G,-s)
    }
    shape([[597,438],[602,449],[611,441],[621,430],[627,445],[637,445],[631,470],[620,482],[602,470]],.088,.092,B)
    rose(x(617),y(461),.094,.042,B,D,6)
    shape([[562,329],[670,329],[668,411],[659,379],[640,355],[615,348],[588,354],[571,370],[562,409]],.033,.126,V)
    mould(G,x(616),y(396),.048,.427,.06,.012,22,5)
    for(let s of [-1,1]){
       scrollwork(x(616+s*41),y(350),.056,.065,G,s)
       rose(x(616+s*29),y(341),.075,.053,B,G,6)
    }
    // Continuous frieze over the narrow north approach. Its extension
    // to the left of the picture is tied into the vault springing.
    piece(83,250,1070,340,.012,-.209,V)
    piece(29,251,84,341,.01,-.205,V,[558,251,614,341])
    rect(1060,315,1129,341,.016,-.201,W)
    for(let [u,v] of [[27,219],[221,551],[681,1126]])ledge(u,338,v,.062,4,W,.079)
    ledge(37,312,1073,.06,5,W,.089)
    ledge(41,316,1073,.076,2,G,.042)
    for(let [i,v] of [69,165,267,365,487,618,748,870,990].entries()){
       let k=i%2?R:i%3?T:B
       ellipsoid(k,x(v),y(292),.023,.068,.069,.015,12,4)
       for(let s of [-1,1])scrollwork(x(v+s*20),y(282),.028,.061,G,s)
       rose(x(v),y(271),.034,.034,G,W,6)
    }
    // Short projecting upper beam and thirteen paintings.
    piece(53,211,1055,243,.197,-.067,W)
    for(let [v,a,b,d,h,m,t] of [[251,45,1073,.125,8,V,.33],[247,39,1078,.188,4,G,.25],[241,46,1072,.249,7,W,.35],[238,49,1069,.268,2,G,.031],[211,55,1057,.225,6,V,.312],[204,57,1054,.251,7,W,.339],[202,55,1057,.264,2,B,.037]])ledge(a,v,b,d,h,m,t)
    for(let i=0;i<64;i++){
       const a=61+i*15.62
       box(V,x(a),y(247),.196,.071,.037,.055,'TK')
       if(i%2===0)ellipsoid(G,x(a+2),y(236),.249,.021,.019,.023,7,4)
    }
    rect(129,100,990,206,.119,-.053,V,'T')
    piece(133,109,984,203,.135,.097,V)
    let arr=[169.2,234.1,299.4,365,430.5,496,561.4,626.8,692.5,758,823,887.8,953.5]
    for(let i=0;i<13;i++){
        let a=arr[i]
        piece(a-21.2,134,a+21.2,195,.153,.132,W)
        trim(a-22,132,a+22,197,.165,2.8,.027,B)
        trim(a-24,130,a+24,199,.161,2,.041,W)
        if(i<12)rose(x(a+32.5),y(119),.172,.043,G,W,7)
    }
    for(let i=0;i<14;i++)flute(x(136+65.42*i),y(203),.158,.021,y(111)-y(203),0,true)
    ledge(129,126,989,.165,3,W)
    for(let [v,g,h,d,m] of [[108,125,999,.181,V],[105,119,1001,.222,W],[101,115,1005,.24,G],[96,118,1003,.29,V],[93,117,1006,.303,W]])ledge(g,v,h,d,5,m,.356)
    // Brackets below the carved finials.
    for(let s of [-1,1]){
       let p=s>0?989:132
       const side=(a,b)=>[p+s*a,b]
       shape([side(-4,110),side(2,110),side(9,146),side(19,162),side(35,177),side(64,189),side(67,205),side(-4,205)],.122,.114,V)
       for(let j=0;j<7;j++){
          let d=j/6,t=v=>p+s*v
          let a=t(9+10*j)
          scrollwork(x(a),y(142+51*sqrt(d)),.169,.102-.043*d,G,s)
       }
       let a=x(s>0?961:188)
       group(a,y(94),.199,0,()=>{
          cast(G,[[0,.091],[.037,.087],[.061,.055],[.142,.104],[.183,.094],[.25,.072],[.281,.028],[.319,.004]],13,true,.146)
          ring(0,.159,0,.093,7,()=>ellipsoid(G,0,.03,.018,.041,.062,.039,7,4))
       })
    }
    crest(0,x(616),y(92),.331)
 })
}


function churchLeaf(Q,n,sign){
 const {x,y,pos,shape,piece,rail,rect}=Q
 const i=n===1
 const u=i?569:575
 const p=(a,b)=>[u+a*sign,b],z=.071
 const pts=i?
 [[1,612],[12,630],[16,650],[30,658],[49,663],[62,678],[62,861],[1,861]]:
 [[3,290],[13,311],[19,333],[58,332],[82,346],[82,628],[3,628]]
 shape(pts.map(q=>p(...q)),z,.094,i?B:T)
 for(let [a,b,c,d] of i?[[2,622,3,859],[57,678,57,860],[3,750,60,750],[3,801,60,801]]:[[4,314,4,632],[76,351,76,628],[2,510,79,510]])rail(...p(a,b),...p(c,d),z+.011,.009,A)
 for(let [a,b,r] of i?[[17,674,.063],[43,684,.071],[20,699,.052]]:[[27,358,.055],[61,379,.063],[35,395,.06]]){
    let [X,Y]=p(a,b)
    scrollwork(x(X),y(Y),z+.006,r,A,sign)
 }
 if(i){
    for(let j=0;j<2;j++)for(let k=0;k<2;k++){
       const [a,b]=p(16+28*j,773+51*k)
       mould(B,x(a),y(b),z+.006,.066,.027,.0078,12,5)
    }
 }
}
function tiltPanel(Q,mat,a,b,e,g,d,f,src=[a,b,e,g],step=.167){
 const {pos,uv}=Q
 quad(mat,pos(a,g,f),pos(e,g,f),pos(e,b,d),pos(a,b,d),step,uv(src))
}
function smallIcons(Q,paint,items){
 const {x,y,uv,piece,trim,ledge}=Q
 for(let [index,[a,b,e,g,d]] of items.entries()){ 
   let w=(e-a)*Q.k,h=(g-b)*Q.l,u=x((a+e)/2),z=d-.046,Y=y(g)
   box(C,u,Y-.021,z-.028,w+.127,.044,.195)
   box(B,u,Y-.003,z+.059,w+.136,.014,.032)
   box(D,u,Y+h/2,z+.021,w+.034,h+.031,.037)
   let j=paint==='jamesScreen',i=j?10+index*70:[174,232,522,577][index]
   piece(a,b,e,g,d,d-.026,C,j?[i,4,i+50,67]:[i,148,i+48,220])
   trim(a,b,e,g,d+.009,2.11,.032,B)
   for(let s of [-1,1])rod(B,[u+s*w*.278,Y-.028,z+.041],[u+s*w*.278,Y-.11,.03],.007,5)
 }
}
export function jamesScreen(){
 // The main doors are markedly to the right of the room axis.
 const k=5.63/7.673*8.09/1006
 const Q=chart('jamesScreen',1006,938,k,k,503.75,868)
 const {x,y,rect,rail,trim,shape,piece,ledge,pos,uv}=Q
 const columns=[23,212,348,495,646,802,966]
 group(13.035,james.y+.181,james.v,-PI/2,()=>{
    rect(18,868,990,900,.476,-.713,'angelSlate')
    rect(16,865,992,869,.512,-.709,'angelTread')
    for(let [a,b] of [[18,227],[335,510],[632,987]]){
       piece(a,479,b,865,-.019,-.233,C)
       piece(a,704,b,750,.008,-.048,C)
       piece(a,750,b,863,.021,-.08,B)
       ledge(a,865,b,.065,6,B,.208)
       ledge(a,752,b,.068,10,B,.186)
       ledge(a,748,b,.108,3,A,.136)
       ledge(a,707,b,.061,4,B,.146)
    }
    let fs=[[44,467,196,699],[370,494,477,696],[670,494,784,696],[819,494,947,696]]
    for(let [a,b,e,g] of fs){
       piece(a,b,e,g,.009,-.034,C)
       trim(a,b,e,g,.022,3,.046,A)
       trim(a-3,b-3,e+3,g+3,.013,3.3,.052,D)
       if(b<478)continue
       ledge(a,491,e,.029,2,E,.057)
       for(let i of [a-3,e+3])rail(i,b,i,g,.038,.0072,E)
    }
    // Underpanels, solid base posts and turned red-and-gilt columns.
    for(let [a,e] of [[49,184],[376,466],[670,785],[829,951]]){
       piece(a,777,e,850,.051,.017,B,[58,778,183,848])
       trim(a+3,778,e-3,851,.059,2.8,.026,S)
       trim(a-2,772,e+2,856,.064,3.9,.034,B)
       for(let sign of [-1,1])scrollwork(x((a+e)/2+24*sign),y(814),.063,.052,A,sign)
    }
    for(let [j,u] of columns.entries()){
       let a=j===2?338:j===3?486:203
       piece(u-14,746,u+14,864,.144,.013,B,[a-4,751,a+24,852])
       ledge(u-17,860,u+17,.156,9,C,.146)
       ledge(u-18,852,u+18,.19,6,B,.131)
       ledge(u-19,752,u+19,.186,5,A,.212)
       const m=j===0||j===1||j===6?2:1
       let top=j<2?448:473
       flute(x(u),y(749),.071,m===1?.067:.071,y(top)-y(749),m)
       piece(u-10,397,u+10,top+14,.075,-.075,C)
       if(j!==0&&j!==6){
         for(let k=0;k<4;k++)ellipsoid(B,x(u),y(410+k*13),.094,.023,.031,.018,8,5)
       }
       for(let b of [464,740])rose(x(u),y(b),.164,.042,A,B,7)
    }
    smallIcons(Q,'jamesScreen',[[88,637,138,700,.216],[397,636,445,700,.228],[697,636,750,697,.224],[863,636,910,697,.219]])
    for(let [a,b] of [[21,217],[344,491],[647,973]]){
       for(let q of [649,702])rail(a,q,b,q,.199,.0066,E)
    }
    for(let j=0;j<columns.length-1;j++){
       let l=columns[j],r=columns[j+1]
       let end=j===0?468:494
       piece(l,388,r,end,.017,-.233,C)
       ledge(l,475,r,.065,4,B,.082)
       if(j!==0)ledge(l,491,r,.079,3,A,.078)
       let p=y(j?474:466),q=(x(r)-x(l))/2-.075
       archBand(B,x((r+l)/2),p,.062,q,.041,.076,-.25,18,0,1,'K')
       mould(A,x((r+l)/2),p,.102,q,-.25,.008,16,5)
       for(let s of [-1,1]){
         let a=(l+r)/2
         scrollwork(x(a)+s*q*.49,p+.113,.099,.073,A,s)
       }
    }
    // The north doorway is open. There is a view of the inner
    // return and the icon on the wall beyond the chain.
    shape([[217,485],[346,485],[337,572],[324,535],[306,514],[284,505],[258,514],[240,535],[227,567]],.047,.147,B)
    mould(A,x(282),y(557),.069,.309,.05,.0096,17,6)
    for(let i=0;i<=27;i++){
       let t=i/27
       ellipsoid('angelTin',x(221+121*t),y(716+25*sin(PI*t)),.063,.018,.01,.007,6,4)
    }
    // Three-lobed royal gate and dark purple hanging.
    cloth(x(569),y(861),-.086,.939,2.26,'chPurple',[0,0,1,1],10)
    for(let s of [-1,1])churchLeaf(Q,1,s)
    shape([[500,488],[644,488],[639,587],[619,552],[597,546],[588,526],[569,516],[552,525],[541,545],[515,557],[502,588]],.066,.168,B)
    for(let [a,b,r,q] of [[569,544,26,0],[526,573,22,.082],[611,573,22,.082]]){
       mould(A,x(a),y(b),.086,k*r,q,.011,16,6)
    }
    shape([[568,593],[583,603],[591,615],[578,632],[574,667],[564,667],[560,628],[546,617],[551,604]],.119,.134,B)
    rose(x(569),y(615),.123,.092,A,B,8)
    // Highly projecting cornice. The underside faces the floor. Most
    // of the oblique views see the carved underside between the lamps.
    rect(15,368,987,394,.575,-.234,B,'FB')
    rect(13,349,989,378,.617,-.133,C)
    for(let i=0;i<8;i++){
       let a=13+i*122.1,e=a+122.1
       quad('jamesScreen',pos(a,397,0),pos(e,397,0),pos(e,379,.617),pos(a,379,.617),.154,uv([64+87*i,351,185+87*i,389]))
       for(let f of [0,1,2])box(A,x(a+f*40),y(387),.319,.016,.026,.58)
       rose(x(a+63),y(376),.622,.034,A,B)
    }
    piece(19,331,981,371,.728,.587,C)
    ledge(17,378,986,.69,11,B,.134)
    ledge(13,368,987,.776,5,A,.233)
    ledge(15,346,985,.746,7,B,.344)
    ledge(12,338,988,.738,3,A,.197)
    const row=[25,106,185,264,344,424,504,584,661,739,819,894,977]
    // Inward inclination of the miniature row, derived from the
    // increase in projection of the upper molding in the point cloud.
    const relief=t=>mix(.679,.888,(336-t)/111)
    for(let i=0;i<row.length-1;i++){
        let a=row[i],e=row[i+1],m=(a+e)*.5
        rect(a,220,e,341,.655,.411,C)
        tiltPanel(Q,'jamesScreen',a,220,e,334,relief(220),relief(334))
        tiltPanel(Q,'jamesScreen',a+7,253,e-6,331,relief(253)+.01,relief(331)+.01)
        for(let t of [251,333])ledge(a+1,t,e,relief(t)+.025,2,A,.053)
        let u=relief(251)
        archBand(B,x(m),y(251),u+.011,(e-a)*k/2-.039,.019,.026,-.216,16,0,1,'K')
        // raised relief scallop cast with a sloping centre line
        scroll(A,t=>{
           let s=PI*t
           return pos(m+((e-a)/2-6)*cos(s),251-23*sin(s),relief(251-23*sin(s))+.026)
        },.0067,16,5,true)
    }
    for(let a of row){
       let i=x(a)
       rail(a,220,a,334,.693,.013,C)
       rod(A,[i,y(337),.708],[i,y(221),.909],.022,11,.018)
       box(B,i,y(331),.691,.061,.051,.076)
       box(B,i,y(226),.876,.066,.049,.09)
       rose(i,y(226),.938,.036,A,B,7)
    }
    for(let [b,g,d] of [[193,222,.896],[165,195,.952],[152,165,1.014]])piece(21,b,980,g,d,.43,B)
    for(let [h,d,v,m] of [[224,.924,3,B],[220,.946,3,A],[197,.936,5,B],[190,.975,2,A],[168,.974,4,A],[162,1.015,3,C],[154,1.034,3,A],[151,1.06,4,B]])ledge(13,h,987,d,v,m,.232)
    for(let j=0;j<38;j++){
       const a=37+j*24.86
       box(B,x(a),y(161),1.021,.074,.032,.065,'TK')
       ellipsoid(E,x(a),y(190),.981,.011,.011,.015,6,4)
    }
    // The crest lies farther left than the door centre.
    piece(34,128,974,151,.969,.68,A)
    crest(1,x(503),y(147),.985)
 })
}


// Only a partial elevation survives in the photo register for this room.
// Use its visible icon sequence once. Repeat the ornamental carving on
// the hidden returns and leave the unrecorded figure panels unpainted.
export function martyrsScreen(){
 const k=.004904,l=.004601
 const Q=chart('martyrsScreen',940,920,k,l,574,636)
 const {x,y,pos,rect,rail,piece,ledge,trim,uv,shape}=Q
 group(2.676,.165,0,-PI/2,()=>{
    rect(-124,635,1272,670,.433,-.614,'angelTread')
    ledge(-124,636,1272,.443,5,W,.527)
    for(let [a,b] of [[-132,164],[308,500],[653,1280]]){
       rect(a,100,b,637,-.038,-.183,T,'B')
       let l=max(4,a),r=min(938,b)
       piece(l,134,r,439,.007,-.08,B)
       piece(l,435,r,470,.021,-.166,T)
       ledge(a,438,b,.044,4,A,.064)
       ledge(a,470,b,.047,4,B,.091)
       ledge(a,629,b,.052,14,B,.191)
    }
    // The two pairs of doors are different sizes. The left leaf
    // conceals the lower half of the opening, the central pair divides.
    shape([[163,627],[163,379],[178,363],[205,353],[220,341],[228,322],[244,323],[257,345],[298,365],[308,387],[309,627]],.073,.114,T)
    shape([[213,293],[221,270],[233,237],[239,260],[250,270],[266,291],[258,318],[246,344],[218,342]],.088,.072,B)
    rose(x(235),y(299),.096,.092,S,A)
    for(let [b,r] of [[429,48],[582,55]]){
       mould(A,x(236),y(b),.081,k*r,-.06,.0086,16,6)
    }
    for(let s of [-1,1])churchLeaf(Q,2,s)
    shape([[552,297],[562,264],[578,240],[597,257],[609,281],[597,304],[583,323],[579,346],[557,332]],.093,.13,A)
    rail(576,324,576,626,.087,.021,A,10)
    cloth(x(575),y(612),-.041,.846,2.412,'chSaffron',[0,0,1,1],9)
    rose(x(578),y(278),.124,.091,B,A,10)
    for(let [a,b,c,d] of [[7,159,139,434],[337,160,474,434],[692,161,820,433],[834,161,935,433]]){
       piece(a,b,c,d,.012,-.052,R)
       trim(a,b,c,d,.02,2.41,.023,A)
    }
    // Three lower surviving winged portraits. The additional one
    // behind the tall candle standard uses the first panel as a guide.
    for(let [a,b] of [[4,139],[340,472],[695,825],[833,938]]){
       piece(a,471,b,625,.008,-.071,T,a===340?[5,472,134,627]:[a,473,b,626])
       trim(a,471,b,625,.026,4,.068,B)
    }
    for(let [a,b] of [[-122,2],[945,1117],[1134,1263]]){
       // Unseen portions are wood and gilt, with no invented icons.
       for(let [l,h] of [[162,434],[473,621]]){
          rect(a,l,b,h,.011,-.045,T)
          trim(a+6,l+6,b-6,h-6,.029,4,.051,B)
          trim(a+10,l+11,b-10,h-12,.031,2,.052,A)
       }
       piece(a,434,b,473,.023,-.068,T,[682,436,831,472])
    }
    // At the north doorway the photograph shows the top of an
    // inclined icon stand, behind the low painted leaf.
    group(x(235),y(618),-.698,.104,()=>{
       box(D,0,.876,0,.403,1.626,.266,'B')
       box(C,0,1.679,0,.464,.847,.271)
       panel('martyrsScreen',0,1.716,.141,.411,.705,.133,uv([13,251,111,411]))
       for(let i of [-1,1])box(A,i*.222,1.679,.141,.026,.85,.032)
    })
    let posts=[-126,0,151,323,485,676,827,951,1126,1273]
    for(let [i,a] of posts.entries()){
       const major=[2,3,4,5,8].includes(i)
       if(major){
         piece(a-18,441,a+18,632,.068,-.193,C,[136,437,167,629])
         ledge(a-21,629,a+21,.119,9,A,.126)
         ledge(a-21,440,a+21,.136,9,B,.147)
         piece(a-18,47,a+18,103,.093,-.059,R,[307,50,336,106])
         flute(x(a),y(434),.044,.059,y(92)-y(434),2)
         // Develop the photographed strip of vine round each red shaft.
         const P=uv([140,145,164,422])
         grid('martyrsScreen',10,25,(s,t)=>{
            let v=(s-.5)*3.61, r=.0631+.0024*sin(26.1*t)
            return [[x(a)+r*sin(v),mix(y(414),y(121),t),.044+r*cos(v)],[sin(v),0,cos(v)],mix(P[0],P[2],s),mix(P[1],P[3],t)]
         })
       }else{
         rect(a-6,93,a+6,627,.037,-.116,T)
         flute(x(a),y(431),.051,.026,y(102)-y(430),1,true)
         rail(a,471,a,626,.04,.017,B)
       }
    }
    for(let [u,v,w] of [[236,213,73],[577,229,81]]){
       archWall(T,x(u),y(432),-.072,k*(2*w+39),l*342,.228,w*k,(432-v)*l,-.106,20,'B')
       archBand(B,x(u),y(v),.058,w*k,.057,.052,-.106,22)
       mould(A,x(u),y(v),.084,w*k,-.106,.0086,20,5)
       for(let a=0;a<25;a++){
          let p=archPt(x(u),y(v),.089,w*k+.035,-.106,(a+.5)/25)
          ellipsoid(A,...p,.019,.019,.016,6,4)
          let at=t=>archPt(x(u),y(v),.101,w*k-.026*sin(PI*t),-.106,(a+t)/25)
          scroll(E,at,.0063,6,5,true)
          sphere(E,...at(.51),.0078,6,3)
       }
       for(let j of [-1,1]){
          let side=x(u)+j*(w*k+.046)
          for(let m=0;m<5;m++)scrollwork(side,y(v)+.096+m*.056,.083,.039,A,(m%2?1:-1)*j)
       }
    }
    smallIcons(Q,'martyrsScreen',[[48,334,101,411,.164],[391,343,440,406,.161],[743,333,791,400,.164],[879,332,924,396,.164]])
    // Red entablature and turquoise arcade beneath the upper cycle.
    for(let i=0;i<8;i++){
       let a=-126+i*174.98,b=a+175
       rect(a,-175,b,137,-.091,-.213,T,'B')
       piece(a,44,b,98,.052,-.153,R,[183,49,312,100])
       if(![1,3].includes(i))piece(a,96,b,159,.029,-.143,T,[340,95,468,158])
       piece(a,-38,b,44,.154,-.058,T,[445,640,666,722])
       ledge(a,-41,b,.199,9,B,.299)
       for(let j=0;j<2;j++){
          let c=a+87.49*j
          rect(c,-163,c+88,-39,.094,-.077,C)
          trim(c+3,-162,c+83,-46,.136,6,.111,B)
          box(i>3?'chBird':T,x(c+45),y(-103),.106,k*72,k*105,.023)
          piece(c,-242,c+88,-164,.158,-.066,B,[246,797,359,898])
          rose(x(c+44),y(-189),.156,.033,A,B,8)
          flute(x(c),y(-41),.131,.027,y(-164)-y(-41),1,true)
       }
       piece(a,-283,b,-239,.192,-.043,T,[134,759,339,801])
    }
    for(let [b,d,h,m] of [[100,.081,4,A],[48,.093,8,B],[28,.161,9,A],[-33,.179,7,A],[-172,.173,5,A],[-239,.188,5,B],[-281,.241,11,A],[-289,.251,5,B]]){
       ledge(-131,b,1279,d,h,m,.155)
    }
    for(let i=0;i<6;i++){
       let a=59+i*194
       if(i===5)a-=21
       let h=y(22)
       sphere('chBird',x(a),h,.201,.038,9,6)
       for(let s of [-1,1]){
          for(let b=0;b<3;b++){
             let p=pos(a,19,.209),q=pos(a+s*(34-b*5),b*8-.8,.243)
             rod(A,p,q,.022,7,.0025)
          }
       }
    }
    crest(2,0,y(-289),.157)
 })
}

