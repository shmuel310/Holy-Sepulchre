import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {keepGrid} from './geom.mjs'
import {sheet,section,cat,bead} from './shrineKit.mjs'

// Turned, chased and fluted metalwork in the Edicule. Local Y=0
// through the widest part of a bowl. Measurements are in metres.
// Swaging and filigree are inferred from the family of each lamp,
// not recovered relief. The names describe appearance, not ownership.
const ag='vigilSilver',au='vigilFiligree',dark='vigilOxide',gold='whitegold'
export const finish={ag,au,dark,gold}
const curve=(q,x)=>{for(let j=1;j<q.length;j++){
 const [a,b]=q[j-1],[c,d]=q[j]
 if(x<=c)return mix(b,d,clamp((x-a)/(c-a)))
}return q.at(-1)[1]}
// Joined lathe with flat shoulders. At close range even small scallops
// catch reflections, while movement preserves the main silhouette.
export function raised(m,r,seq,count=26,ribs=0,bulge=0,taper=0){
 const D=seq.length-1
 const pt=(s,t)=>{
  let [y,d]=section(seq,t),a=tau*s
  if(ribs){
    let b=pow(.5+.5*cos(ribs*a+taper*t),1.9)
    d+=bulge*b*sin(PI*t)
  }
  return [r*d*sin(a),r*y,r*d*cos(a)]
 }
 keepGrid(min(8,count),max(3,ceil(D*.48)),()=>sheet(m,count,D,pt,false,([x,y,z],s)=>[s*tau*r,y],.19/count,.093/D))
}
export function torus(m,d,y,wire,n=22){
 bead(m,t=>[d*sin(tau*t),y,d*cos(tau*t)],wire,n,5,1,[0,1,0])
}
export function ballDrops(m,r,p,k,w,off=0){
 const [y,d]=p
 ring(0,r*y,0,r*d,k,()=>ellipsoid(m,0,0,0,r*w,r*w*1.084,r*w*.85,6,4),off)
}
export function linkChain(m,a,b,w=.0022,smooth=false){
 // Fine bright edge on alternating links. The continuous strand
 // remains in the reduced version, where the eyelets are sub-pixel.
 const n=unit(minus(b,a)),u=unit(crossP(n,abs(n[2])<.78?[0,0,1]:[1,0,0])),v=crossP(n,u)
 const h=hypot(...minus(b,a))
 keepGrid(4,1,()=>rod(m,a,b,w*.881,5))
 if(smooth||h<.023)return
 const len=clamp(Math.round(h/.026),1,28)
 for(let j=0;j<len;j++){
   const p=interp(a,b,(j+.5)/len)
   const d=j%2?u:v,f=j%2?v:u
   // Small hollow links. Front and back faces are visible.
   grid(m,8,1,(s,t)=>{
     let k=tau*s,x=sin(k),y=cos(k)
     const q=plus(mul(d,x*(w*(1.9+1.04*t))),mul(n,y*(.513*h/len+(t-.5)*w)))
     return [plus(p,q),unit(plus(mul(f,.548),mul(unit(q),t-.5))),x*w,y*w]
   })
 }
}
export function relief(m,r,k,seq,y0,y1,motif,offset=0){
 // Unwrap the chasing over the changes of curvature on a bowl.
 // Angle is measured from the centre of each repeat.
 ring(0,0,0,0,k,(j,a)=>{
   const point=(u,t,h=0)=>{
    let y=mix(y0,y1,t),d=curve(seq,y)+h,b=PI*u/k
    return [r*d*sin(b),r*y,r*d*cos(b)]
   }
   motif(point,j)
 },offset)
}
export function cup(r,m,glass,foot,height,style=0,n=10){
 const rim=style===0?.589:style===1?.632:.702,base=rim*.827
 const b=foot,h=height
 group(0,b*r,0,0,()=>{
   const ringEdge=t=>mix(base,rim,t)
   const scallop=(s,t)=>h*t+(.044-.03*cos(s*tau*n))*t**7
   keepGrid(10,3,()=>sheet(glass,n*5,6,(s,t)=>{
      let a=tau*s,d=ringEdge(t)+(.5+.5*sin(a*n))*.023*sin(t*PI)
      return [r*d*sin(a),r*scallop(s,t),r*d*cos(a)]
   },false,([x,y],s,t)=>[s*tau*r,t*.2]))
   torus(m,base*r,-.042*r,.039*r,24)
   torus(style===0?m:'amber',rim*r,h*r,.026*r,30)
   keepGrid(10,1,()=>disk('amber',0,h*r-.001,0,r*rim,24,true))
   if(style===1||style===0){
    ring(0,0,0,0,n,(j,a)=>{
      if(style===0){
       for(let k of [.31,.753]){
        let len=j%2||k>.51?.083:.189
        ellipsoid('amber',0,r*k*h,r*ringEdge(k),r*.071,r*len,r*.039,7,5)
       }
      }else{
        let y=j%2?.43:.26
        bead(m,t=>[r*.117*sin(tau*t),r*h*(y+.147*cos(tau*t)),r*(ringEdge(y)+.026)],r*.017,10,4)
      }
    })
   }
   if(style===2)for(let [t,d] of [[.31,.025],[.46,.017],[.683,.019]]){
     torus('glassHoney',ringEdge(t)*r,t*r*h,d*r,28)
   }
   // The light follows the actual cup. The renderer recomputes
   // occlusion against the rim and overhanging mouldings at build time.
   let l=glass==='glassGold',g=glass==='glassLime',p=r*h
   halo(0,p*.842,0,r*(l?2.917:2.197),l?[1,.565,.225]:g?[.761,.96,.231]:[1,.192,.073],l?.417:.236)
   ellipsoid('flame',0,p+.009,0,r*.046,r*.152,r*.048,7,5)
 })
}
// Silver embossed lamps in the row with the white eggs. A shell veil,
// raised ribs, pendant tassel and a turn-back at the three attachment
// points. See photos by Antoine Taveneaux and PikiWiki Israel.
function medallion(r,m,glass){
 const bowl=[[-1.79,.064],[-1.69,.14],[-1.65,.184],[-1.56,.173],[-1.51,.215],
  [-1.41,.205],[-1.361,.341],[-1.303,.367],[-1.23,.341],[-1.13,.414],
  [-.947,.526],[-.843,.732],[-.793,.796],[-.699,.82],[-.613,.842],[-.486,.943],
  [-.197,1],[.152,.98],[.395,.868],[.454,.755],[.524,.752],[.61,.607],
  [.69,.598],[.73,.631],[.775,.624],[.804,.583],[.881,.602],[.938,.679],
  [1.053,.694],[1.121,.764],[1.21,.761],[1.241,.672],[1.306,.665]]
 raised(m,r,bowl,36)
 for(let [t,a,w]of [[-1.59,.172,.031],[-1.32,.36,.031],[-.832,.746,.04],[-.701,.831,.029],[.533,.747,.03],[.78,.62,.029],[1.21,.767,.024]])torus(gold,r*a,r*t,w*r)
 const p=(t,u)=>[r*(.473+.302*t)*sin(u),r*(-1.14+.316*t),r*(.473+.302*t)*cos(u)]
 ring(0,0,0,0,12,()=>bead(ag,t=>p(t,.166*t),t=>r*(.032+.018*sin(t*PI)),7,5))
 relief(ag,r,9,bowl,-.732,.523,(pt,j)=>{
   bead(m,s=>pt(.993,s,.031),r*.048,12,6)
   for(let f of [-1,1]){
    const curve=[[.03,.029],[.554,.189],[.804,.438],[.734,.672],[.384,.744],[.223,.626],[.41,.538],[.536,.594]]
    bead(m,s=>{
       let [u,t]=cat(curve,s)
       return pt(u*f,t,.029)
    },s=>(.051-.031*s)*r,16,5)
    bead(ag,t=>pt(f*.416*sin(t*PI),.602+.393*t,.037),.021*r,7,5)
   }
   ellipsoid(j%3===0?gold:m,...pt(0,.368,.048),.095*r,.148*r,.045*r,7,5)
 })
 ballDrops(m,r,[.604,.639],24,.042)
 ballDrops(ag,r,[-.767,.796],27,.04)
 cup(r,m,glass,1.174,.543,1)
 // Central drop and hammered lower knop.
 linkChain(m,[0,-1.771*r,0],[0,-2.067*r,0],.00145)
 ellipsoid(m,0,-2.154*r,0,.071*r,.128*r,.071*r,8,5)
}
// Red dotted glass and longer pierced metal body.
function fretwork(r,m,glass){
 const rows=[[-2.38,.035],[-2.331,.114],[-2.208,.177],[-2.065,.181],[-1.798,.208],
  [-1.655,.247],[-1.546,.306],[-1.488,.261],[-1.423,.27],[-1.399,.322],
  [-1.327,.332],[-1.279,.281],[-1.121,.309],[-1.072,.38],[-1.026,.407],
  [-.979,.407],[-.933,.348],[-.892,.393],[-.84,.381],[-.785,.554],
  [-.708,.576],[-.682,.664],[-.612,.701],[-.565,.779],[-.471,.807],
  [-.415,.897],[-.238,.997],[.059,1],[.249,.936],[.49,.674],[.589,.419],
  [.668,.409],[.713,.458],[.742,.414],[.92,.416],[.986,.529],[1.052,.569],[1.081,.533]]
 raised(m,r,rows,32)
 for(let [t,q] of [[-1.709,.252],[-1.346,.322],[-1.057,.393],[-.891,.374],[-.438,.873],[.692,.427],[1.033,.552]])torus(gold,r*q,r*t,.021*r)
 relief(m,r,8,rows,-.432,.487,(pt,j)=>{
    let darkFillet=j%2?dark:'deepgold'
    for(let f of [-1,1]){
      const scroll=[[.93,.02],[.755,.201],[.203,.256],[.066,.541],[.37,.679],[.626,.559],[.476,.439],[.359,.488]]
      bead(darkFillet,t=>{
         let [u,v]=cat(scroll,t)
         return pt(u*f,v,.014)
      },.033*r,13,5)
      bead(m,t=>pt(f*(.778-.677*t),.342+.541*t,.023),r*.028,7,4)
    }
    bead(au,t=>pt(.847*sin(t*tau),.526+.378*cos(t*tau),.031),.034*r,20,6)
 })
 ballDrops(m,r,[-1.193,.306],11,.047)
 ballDrops(m,r,[-1.586,.269],10,.044)
 cup(r,m,glass,1.008,.796,0)
 linkChain(m,[0,-2.352*r,0],[0,-2.77*r,0],.0019)
 ellipsoid(gold,0,-2.873*r,0,.069*r,.132*r,.069*r,8,5)
}

