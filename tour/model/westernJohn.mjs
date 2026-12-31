import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp,withSeed,keepGrid,skin} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
import {churchXZ,chapelUV,bapt,james,forty,gateV,gateU,wellU,wellV,jamesDoor,fortyDoor,divergence,wingYaw,intoForty} from './westernFrame.mjs'
import {stoneFace,dressed,bonds,stones,frieze,ashlar} from './westernStone.mjs'
import {fabric} from './courtKit.mjs'

import {sample,cast,scroll} from './greekLights.mjs'
const pale='chIvory',rail='chRail',steel='chSteel',dark='chIron',gate='chGreyDoor',oak='chOak',bronze='chBronze',glint='chGlint',clay='chPulpit'
const m='chYork',f='chLime',depth='chClose',flag='baptFloor',grey='baptAntique',joint='baptEarth',stone='baptCurb'
const lo=bapt.y
export const madonna=10.489
export const wallIcon=[madonna,2.324,40.174]
const base=13.293
// One paving slab, face slightly out of level. Keep the black surround
// clear of the square in the middle. The four red corner stones are
// larger than their neighbours in w0-16.
export function slab(mat,a,b,c,d,y,p=.00225,g=.126){
 let u=a+p,v=b-p,w=c+p,x=d-p
 if(v-u<.003||x-w<.003)return
 let Y=y+rand(-.0018,.002)
 let ka=rand(-.0015,.0015),kb=rand(-.0015,.0015)
 let S=[[u,Y+kb,x],[v,Y+ka+kb,x],[v,Y+ka,w],[u,Y,w]]
 let P=S.map(([x,h,z],i)=>[x+(i===0||i===3?-p:p),y-.0059,z+(i<2?p:-p)])
 uv(rand(0,1),rand(0,1),()=>tint(rand(1-g,1+g),()=>{
   quad(mat,...S,.289)
   for(let i=0;i<4;i++){
     let j=(i+1)%4
     quad(mat,S[j],S[i],P[i],P[j],1)
   }
 }))
}
export function flags(a,b,c,d,y,w=.503,h=.494,get=()=>flag,p=.0021,g=.109){
 const n=max(1,Math.round((b-a)/w)),k=max(1,Math.round((d-c)/h))
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    let u=t=>mix(a,b,(i+t)/n),v=t=>mix(c,d,(j+t)/k)
    slab(get(i,j,u(.5),v(.5)),u(0),u(1),v(0),v(1),y,p,g)
 }
}
function pavement(){
 block(joint,1.914,13.689,-.12,lo-.006,30.882,40.344,'B')
 let a=wellU,b=wellV,t=.212,w=5*t
 tag('shell',()=>skin(()=>{
    for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
       let x=a+t*i,z=b+t*j,I=abs(i+.5),J=abs(j+.5)
       if(I>2.5&&J>2.5){
          if(I===4.5&&J===4.5){
             x+=i<0?0:-t;z+=j<0?0:-t
             slab('baptRust',x,x+2*t,z,z+2*t,lo,.002,.085)
          }
          continue
       }
       const mat=max(I,J)>=3.5?'baptDark':grey
       slab(mat,x,x+t,z,z+t,lo,.0019,.173)
    }
    const paving=()=>pick(['baptPaving','baptPaving','baptPaving',flag,'baptPaving','honeyflag','baptPaving','baptPaving',flag])
    for(let [l,r,u,v] of [[1.987,a-w,31.022,40.26],[a-w,8.364,31.017,b-w],[a-w,8.364,b+w,40.259],[a+w,8.364,b-w,b+w]]){
       flags(l,r,u,v,lo,.227,.236,paving,.0027,.083)
    }
    block('baptCurb',8.353,8.514,-.041,lo+.022,30.908,40.221,'B')
    for(let j=0;j<14;j++){
       let z=31.035+j*.662
       slab('baptAntique',8.352,8.513,z,z+.661,lo+.031,.003,.166)
    }
    block('baptEarth',8.469,13.38,.041,lo+.003,31.029,40.252,'B')
    flags(8.514,13.332,31.032,40.248,lo+.009,.489,.482,(i,j)=>j===2&&i===1?'baptAntique':pick([flag,flag,flag,'honeyflag',flag]),.00194,.096)
 }))
}
// A painted iron door set in a rectangular stone reveal. The joinery is
// turned inwards here so that the visitor passes the real opening.
function courtDoor(){
 let r=.602
 group(gateU,lo,gateV,PI/2,()=>{
    const L=1.048,W=1.156
    for(let s of [-1,1]){
       block(f,s<0?-L:r,s<0?-r:L,-.159,3.331,-1.532,-.116,'TBK')
       let x=s*(r+.121)
       box('dressing',x,1.152,-.093,.246,2.344,.303,'BK')
       for(let i=0;i<7;i++){
          let mat=pick([f,'dressing','dressing','chipping'])
          let b=2.303*i/7
          tint(rand(.786,1.082),()=>box(mat,x,b+.164,.055,.242,.324,rand(.042,.062),'K'))
       }
       box('grout',s*.634,1.119,-.114,.1,2.245,.139,'BK')
       box('chIron',s*.558,1.116,-.161,.068,2.236,.036)
       group(s*.552,0,-.174,-s*PI/2+s*.066,()=>{
           let x=-s*.278
           box(gate,x,1.096,0,.555,2.167,.049)
           for(let i of [-1,1]){
              for(let j of [1,-1])box('chGreyDoor',x+i*.263,1.091,j*.032,.027,2.165,.021)
           }
           for(let y of [.081,.763,1.424,2.146])box('chGreyDoor',x,y,.024,.535,.044,.053)
           for(let y of [.311,1.144,1.962])cyl('chIron',-s*.033,y,0,.021,.164,9)
           for(let j of [-1,1]){
             box('chIron',x-s*.201,1.082,.033*j,.037,.193,.017)
             rod('chBronze',[x-s*.206,1.145,.051*j],[x-s*.092,1.145,.071*j],.013,7,.014,true)
           }
       })
    }
    box('chGreyDoor',0,2.218,-.132,W,.067,.094)
    block(f,-1.038,.978,2.247,3.419,-1.38,-.102,'KT')
    box('dressing',0,2.388,-.041,1.606,.266,.196,'K')
    box('chipping',0,2.507,.053,1.707,.078,.181)
    box('grout',0,2.614,.029,1.658,.156,.157)
    box('dressing',0,2.576,.057,1.751,.069,.198)
    const P=(x,y)=>[x,y,.072]
    // Coursed lunette over the straight lintel.
    tympanum('dressing',0,2.703,.069,.662,-.301)
    frieze(0,2.704,.093,.624,.247,.165,-.304,9,'dressing',.889)
    for(let i of [-1,1])rod('chClose',P(i*.048,2.703),P(i*.061,3.073),.006,4)
    castLight(0,3.471,.144)
    box('chLime',-.946,1.974,.17,.31,.384,.056)
    // Coping, threshold and deep sides of the narrow passage.
    block('baptCurb',-.724,.724,-.147,-.011,-1.579,.199,'B')
    for(let i=0;i<3;i++)for(let k of [-1,1])slab('baptFloor',k<0?-.684:0,k<0?0:.684,-1.559+i*.338,-1.223+i*.338,0,.003,.083)
    for(let i=0;i<4;i++)box('baptAntique',0,-.023,-.199*i+.146,1.184,.044,.197,'B')
    box('wellLip',0,-.027,.191,1.248,.038,.115,'B')
    box('baptCurb',0,-.066,.266,1.32,.079,.181,'B')
    box('chYork',0,2.384,-1.316,1.448,.213,.648,'T')
 })
}
function castLight(x,y,z){
 group(x,y,z,0,()=>{
   rod(dark,[0,0,-.122],[0,0,.04],.044,8)
   cyl(dark,0,-.062,.064,.046,.088,10)
   tube('chGreyDoor',0,-.087,.064,.087,.036,.047,15,'B')
   ellipsoid('glassCream',0,-.119,.064,.031,.055,.031,9,4)
 })
}

