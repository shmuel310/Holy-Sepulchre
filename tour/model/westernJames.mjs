import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'
import {stoneFace,dressed,bonds,stones,frieze,ashlar} from './westernStone.mjs'
import {fabric} from './courtKit.mjs'
import {sample,cast,scroll} from './greekLights.mjs'
import {indexedSurface} from './geom.mjs'
import {ShapeUtils,Vector2} from 'three'
const A='chRim',B='chDeepGilt',C='chCarving',D='chDark',E='chGlint',G='chVines',R='chRust',S='chPearl',T='chTeal',W='chIvory',V='chWash'
import {slab,flags} from './westernJohn.mjs'
import {eastConch} from './westernVault.mjs'
import {bench,oldChandelier,shrine,stalls,geranium,votive} from './westernFittings.mjs'
const F='jamesSky',P='jamesPaint',L='jamesPale',M='jamesBlue',I='jamesGilt',J='jamesWire',H='jamesHewn',U='jamesWedge',paint='jamesDay'
const oak='chOak',cherry='jamesWalnut',bronze='chBronze',steel='chSteel',iron='chIron',lo=james.y,gilt='chBrushed'
const N=james.n,Z=james.s,X=james.west,Y=james.east,axis=james.v,m='chLime',dark='jamesNear',floorMat='jamesBed',grey='baptAntique',bistre='jamesBrown'

const vault=7.483,height=2.668,trans=2.815,head=2.667
// The strip either side of the aisle changes width at the opening into
// St John. A second narrower strip turns at right angles into that door.
// Compare w1-22, 41, 13. The inlaid star is east of the centre line.
function marbles(){
 block('baptEarth',3.904,13.309,-.069,lo-.007,41.703,47.451,'B')
 block('baptEarth',6.159,7.963,-.061,lo-.007,40.22,41.83,'B')
 block('baptEarth',-2.427,1.859,-.068,lo-.007,35.477,47.327,'B')
 block('baptEarth',1.859,2.365,-.068,lo-.007,38.348,47.327,'B')
 block('baptEarth',2.365,3.944,-.068,lo-.007,42.329,47.327,'B')
 skin(()=>{
    let roll=()=>pick([floorMat,floorMat,floorMat,floorMat,grey,'baptFloor','wellShade'])
    const area=(u,x,v,z,key=roll,w=.488,d=.47)=>flags(u,x,v,z,lo,w,d,typeof key==='string'?()=>key:key,.00191,.109)
    let x=9.919,z=44.963,q=.313,p=.043
    let a=x-q-p,b=x+q+p,c=z-q-p,d=z+q+p
    area(-2.374,1.824,35.479,38.351)
    area(-2.374,2.356,38.351,42.329)
    area(-2.374,3.938,42.329,43.711)
    area(-2.374,3.938,46.773,47.281)
    area(3.938,6.594,41.719,43.711)
    area(6.173,6.594,40.243,41.719)
    for(let [u,v,f] of [[6.594,6.743,dark],[6.743,7.386,floorMat],[7.386,7.548,dark]])area(u,v,40.243,43.711,f,.707,.571)
    area(7.548,7.963,40.243,41.719)
    area(7.548,12.607,41.719,43.711)
    area(12.607,13.179,41.719,43.711,dark)
    area(-2.374,12.729,43.711,43.837,dark,.723)
    area(-2.374,-2.177,43.837,44.344,dark)
    area(-2.177,12.729,43.837,44.344,roll,.533)
    area(-2.374,12.729,44.344,c,dark,.633)
    area(-2.374,a,c,d)
    area(b,12.729,c,d)
    area(12.729,13.184,43.711,d,dark)
    area(-2.374,3.938,d,46.773)
    area(3.938,13.204,d,47.412)
    for(let dir of [-1,1]){
       let t=dir*q
       slab('baptRust',a,b,z+t+(dir>0?0:-p),z+t+(dir>0?p:0),lo,.002)
       slab('baptRust',x+t+(dir>0?0:-p),x+t+(dir>0?p:0),z-q,z+q,lo,.001)
    }
    let sept=(i,r)=>[x+r*cos(i*PI/8),lo+.001,z-r*sin(i*PI/8)]
    let outside=i=>sept(i,(q-.001)/max(abs(sin(i*PI/8)),abs(cos(i*PI/8))))
    for(let i=0;i<8;i++){
       let s=2*i,e=s+2
       let a=sept(s-.0,.274),b=sept(s+1,.117),c=sept(e,.274)
       let right=sept(s+1,.254)
       tri('baptRust',[x,lo+.002,z],a,b)
       tri('jamesMocha',[x,lo+.002,z],b,c)
       tri(dark,a,c,b)
       let m=i%2?'baptPaving':grey
       quad(m,a,outside(s),outside(s+1),right)
       quad(m,right,outside(s+1),outside(e),c)
       tri(dark,c,a,right)
    }
 })
}

