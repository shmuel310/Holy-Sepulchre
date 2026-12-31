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
const oak='chOak',cherry='jamesWalnut',bronze='chBronze',steel='chSteel',iron='chIron',lo=0,gilt='chBrushed'
const N=-3.44,Z=3.44,X=-2.75,Y=2.75,axis=0,m='chLime',dark='jamesNear',floorMat='jamesBed',grey='baptAntique',bistre='jamesBrown'
import {sheets} from './fortySheets.mjs'
import {chart,rose,flute,scrollwork} from './westernScreens.mjs'
import {vase} from './westernJamesArt.mjs'
const art=()=>'mantleForty'
function tile(k,pad=1.4){
 let [w,h,Q]=sheets[art(k)], [a,b,c,d]=Q[k]
 return [(a+pad)/w,1-(d-pad)/h,(c-pad)/w,1-(b+pad)/h]
}
function portrait(k,x,y,z,w,h,pad=1.4){
 panel(art(k),x,y,z,w,h,.154,tile(k,pad))
}
function painting(k,x,y,z,w,h,m='chCabinet',s=.021,gold=true){
 let depth=min(w*.113,.051)
 group(x,y,z,0,()=>{
    box(D,0,0,-depth*.5,w+2*s,h+2*s,depth,'F')
    portrait(k,0,0,.002,w,h)
    for(let i of [-1,1]){
       box(m,(w+s)*i*.5,0,.007,s,h+s*2,.018,'K')
       box(m,0,(h+s)*i*.5,.007,w,s,.019,'K')
       if(gold){
          box(A,w*i*.5,0,.014,.006,h,.012,'K')
          box(A,0,h*i*.5,.014,w,.006,.012,'K')
       }
    }
 })
}
// The lower cloths and paintings have their own outlines. Trace the
// rounded edges on the image. Frames use the same centre of curvature.
function rounded(k,x,y,z,w,h,ratio=1,edge=.007,mat=D){
 const r=w*.5,u=h-r*ratio,t=tile(k)
 const a=art(k)
 let p=(s,v)=>[[x+r*s,y+v,z],[0,0,1],mix(t[0],t[2],.5+s*.5),mix(t[1],t[3],v/h)]
 grid(a,6,7,(s,t)=>p(s*2-1,t*u))
 grid(a,24,4,(s,t)=>{
    let A=PI*(1-s)
    return p(cos(A),u+r*sin(A)*ratio*t)
 })
 for(let d of [-1,1])box(mat,x+d*r,y+u*.5,z-.009,edge*2,u,.033,'K')
 box(mat,x,y,z-.007,w+.034,edge*2.34,.043,'K')
 scroll(mat,t=>[x+cos(PI*t)*r,y+u+sin(PI*t)*r*ratio,z],edge,31,6,true)
}

