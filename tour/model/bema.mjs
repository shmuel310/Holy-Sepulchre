import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {vigil,projectArt,seasonedFrame} from './ornament.mjs'
// Western arcade on the line of the four small columns of Harvey I.
// In the local frame the Rotunda is forward, north is left.
// Heights estimated by the ratio of capital to jamb spacing in 18511-Jerusalem.
const step=2.203,X=13.975,Y=.676,Z=-.046
function jamb(x,y=0){
 group(x,y,0,0,()=>{
   box('breccia',0,.078,0,.494,.156,.494)
   box('honey',0,.183,0,.457,.068,.461)
   profile('peach',0,0,0,[[.204,.224],[.247,.218],[.262,.185],[.313,.141],[.347,.147],[.377,.141],[.398,.184],[.449,.189],[.51,.227],[.603,.246],[.741,.251],[.796,.234],[.856,.193],[.921,.147],[.951,.176],[.973,.121]],16)
   box('honey',0,1.027,0,.271,.113,.289)
   box('peach',0,2.576,0,.225,3.031,.267)
   box('pearl',0,3.024,0,.241,.045,.281)
   for(const [h,w,d,m] of [[4.116,.265,.066,'peach'],[4.17,.311,.048,'breccia'],[4.213,.33,.059,'honey'],[4.276,.396,.08,'peach'],[4.333,.449,.04,'honey'],[4.399,.487,.112,'peach']]){
     box(m,0,h,0,w,d,w*.84)
   }
 })
}
// Fine flat ribbons in the gates. Their curled centres, iron roundels and
// baguettes are separate open mesh so the procession can be seen behind.
function flourish(m,x,y,z,l,h,f=1,g=1,r=.0061){
 const point=(u,k)=>{
  let a=u*PI*2.079
  let R=.48-.343*u
  return [x+f*l*(.47-(R+k*r/l)*cos(a)),y+g*h*(.42+(R+k*r/h)*sin(a)),z]
 }
 for(let i=0;i<10;i++){
   let t=i/10,d=t+.1
   quad(m,point(t,1),point(d,1),point(d,-1),point(t,-1))
 }
}
export function grille(w,h,n,curves=true){
 const m='polished'
 let dx=w/n
 box('antique',0,h-.021,0,w+.025,.044,.096)
 box('gilt',0,h-.047,0,w+.018,.014,.084)
 box(m,0,.028,0,w+.013,.055,.06)
 for(let j=0;j<=n;j++){
    let x=(j-n*.5)*dx
    box(m,x,h*.5,0,.013,h,.018)
    if(j%6===0||j==n)box('gilt',x,h*.5,0,.042,h,.048)
    if(j===n)continue
    x+=dx*.5
    for(let i=0;i<2;i++){
      let k=h*.404,y=i*k+h*.096
      for(let f of [-1,1]){
       let a=x+dx*.392*f
       const o=.0072*f
       quad(m,[x+o,y+k*.5,.009],[x-o,y+k*.5,.009],[a-o,y+k,.009],[a+o,y+k,.009])
       quad(m,[a+o,y,.009],[a-o,y,.009],[x-o,y+k*.5,.009],[x+o,y+k*.5,.009])
       if(curves){
         flourish('gilt',a,y+k*.88,.006,.073,.096,-f,1,.0052)
         flourish('gilt',a,y+k*.085,.007,.069,.096,-f,-1,.005)
       }
      }
      if(curves)ellipsoid('gold',x,y+k*.5,.007,.017,.024,.016,5,3)
    }
    if(curves)for(let f of [-1,1])flourish('gilt',x,f<0?h-.036:.037,.014,.061,.088,f,-f,.0047)
 }
 for(let z of [.121,.5,.879])box('bronzeplate',0,h*z,0,w,.009,.024)
}
function stall(f){
 // A crimson grate, three recessed panels and a stone sill on each side.
 const m='honey'
 group(2.293*f,0,.971,0,()=>{
   const w=2.394,d=1.144
   block('peach',-w/2,w/2,-.451,1.839,-d+.141,0)
   block('peach',-1.074,1.074,-.032,1.828,-d-.17,-d+.174)
   for(let [y,z,b,p] of [[1.783,-.57,.114,1.434],[1.878,-.571,.103,1.606],[1.964,-.568,.069,1.652]]){
     box(m,0,y,z,w+p-1.331,b,p)
   }
   for(let j=-1;j<=1;j++){
      let x=(.772*j-.006)*f
      for(let i=0;i<2;i++){
        let y=.138+.998*i
        box('honey',x,y,.012,.775,1.009,.037,'K')
        tint(.886,()=>box(m,x,y,.031,.611,.738,.015,'K'))
        for(let a of [-1,1]){
          box(m,x+.334*a,y,.052,.041,.797,.039)
          box(m,x,y+.383*a,.046,.654,.031,.029)
        }
      }
   }
   // Bronze screens with red linings
   group(-.576*f,0,.123,0,()=>{
     box('velvet',0,.644,-.041,1.083,2.193,.048)
     for(let i=0;i<11;i++)box('ruby',-.494+i*.099,.69,-.012,.045,1.984,.037)
     group(0,-.382,.036,0,()=>grille(1.078,2.068,9))
     for(let s of [-1,1])box('bronze',s*.541,.638,0,.04,2.089,.101)
   })
   // The gilded galleries have short returns above the central opening.
   group(0,1.984,.183,0,()=>grille(w+.152,1.124,20))
   for(let s of [-1,1])group(s*(w+.152)/2,1.985,-.577,s*PI/2,()=>grille(1.513,1.124,11))
   group(0,1.988,-1.335,PI,()=>grille(w+.161,1.125,20,false))
   box('honey',-f*1.214,.65,-.401,.094,2.179,.954)
   for(let y of [.172,1.123]){
    box('peach',-f*1.264,y,-.388,.023,.771,.686)
    for(let i of [-1,1])box('honey',-f*1.276,y+.369*i,-.398,.051,.058,.837)
   }
   // Benches tucked under the outer halves of the balconies.
   for(const [u,z,w,a] of [[.557,.307,1.156,-.434],[.165,-1.592,1.423,0]]){
     group(u*f,a,z,z>0?0:PI,()=>{
       for(let s of [-1,1]){
         box('walnut',s*(w/2-.064),.198,.028,.078,.406,.339)
         box('wood',s*(w/2-.064),.194,.196,.079,.395,.031)
       }
       box('walnut',0,.376,0,w,.087,.456)
       box('wood',0,.428,-.019,w-.019,.033,.448)
       box('walnut',0,.646,-.208,w,.465,.034)
     })
   }
   // Inclined service ladders on the choir side of the gallery.
   for(let i of [-1,1]){
     let u=.909*f+i*.262
     rod('wood',[u,.006,-2.595],[u,2.211,-1.474],.029,5)
     rod('walnut',[u,2.21,-1.474],[u,2.207,-1.312],.026,5)
   }
   for(let j=0;j<8;j++)box('wood',.921*f,.139+j*.271,-2.526+j*.137,.533,.033,.123)
 })
}

