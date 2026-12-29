// Stone revetment in the burial chamber. Each course is built in its
// own frame along the measured plan, so the wall thickness, angle and
// reveal depths differ on all four sides. Elevations are estimates from
// the wall photographs, with joints in the old slabs carried through.
import {cos,sin,abs,max,min,sqrt,mix,group,link,tint,
 withSeed,rand,uv,box,block,panel,quad,rod,cyl,ellipsoid,keepGrid} from './geom.mjs'
import {burialWalls as P} from './tombSection.mjs'
import {chapelDatum,sepulchreRim} from './measures.mjs'
import {sheet,bead,section} from './shrineKit.mjs'
import {dedicatory} from './komnenos.mjs'
import {rockWindow} from './tombWindow.mjs'
const iv='sepulchreLining',dust='shrineAsh',seam='bedSeam',rust='sepulchreOchre',brass='brassLamp',grey='bedVein'
const base=.297,ceiling=sepulchreRim+.032,frieze=2.216

// Local point-of-view along a wall: positive X to the right when
// facing that wall, positive Z towards the visitor.
function facet(j,fn){
 link(...P[(j+1)%P.length],...P[j],fn)
}
function stone(m,x0,x1,y0,y1,z=0,drop=0){
 if(x1<=x0||y1<=y0)return
 const k=.00159
 const w=x1-x0,h=y1-y0
 uv(rand(-2,2),rand(-2,2),()=>tint(rand(.906,1.049),()=>{
   const p=(s,t)=>[mix(x0,x1,s),mix(y0+k,y1-k,t)+drop*s,z+.00043*s*(1-t)]
   keepGrid(3,3,()=>sheet(m,max(3,Math.ceil(w/.075)),max(3,Math.ceil(h/.075)),p))
   if(y0>chapelDatum)keepGrid(2,1,()=>sheet('shrineSeam',9,1,(s,t)=>[mix(x0,x1,s),y0+k*1.473-t*k*2.944+drop*s,z+.0002+.00135*s],true))
 }))
}
function under(w,l=.067,h=ceiling,x=0,z=-.011){
 const a=x-w/2,b=x+w/2
 quad(seam,[a,l,z],[b,l,z],[b,h,z],[a,h,z],.215)
}
function foot(w,extra=0){ 
 // Rounded fillet rising out of a plain plinth. The bevel returns
 // onto itself just below the narrow upright at each wall corner.
 const rows=[[.084,.074],[.187,.073],[.198,.073],[.201,.074],[.202,.071],
    [.206,.066],[.211,.063],[.215,.062],[.231,.059],[.242,.057],
    [.26,.05],[.272,.041],[.281,.031],[.286,.021],[.291,.018],
    [.294,.019],[.298,.016],[.3,.013],[.3,-.003]]
 const cap=(s,t)=>{
    let [h,k]=section(rows,t)
    return [(s-.5)*(w+2*extra),h,k]
 }
 keepGrid(5,16,()=>sheet('tombMarble',max(5,Math.ceil(w/.071)),rows.length-1,cap))
 for(let s of [0,1])keepGrid(1,14,()=>sheet('tombMarble',2,rows.length-1,(u,t)=>{
    let [x,y,z]=cap(s,t)
    return [x,y,mix(-.011,z,u)]
 },s===1))
 for(const [h,d,r]of [[.194,.074,.0026],[.211,.064,.0021],[.297,.016,.0022]]){
   rod(h===.211?seam:dust,[-w*.5-extra,h,d],[w*.5+extra,h,d],r)
 }
}
function lip(w,west){
 box(iv,0,1.058,.006,w,.123,.026,'K',.065)
 for(let [h,d,r,m]of [[1.005,.026,.005,iv],[1.014,.022,.003,seam],
     [1.097,.023,.0033,dust],[1.105,.024,.0054,iv],[1.114,.013,.0044,dust]]){
  rod(m,[-w*.5,h,d],[w*.5,h,d],r,7)
 }
 const m=west?'westStrip':'eastLip'
 panel(m,0,1.055,.0199,w-.006,.078,.055)
}
function inscription(m,w,h,y,x=0,z=.003){
 // Use only the photographically visible length of each band.
 panel(m,x,y,z,w-.002,h,.05)
}
function sidePanel(w,west){
 under(w)
 stone(dust,-w/2,w/2,.071,.677)
 stone(grey,-w/2,w/2,.677,1.001)
 stone('chapelSnow',-w/2,w/2,1.001,1.567)
 stone(iv,-w/2,w/2,1.567,2.406)
 stone(iv,-w/2,w/2,2.406,ceiling)
 lip(w,west)
 inscription(west?'westNorth':'eastNorth',w,.204,frieze)
}
function pier(i,w){
 under(w)
 const e=i===19,s=i===0||i===10
 let H=e?[base,1.23,2.274,ceiling]:i===24?[base,.744,1.754,2.321,ceiling]:
  s?[base,1.024,1.592,2.221,ceiling]:[base,.943,1.729,2.337,ceiling]
 for(let n=1;n<H.length;n++){
    let y=H[n-1],h=H[n]
    stone(n%2?rust:'chapelSun',-w/2,w/2,y,h)
    if(n>1){
      let gap=e?.005:.002
      const rough=(a,t)=>{
        let r=.004*cos(a*22+i)*sin(13*a)+.0017*cos(67*a)
        return [(a-.5)*w,y+r+(t-.5)*2*gap,.0022+.00073*sin(a*17)+.0006*cos(81*a)]
      }
      sheet('shrineSeam',32,3,rough)
      bead(dust,t=>rough(t,.958),gap*.514,27,5)
    }
 }
 if(i===19||i===15||i===23||i===14||i===24||s){
   stone(iv,-w/2,w/2,.067,base)
   foot(w,s?.002:.001)
 }
 const v=w*.5-.001
 for(let f of [-1,1]){
   let p=t=>[f*(v-.0016*sin(t*38)),mix(base,2.435,t),.00025+.001*cos(33*t)]
   bead('chapelSun',p,t=>.0017+.0006*sin(38*t),29,5)
 }
}
function plaque(){
 // The same arched icon is present in photographs at different
 // dates. Its narrow gold border steps out to both sides.
 const b=1.071,h=.6,w=.375,k=.424,r=.163
 const z=.046
 const crown=x=>{
    let q=abs(x)/r
    return k+(q<1?(h-k)*sqrt(max(0,1-q*q)):0)
 }
 keepGrid(48,8,()=>{
   sheet('anointingJar',96,24,(s,t)=>{
     const x=(s-.5)*w
     return [x,b+t*crown(x),z]
   },false,([x,y])=>[x/w+.5,(y-b)/h])
 })
 let path=t=>[-w*.5+t*w,b+crown((t-.5)*w),z-.0005]
 keepGrid(45,1,()=>sheet('vigilOxide',96,2,(s,t)=>{
   let [x,y]=path(s)
   return [x,y,z*(1-t)]
 }))
 bead('giltshield',path,.0024,96,6)
 for(let f of [1,-1]){
   block('vigilOxide',w*.5*f-.003,w*.5*f+.003,b,b+k,.0005,z,'B')
   rod(brass,[f*w*.5,b,z],[f*w*.5,b+k,z],.0029,7)
 }
 box('giltshield',0,b+.002,z*.506,w,.009,z,'')
 rod(brass,[-w*.5,b,z],[w*.5,b,z],.0026,6)
 for(let y of [b+.093,b+.363]){
   box('vigilOxide',-.193,y,.032,.023,.024,.016)
   cyl('brassLamp',-.195,y-.015,.039,.0055,.031,9)
   ellipsoid('vigilFiligree',-.195,y+.016,.039,.005,.004,.005,7,4)
 }
 for(let y of [.14,.267])ellipsoid(brass,.186,b+y,z,.0023,.0023,.0017,7,4)
}
function westBay(w){
 under(w)
 const E=w*.5
 for(const [a,b,m]of [[.068,base,iv],[base,.792,'tombMarble'],[.792,1.071,iv],
   [1.071,1.489,grey],[1.489,1.98,iv],[1.98,2.354,iv],[2.354,ceiling,iv]]){
    stone(m,-E,E,a,b)
 }
 foot(w)
 inscription('westText',w,.207,frieze)
 // The central portion of the old facing has a separate backing.
 const p=(P[12][1]+P[13][1])*.5-.419
 group(p,0,.001,0,plaque)
}
function southBay(w,west){
 const x0=-w*.5,x1=w*.5
 let lower=base
 if(west){
   let offset=(P[17][0]+P[18][0])*.5+.502
   const a=offset-.174,b=offset+.174,u=.733,v=1.677
   under(w,.064,u)
   under(w,v,ceiling)
   under(a-x0,u,v,(a+x0)/2)
   under(x1-b,u,v,(b+x1)/2)
   for(const [l,r]of [[.067,base],[base,.751],[.751,1.241],[1.241,1.692],[1.692,2.01],[2.01,2.332],[2.332,ceiling]]){
      if(l<u)stone(iv,x0,x1,l,min(u,r))
      if(r>v)stone(iv,x0,x1,max(l,v),r)
      if(l<v&&r>u)for(let [a0,b0]of [[x0,a],[b,x1]])stone(l===.751?'chapelSnow':iv,a0,b0,max(l,u),min(r,v))
   }
   group(offset,0,0,0,rockWindow)
 }else{
   under(w)
   for(let h of [base,.751,1.237,1.701,2.011,2.324,ceiling]){
     stone(h===1.237?'tombMarble':iv,x0,x1,h===base?.067:lower,h)
     lower=h
   }
   inscription('southEast',w,.206,frieze)
 }
 foot(w,.003)
}
function passageFace(w){
 let x0=-w*.5,x1=w*.5
 const b=dedicatory(w)
 stone(iv,x0,x1,b,2.401)
 stone(iv,x0,x1,2.401,ceiling)
 inscription('eastSouth',w,.211,frieze)
}
export function chamberLining(){
 withSeed(623301,()=>{
  // Returns are short but square. Large panels are separated by a
  // hairline joint and the ochre columns of the lining.
  // Mitred arrises. A recessed bead covers the minute disagreement
  // at the joints of stones in separately quantised mesh packets.
  for(let i=0;i<P.length;i++){
    let [x,z]=P[i]
    let h=[0,27].includes(i)?1.054:chapelDatum-.011
    keepGrid(4,3,()=>rod([0,27].includes(i)?iv:'shrineSeam',
      [x,h,z],[x,ceiling,z],.00156,7))
  }
  for(let i=0;i<P.length;i++)facet(i,w=>{
   if([0,4,6,10,14,15,19,23,24].includes(i))pier(i,w)
   else if(i===2||i===8)sidePanel(w,i===8)
   else if(i===12)westBay(w)
   else if(i===17||i===21)southBay(w,i===17)
   else if(i===27)passageFace(w)
   else if(i===5){
     under(w)
     stone(dust,-w*.5,w*.5,.067,ceiling)
   }else{
     under(w)
     stone(i===26?iv:rust,-w*.5-.0003,w*.5+.0003,.067,ceiling)
   }
  })
 })
}
