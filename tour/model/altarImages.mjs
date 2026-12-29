// Photographs of the tomb show three layers of imagery on the north wall.
// The western and eastern panels are distinct portable works in front of
// the original relief. Alignment and relief research are in inner/latin.py.
import {indexedSurface} from './geom.mjs'
import {reliefParts,reliefSides} from './reliefParts.mjs'
import fs from 'node:fs'
import {PI,tau,sin,cos,abs,pow,sqrt,atan2,hypot,floor,min,max,mix,clamp,keepGrid,withSeed,
 group,tint,uv,grid,box,block,quad,plane,cyl,rod,disk,ellipsoid,ring,plus,mul,unit,crossP,rand} from './geom.mjs'
import {sheet,bead,section,ease,cat,project,course} from './shrineKit.mjs'
import {patera,leafScroll} from './ornament.mjs'
import {heights,mapped,fullUV} from './reliefMap.mjs'
import {imageRail,sideLip,slabDatum} from './tombSection.mjs'
const mirror='damascene',gold='bezel',dark='darkMount',warm='reliefBorder',bronze='chasedbrass'
const y=imageRail
function loop(m,x,y,z,a,b,r,n=23){
 bead(m,t=>[x+a*sin(t*tau),y+b*cos(t*tau),z],r,n,6)
}
function boss(x,h,z,r,gem='cabochon',r1=r){
 ellipsoid(dark,x,h,z,r*1.38,r1*1.36,r*.36,10,5)
 loop(gold,x,h,z+.003,r,r1,.0017,16)
 ellipsoid(gem,x,h,z+.002,r*.899,r1*.923,r*.553,11,7)
}
// Four mitred sides. Edge distances are measured from the outside,
// frontmost point at positive z. Keep the frame fully closed behind.
export function pictureFrame(width,height,profile,m=mirror){
 const W=width*.5,H=height*.5
 const count=profile.length-1
 for(let f of [1,-1]){
   for(let horizontal of [true,false]){
    keepGrid(6,count,()=>sheet(m,19,count,(s,t)=>{
      const [d,z]=section(profile,t)
      const a=horizontal?(2*s-1):f,b=horizontal?f:(2*s-1)
      return [a*(W-d),b*(H-d),z]
    },horizontal?f>0:f<0))
   }
 }
}
function cross(x,h,z,r,m){
 const stroke=(a,b,c,d,thickness=.0018)=>rod(m,[x+a*r,h+b*r,z],[x+c*r,h+d*r,z],thickness,5)
 stroke(-.84,0,.84,0,.002)
 stroke(0,-.84,0,.84,.002)
 for(let f of [-1,1]){
    stroke(-.186,.84*f,.186,.84*f)
    stroke(.84*f,-.186,.84*f,.186)
    for(let g of [-1,1]){
      let a=.396*f,b=.396*g
      stroke(a-.116,b,a+.116,b,.0013)
      stroke(a,b-.116,a,b+.116,.0013)
    }
 }
}
function crest(){
 // Filigree frame with central, lateral and corner settings.
 const w=.605,h=.925,Y=h*.5
 for(let i of [-1,1]){
    const x=i*(w*.5-.031)
    for(let j of [-1,1]){
       let X=x,H=j*(Y-.031)
       patera(warm,X,H,.022,.022,7)
       boss(X,H,.031,.009,i===j?'cabochon':'lapiscross')
       for(let k of [1,2,3]){
          let f=k*.03
          leafScroll(gold,X,H-j*f,.018,.028,.017,(j===1?PI:0)+.436*(k%2?1:-1),.32)
          leafScroll(warm,X-i*f,H,.02,.03,.016,-i*PI*.5+.426*(k%2?1:-1),.36)
       }
    }
    for(let n=0;n<3;n++){
        const vertical=n===0,p=vertical?0:i*(.103+n*.052),Q=vertical?0:(Y-.031)*(n===1?1:-1)
        const map=(a,b,z)=>vertical?[x+a,b,z]:[p+b,Q+a,z]
        for(let f of [1,-1]){
           const k=vertical?.1:.065
           bead(warm,t=>map(.011*sin(2.7*PI*t),k*t*f,.024+.005*t),.0025,18,6)
           for(let j=0;j<4;j++){
             let l=(j+.34)*k*.26
             let [a,b]=map(0,f*l,0)
             leafScroll(mirror,a,b,.024,.028,.012,(vertical?0:PI*.5)+(f===1?0:PI)+.682*(j%2?1:-1),.43)
           }
        }
        const [a,b]=map(0,0,0)
        patera(warm,a,b,.021,vertical?.021:.016,8)
        boss(a,b,.031,vertical?.012:.0081)
    }
 }
 // The raised crest is open between the curled leaves.
 for(let side of [-1,1]){
   // Fine lower scroll joins the tips and the outer shoulder.
   bead(warm,t=>[side*(.29*t),Y+.021+.007*sin(7*PI*t),.016],.006,32,6)
   bead(dark,t=>[side*(.274*t),Y+.019+.062*(1-t**1.48),.011],.0045,26,6)
   const pt=t=>[side*(.291*t),Y+.128*(1-t)**1.29+.013*sin(PI*t),.016+.004*sin(PI*t)]
   bead(warm,pt,.005,29,7)
   for(let i=0;i<4;i++){
     let t=.094+i*.198,a=pt(t)
     let k=.043-.006*i
     const spiral=u=>{
        let r=k*(1-.79*u),q=2.53*PI*u-.44
        return [a[0]+side*(.022+sin(q)*r),a[1]-.038-.007*cos(PI*i)+r*cos(q),.018+.004*sin(q)]
     }
     bead(i%2?gold:mirror,spiral,.0048,27,6)
     let e=spiral(1)
     ellipsoid(gold,...e,.0064,.006,.005,7,4)
     for(let j of [1,-1]){
       const q=pt(t-.013)
       leafScroll(warm,q[0],q[1]-.002,.016,.034-.003*i,.017,side*(j===1?1.21:.51),.5)
     }
   }
   boss(.09*side,Y+.052,.014,.012)
   for(let v=0;v<6;v++)leafScroll(warm,side*.026,Y+.013,.013,.067-.004*v,.019,side*(.015+.228*v),.58)
   for(let i=0;i<8;i++){
      let x=.03*(i+.67)
      leafScroll(mirror,x*side,Y+.006,.019,.032+.003*sin(i),.02,side*1.15,.053)
   }
 }
 patera(mirror,0,Y+.108,.017,.034,13)
 boss(0,Y+.112,.025,.013,'cabochon',.017)
}
const silverFigure=reliefParts(fs.readFileSync(new URL('silverForm.bin',import.meta.url)),(x,y)=>[
 (x/.492*457+283.5-130)/273,1-(436-y/.831*774-110)/371])[0]