import {vault as mesh} from './bellRopes.mjs'
const plaster='towerMilk',shadow='towerBore'
const top=7.018,rise=2.461,corner=top-rise
// Intersecting barrels with softly rounded arrises. The bell pulls
// are the outlines from IMG 0509, traced on an assumed curved surface.
// There is one complete rim per contour at both levels of detail.
function intrados(x,z){
 const a=(x/Y)**2,b=(z/Z)**2
 const blend=(a+b-sqrt((a-b)**2+.0024*(1-a)*(1-b)))/2
 const t=sqrt(max(0,1-blend))
 const hollow=.018*sin(x*4.815+sin(z*4.107))+.0065*sin(z*9.84+1.451*x)+.012*cos(6.929*z+2.498*x)
 return corner+rise*t+hollow
}
function roof(){
 const [p,tris,holes]=mesh
 function point(x,z){
    const h=.002
    const f=(a,b)=>intrados(clamp(a,X,Y),clamp(b,N,Z))
    const n=unit([f(x+h,z)-f(x-h,z),-2*h,f(x,z+h)-f(x,z-h)])
    return [[x,f(x,z),z],n,x,z]
 }
 let v=[]
 for(let i=0;i<p.length;i+=2)v.push(point(p[i]*.0001,p[i+1]*.0001))
 indexedSurface(plaster,v,tris,tris)
 for(let cut of holes){
    let ps=cut.map(i=>v[i][0]),avg=mul(ps.reduce(plus),1/ps.length)
    let height=rand(.186,.335)
    let layer=(q,d,j=.016)=>ps.map(u=>plus(interp(u,avg,q),[0,d+rand(-j,j),0]))
    let line=ps
    // The crumbled lip is paler than the interior. The opening tapers
    // up to a dark stop within the thick diaphragm of the belfry.
    for(let [next,mat] of [[layer(.139,.014,.0094),m],[layer(.225,.041,.013),H],[layer(.231,height,.017),shadow]]){
       keepGrid(1,1,()=>{
          for(let i=0;i<line.length;i++){
             let j=(i+1)%line.length
             // The image contour is clockwise after the x reflection.
             quad(mat,line[i],next[i],next[j],line[j],.149)
          }
       })
       line=next
    }
    const q=plus(avg,[0,height+.022,0])
    for(let i=0;i<line.length;i++){
       let j=(i+1)%line.length
       tri('pitch',q,line[j],line[i])
    }
 }
 // The photographs show a thin connection going sideways to the
 // wall and a heavier length below the anchor, slightly off plumb.
 const a=[.587,intrados(.587,.163)-.061,.163],b=[1.512,1.397,3.233]
 rod(iron,a,[a[0],a[1]+.121,a[2]],.018)
 sphere(iron,...a,.037,10,7)
 scroll(iron,t=>[mix(a[0],2.759,t),mix(a[1],6.153,t)-.122*sin(PI*t),.163+.159*t],.0061,14,5,true)
 const P=t=>[mix(a[0],b[0],t)+.017*sin(PI*t),mix(a[1],b[1],t)-.089*sin(PI*t),mix(a[2],b[2],t)]
 scroll(bistre,P,.0092,21,7,true)
 for(let j=0;j<2;j++)scroll(V,t=>{
    let [x,y,z]=P(t),u=PI*(j+108*t)
    return [x+.0078*cos(u),y+.00336*sin(u),z+.00689*sin(u)]
 },.0042,282,4,true)
 rod(iron,b,[b[0],1.384,3.46],.014)
 box(steel,b[0],1.408,3.377,.096,.156,.125,'F')
 for(let j=0;j<3;j++){
    scroll(bistre,t=>[b[0]+.052*cos(tau*t),1.392+.045*j+.055*sin(tau*t),2.946+j*.052],.012,15,5,true)
 }
}


