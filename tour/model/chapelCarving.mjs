import fs from 'node:fs'
import {PI,tau,sin,cos,sqrt,abs,max,min,pow,atan2,hypot,mix,clamp,rand,plus,
 group,tint,grid,box,block,panel,rod,cyl,profile,ellipsoid,sphere,lamp,keepGrid,withSeed} from './geom.mjs'
import {course,cat,bead,section,sheet,ease} from './shrineKit.mjs'
import {leafScroll,patera} from './ornament.mjs'
const white='shrineIvory',ash='shrineAsh',dull='shrineSeam',gold='shrineGold'
const red='chapelInlay',pearl='shrinePearl',leaf='shrineEcru',steel='chased'
// Unlike the low doorway at the other end, these are relief studies in
// single projections. Low contrast ridges are lighting cues only.
function detail(name,w,h){
 const a=fs.readFileSync(new URL(name+'.bin',import.meta.url))
 if(a.length!==w*h)throw Error('wrong size for '+name)
 const p=new Int8Array(a.buffer,a.byteOffset,a.length)
 return (x,y)=>{
  let u=clamp(x,0,.99999)*(w-1),v=clamp(y,0,.99999)*(h-1)
  let i=Math.floor(u),j=Math.floor(v),k=i+j*w
  return mix(mix(p[k],p[k+1],u-i),mix(p[k+w],p[k+w+1],u-i),v-j)*.000071
 }
}
const gate=detail('cherubs',217,129),scroll=detail('trumpets',277,137),urn=detail('vineUrn',79,247)
const swell=(x,y,cx,cy,w,h)=>pow(max(0,1-((x-cx)/w)**2-((y-cy)/h)**2),.653)
function leafPanel(f){
 group(f*.442,0,-.221,-f*PI/2,()=>{
   const w=.437,mid=.022*f
   box('walnut',0,1.059,-.019,w+.039,1.894,.052,'B')
   for(let j of [1,-1]){
    const x=j*(w/2-.021)
    box(leaf,x,1.039,.016,.05,1.811,.031)
    rod(dull,[x+j*.02,.139,.033],[x+j*.02,1.963,.033],.0042,5)
    rod(leaf,[x-j*.017,.137,.033],[x-j*.017,1.928,.033],.005,7)
   }
   // The hinge side and the narrow crush rail are different.
   box(leaf,f*.223,1.061,.021,.016,1.865,.039)
   for(let y of [.217,.907,1.286,1.887]){
     box(leaf,0,y,.017,w-.079,y===.217?.116:.063,.034)
     for(let g of [-1,1])rod(leaf,[-.172,y+g*.024,.036],[.172,y+g*.024,.036],.0057,6)
   }
   for(let y of [.591,1.094,1.586]){
    let h=y===.591?.547:y<1.2?.247:.414
    tint(.927,()=>box(leaf,0,y,.015,.366,h+.076,.022,'K'))
    for(let j=0;j<3;j++){
      let z=.023+j*.005,a=.116+j*.014
      const p=h/2+j*.011
      let m=j===0?dull:leaf
      for(let s of [-1,1]){
       rod(m,[a*s,y-p,z],[a*s,y+p,z],.0045+.0017*j,6)
       if(y>1.2&&s===1)continue
       rod(m,[-a,y+p*s,z],[a,y+p*s,z],.0045+.0017*j,6)
      }
      if(y>1.2){
       const pt=t=>[-a*cos(PI*t),y+p+.047*sin(PI*t),z]
       bead(m,pt,.005+.001*j,18,7)
      }
    }
   }
   sheet(leaf,18,2,(s,t)=>{
    let u=2*s-1
    return [u*.224,1.849+.112*t+.038*(1-u*u),.032]
   })
   for(let j of [-1,1])bead(leaf,t=>[(2*t-1)*.213,1.928+.014*j+.039*sin(PI*t),.034],.009,18,7)
   // Hinges and silver drop handle. The short legends in the source
   // description are not legible in the two working images.
   for(let y of [.342,.51,1.205,1.746]){
    cyl('caseIron',f*.224,y,-.011,.014,.086,9)
    box('antique',f*.217,y+.043,.014,.009,.042,.045)
   }
   patera(leaf,mid,1.106,.039,.097,9)
   for(let i=0;i<6;i++){
    let t=i*tau/6
    ellipsoid(steel,mid+.022*cos(t),1.123+.022*sin(t),.058,.012,.012,.006,7,5)
   }
   rod(steel,[mid,1.126,.053],[mid,1.126,.091],.011,10,.014,true)
   bead(steel,t=>[mid+.036*sin(t*tau),1.084+.043*cos(t*tau),.087+.004*cos(t*tau)],.0067,24,8)
   ellipsoid(steel,mid,1.126,.091,.014,.014,.015,9,5)
 })
}
// Temple side of the eastern gate. The lower edge of the photograph is
// masked inside the arch. The photo does not supply the return.
import {innerArch as gateArc} from './measures.mjs'
function relief(){
 const x0=-.56,x1=.562
 const vMax=.979
 const coords=(x,y)=>[(x+.56)/1.122,vMax-(y-1.991)*1.485]
 function height(x,y){
   const [u,v]=coords(x,y),p=abs(x-.014)
   let z=.054+.0041*sin(x*2.4)
   z+=.024*swell(p,y,.189,2.453,.139,.14)+.019*swell(p,y,.16,2.515,.063,.076)
   z+=.024*swell(p,y,.239,2.363,.093,.112)
   z+=.017*swell(p,y,.128,2.385,.082,.098)
   z+=.015*swell(p,y,.237,2.316,.128,.071)
   z+=.02*swell(x,y,.031,2.575,.101,.096)
   z+=.018*swell(p,y,.457,2.312,.097,.462)
   const edge=min(y-gateArc(x),2.647-y,x-x0,x1-x)
   return mix(.055,z+gate(u,v)*1.55,ease(.0,.025,edge))
 }
 const point=(x,y)=>[x,y,height(x,y)]
 const lip=s=>{let x=mix(x0,x1,s);return point(x,gateArc(x))}
 tint(.977,()=>sheet('cherubs',170,98,(s,t)=>{
   let x=mix(x0,x1,s)
   return point(x,mix(gateArc(x),2.647,t))
 },false,([x,y])=>{let [u,v]=coords(x,y);return [u,1-v]}))
 // Continuous vault and visible sloping return up to the inner face.
 sheet(white,170,10,(s,t)=>{
   const [x,y,z]=lip(s)
   return [x,mix(y,2.017,t*t),mix(z,-.248,t)]
 },true)
 sheet(ash,170,5,(s,t)=>{
   const [x]=lip(s)
   return [x,mix(2.017,2.25,t),-.248]
 })
 for(let k of [x0,x1])sheet(white,2,8,(s,t)=>[k,mix(1.991,2.647,t),mix(.055,-.067,s)],k<0)
 for(let j=0;j<3;j++){
   const scale=1+j*.063,r=j===1?.005:.009
   bead(j===1?ash:pearl,s=>{
     let x=mix(-.501,.503,s),y=gateArc(x/scale)+.006+j*.017
     return [x,y,height(x,y)+r*.4]
   },r,65,8)
 }
 for(let f of [-1,1]){
   let x=f*.479
   for(let i=0;i<3;i++)box(i===1?ash:white,x,1.99+i*.014,.032,.105+i*.012,.015,.112,'K')
 }
 box(white,0,2.668,.015,1.146,.047,.117,'K')
 box(ash,0,2.661,.061,1.159,.018,.049,'K')
 rod(white,[-.579,2.681,.091],[.579,2.681,.091],.011,7)
 tint(1.57,()=>panel('eastPanel',0,3.15,.033,1.117,.922,.096,[.01,.012,.984,.972]))
 for(let j of [-1,1]){
  box('bronzeshade',j*.565,3.151,.029,.021,.954,.025)
  box('antique',j*.556,3.15,.038,.008,.933,.027)
  box('wood',0,3.149+j*.465,.026,1.162,.018,.047)
  rod('brass',[-.568,3.15+j*.459,.043],[.568,3.15+j*.459,.043],.0046,6)
 }
}
export function innerGate(){
 group(2.965,0,.023,-PI/2,()=>{
   block(ash,-.768,.768,2.625,3.909,-.251,.018,'BK')
   for(let f of [-1,1]){
     leafPanel(f)
     box('walnut',f*.491,1.06,-.341,.094,1.881,.467,'B')
     box(white,f*.529,1.019,-.054,.062,1.92,.092,'B')
     box(ash,f*.51,2.085,-.091,.064,.31,.14,'B')
   }
   box(white,0,2.152,-.373,1.112,.197,.273,'K')
   block(ash,-.56,.56,2.162,2.645,-.289,-.123,'TK')
   relief()
 })
}