// Springing levels come from the reconstructed north and south walls.
// Arcades have unequal bays. The only open public way through is the
// second of the northern openings. The first has a short stone seat.
const north=[
 [5.218,.734,1.128,.316,.606,.598],
 [jamesDoor,.756,1.225,.363,1.205,0],
 [10.187,.728,1.123,.304,.619,.614],
 [11.959,.68,1.142,.336,.536,.516]]
const south=[
 [6.986,.912,1.069,.061,.324,.665],
 [10.325,.773,1.075,.257,.302,.643],
 [12.114,.683,1.091,.343,.305,.618]]
function arcade(f=1){
 let bays=f===1?north:south,depth=.179
 let start=3.813
 // Hold the narrow dividing piers common to adjacent arches. The
 // elements of the archivolt project progressively further forward.
 for(let i=0;i<=bays.length;i++){
   let [x,r,h,q,d,c]=bays[i]||[13.317,0]
   let end=x-r
   group(start,0,f>0?N:Z,f>0?0:PI,()=>{
     let a=min(0,(end-start)*f),b=max(0,(end-start)*f)
     block(m,a,b,.061,head,-depth,0,'TBK')
     let dist=b-a
     let split=dist>.478
     stones(a,b,.076,head-.055,.009,.682,.362,{spread:.076,back:false,padding:.0027,wear:.0062})
     box('baptCurb',(a+b)/2,.273,-.039,b-a,.369,.179,'BK')
     if(split)box(dark,(a+b)/2,1.146,.039,b-a+.028,.055,.1,'K')
     if(dist<.7)box(m,(a+b)/2,1.094,.011,b-a+.125,.085,.175,'K')
     if(i===bays.length)return
   })
   if(i===bays.length)break
   start=x+r
   group(x,0,f>0?N:Z,f>0?0:PI,()=>{
      const opening=!c
      archWall(m,0,.061,-depth/2,2*r+.003,head-.061,depth,r,h-.061,q,24,'KTB')
      let a=archRise(r+.067,q)
      stones(-r,r,h+a,head-.055,.009,.464,.287,{back:false,spread:.108,padding:.0035,wear:.0058})
      archBand(m,0,h,.005,r+.022,.233,.013,q,26,0,1,'K')
      frieze(0,h,.039,r+.118,.125,.059,q,13,m,1.048)
      archBand('baptCurb',0,h,.018,r+.049,.111,.077,q,24,0,1,'K')
      archBand(m,0,h,.057,r+.042,.087,.044,q,24,0,1,'K')
      archBand('chIvory',0,h,.035,r,.043,.076,q,24,0,1,'K')
      mould('chLime',0,h,.082,r+.039,q,.018,28,5)
      mould('baptFloor',0,h,.077,r+.094,q,.017,26,5)
      for(let s of [-1,1])group(s*(r+.064),0,0,0,()=>{
         box('baptCurb',0,.194,.036,.194,.201,.22,'BK')
         box(m,0,.317,.051,.156,.08,.174)
         tube('baptFloor',0,.338,.075,.062,.057,h-.498,12)
         tube(m,0,h-.179,.075,.061,.073,.052,12,'T')
         tube('baptCurb',0,h-.136,.075,.068,.104,.068,12)
         box(m,0,h-.047,.042,.222,.069,.227,'K')
         box('baptFloor',0,h-.008,.054,.257,.036,.241,'K')
      })
      let m1=opening?'jamesPaint':'jamesPale'
      let subR=r+.012
      for(let s of [-1,1])box(m1,s*(subR+.064),h*.5,-(d+depth)*.5,.132,h+.019,d-depth+.025,'BT')
      archBand(m1,0,h,-(d+depth)*.5,subR,.164,d-depth+.031,q,24,0,1,'T')
      if(opening){
          archWall(P,0,.043,-.997,r*2+.253,2.633,.373,.716,1.536,-.268,18,'BT')
          block('baptCurb',-.719,.719,.048,.133,-1.232,-1.007,'B')
          box('chIron',0,.156,-1.201,1.327,.035,.054)
          // The photographs show the timber leaf in more than one
          // position. Hang both leaves back against the jambs to walk.
          for(let t of [-1,1])group(t*.673,0,-.946,-t*1.472,()=>{
             let xc=-t*.31
             box(D,xc,.913,.011,.622,1.588,.043)
             for(let i=0;i<4;i++)tint(rand(.832,1.062),()=>box('chPulpit',-t*(i+.5)*.155,.924,.035,.151,1.594,.035))
             for(let y of [.24,.864,1.561]){
                box(D,xc,y,.048,.614,.112,.045)
                box(iron,-t*.136,y,.078,.271,.079,.026)
                for(let j of [0,1])sphere('chSteel',-t*(.066+j*.116),y,.09,.012,6,3)
             }
             cyl(iron,0,.123,.024,.019,1.526,8)
          })
      }else{
          block(L,-r-.029,r+.029,c-.05,h+archRise(subR,q)+.09,-d-.054,-d,'KTB')
          box(m,0,c*.5,-d*.38,2*r+.027,c,d*1.254,'B')
          box('baptFloor',0,c-.029,-d*.44,2*r+.064,.083,d*1.307,'K')
          if(f<0||i===0){
             box('chRail',0,h+archRise(r,q)-.073,-d*.489,.139,.047,.074)
             cyl('chIron',0,h+archRise(r,q)-.14,-d*.489,.019,.055,7)
             sphere('glassCream',0,h+archRise(r,q)-.148,-d*.489,.036,7,5)
             lamp(0,h+archRise(r,q)-.239,-d*.48,.326,.205,[.963,.964,1.076])
          }
      }
   })
 }
 group(8.525,0,f>0?N:Z,f>0?0:PI,()=>{
    box(M,0,head-.052,.013,9.277,.113,.082,'K')
    box('chSteel',0,head-.092,.057,9.215,.019,.026)
    box(P,0,head+.006,.03,9.3,.032,.067)
 })
}


