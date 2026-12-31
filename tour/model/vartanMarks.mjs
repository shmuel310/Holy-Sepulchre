// The face of a drum in wall 4. Approximate chisel profile and letter
// geometry, after the scale bar in Gibson and Taylor, fig. 15. These are
// builders’ marks on a different stone from the painted ship.
import {PI,cos,sin,mix,max,hypot,clamp,group,rod,box,sphere} from './geom.mjs'
import {stonefield,sheet} from './vartanStone.mjs'
const pits=[
 [-.083,-.007,.008,.004,.0033],[-.073,-.009,.004,.0024,.002],
 [.001,.024,.003,.002,.0014],[.034,-.013,.004,.003,.0016],[-.03,.033,.004,.001,.0017],
 [.068,-.036,.008,.002,.0012],[-.023,-.017,.003,.002,.001],[-.067,.051,.006,.0026,.001]
]
const sq=x=>x*x
// V groove along a tapered cut with a slight flare at either end.
function cut(x,y,x0,y0,x1,y1,w=.0036,flare=.002){
 let dx=x1-x0,dy=y1-y0,r=hypot(dx,dy)
 let a=((x-x0)*dx+(y-y0)*dy)/r/r
 let u=clamp(a)
 let d=hypot(x-mix(x0,x1,u),y-mix(y0,y1,u))
 let edge=(u-.5)*2
 return max(0,1-d/(w+flare*edge**6))*clamp(1-Math.abs(a-u)*r/(w*.48))
}
function depth(x,y){
 // Lunate epsilon with the tips of its upper and lower strokes turned up.
 const a=max(.007-x,0),v=y-.001
 const radius=hypot(a/1.382,v)
 let e=max(0,1-Math.abs(radius-.0325)/(.0038+.0012*clamp(1-a*92)))*clamp((.0083-x)*431)
 let d=cut(x,y,-.038,.0029,.006,0)
 let u=max(e,d,cut(x,y,.0334,-.024,.0315,.028),cut(x,y,.0491,-.023,.0511,.027),cut(x,y,.065,-.024,.0684,.0285))
 let f=max(cut(x,y,.078,-.026,.129,-.101,.00142,.0001),cut(x,y,.052,-.078,.123,-.042,.0017,0))
 let q=max(.0047*u,.00137*f)
 for(const [p,v,r,w,d]of pits)q+=d*max(0,1-sq((x-p)/r)-sq((y-v)/w))
 return q
}
export function markedDrum(x,y,z,r){
 group(x,y,z,0,()=>{
   const m='varMeleke',h=.009
   rod('varField',[0,0,-.265],[0,0,-.016],r,68,r-.006,true)
   // Rectangular patch enclosed by four sectors. Each pair shares the
   // knots at the boundary, avoiding a lip in the face of the stone.
   function F(x,y){
     const dz=stonefield(x*1.914,y*1.984,.884,7)
     return [x,y,h+.0023*dz+.00016*stonefield(x*8.136,y*7.367,.413,8)-depth(x,y)]
   }
   const G=(s,t)=>[mix(-.103,.147,s),mix(-.116,.091,t)]
   const uv=([x,y,z])=>[3.19*(x+.114*z)+.113,3.19*(y+.042*z)+.711]
   sheet(m,298,238,(s,t)=>F(...G(s,t)),uv,false,32,25)
   const rim=a=>[[-.103,-.116],[.147,-.116],[.147,.091],[-.103,.091]][a%4]
   for(let k=0;k<4;k++){
     let [a,b]=rim(k),[c,d]=rim(k+1)
     const C=(s,t)=>{
       const X=mix(a,c,s),Y=mix(b,d,s)
       let f=hypot(X,Y)
       const q=X/f,v=Y/f
       let [x,y,z]=F(mix(X,q*r,t),mix(Y,v*r,t))
       return [x,y,z-.029*clamp((t-.77)/.23)**2]
     }
     sheet(m,k%2?119:149,19,C,uv,true,17,3)
   }
 })
}
// A chip-carved rosette, subsequently set into the western end of
// wall 1. The photograph in fig. 12 supplies the scale of this fragment.
export function rosetteBlock(){
 const m='varMeleke'
 group(6.826,.963,.047,0,()=>{
    box('varAshlar',0,0,-.031,.424,.273,.126)
    box(m,0,.047,.034,.374,.112,.028)
    for(let f of [-1,1]){
      box(m,.063*f,-.037,.054,.019,.077,.022)
      box(m,.089*f,-.021,.055,.018,.041,.028)
      box(m,.131*f,-.04,.043,.048,.077,.033)
    }
    for(let i=0;i<8;i++){
      const a=i*PI*.25
      sheet(m,7,9,(s,t)=>{
        const p=(s-.5)*.019*(.28+.72*Math.abs(sin(t*PI)))
        const r=.004+t*.033
        return [r*sin(a)+p*cos(a),r*cos(a)-p*sin(a)-.035,.049+.017*(1-Math.abs(s-.5)*1.94)*sin(t*PI)]
      },([x,y])=>[x,y],false,2,3)
    }
    sphere('varChalk',0,-.035,.048,.007,9,5)
 })
}