// The axial group carries lighter, fluted cups and hanging quatrefoils.
function ribbed(r,m,glass){
 const lower=[[-1.423,.02],[-1.372,.126],[-1.239,.208],[-1.168,.239],[-1.073,.184],
  [-1.041,.201],[-1.015,.277],[-.961,.28],[-.916,.258]]
 const ribs=[[-.918,.262],[-.84,.363],[-.761,.423],[-.638,.469],[-.546,.473],[-.453,.417],[-.413,.37]]
 const base=[[-.42,.376],[-.36,.462],[-.327,.541],[-.266,.553],[-.229,.619],
   [-.197,.694],[-.116,.873],[-.057,.967],[.009,1],[.076,.986],[.098,.924],
   [.112,.935],[.169,.981],[.197,.965],[.251,.986],[.29,.96],[.346,.847],
   [.387,.651],[.444,.505],[.501,.434],[.55,.39],[.572,.46],[.611,.471],
   [.66,.437],[.723,.441]]
 raised(m,r,lower,20)
 raised(m,r,ribs,64,12,.052)
 raised(m,r,base,36)
 ballDrops(m,r,[-1.253,.2],7,.043)
 ballDrops(m,r,[-1.32,.14],6,.038,PI/6)
 ballDrops(au,r,[.098,.953],32,.026)
 ring(0,0,0,0,18,(j,a)=>{
    bead(m,t=>[.017*r*sin(PI*t),r*(-.375+.184*t),r*(.425+.214*t+.042*sin(t*PI))],r*.025,5,4)
    if(j%3!==0)return
    bead(m,t=>[r*.169*sin(t*tau),r*(.176+.1*cos(t*tau)),r*(.977+.013*sin(t*4*PI))],r*.026,12,4)
 })
 cup(r,m,glass,.674,1.016,2,13)
}
function hang(style,r,m,drop){
 const egg=style==='silver'
 const triad=style==='ribbed'
 const y=(triad?.285:style==='fret'?.424:.972)*r
 const d=(triad?1.076:style==='fret'?.931:.882)*r
 const summit=min(drop-.027,egg?.844:triad?.603:.724)
 ring(0,0,0,0,3,()=>{
   // Chain starts through an eye, and ends in a turned pendant.
   const b=triad?.813:style==='fret'?.752:1.364
   bead(m,[[0,y-r*.261,d*.788],[0,y-.058*r,d],[0,y+.134*r,d+.166*r],
     [0,r*b,d+.149*r],[0,r*b+.068*r,d],[0,r*b-.042*r,d-.091*r],[0,r*b-.087*r,d]],r*.037,13,6)
   linkChain(m,[0,r*b,d+.062*r],[0,summit,.011],.00195)
 })
 keepGrid(4,1,()=>profile(m,0,summit,0,[[-.031,.007],[-.024,.019],[-.015,.027],[0,.025],[.01,.015],[.016,.006]],12))
 if(egg&&drop>summit+.18){
   const y=summit+.129
   rod(m,[0,summit,0],[0,y-.023,0],.004,6)
   torus(gold,.021,y-.059,.004,16)
   keepGrid(7,4,()=>ellipsoid('ivoryEgg',0,y,0,.053,.074,.052,17,11))
   linkChain(m,[0,y+.067,0],[0,y+.133,0],.0027)
   rod(m,[0,y+.131,0],[0,drop,0],.0046,5)
 }else rod(m,[0,summit,0],[0,drop,0],.0036,5)
}
export function angelLamps(){
 const assignments=[
   ['silver',-.77,'glassRuby',2.457,.111,ag],
   ['fret',.858,'glassRuby',2.441,.118,'chased'],
   ['ribbed',.021,'glassGold',2.643,.094,ag]]
 for(let [style,z,glass,y,r,m] of assignments){
   const axis=style==='ribbed',egg=style==='silver'
   const a=axis?.517:.39,b=axis?2.119:1.984,susp=axis?4.294:4.196
   // Five lights to a row. Lateral spacing is constrained by two views
   // and the west end of each line is completed by regularity.
   const post=(x,h=susp)=>[x,h,z]
   rod('forged',post(.233),post(2.595),.013,8)
   for(let x of [.233,2.595]){
     rod('forged',post(x),post(x,5.014),.0095,7)
     box('forged',x,susp,z,.084,.045,.077)
   }
   for(let j=0;j<5;j++){
     const X=mix(a,b,j/4),Y=y+.012*cos(j*4.27)+(axis&&j===2?-.066:0)
     const R=r*(1+.021*sin(j*2))
     const g=axis&&j===2?'glassLime':glass
     group(X,Y,z,.131*j,()=>{
       const metal=j===3&&!axis?gold:m
       if(egg)medallion(R,metal,g)
       else if(axis)ribbed(R,metal,g)
       else fretwork(R,metal,g)
       hang(style,R,metal,susp-Y)
       if(axis&&j===2)lamp(0,R*1.762,0,.039,.184,[.937,.953,.4])
       else lamp(0,R*1.797,0,axis?.064:.031,.217,axis?[1,.692,.379]:[1,.411,.202])
     })
   }
 }
}