// Harvey I, room 31, and Vincent and Abel, fig 93, O. The chapel
// crosses the common grid at 2 degrees 10 minutes. Retain both returns
// at the south end. The splayed light appears east of the door to N.
function entrance(){
 group(0,0,Z,PI,()=>{
    const x=.703,r=.592,h=1.846,q=-.151
    // The passage turns by a few centimetres in its last course.
    archWall(plaster,x,-.04,-.459,4.281,7.433,.918,r,h+.04,q,24,'TB')
    block(plaster,-2.981,-1.394,0,7.324,-.622,0,'TB')
    // A shallow recess over the blocked southern window.
    // Replace the visible face at the window with a deep reveal.
    let s=-1.463
    group(s,0,.119,0,()=>{
       windowArch(0,1.037,0,.883,1.59,{m:null,glass:'chGlass',nx:7,q:-.308,gridMat:'chRail'})
       frame(m,0,1.025,.01,.459,1.301,.094,.172,-.308)
       box(m,0,1.016,.061,1.21,.109,.328)
       for(let side of [-1,1])box(plaster,side*.572,.476,.004,.118,.968,.118)
    })
    frieze(x,h,.024,r,.173,.154,q,13,m,1.018)
    for(let i of [-1,1]){
        let u=x+i*(r+.082)
        stones(u-.074,u+.074,.013,h-.098,.047,.402,.329,{gain:1.065,wear:.006})
        box(m,u,h-.045,.012,.222,.093,.187)
        box(m,u,.107,.051,.204,.204,.102)
    }
    block('baptEarth',x-.649,x+.649,-.097,-.004,-1.114,.055,'B')
    skin(()=>flags(x-.594,x+.593,-1.061,.012,.004,.637,.397,()=>grey))
    box('angelTread',x,-.018,-1.046,1.242,.068,.229,'B')
 })
}
// Harvey's plate 101 shows two openings, one appreciably narrower,
// with the face of the stair in deep shadow. No continuous passage to
// the stairs is assumed. The screen of paintings hides the lower joint.
function blindStair(){
 group(X,0,-.107,PI/2,()=>{
    for(let i of [-1,1])block(plaster,i<0?-3.717:.539,i<0?-.539:3.637,-.026,7.313,-.588,0,'TB')
    const r=.499,h=1.649,q=-.187
    archWall(plaster,0,-.01,-.139,1.08,2.497,.278,r,h+.01,q,19,'TB')
    frame(m,0,0,.006,r,h,.106,.056,q)
    block(m,-.524,.522,.005,2.214,-.444,-.143,'KT')
    stones(-.496,.496,.089,1.628,-.119,.523,.259,{gain:.754,spread:.092})
    block(plaster,-.539,.539,2.478,2.698,-.623,0,'TB')
    for(let [w,y,t,T,n] of [[.322,2.684,3.809,5.202,5],[.173,5.197,5.972,7.265,1]]){
       for(let i of [-1,1])block(plaster,i<0?-.545:w*.5,i<0?-w*.5:.545,y,t,-.641,0,'TB')
       block(plaster,-.54,.54,t,T,-.621,0,'TB')
       block(shadow,-w*.526,w*.526,y,t,-.641,-.481)
       block(m,-w*.547,w*.547,y-.021,y+.028,-.456,.023,'B')
       for(let j=0;j<n;j++){
          let k=y+.111+.152*j
          box(H,0,k-.064,-.337,w+.026,.115,.226)
          rod(iron,[-w*.531,k,-.078],[w*.534,k-.004,-.079],.016,7)
       }
    }
    // A fine line crosses the lower opening just above its lintel.
    scroll(iron,t=>[mix(-3.591,3.394,t),4.019-t*.103-.081*sin(t*PI),.046],.0065,23,5,true)
    panel('chEbony',0,1.149,.063,2.692,1.972)
    for(let i of [-1,1]){
       box(D,0,1.173+i*.986,.091,2.751,.059,.072)
       box(D,i*1.328,1.173,.033,.042,2,.086)
       box(gilt,i*1.28,1.166,.04,.015,1.92,.046)
       box(iron,i*.411,1.199,.049,.031,1.939,.045)
    }
 })
}
function apse(){
 // Three successively smaller spans. The final straight run is short
 // of the older plan to clear the measured oblique wall in the court.
 eastConch(0,5.168,1.266,3.578,.174,.173,1.233,plaster,plaster)
 group(Y,0,0,-PI/2,()=>{
    archWall(plaster,0,.008,-.476,6.936,5.353,.963,2.125,3.162,-.153,33,'TB')
    archWall(plaster,0,.005,-1.692,4.631,5.296,1.512,1.655,3.199,-.063,29,'TB')
    archWall(plaster,0,.016,-2.425,3.706,5.133,.151,1.266,3.528,-.023,26,'TB')
    block(grey,-2.21,2.21,-.014,.17,-2.488,.299,'B')
    block(plaster,-3.492,3.492,5.341,7.599,-.219,0,'TB')
    const r=1.581
    // Above the carved screen a plaster arch stands forward of
    // the small high window. Conjectural glazing behind the cross.
    windowArch(-.412,6.472,.018,1.449,.436,{m:m,glass:paint,nx:4,trim:.071,q:-.342,gridMat:'chRail'})
    archWall(plaster,0,4.41,.033,6.896,3.123,.114,r,.631,.174,32,'TB')
    frame(m,0,4.381,.084,r,.667,.14,.157,.176,30)
    block(plaster,-1.609,1.611,4.991,6.656,-.128,-.089,'TB')
    box(plaster,-.249,5.439,.079,3.349,1.947,.176,'B')
    box(m,.047,4.459,.113,3.349,.077,.182,'B')
    for(let i of [-1,1]){
       box(m,i*2.17,2.381,-.118,.134,4.481,.089,'TB')
       box(m,i*2.219,3.224,-.092,.242,.157,.279,'B')
    }
    box('chIvory',0,.841,-1.512,1.206,1.369,.85,'B')
    box('chPearl',0,1.516,-1.506,1.281,.089,.962,'B')
    panel('chWine',0,.985,-1.077,.807,1.042)
    box(B,0,1.126,-1.069,.027,.531,.012)
    box(B,0,1.202,-1.069,.32,.029,.012)
    for(let i of [-1,1])cyl(E,i*.524,1.559,-1.273,.043,.329,10)
    lamp(0,2.443,-1.192,1.024,.466,[1,.752,.491])
 })
}
function floorSpace(){
 block('baptEarth',X-.174,Y+.262,-.106,-.008,N-.116,Z+.021,'B')
 skin(()=>{
   let rad=.138
   for(let r of [0,1,2]){
      let w=r===1?.061:rad,u=[0,.138,.199][r]
      for(let j=0;j<4;j++)group(0,0,0,PI*j/2,()=>{
         let a=(j%2?Z:Y)-u,b=(j%2?Y:Z)-u
         flags(-a,a-w,b-w,b,.003,.467,.27,()=>r===1?dark:grey)
      })
   }
   flags(X+.337,Y-.337,N+.337,Z-.337,.003,.465,.572,()=>pick(['baptPaving','baptFloor','baptFloor','baptFloor','baptAntique']),.00186,.079)
 })
}