// A grille can be seen behind the north stalls. The central section
// of this partition is open, giving access to St John and both side rooms.
function north(){
 block(m,3.654,8.292,-.007,3.524,30.747,31.034,'TB')
 block(m,9.565,13.496,-.007,3.524,30.743,31.036,'TB')
 archWall(m,fortyDoor,lo,30.998,1.613,3.579,.212,.592,1.827,-.143,18,'TB')
 stones(3.964,8.286,.117,3.479,31.092,.637,.411)
 stones(9.547,13.269,.089,3.557,31.096,.712,.412)
 stones(8.12,9.674,2.579,3.48,31.161,.443,.344)
 frieze(fortyDoor,lo+1.827,31.173,.593,.218,.229,-.142,15)
 for(let s of [-1,1]){
   box(f,fortyDoor+s*.676,.991,31.112,.182,1.898,.128)
   box(f,fortyDoor+s*.687,1.89,31.163,.239,.105,.164)
 }
 windowArch(11.045,1.254,31.144,1.083,1.506,{m:'chLime',glass:'chGlass',nx:7,trim:.114,gridMat:'chRail',q:-.318})
 frieze(11.045,2.43,31.251,.544,.176,.138,-.319,15)
 box(pale,11.046,1.29,31.242,1.346,.076,.136)
 // Long and short returns of the white metal partition
 tag('furnish',()=>{
    for(let [a,b] of [[9.571,13.131]]){
       let n=ceil((b-a)/.182),z=32.634
       for(let j=0;j<=n;j++){
          let x=mix(a,b,j/n),w=(j===0||j===n||j===Math.round(n/2))?.042:.017
          let h=2.426-((x-a)/(b-a))*.105
          box(rail,x,lo+h*.5,z,w,h,w)
          if(j%2===0)sphere('chIvory',x,lo+h+.035,z,w*.568,6,3)
          if(j===0||j===n){
             box(pale,x,lo+.111,z,.098,.219,.105)
             cyl(rail,x,lo+2.322,z,.026,.636,8)
             sphere(pale,x,lo+2.969,z,.034,8,4)
          }
       }
       for(let y of [.258,1.503,2.49])rod(rail,[a,y,z],[b,y-(y>2?.112:0),z],y>2?.02:.014,6)
       box('wellStone',11.324,.78,32.661,3.491,1.371,.162,'B')
       box('wellVein',11.331,1.466,32.664,3.574,.065,.236)
       box('chIvory',11.33,1.501,32.664,3.571,.035,.242)
    }
    let x=10.155,z=32.615
    box(rail,x,2.886,z,.022,1.042,.022)
    rod(rail,[9.571,2.552,z],[x,3.095,z],.012,6)
    box(rail,x+.491,3.086,z,.994,.025,.024)
    let pts=[[10.06,3.418,32.441],[10.431,3.065,32.429],[10.699,3.064,32.459],[11.083,3.064,32.511],[12.673,3.075,32.522],[13.04,3.002,32.544]]
    coil(rail,pts,.013,5)
 })
 // Internal sill above the entrance, the last projection on the north side.
 block(dressed,12.704,13.645,2.302,2.438,31.099,32.897,'R')
 block(m,13.18,13.746,2.326,3.321,30.675,32.917,'RT')
 block(joint,13.146,13.715,.077,3.068,32.598,33.511,'BT')
 block(m,13.148,13.733,.072,3.276,31.021,31.324,'BT')
 block(m,13.165,13.483,.047,3.447,32.728,34.092,'BT')
 for(let i=0;i<5;i++){
    let x=12.862+i*.207
    box('chGreyDoor',x,2.299+(x-13.731)*.049,31.961,.051,.038,1.846)
 }
}
function scrollBar(x,y,z,s,r=.09,mat=rail,dir=1){
 let point=(t)=>[x+s*r*(.5+t*.953*cos(PI*2.27*t-.79)),y+dir*r*(.398+t*1.101*sin(PI*2.27*t-.79)),z]
 scroll(mat,point,.009,16,5)
 sphere(mat,...point(0),.014,7,3)
}
// A pair of glazed doors into a side sacristy. The glazing, narrow
// wrought scrolls and opaque lower panels are made separately.
export function sacristy(w=1.922){
 let r=w*.5,top=2.042,p=-.356
 let high=u=>top+sqrt(max(0,(r*r-u*u)*(1+2*p)))
 frame(rail,0,.103,.057,r,top-.103,.062,.113,p)
 for(let i of [-1,1]){
    let mid=.52*r*i
    box(rail,mid,1.138,.03,.081,2.102,.084)
    for(let j of [0,1]){
       let u=(j?.785:.261)*r*i
       box('chGreyDoor',u,.644,.022,.439,1.063,.057)
       for(let y of [.149,1.124])box(rail,u,y,.032,.429,.073,.082)
       for(let k of [-1,1])box('chRail',u+.193*k,.622,.061,.027,.985,.03)
       if(j){
          for(let y of [1.41,1.732,2.017]){
             box(rail,u,y,.026,.421,.039,.048)
          }
       }else{
          for(let q of [1.191,1.541,1.91,2.218])box(rail,u,q,.01,.454,.019,.017)
          for(let k of [-1,1]){
             for(let y of [1.225,1.586,1.954,2.265]){
                let l=.091
                scrollBar(u-.071*k,y+.037,.044,k,l*.89)
                scrollBar(u-.057*k,y+.257,.044,-k,l*.723,rail,-1)
                rod(rail,[u-.157*k,y+.026,.042],[u+.152*k,y+.304,.042],.008,5)
             }
          }
       }
       box(rail,u,(high(u)+1.153)/2,.03,.023,high(u)-1.153,.041)
    }
 }
 for(let u of [0,-.524*r,.524*r,-r,r])box(rail,u,(high(u)+.123)*.5,.074,.066,high(u)-.107,.054)
 for(let u of [-.063,.066]){
    rod('chSteel',[u,.947,.162],[u,1.217,.162],.013,7)
    for(let y of [.947,1.217])rod('chSteel',[u,y,.093],[u,y,.169],.013,7)
 }
}
// West atlas uses 1200 units on a side.
export function photograph(a,b,c,d){return [a/1200,1-d/1200,c/1200,1-b/1200]}
function south(){
 let a=12.051,b=7.046,V=bapt.s,Y=3.424
 // In the south wall, two different reveals. Small passage to St
 // James farther west. This is the principal circulation opening.
 for(let [x,r,s,q] of [[a,.972,2.034,-.332],[b,.743,1.728,.133]]){
   group(x,0,V,PI,()=>{
     archWall(m,0,.005,-.134,r*2+.379,Y,.34,r,s,q,22,'BT')
     frieze(0,s,.064,r,.201,.147,q,17,'chLime',1.083)
     if(x===a){
        windowArch(0,lo,-.129,r*2,s-lo+archRise(r,q),{m:null,glass:'chGlass',nx:0,q})
        tag('furnish',()=>sacristy(r*2-.043))
     }else{
        frame(f,0,lo,.016,r+.011,s-lo,.137,.147,q,19)
        for(let i of [-1,1]){
           box('wellShade',i*.829,lo+.097,.021,.222,.201,.216)
           box('chLime',i*.804,s-.033,.072,.234,.09,.144)
        }
     }
     stones(-r-.181,r+.181,s+archRise(r+.154,q),Y,.065,.533,.377,{back:true,spread:.117})
   })
 }
 for(let [u,x] of [[3.742,b-.745],[b+.745,a-.974],[a+.974,13.458]]){
    block(m,u,x,0,Y,40.197,40.584,'BT')
    group(0,0,V,PI,()=>stones(-x,-u,lo,Y,.049,.618,.414))
 }
 group(0,0,V-.068,PI,()=>{
    tag('furnish',()=>{
       let x=-madonna
       box('chPulpit',x,2.342,.031,.704,.994,.03)
       panel('westIcons',x,2.342,.048,.704,.996,.193,photograph(636,11,875,355))
       box('chIron',x,3.069,.033,.041,.064,.102)
       scroll(dark,t=>[x+.106*t,3.064+.055*sin(t*3.13),.045+.227*t],.012,14,6)
       group(x+.022,2.946,.254,0,()=>{
          ring(0,.002,0,.03,3,()=>rod('chBronze',[0,0,.015],[0,.159,-.003],.0024,4))
          cast(bronze,[[-.039,.003],[-.031,.036],[-.011,.064],[0,.043],[.025,.051]],14)
          tube('glassRuby',0,.002,0,.037,.049,.046,12,'T')
          sphere('glassCream',0,.05,0,.011,7,4)
       })
       box('chPulpit',-12.067,2.947,.028,.288,.382,.062)
       panel('westIcons',-12.067,2.947,.066,.273,.367,.179,photograph(638,373,762,552))
       // Modern display turned off in the reference.
       box(dark,-11.378,3.257,.11,.111,.196,.172)
       box('chGlass',-11.378,3.257,.207,1.083,.622,.061)
       box('night',-11.378,3.257,.217,1.024,.564,.05)
       box('chGlass',-11.378,3.257,.236,1.021,.56,.013)
    })
 })
 block(m,3.732,8.424,3.392,3.715,40.146,40.581,'T')
 block(m,8.26,13.368,3.412,5.386,39.887,40.557,'T')
 block(m,8.312,13.616,-.079,3.37,40.528,40.688,'T')
}