function suspended(){
 // A rail of swung censers, pale glass oil lamps and polychrome cups.
 // Dark drops above polished brass have a very different scale from
 // the lights hanging inside each arch.
 const height=6.957
 box('iron',0,height,2.622,7.379,.093,.133)
 for(let f of [-1,1])box('ferric',3.51*f,height,2.622,.126,.231,.274)
 box('polished',0,height+.063,2.588,7.359,.035,.083)
 for(let i=-7;i<=7;i++){
   let x=.438*i-.015,y=3.25+.596*cos(x*1.06)+.195*sin(i*.793),r=.121
   group(x,y,2.641,0,()=>{
    let metal=i%2===0?'gilt':'brass'
    if(i%2===0){
     let c=i===0?'lacquer':i%4===0?'smalt':'bottle'
     ellipsoid(c,0,.1,0,.083,.097,.08,13,6)
     profile(metal,0,0,0,[[-.452,.023],[-.388,.045],[-.336,.039],[-.291,.066],[-.256,.077],[-.23,.106],[-.171,.086],[-.121,.124],[-.066,.107],[-.034,.074],[.029,.079],[.059,.08],[.085,.098]],12)
     grid(metal,48,9,(s,t)=>{
       let a=t*tau*.5,b=s*tau,r=sin(a)*(.192+.006*cos(16*b))
       const P=b-.247*sin(b*16)
       return [[r*sin(b),-.117+.122*cos(a),r*cos(b)],unit([.619*sin(P)*sin(a),cos(a),.619*cos(P)*sin(a)]),s,t]
     },true)
     for(let [h,u] of [[-.254,.087],[-.399,.065],[-.359,.052],[.139,.103],[-.03,.137],[.012,.094],[-.224,.116]])cyl('polished',0,h,0,u,.02,14)
     ring(0,.01,0,.115,3,()=>rod('brass',[0,-.063,0],[0,.598,-.115],.006,4))
     let q=height-y
     rod('iron',[0,.565,0],[0,q,0],.007,5)
     profile('gilt',0,.598,0,[[-.142,.034],[-.052,.053],[0,.109],[.033,.096],[.094,.032],[.115,.058],[.157,.025]],12)
     ellipsoid('ferric',0,.967,0,.083,.114,.083,9,5)
     cyl('brass',0,1.077,0,.03,.044,8)
     for(let j=0;j<5;j++)cyl('polished',0,.8+j*.279,0,.015,.051,6)
    }else{
     vigil(0,.224,0,height-y-.224,.117,metal,'bottle',false)
     profile('opaline',0,-.21,0,[[-.268,.04],[-.259,.108],[-.221,.119],[-.135,.104],[-.076,.112],[-.048,.103],[-.036,.061],[.018,.081],[.06,.023]],13)
     for(let m of [-.468,-.361,-.264])cyl('alabaster',0,m,0,m<-.41?.111:.113,.009,13)
     ellipsoid('ferric',0,1.097,0,.075,.1,.075,9,5)
     box('bronze',0,.499,0,.077,.079,.102)
    }
   })
 }
 for(let j=-1;j<=1;j++){
   let h=j?4.033:3.956
   group(j*step,h,.058,0,()=>{
     rod('bronze',[0,-.154,0],[0,1.456,0],.015,6)
     profile('polished',0,0,0,[[-.311,.023],[-.271,.06],[-.244,.042],[-.162,.104],[-.134,.056],[-.063,.119],[.018,.102],[.067,.078],[.11,.111],[.131,.084],[.146,.055],[.281,.034],[.342,.079],[.368,.037]],13)
     ring(0,0,0,.262,12,(i)=>{
       rod('polished',[0,-.068,-.193],[0,.004,0],.012,5)
       profile('polished',0,0,0,[[-.035,.012],[.014,.045],[.035,.033],[.068,.024],[.082,.027]],7)
       cyl('linen',0,.072,0,.016,.114,6)
       if(i%2===0)ellipsoid('oil',0,.184,0,.007,.017,.007,5,3)
     })
   })
 }
 for(let i of [-2,0,2]){
   let a=i*.283,y=2.841+.016*i
   rod('iron',[a,y,.949],[a,5.736,.949],.008,4)
   rod('iron',[a,5.736,.949],[a,5.811,.112],.012,5)
   profile('gilt',a,y,.949,[[-.043,.034],[.137,.053],[.17,.024]],9)
   ellipsoid('opal',a,y-.116,.949,.075,.143,.077,13,7)
   lamp(a,y-.244,.951,1.373,.742,[1,.78,.476],.564)
 }
}
function screen(){
 // The rear colonnade at +0.68 m, with its dentils, inscription and
 // balustrade. The cornices overlap at the cusps but clear the arches.
 const top=6.377
 for(let i of [-1.5,-.5,.5,1.5])jamb(i*step)
 for(let j=-1;j<=1;j++){
    let x=j*step
    archWall('breccia',x,4.428,0,step+.004,top-4.428,.366,.883,.022,0,32,'LR')
    const r=.881
    for(let f of [-1,1])group(x,4.448,f*.182,f<0?PI:0,()=>{
      archBand('peach',0,0,.016,r,.267,.062,.001,34,.087,.913,'K')
      for(let i=1;i<=7;i++){
        let a=(i-.5)/7
        let u=max(.097,a-.07),v=min(.901,a+.07)
        if(u>v)continue
        tint(rand(.943,1.106),()=>archBand('honey',0,0,.053,1.136,.073,.051,0,9,u,v,'K'))
      }
      // Ovolo, fillet and relieving arch above each opening
      for(let [u,v,z,b,m] of [[1.094,.097,.065,.018,'breccia'],[1.221,.141,.078,.028,'peach'],[1.297,.186,.049,.047,'honey'],[1.349,.201,.028,.019,'rosa']]){
        grid(m,27,8,(s,t)=>{
          let a=mix(v,1-v,s)*PI,c=cos(a),h=sin(a),l=cos(t*tau),k=sin(t*tau)
          return [[(u+l*b)*c,(u+l*b)*h,z+k*b],[l*c,l*h,k],a*u,t*b*tau]
        })
      }
    })
 }
 box('bronze',0,4.468,0,6.413,.08,.092)
 for(let f of [-1,1]){
  box('peach',f*3.492,3.203,0,.389,6.386,.42)
  group(0,0,0,f===1?0:PI,()=>{
   for(let n=-9;n<=9;n++){
     box('peach',n*.361,6.401,.257,.206,.316,.233)
     box('honey',n*.361,6.452,.278,.205,.108,.26)
   }
   box('honey',0,6.627,.259,7.091,.221,.371)
   // The lettering faces from the centre back down the axis of the nave.
   if(f<0)projectArt('choirwest',0,6.632,.451,6.858,.195,[[322,115],[979,115],[979,133],[322,134]],1.18)
  })
 }
 for(let [y,h,d,m] of [[6.313,.389,.404,'peach'],[6.781,.103,.974,'honey'],[6.865,.092,.78,'peach'],[6.917,.024,.82,'honey'],[7.455,.098,.724,'peach'],[7.529,.083,.817,'honey']]){
    box(m,0,y,0,7.184,h,d)
 }
 for(let x of [-3.304,-1.112,1.112,3.304])box('peach',x,7.183,0,.245,.519,.456)
 for(let j=-1;j<=1;j++)for(let n=-2;n<=2;n++)baluster('honey',step*j+.349*n,6.91,0,.544,.104,10)
}
// Back of the piers and weathered icons each side of the screen.
function returns(){
 for(let f of [-1,1]){
    group(f*4.648,0,-.596,PI,()=>{
      box('dressed',0,4.681,.03,2.281,10.731,.596)
      for(let j of [1.823,3.431,4.082,5.7,7.657]){
        box('pool',0,j,.333,2.276,.014,.016)
      }
      box('walnut',0,2.785,.348,1.231,1.501,.052)
      if(f>0){
        projectArt('choirwest',0,2.785,.382,1.212,1.467,[[153,429],[260,429],[268,563],[163,563]],2.2)
      }else{
        projectArt('choirbishop',0,2.785,.382,1.212,1.467,[[74,191],[936,187],[944,1347],[82,1345]],1.011)
      }
      seasonedFrame(0,2.785,.394,1.217,1.479,'bronze',.013)
    })
 }
}
function pavement(){
 // The paving seen behind the candle stands rises to the wood screen.
 // Five runs of small black lozenges lead into the central stair.
 block('dressed',-3.692,3.692,-.653,-.462,-.102,4.375,'B')
 box('pool',0,-.47,2.134,6.938,.049,4.388,'B')
 for(let j=-8;j<=8;j++)for(let k=-4;k<=4;k++){
   let x=j*.403,z=k*.426+2.163
   if(abs(z-2.163)>1.724)continue
   tint(rand(.89,1.074),()=>{
    grid('charcoal',2,2,(s,t)=>[[x+.199*(s-t),-.437,z+.204*(1-s-t)],UP,x+s*.418,z+t*.417])
    grid('travertino',2,2,(s,t)=>[[x+.202+.199*(s-t),-.438,z+.213+.204*(1-s-t)],UP,x+s*.542,z+t*.565])
   })
 }
 for(let j of [-1,1]){
    box('ivory',3.331*j,-.451,2.233,.181,.034,4.196)
    box('charcoal',3.196*j,-.449,2.233,.09,.033,4.218)
 }
 for(let j=0;j<=2;j++){
    const y=mix(-.307,.005,j*.5)
    block(j===0?'ivory':'fossil',-.908,.908,-.561,y,-.376,1.371-j*.412,'B')
    box('ligature',0,y-.022,1.361-j*.412,1.876,.048,.121)
 }
 block('ivory',-3.69,3.69,-.66,0,-1.241,-.054,'B')
 for(let j=-4;j<5;j++){
   box('honey',.82*j,-.443,4.199,.819,.051,.32,'B')
   box('obsidian',.82*j,-.459,4.016,.819,.041,.094,'B')
 }
}
export function bema(){
 group(X,Y,Z,-PI/2,()=>{
    screen();returns();pavement()
    tag('furnish',()=>{
      for(let f of [-1,1])stall(f)
      suspended()
    })
 })
}

