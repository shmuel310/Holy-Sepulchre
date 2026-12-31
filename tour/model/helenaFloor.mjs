import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {withSeed} from './geom.mjs'
import {reg,rows,shaftAt,westX,northZ,southZ} from './helenaFrame.mjs'
// Positions fitted to pavement features in the 2024 view. Each sector
// contains a black and a silver lozenge flanked by two ochre darts.
function medallion(){
 group(-5.258,0,.033,.013,()=>{
   const point=(i,r,y=.0034)=>[r*sin(PI/4*i),y,r*cos(PI/4*i)]
   const pt=(m,a,b,c,d)=>{
     const X=minus(b,a),Z=minus(c,a)
     if(crossP(X,Z)[1]<0)tri(m,c,b,a);else tri(m,a,b,c)
     if(d)pt(m,c,d,a)
   }
   for(let k=0;k<8;k++){
     const p=(i,R)=>point(k+i,R)
     // The black cord follows both tips and re-entrant corners.
     for(let s of [-1,1]){
       const bands=[[1.152,.884,'obsidian'],[1.036,.798,'white'],[.797,.604,'travertino']]
       for(let j=0;j<bands.length;j++){
         const [a,b,m]=bands[j],[c,d]=bands[j+1]||[.67,.505]
         tint(rand(.929,1.091),()=>pt(m,p(0,a),p(.5*s,b),p(.5*s,d),p(0,c)))
       }
       // Two unequal grey and black leaves meet point to point.
       const outer=p(0,.67),corner=p(s*.5,.505),middle=p(0,.342),inside=p(s*.511,.22),O=p(0,.028)
       const u=p(.268*s,.452)
       pt(s>0?'steelstone':'obsidian',outer,corner,u)
       pt(s>0?'steelstone':'obsidian',outer,middle,u)
       pt(s>0?'sugar':'travertino',middle,u,inside)
       pt(s>0?'travertino':'sugar',u,corner,inside)
       pt(s>0?'sugar':'travertino',O,middle,inside)
       pt(s>0?'sugar':'travertino',O,inside,p(s*.5,.022))
     }
   }
   disk('grigio',0,.0053,0,.084,28)
 })
}
function flags(){
 // The terrace over the cave ends at a flight cut into its south edge.
 block('sienna',westX,7.371,-.426,-.0036,northZ-.164,3.632,'B')
 block('sienna',7.248,9.681,-.423,-.0039,northZ-.14,3.204,'B')
 block('sienna',westX,.905,-.417,-.0036,3.621,southZ+.286,'B')
 block('sienna',.804,8.559,-.422,-.0036,5.932,southZ+.204,'B')
 function field(a,b,p,q,m,dx,dz){
   if(b<a||q<p)return
   const n=Math.round((b-a)/dx),l=Math.round((q-p)/dz)
   for(let i=0;i<n;i++){
    for(let j=0;j<l;j++){
      const x=mix(a,b,i/n)+.00092,X=mix(a,b,(i+1)/n),z=mix(p,q,j/l)+.00077,Z=mix(p,q,(j+1)/l)
      uv(rand(0,1),rand(0,1),()=>tint(rand(.915,1.063),()=>plane(m,(x+X)*.5,rand(-.00022,.00016),(z+Z)*.5,X-x,Z-z,.262)))
    }
   }
 }
 field(westX,2.377,northZ-.18,3.437,'honeyflag',.651,.636)
 field(westX,.893,3.429,southZ+.234,'honeyflag',.651,.637)
 field(.89,8.426,5.947,southZ+.046,'honeyflag',.632,.516)
 field(2.375,7.331,northZ-.07,3.466,'honeyflag',.677,.614)
 block('sienna',.711,7.266,-.024,.006,3.434,3.678,'B')
 block('dressed',.841,.907,-.11,.002,3.336,5.993,'B')
 function border(path,w=.063,y=.0058,m='obsidian'){
   for(let j=1;j<path.length;j++){
     link(...path[j-1],...path[j],L=>plane(m,0,y-.00018*(j%2),0,L+w,w))
   }
 }
 for(let f of [-1,1]){
   let Z=f*2.817-.031
   block('white',-4.686,.762,.0009,.003,Math.min(Z,4.351*f),Math.max(Z,4.351*f),'BFKLR')
   if(f>0)block('white',-5.916,-4.689,.001,.003,2.729,5.427,'BFKLR')
   else block('white',-5.948,-4.691,.001,.003,-5.613,-2.809,'BFKLR')
   let l=f>0?.786:2.418
   let last=f>0?5.671:5.713
   border([[l,Z],[-4.666,Z],[-4.666,4.363*f],[l,4.363*f]])
   border([[-4.666,Z],[-5.92,Z],[-5.92,f*last],[-5.191,f*last]])
   let A=f*2.346-.037
   plane('white',-.589,.0035,A,5.879,.126)
   border([[2.361,A+f*.097],[-3.513,A+f*.097]])
 }
 plane('white',-3.421,.004,-.043,.143,4.756)
 border([[-3.524,-2.418],[-3.524,2.33]],.076)
 // An overhead projection assembled on site coordinates. Positive Z
 // goes to the right of someone looking down the nave to the east.
 const a=-3.344,b=2.256,c=-2.357,d=2.278
 tint(1.13,()=>grid('tesserae',33,41,(s,t)=>[[mix(a,b,t),.0057,mix(c,d,s)],UP,s,t]))
 for(let f of [-1,1]){
   let z=f<0?c-.01:d+.01
   plane('ocre',-.539,.0056,z,5.618,.024)
 }
 medallion()
}
export function stanchion(x,z,base=0,h=.931){
 const m='polished'
 profile(m,x,base,z,[[0,.158],[.014,.165],[.028,.162],[.037,.147],[.058,.096],[.079,.061],[.095,.055],[.11,.042],[.136,.031],[.154,.026],[h-.051,.021],[h-.047,.032],[h-.01,.033],[h,.028]],16)
 disk('gilt',x,base+h+.0008,z,.029,16)
}
function cord(a,b){
 const r=.019,n=35
 const w=hypot(a[0]-b[0],a[1]-b[1]),sag=min(.448,w*.326)
 const z=unit([b[0]-a[0],0,b[1]-a[1]])
 const u=crossP(z,UP)
 const center=t=>[mix(a[0],b[0],t),mix(a[2]??.884,b[2]??.884,t)-4*sag*t*(1-t),mix(a[1],b[1],t)]
 grid('carmine',9,n,(s,t)=>{
   let T=unit(minus(center(t+.001),center(t-.001))),v=crossP(u,T),A=s*tau
   let N=plus(mul(u,sin(A)),mul(v,cos(A)))
   let R=r*(1+.096*sin(3*A+44*t))
   return [plus(center(t),mul(N,R)),N,r*tau*s,t*w]
 })
 for(let t of [0,1]){
   const P=center(t),Q=center(t+(t?-.05:.05))
   rod('polished',P,Q,r*1.27,9)
   sphere('gilt',P[0],P[1],P[2],.024,8,5)
 }
}
// Behind the screen a second step runs along both apses. The stone
// pavement at the gate rises 14–16 cm above the central mosaic in
// the Caine photogrammetric cloud (Zenodo 10308131, CC BY 4.0).
function sanctuaryFlags(){
 const H=.147
 block('sienna',2.482,6.963,-.064,H-.022,-6.86,3.359,'B')
 for(let i=0;i<7;i++){
   const a=2.531+i*.634,b=a+.633
   for(let j=0;j<15;j++){
      const l=-6.825+j*.681,m=l+.679
      const t=H+rand(-.0019,.0018)
      uv(rand(0,1),rand(0,1),()=>tint(rand(.857,1.025),()=>block(pick(['honeyflag','caveTile','honeyflag','sienna']),a,b,H-.028,t,l,m,'B')))
   }
 }
 // The step curls around the north return where it meets the side gate.
 block('white',2.323,2.597,-.011,.146,-6.792,-5.458,'B')
 block('sugar',2.295,2.366,.109,.143,-6.751,-5.439,'B')
 block('white',2.772,6.584,.04,.149,3.287,3.417,'B')
 // Gary Todd, 2018, CC0. Only the exposed part of the small panel is
 // reprojected. A new marble edge covers the corners behind the posts.
 block('white',2.731,5.248,H-.021,.156,-.834,.851,'B')
 for(let d of [-1,1])for(let k of [0,1]){
    let z=.017+d*(.72+k*.029)
    block(k?'sienna':'ocre',2.792,5.209,.155,.158,z-.007,z+.007,'B')
 }
 for(let x of [2.795,5.205])block('sienna',x-.009,x+.009,.155,.158,-.737,.764,'B')
 tint(1.079,()=>grid('gateField',16,26,(s,t)=>[[mix(2.808,5.192,t),.159,mix(-.692,.725,s)],UP,s,t]))
}
function velvet(){
 // Centre poles are on the chequered border. Two cords above each
 // flank return to the east, where access is restricted by the screen.
 const posts=[[-3.59,-1.361],[-3.586,-.056],[-3.578,1.249],[-1.221,-2.864],[.068,-2.88],[1.599,-2.888],[-.14,3.516]]
 for(let [x,z] of posts)stanchion(x,z)
 const chain=pts=>pts.slice(1).forEach((b,i)=>cord(pts[i],b))
 // Mount each eye through the edge of the actual shaft. A short flared
 // ferrule carries the end of the velvet clear of the stone.
 function ferrule(j,h,a){
    const [x,z]=rows[0][j],[dx,dz,r]=shaftAt(j,h)
    const p=L=>[x+dx+(r+L)*sin(a),h,z+dz+(r+L)*cos(a)]
    rod('bronze',p(-.014),p(.009),.038,18,.034,true)
    rod('polished',p(.009),p(.031),.022,12,.011,true)
    rod('bronze',p(.031),p(.055),.011,12,.014,true)
    const [u,,v]=p(.055)
    return [u,v,h]
 }
 chain([ferrule(0,.818,-1.084),...posts.slice(0,3),ferrule(1,.835,-2.08)])
 chain([ferrule(0,.779,1.591),...posts.slice(3,6),[2.319,-2.922,.914]])
 chain([ferrule(1,.857,1.19),[-1.227,3.319],[...posts[6]],[.887,3.632,.877]])
 stanchion(-1.227,3.319)
}
export function helenaFloor(){
 withSeed(8094,sanctuaryFlags)
 withSeed(785792,()=>{
   flags()
   tag('furnish',velvet)
 })
}