export function martyrs(){
 roof()
 entrance()
 apse()
 blindStair()
 block(plaster,X-.316,Y+.341,-.072,7.493,N-.42,N,'TB')
 floorSpace()
 tag('furnish',()=>{
    lesserScenes()
    furniture()
    votive(.767,.003,-1.036,1.056,2)
    oldChandelier(-.348,3.319,1.321,7.062,true)
    lamp(-1.479,2.984,-1.086,2.651,.633,[1,.891,.758])
    lamp(1.158,2.409,.411,2.561,.613,[1,.827,.667])
    lamp(1.784,5.696,.024,3.978,.902,[1,.956,.904])
    lamp(-.369,2.306,2.113,1.437,.541,[1,.779,.625])
 })
}
function furniture(){
 cases()
 stalls(2.021,.008,N+.527,0,2,.475,1.239,0)
 stalls(.713,.008,N+.532,0,3,.468,1.173,0)
 bench(X+.274,0,2.378,PI/2,1.832,.479,.859,.357)
 bench(-1.976,0,Z-.253,PI,1.156,.472,.862,.331)
 group(X+.123,0,-.107,PI/2,()=>{
    painting('story',0,1.138,0,1.06,1.44,'chPulpit',.052)
    for(let i of [-1,1]){
       painting('velvet',.919*i,1.383,.013,.571,.977,'chBuff',.035)
       painting('saint',.92*i,1.403,.046,.232,.333,gilt,.017)
    }
 })
}