// High windows, still visible from floor level behind and beyond the lamps.
// South windows have an arched frame with a smaller arch inside the outer
// opening. A broad reveal runs back to the street. The actual aperture
// cannot be observed at the far side of the luminous panes.
function panes(r,y,h,q,d,top=10.424){
 archWall(P,0,y,-d*.5,r*2+.045,top-y,d,r,h-y,q,22,'KTB')
 block(P,-r-.03,r+.03,head,y,-d,0,'KB')
 let height=h-y+archRise(r,q)
 windowArch(0,y+.016,-d+.032,r*2-.023,height-.026,{m:'jamesWire',glass:paint,q,nx:0,trim:.048})
 let L=r*.741
 frame('jamesWire',0,y+.016,-d+.091,L,h-y-L+.101,.04,.037,-.005)
 for(let i of [-1,0,1]){
   box(J,L*i*.5,(h+y)*.5-.048,-d+.077,.027,h-y+.082,.046,'K')
 }
 for(let Y of [y+.414,y+.81,h+.049]){
   if(Y>h+.085)continue
   box(J,0,Y,-d+.092,r*2,.027,.061)
 }
 box(M,0,y-.021,-d*.5+.011,2*r+.086,.045,d+.084,'B')
}
function walls(){
 block(P,3.862,13.284,head,vault+.157,N-.475,N,'TBK')
 group(0,0,Z,PI,()=>{
    for(let [a,b] of [[3.864,8.162],[9.048,10.745],[11.569,13.256]])block(P,-b,-a,head,vault+.208,-.318,0,'TBK')
    for(let [x,r,y,h,q] of [[8.605,.443,4.372,6.041,.014],[11.157,.412,4.39,6.013,.038]]){
       group(-x,0,0,0,()=>{
          panes(r,y,h,q,.287,vault+.193)
          lamp(0,5.517,.222,3.991,.719,[.686,.878,1.065])
          lamp(0,5.366,.918,2.94,.94,[.87,.901,1])
          halo(0,5.475,-.094,.655,[.8,.899,1],.456)
       })
    }
 })
 // Narrower conch. Keep the eastern extent inside the already modelled
 // street-side quoin. The covered run behind the screen is inferred.
 const r=1.66,hh=5.694
 eastConch(axis,13.073,r,hh,.861,.281,1.423,P,P)
 group(Y+.044,0,axis,-PI/2,()=>{
    archWall(P,0,.056,-.351,5.816,7.994,.742,r,hh-.056,-.133,38,'TBK')
    block(P,-2.905,2.905,8.01,8.153,-.598,.02,'TBK')
    for(let i of [-1,1]){
       group(i*1.712,0,0,0,()=>box(P,0,9.294,-.289,2.336,2.298,.618,'KTB'))
       let u=2.259*i
       box(M,u,vault-.066,.025,1.177,.056,.103,'K')
    }
    // Only the masonry above the sill has a window void.
    archWall(P,0,8.143,-.342,1.378,2.379,.721,.514,.799,.063,23,'BTK')
    windowArch(0,8.161,-.681,1.02,1.329,{m:'jamesPale',glass:paint,q:.073,nx:3,gridMat:'jamesWire',trim:.061})
    box(L,0,8.142,-.313,1.334,.029,.81,'B')
    box(M,0,vault-.066,.024,3.479,.043,.092,'K')
    box(P,0,vault+.009,.036,5.661,.08,.109,'K')
    lamp(0,8.734,.08,7.928,.726,[.738,.889,1.01])
    halo(0,8.738,-.389,.562,[.829,.902,1],.492)
    lamp(-.3,5.889,-.628,4.793,.791,[1,.838,.654])
    lamp(.017,2.715,-.613,.948,.546,[1,.741,.469])
 })
}
// The star spacing varies along the photographed rows, particularly
// above the first window. Use a staggered field with a little drift in
// the centres, in the curved coordinates of the barrel.
function canopy(){
 let r=trans
 let f=(x,t,e=0)=>[x,vault+(height-e)*sin(t),axis-(r-e)*cos(t)]
 grid(F,54,31,(s,t)=>{
    let a=PI*s
    return [f(mix(X-.09,Y+.2,t),a),unit([0,-r*sin(a),height*cos(a)]),a*r,t*9.45]
 },true)
 // Five-pointed gilded marks are painted on the inner face of the
 // vault. The faceting here is in colour, not on the masonry.
 skin(()=>{
   for(let i=0;i<23;i++)for(let j=0;j<21;j++){
      let t=(i+.65)*PI/23.3+rand(-.007,.007)
      let x=X+.116+(i%2)*.203+j*.429+rand(-.035,.035)
      let sz=rand(.037,.052),a=rand(-.168,.156)
      let pt=l=>f(x+sz*sin(a+l*PI/5)*(l%2?.429:1),t+sz/r*cos(a+l*PI/5)*(l%2?.429:1),.012)
      let y=f(x,t,.012)
      tint(rand(.75,1.132),()=>{
        for(let u=0;u<10;u++)tri(I,y,pt(u+1),pt(u))
      })
   }
   // Curved seam lines and a straight longitudinal rod.
   for(let x of [7.467,9.838,12.215])scroll('chSteel',s=>f(x,(.008+s*.984)*PI,.018),.008,38,5)
   for(let v of [N,Z])group(8.525,0,v,v===N?0:PI,()=>{
      box(M,0,vault-.061,.034,9.304,.064,.089,'K')
      box(F,0,vault+.007,.025,9.324,.081,.104,'K')
      box(P,0,vault-.133,.013,9.307,.043,.052,'K')
   })
 })
 // Steady rods run from wall to wall. High windows are clear of these.
 for(let x of [6.635,10.761]){
    rod(iron,[x,7.215,N],[x,7.215,Z],.0121,7)
    for(let d of [-1,1])box('chSteel',x,7.215,axis+d*2.798,.147,.151,.073)
 }
 rod(bronze,[X,5.23,axis+.052],[Y,5.432,axis+.052],.014,7)
 lamp(8.284,8.549,axis-.335,6.646,1.474,[.761,.832,.976])
}