// Western leaf with cast rays and repoussé silver. Upper corners of the
// frame and the medallion agree across views. The remaining depth and
// the small gaps behind the candles are interpreted.
export function latinImage(){
 const X=-.574,H=1.672,Z=-.774
 group(X,H,Z,-.013,()=>{
   const m='raisedSilver'
   box('walnut',0,0,-.024,.599,.923,.034)
   box('darkMount',0,0,-.011,.603,.926,.012)
   tint(1.121,()=>mapped(m,177,285,0,0,0,.492,.831,.945))
   const {front,faces,movement}=silverFigure
   tint(1.11,()=>indexedSurface('silverIcon',front,faces,movement))
   reliefSides(silverFigure,warm,.41)
   const profile=[[0,-.037],[0,.024],[.002,.028],[.006,.032],[.011,.03],[.015,.024],[.018,.017],[.025,.016],[.036,.016],[.041,.021],
     [.042,.025],[.045,.027],[.047,.027],[.049,.024],[.053,.017],[.055,.016],[.057,.012],[.059,.012],[.06,-.008]]
   pictureFrame(.605,.925,profile,warm)
   for(let i of [-1,1]){
     for(let [j,r,d] of [[.008,.0024,.031],[.042,.0019,.025],[.056,.00185,.017]]){
       const x=.3025-j,h=.4625-j
       rod(mirror,[-x,i*h,d],[x,i*h,d],r,8)
       rod(mirror,[i*x,-h,d],[i*x,h,d],r,8)
     }
   }
   crest()
   // Small circular dark plaque, set in a mottled rectangular surround.
   const l=-.206
   tint(.67,()=>box('caseRose',.008,l,.024,.098,.047,.003))
   withSeed(17427,()=>{
     for(let i=0;i<61;i++){
        const a=rand(-.042,.042),b=rand(-.019,.019)
        if(hypot(a,b)<.023)continue
        ellipsoid(i%2?'ivoryBand':'bedLip',.008+a,l+b,.026,rand(.0012,.0035),rand(.001,.0036),.0016,5,3)
     }
   })
   for(let f of [-1,1]){
     rod(mirror,[-.044,l+f*.025,.028],[.058,l+f*.025,.028],.0025,7)
     rod(mirror,[.007+f*.051,l-.025,.028],[.007+f*.051,l+.025,.028],.0026,7)
   }
   rod('lapis',[.008,l,.024],[.008,l,.03],.021,23,.021,true)
   for(let i=0;i<3;i++)loop(i%2?dark:warm,.008,l,.031,.009+i*.004,.009+i*.004,.0005,23)
   patera(dark,.008,l,.031,.008,7)
   loop(warm,.008,l,.0301,.022,.022,.0028,28)
 })
}
function latinShelving(){
 group(-.584,y,-.651,0,()=>{
    box('shrinePearl',0,.068,-.158,.581,.159,.068)
    box('ivoryBand',0,-.032,-.071,.595,.064,.189)
    for(let j of [-1,1])rod(warm,[-.305,-.026+.026*j,.026],[.302,-.026+.026*j,.026],.0026,8)
    // Narrow printed inscription and cross at each end of the rail.
    const plate=(id,x,H,Z,W,h)=>{
       keepGrid(6,2,()=>sheet(id,25,5,(s,t)=>[x+W*(s-.5),H+h*(t-.5),Z],false,
           (p,s,t)=>[.006+.988*s,.012+.976*t]))
    }
    plate('altarLatin',0,-.029,.025,.587,.044)
    plate('custody',-.003,.07,-.122,.112,.097)
    for(let f of [-1,1]){
       const a=.166*f
       loop('shrineHoney',a,.067,-.121,.038,.038,.0014,19)
       cross(a,.067,-.12,.038,'shrineHoney')
       for(let k of [1,-1]){
         rod(warm,[a+.065*k,.001,-.12],[a+.065*k,.149,-.12],.0013,5)
         for(let d of [-1,0,1])rod(warm,[a+(.079+.009*d)*k,.0008,-.131],[a+(.079+.009*d)*k,.0008,.019],.00098,5)
       }
    }
 })
}
export function scarlet(){
 // The central mensa. The overhanging textile and its attached braid
 // follow the front edge down to the irregular joint in the marble.
 const X=.004,z=-.612,a=.287
 box('vigilSilver',X,y-.034,z-.112,2*a,.068,.205)
 box('frontalCloth',X,y-.014,z-.05,a*2.01,.029,.108)
 const surface=(s,t)=>{
    let u=2*s-1,belly=1-t,fold=.0094*sin(5*tau*s+.54*t)+.0056*sin(11*tau*s+.6*belly)
    let bottom=slabDatum+.0017+.0028*cos(4.6*u)+.0021*sin(22*s)+.0008*sin(66*s)
    const lean=.071*belly**1.095+.0059*sin(PI*belly)
    const x=X+a*u*(.934+.063*t+.017*cos(4*PI*s)*belly)+.017*belly
    const H=mix(bottom,y-.006,t)
    return [x,H,z+lean+fold*belly+.0032]
 }
 keepGrid(42,13,()=>sheet('scarlet',128,39,surface,false,(p,s,t)=>[.003+.994*s,.005+.99*t]))
 for(let d of [0,1]){
    bead(gold,t=>surface(d,t),.0017,19,6)
    bead('frontalCloth',t=>surface(t,d),.0038,108,7)
    bead(gold,t=>plus(surface(t,d),[0,0,.003]),.0014,93,6)
 }
 // Follow the rolled edge over the silver slab and back under the vessel.
 sheet('frontalCloth',52,9,(s,t)=>{
     const [x,h,k]=surface(s,1)
     const p=section([[h,k],[h+.005,k-.002],[h+.007,k-.011],[h+.007,k-.116]],t)
     return [x,...p]
 })
}
export function altarBase(){
 latinShelving()
 scarlet()
}