// Marble block and two portable chests seen end to end in w2-02.
// Local +z is the long side with both plates. Placement in the north
// corner and scale estimated from the photograph. Each lid is curved
// around its own axis with an independent hoop and pair of clasps.
function casket(x,y,z,near=false){
 group(x,y,z,near?.009:-.006,()=>{
   const w=near?.413:.394,d=.221,h=.302,rise=.183,base=.073
   const U=tile('inlay'),F=tile('foot'),C=tile('lid'),M=art()
   box(iron,0,base+h*.5,0,w*2,h,2*d)
   const cover=(a,v,t=0)=>[a,base+h+sin(v)*(rise+t),cos(v)*(d+t)]
   for(let i of [-1,1]){
      group(i*(w-.021),0,0,PI*i/2,()=>{
         for(let j of [-1,1]){
            group((d-.017)*j,.001,0,0,()=>{
               box(W,0,.041,0,.037,.082,.041)
               panel(M,0,.033,.0216,.035,.065,.091,F)
               for(let k of [-1,1])group(k*.0194,.032,0,PI*k/2,()=>panel(M,0,0,0,.042,.062,.091,F))
            })
         }
         let Y=base+h
         const rect=(s,t)=>[mix(U[0],U[2],s),mix(U[1],U[3],t)]
         grid(M,2,1,(s,t)=>{
            let a=s
            return [[(s-.5)*(d*2-.022),base+.011+t*(h-.038),.022],[0,0,1],...rect(a,t)]
         })
         grid(M,24,3,(s,t)=>{
            let a=(1-s)*PI
            return [[d*cos(a),Y+rise*sin(a)*t,.024],[0,0,1],...rect(.5+.5*cos(a),.111+.886*t*sin(a))]
         })
         box(iron,0,Y-.019,.022,d*2+.016,.029,.024)
         for(let j of [-1,1]){
            box(iron,(d-.004)*j,base+h*.5,.022,.014,h,.018)
            rod(bronze,[.008*j,Y+.009,.028],[d*.938*j,Y+.039,.028],.005,5)
            for(let k=0;k<4;k++){
               let a=PI*(.061+.114*k)
               rod(gilt,[.022*j,Y,.028],[.221*j*cos(a),Y+rise*sin(a),.026],.005,5)
            }
         }
         box(iron,0,base+.004,.023,2*d+.011,.017,.018)
         for(let j=0;j<2;j++)scroll(j?S:iron,t=>[cos(PI*t)*(d-.01*j),Y+sin(PI*t)*(rise-.01*j),.026],j?.004:.011,19,6)
      })
      group(0,0,i*d,i<0?PI:0,()=>{
          for(let j=0;j<4;j++)panel(M,(j-1.5)*w*.501,base+h*.483,.0018,w*.5,h-.029,.166,U)
          box(iron,0,base+.006,.004,2*w,.017,.012)
          box(iron,0,base+h-.017,.003,2*w,.028,.01)
          for(let j of [-1,1])box(gilt,j*(w-.011),base+h*.5,.008,.021,h,.017)
          if(i>0){
             let q=base+.136
             box(bronze,0,q,.011,w*1.586,.159,.018)
             portrait(near?'front':'rear',0,q,.021,w*1.542,.147)
             for(let j of [-1,1])for(let k of [-1,1])sphere(gilt,j*w*.714,q+.06*k,.025,.0062,6,4)
             box(A,0,base+h-.054,.023,.026,.098,.024)
             rose(0,base+h-.062,.029,.027,A,B,6)
             sphere(E,0,base+h-.023,.035,.011,7,4)
          }
      })
   }
   for(let j=0;j<2;j++)grid(M,5,21,(u,v)=>{
       let t=PI*v,a=cover(mix(-w,0,u)+j*w,t)
       return [a,unit([0,d*sin(t),rise*cos(t)]),mix(C[0],C[2],u),mix(C[1],C[3],v)]
   })
   for(let s of [-1,1]){
      let T=tile('band')
      grid(M,8,3,(u,t)=>{
          let v=s===1?t*.294:PI-t*.294
          return [cover(mix(-w,w,u),v,.003),unit([0,d*sin(v),rise*cos(v)]),mix(T[0],T[2],u),mix(T[1],T[3],t)]
      },s===-1)
      scroll(iron,t=>cover((w-.006)*s,t*PI),.012,21,6)
      grid(M,2,27,(u,v)=>[cover((w-.039+u*.022)*s,v*PI,.004),[0,sin(PI*v),cos(PI*v)],mix(F[0],F[2],u),mix(F[1],F[3],v)],s===-1)
      let q=s===1?.273:PI-.273
      for(let i of [-1,1])rod(gilt,cover(-w,q+i*.035,.006),cover(w,q+i*.035,.006),.0045,5)
   }
   let y=base+h+rise
   box(gilt,0,y+.053,0,.014,.109,.012)
   box(gilt,0,y+.074,0,.063,.014,.012)
   for(let [x,h] of [[0,.108],[-.031,.074],[.031,.074]])ellipsoid(E,x,y+h,0,.01,.01,.008,7,4)
   group(0,y-.007,0,0,()=>cast(gilt,[[0,.033],[.016,.021],[.023,.013]],9))
 })
}