// C in Vincent & Abel, fig. 93. The continuation west of the large
// opening also appears on Harvey's plate I, where it bears another
// dedication. Two unequal groins and a transverse arch follow the
// breaks in the masonry on both plans. Heights are reconstructed.
const westAxis=44.825
const endX=-2.304,rightX=2.396,w0=35.584,w1=47.265
function annexe(){
 let a=endX,b=rightX,f=.046
 group(X,0,westAxis,PI/2,()=>{
    archWall(H,0,.055,-.753,6.224,4.571,1.522,1.997,2.077,.019,34,'BT')
    frieze(0,2.132,.09,1.984,.285,.184,.019,27,'chLime',1.043)
    for(let s of [-1,1]){
       stones(s>0?2.029:-2.59,s>0?3.064:-2.028,.087,4.388,.029,.46,.317)
       box(m,2.148*s,.849,.034,.274,1.54,.149,'K')
       stones(s>0?2.013:-2.32,s>0?2.32:-2.013,.113,2.172,.115,.27,.347)
    }
    // High wall of the gallery ends under the vault, above the deep
    // connecting arch. Spandrels lie beyond the painted intrados.
    block(P,-2.631,3.247,4.396,10.323,-.616,.009,'BTK')
    group(.27,0,.014,0,()=>box('jamesBlue',0,vault-.091,.025,5.661,.064,.111,'K'))
 })
 let sa=2.051,y=1.768,h=sa+y
 // Face at the far end; the upper painted lunette sits on this return.
 group(a,0,0,PI/2,()=>{
    block(H,-w1-.098,-w0+.12,.022,4.143,-.426,0,'TBK')
    stones(-w1,-w0,.141,3.991,.033,.46,.307,{spread:.227,gain:.743,wear:.027})
    for(let t of [.948,1.834])box(bistre,-(w1+w0)/2,t,.045,w1-w0,.054,.064,'K')
 })
 group(f,0,w0,0,()=>{
    archWall(H,-.282,.086,-.23,4.192,4.122,.489,.86,1.996,-.051,19,'BT')
    frieze(-.282,2.082,.065,.859,.216,.164,-.051,15,m,.89)
    windowArch(-.282,.137,-.23,1.623,2.657,{m:'chLime',q:-.079,glass:'chEbony',nx:0})
    for(let j=0;j<9;j++)box('chBuff',-.282+(j-4)*.18,1.137,-.163,.175,2.059,.055)
    for(let y of [.335,1.682])box('chIron',-.282,y,-.129,1.619,.109,.055)
 })
 group(f,0,w1,PI,()=>{
    block(H,-2.54,2.523,.051,4.26,-.236,0,'BTK')
    stones(-2.357,2.359,.098,3.841,.063,.592,.346,{spread:.241,wear:.031,gain:.804})
    for(let t of [.984,1.803,2.623])box(iron,0,t,.081,4.889,.047,.062,'K')
    box('jamesBrown',0,2.427,.073,.826,1.159,.13)
    box('jamesWire',0,2.427,.139,.739,1.049,.054)
    windowArch(0,1.931,.172,.619,.923,{glass:paint,m:null,nx:4,q:-.239,gridMat:gilt})
    lamp(0,2.339,.482,.72,.437,[.894,.951,1])
    halo(0,2.404,.223,.307,[1,.936,.735],.358)
 })
 // Pillar at n, drawn against the outer wall. Its position relative
 // to the rear benches is approximate.
 group(2.151,0,47.103,0,()=>{
    box(U,0,.278,0,.572,.389,.606)
    column(0,.439,0,.157,2.316,U,m,1,10)
    box(m,0,2.744,0,.61,.161,.593)
 })
 // North of the large arch, close the return against the Baptistery.
 // The recess behind the well is nearly two metres deep. Allow
 // it to pass behind this short return as far as the timber door.
 group(1.771,0,0,-PI/2,()=>{
    block(H,w0-.114,38.351,.039,4.124,-.119,.019,'TB')
    stones(w0,38.309,.12,3.981,.045,.543,.339,{gain:.749,spread:.182,wear:.023})
 })
 group(1.747,0,38.331,0,()=>{
    block(H,0,.683,.094,4.004,-.146,0,'BT')
    stones(.012,.681,.12,3.788,.04,.43,.317,{gain:.806,wear:.022})
 })
 group(b,0,0,-PI/2,()=>{
    block(H,38.271,westAxis-1.987,.039,4.158,-.499,.014,'TB')
    stones(38.299,westAxis-2,.136,3.892,.055,.558,.311,{gain:.697,spread:.219,wear:.031})
    block(H,westAxis+1.995,w1+.013,.044,4.021,-.313,.009,'TB')
    // South-east arch abuts the thick wall only above the springing.
    archWall(H,westAxis,.054,-.117,4.606,4.451,.259,1.994,2.067,.018,32,'BT')
    frieze(westAxis,2.121,.066,1.983,.222,.191,.018,25,U)
 })
 let mid=41.702
 for(let [v,z,Y,hg] of [[w0,mid,2.043,1.942],[mid,w1,2.126,2.11]]){
    groin(H,f,Y,(z+v)/2,4.756,z-v+.133,hg,42)
    lamp(f,Y+.141,(v+z)/2,1.748,.668,[1,.723,.435])
 }
 // Stone rib across the two groins
 group(f,0,mid,0,()=>{
    archWall(H,0,.052,0,4.964,4.207,.395,2.012,1.986,-.07,26,'TB')
    for(let s of [-1,1])group(0,0,0,s===1?0:PI,()=>{
       frieze(0,2.038,.293,2.006,.214,.231,-.07,31,U)
       archBand('jamesBrown',0,2.039,.197,2.004,.195,.037,-.07,32)
       for(let x of [-2.198,2.198]){
          stones(x-.175,x+.175,.081,2.062,.252,.294,.291,{gain:.829,wear:.034})
          box(U,x,2.042,.211,.386,.082,.155)
       }
    })
 })
 lamp(.418,2.557,43.756,2.15,.473,[1,.747,.462])
 lamp(3.909,2.633,44.966,2.04,.576,[1,.767,.554])
}
function gallery(){
 let v=6.483,y=4.457,w=Z-N
 block('jamesBlue',3.892,v,y-.18,y,N-.083,Z+.082,'K')
 for(let j=0;j<8;j++){
    let z=N+.305+j*.711
    box(M,5.171,4.211,z,2.491,.151,.082)
 }
 box(M,6.404,4.273,axis,.156,.363,w)
 box(J,6.5,4.316,axis,.046,.407,w)
 box(J,6.497,5.397,axis,.089,.079,w+.032)
 for(let i of [0,1]){
    box(J,6.487,4.536+i*.789,axis,.047,.044,w)
    box(L,6.446,5.407+i*.268,axis,.046,.034,w)
 }
 for(let i=0;i<=18;i++){
    let z=N+w*i/18
    cyl(J,v,4.514,z,.011,.814,7,'')
 }
 // Side gallery to the projecting pulpit.
 block(M,6.443,7.046,4.283,4.45,N-.097,N+.739,'K')
 box(J,6.726,4.349,N+.742,.657,.174,.061)
 for(let i=0;i<4;i++){
    box(J,6.479+.192*i,4.844,N+.742,.018,.837,.024)
    box(J,7.037,4.836,N+.214*i,.019,.828,.027)
 }
 box(J,6.788,5.264,N+.742,.66,.077,.079)
 box(J,7.027,5.269,N+.361,.068,.092,.747)
 tag('furnish',()=>{
    for(let i=0;i<6;i++){
       let z=N+.476+.945*i
       box('chBuff',4.758,5.291,z,.176,1.672,.926)
       box('chEbony',4.964,4.656,z,.512,.442,.747)
       box(steel,6.457,5.912,z,.022,1.036,.022)
       if(i%2)box('chRail',5.325,4.801,z,.372,.69,.411)
    }
    for(let j=1;j<4;j++)box(steel,6.417,5.393+.322*j,axis,.031,.028,w)
 })
 lamp(5.912,4.946,44.334,1.09,.634,[.847,.913,1.04])
}
export function churchJames(){
  withSeed(581164,marbles)
  withSeed(659342,()=>{
     arcade(1)
     arcade(-1)
     walls()
     canopy()
     annexe()
     gallery()
  })
  tag('furnish',()=>{
     withSeed(17832,decks)
     withSeed(899134,()=>{
         for(let j=0;j<5;j++)bench(8.122+j*.73,lo,42.869,PI/2,1.652,.449,.888,.301,cherry,'chPulpit')
         for(let j=0;j<5;j++)bench(4.661+j*.736,lo,46.173,PI/2,1.739,.464,.889,.314,oak,cherry)
         for(let j=0;j<2;j++)bench(4.961+j*.709,lo,42.669,PI/2,1.368,.459,.892,.306,oak,cherry)
         for(let j=0;j<7;j++){
            let u=-1.143+.682*j
            for(let z of [43.431,46.193])bench(u,lo,z,PI/2,1.632,.464,.913,.299,j%2?'chHoney':'chOak','chOak')
         }
     })
     withSeed(371984,jamesLights)
  })
}


import {jamesLights} from './westernJamesLights.mjs'
import {decks} from './westernJamesArt.mjs'