function west(){
 let H=3.685
 // Recess in the west wall, close to the 1.72 opening shown on
 // Vincent & Abel's plan. The head and continuation are estimates.
 group(3.976,0,wellV,PI/2,()=>{
    archWall(m,0,.086,-.578,9.499,H,1.181,.867,2.527,.054,18,'B')
    frieze(0,2.613,.061,.866,.185,.124,.054,15)
    for(let i of [-1,1]){
       stones(i<0?-4.651:.871,i<0?-.871:4.612,.082,H+.064,.046,.598,.401)
       stones(i<0?-1.117:.871,i<0?-.871:1.117,.079,2.588,.081,.286,.349,{spread:.081})
    }
    stones(-.895,.893,3.511,3.704,.032,.527,.193,{wear:.008})
    block(m,-2.492,2.492,-.064,3.705,-2.178,-1.941,'BT')
    block(m,-2.647,-.942,.072,3.884,-1.963,-.884)
    block(m,.954,2.638,.071,3.887,-1.966,-.896)
    archWall(m,0,.063,-1.489,2.359,3.733,1.006,.951,2.479,.134,18,'BT')
    windowArch(0,.109,-1.904,1.421,2.472,{m:'chLime',trim:.154,glass:'chClose',nx:0,q:.121})
    for(let i of [-1,1]){
       let x=.354*i
       box('chEbony',x,1.001,-1.865,.684,1.8,.046)
       for(let j=0;j<5;j++){
          let a=x+.134*(j-2)
          box('chBuff',a,1.013,-1.831,.129,1.81,.046)
       }
       for(let y of [.257,1.665]){
          box('chIron',x,y,-1.799,.62,.053,.025)
          for(let j=0;j<4;j++)sphere('bolt',x+(j-1.5)*.158,y,-1.777,.017,6,4)
       }
       rod('chIron',[.06*i,1.029,-1.827],[.06*i,1.053,-1.741],.018,5)
    }
    for(let i=0;i<2;i++)box('baptCurb',0,.114+i*.106,-1.712-.191*i,1.927,.169,.597,'B')
 })
 block('chLime',3.642,4.03,3.68,4.009,31.051,40.289,'TB')
}
// The west partition separates the north passage from the tall hall.
// Subtract both openings of the passage from the surrounding masonry.
export function baptistery(){
 pavement()
 north()
 south()
 west()
 courtDoor()
}