function candle(x,y,z,gold=true){
 let metal=gold?'chRim':'jamesSilver'
 group(x,y,z,0,()=>{
    for(let s of [-1,1])for(let k of [-1,1])ellipsoid(metal,s*.052,.019,k*.032,.015,.023,.017,6,4)
    box(metal,0,.036,0,.141,.013,.087)
    cast(metal,[[.035,.053],[.051,.056],[.063,.032],[.069,.018],[.082,.014],[.093,.033],[.107,.031],[.113,.018],[.138,.012],[.167,.011],[.18,.021],[.185,.023],[.194,.013],[.281,.016],[.29,.027],[.298,.027],[.306,.016],[.338,.014],[.356,.023],[.375,.037],[.382,.048],[.385,.052],[.392,.014],[.423,.015],[.423,0]],13,false,.036)
    if(gold){
       rod('chPearl',[0,.402,0],[.012,.569,.002],.011,9,.008,true)
       rod(iron,[.012,.569,.002],[.013,.579,0],.0015,4)
    }
 })
}
function cases(){
 group(X+1.253,0,N+.568,0,()=>{
   const plinth=1.013,marble='baptAntique',rim='angelTread'
   // Intersect the projected corner and the plaque on two different
   // planes. Moving the nose of the plinth changes their parallax.
   const centre=-.069
   box(marble,centre,.458,.105,2.279,.921,1.161,'BT')
   for(let [w,h,t,d,m] of [[2.313,.055,.034,1.207,rim],[2.325,.017,.899,1.221,rim],[2.35,.018,.913,1.231,grey],[2.324,.019,.928,1.209,marble],[2.343,.018,.943,1.219,dark],[2.365,.014,.952,1.238,rim],[2.369,.055,.985,1.248,marble]]){
      box(m,centre,t,.105,w,h,d,'B')
   }
   group(1.071,.684,.104,PI/2,()=>{
       box(iron,0,0,.01,.509,.433,.023)
       portrait('plate',0,0,.022,.496,.424)
       for(let j of [-1,1])for(let k of [-1,1])sphere(gilt,j*.191,k*.16,.023,.01,7,5)
   })
   for(let j=0;j<4;j++)group(centre,plinth+.001,.105,PI*j/2,()=>{
       const n=j%2?2:4,d=j%2?1.16:.6,w=j%2?.482:.581
       for(let k=0;k<n;k++){
          let x=(k-n*.5)*w
          quad(art(),[x,0,d],[x+w,0,d],[x+w,0,d-.066],[x,0,d-.066],.297,tile('rim'))
       }
   })
   casket(-.468,plinth,.045)
   casket(.369,plinth,.042,true)
   candle(-.036,plinth,.372,true)
   candle(-.931,plinth,-.224,false)
   candle(.873,plinth,-.234,false)
   porcelain(-1.043,plinth,.116,.453)
   porcelain(.973,plinth,.166,.601)
   painting('velvet',.945,plinth+.302,-.466,.313,.51,gilt,.019)
   painting('velvet',-1.018,plinth+.261,-.468,.311,.477,gilt,.021)
   rounded('passion',.057,plinth+.014,-.389,1.522,.877,1.014,.019,D)
   scroll(gilt,t=>[.057+cos(PI*t)*.738,plinth+.115+sin(PI*t)*.752,-.375],.0071,31,5,true)
   painting('frieze',0,plinth+1.203,-.508,1.774,.311,D,.012,false)
   for(let s of [-1,1]){
      rod(iron,[s*.584,plinth+1.365,-.503],[s*.56,plinth+1.473,-.54],.005,4)
   }
   group(-1.18,plinth+.875,-.048,PI/2,()=>painting('saint',0,0,0,.319,.415,D,.031,false))
   lamp(.42,plinth+1.116,.831,1.694,.394,[1,.89,.794])
 })
}