// The trumpet players sit between the returns of the west wall. They
// overlap the shaped grey head by a few millimetres. The continuation
// of the central shaft is conjectural above the photographic coverage.
export function trumpeting(crown){
 const x0=-.621,x1=.635,w=x1-x0
 function raised(s,y){
   const x=mix(x0,x1,s),b=abs(x+.06)
   const t=(y-2.092)/.572
   let d=.006
   d+=.024*swell(b,y,.276,2.48,.108,.126)+.025*swell(b,y,.265,2.547,.048,.064)
   d+=.019*swell(b,y,.394,2.447,.125,.109)
   d+=.018*swell(b,y,.381,2.352,.118,.074)
   d+=.022*swell(b,y,.196,2.353,.204,.056)
   d+=.034*swell(b,y,.001,2.588,.081,.243)
   return [x,y,mix(.004,d+scroll(s,1-t)*1.628,ease(0,.025,min(y-crown(x),2.664-y,x1-x,x-x0)))]
 }
 const coord=(s,t)=>raised(s,mix(crown(mix(x0,x1,s))-.008,2.664,t))
 sheet('trumpets',184,86,coord,false,([x,y],s)=>[s,max(.007,(y-2.092)/.572)])
 block(white,-.672,.599,2.048,3.708,-.103,.001,'BTK')
 panel(white,-.039,3.143,.012,1.23,.964,.151,[-.645,2.668,.584,3.627])
 for(let f of [-1,1]){
   let x=f<0?-.632:.583
   box(ash,x,2.866,.008,.02,1.561,.023,'K')
   block(white,f<0?-.688:.576,f<0?-.622:.638,2.035,3.65,.003,.028,'K')
   // Plaited garland carried over the trumpet players.
   const p=t=>[f*(.096+.398*sin(t*PI*.5))-.06,2.964-.514*t+.035*sin(t*PI*2),.024]
   for(let k=0;k<2;k++){
     bead(k?dull:ash,t=>{
       let [x,y,z]=p(t),a=31.41*t+PI*k
       return [x+f*.011*sin(a),y+.01*sin(a),z+.009*cos(a)]
     },.012,64,7)
   }
   for(let j=0;j<9;j++){
     let [a,h,d]=p((j+.59)/9)
     leafScroll(ash,a,h,d,.074,.034,f*2.319,.236*f)
   }
 }
 // Twisting post onto a short frieze, as seen from below in 2010.
 group(-.061,0,.012,0,()=>{
   const rows=[[2.609,.035],[2.657,.074],[2.991,.074],[3.037,.09],[3.057,.081],[3.071,.097],[3.102,.102]]
   profile(dull,0,0,0,rows,26)
   for(let i of [0,PI])bead(ash,t=>{
    let a=t*tau*1.21+i
    return [.067*sin(a),2.656+.37*t,.073*cos(a)]
   },.017,44,8)
   for(let j=0;j<2;j++){
    let y=3.064+.346*j
    box(ash,.021,y,.02,1.228,.028,.096,'K')
    box(white,.021,y+.017,.016,1.237,.016,.129,'K')
    rod(white,[-.59,y+.034,.081],[.632,y+.034,.081],.009,8)
    if(j===0)box(white,.021,y+.201,.009,1.224,.31,.029,'K')
   }
   // Preserve the spacing of the divisions. Insufficient detail to
   // identify individual marks in the band or over this face.
   for(let j=-3;j<=3;j++){
     group(j*.164+.019,0,.026,0,()=>{
        box(ash,0,3.252,.007,.151,.268,.013,'K')
        for(let f of [-1,1]){
          box(white,.067*f,3.246,.013,.016,.217,.021)
          box(white,0,3.245+f*.099,.014,.13,.014,.021)
        }
        leafScroll(white,0,3.151,.021,.164,.057,-.111,.159)
        for(let f of [-1,1])leafScroll(white,0,3.171,.026,.1,.027,.341*f,.077*f)
     })
   }
   box(white,.023,3.528,.014,1.209,.176,.032,'K')
   for(let i of [-1,1])rod(dull,[-.571,3.528+i*.043,.033],[.634,3.528+i*.043,.033],.003,5)
 })
}
// Tall vase relief repeated over the cut corners. Depth is modelled,
// not measured from stereo. Retain flat returns at the edges.
export function urnRelief(center,width,z=0){
 const point=(s,t)=>{
   let b=.5-abs(s-.5),d=min(b,t,1-t)
   let h=.028*swell(s,t,.5,.544,.274,.263)+.021*swell(s,t,.498,.667,.161,.098)
   h+=.016*swell(s,t,.5,.414,.449,.054)
   h+=.017*swell(b,t,.263,.243,.176,.176)
   return [center+(s-.5)*width,2.043+t*1.368,z+.004+ease(.001,.083,d)*(h+urn(s,1-t)*1.39)]
 }
 tint(1.291,()=>sheet('vineUrn',50,119,point,false,(p,s,t)=>[s,t]))
}