// The lowest strip of IMG 0508 preserves only the upper parts of
// eight scenes. Place those fragments on eight independent panels
// and tone the lower register with its own shaded wood.
function lesserScenes(){
 group(2.676,.165,0,-PI/2,()=>{
   let k=.004904,y=i=>.004601*(636-i),x=i=>k*(i-574)
   for(let i=0;i<8;i++){
      let a=574+(i+.5)*87.49,h=.004601*(57-i*2.1)
      portrait('scene'+i,x(a),y(-158)-h*.5,.129,.353,h)
      for(let side of [-1,1])box(A,x(a)+.179*side,y(-101),.133,.007,.537,.013)
      box(B,x(a),y(-158)-h,.13,.365,.009,.009)
   }
   for(let a of [63,272,455,641,848]){
      let u=x(a)
      group(u,y(196),a===272?-.081:.256,0,()=>{
         let silver='jamesSilver'
         rod(iron,[.026,.969,-.108],[0,.181,0],.0034,5)
         box(steel,.025,.953,-.062,.02,.044,.139)
         cast(silver,[[0,.011],[.03,.016],[.042,.043],[.054,.059],[.095,.088],[.105,.072],[.137,.07],[.164,.079],[.172,.081],[.181,.076]],13,false,.051,8)
         cyl('chWine',0,.161,0,.067,.029,12)
         for(let j=0;j<3;j++)group(0,0,0,tau*j/3,()=>{
            sphere(E,0,.105,.072,.017,7,4)
            rod(steel,[0,.101,.079],[0,.456,0],.0026,4)
         })
         rod(E,[0,.011,0],[0,-.052,0],.008,6)
         sphere(silver,0,-.044,0,.015,7,4)
      })
   }
 })
}


function porcelain(x,y,z,h){
 group(x,y,z,0,()=>{
    const porcelain='chPearl'
    const P=(Y,r)=>[h*Y,h*r]
    cast(porcelain,[P(0,.094),P(.012,.097),P(.04,.09),P(.097,.053),P(.311,.039),P(.376,.052),P(.444,.087),P(.464,.082),P(.471,.072)],16,false,.019,9)
    for(let a of [.035,.109,.239,.433,.467])cyl('chGlint',0,a*h,0,(a>.4?.083:a>.092?.048:.092)*h,.0058,14,'')
    rose(0,h*.177,h*.036,.031,'chIvory',W,8)
    for(let i=0;i<7;i++){
       let angle=i*2.427, r=i===0?0:h*(i>4?.245:.133), u=cos(angle)*r,v=sin(angle)*r
       let Y=h*(i>4?.97:.791)+rand(-.061,.037)
       rod('chGreen',[0,h*.433,0],[u,Y,v],.004,5)
       let m=i>4?'twilightPink':'chIvory'
       ellipsoid(m,u,Y,v,.035,.028,.034,9,6)
       for(let j=0;j<9;j++){
          let a=tau*j/9+.593
          group(u,Y,v,a,()=>{
             ellipsoid(m,0,.007+sin(5*a)*.007,.03,.019,.019,.023,6,4)
             ellipsoid(m,0,.027,.015,.014,.011,.013,6,4)
          })
       }
    }
 })
}

