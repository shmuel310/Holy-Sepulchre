// Leaf clusters for a layered low-polygon canopy. Generated entirely from
// botanical shapes so no photographic leaf texture is needed.
import * as fs from 'node:fs'
const {PI,sin,cos,abs}=Math
let seed=1206,ink=''
const roll=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const n=a=>+a.toFixed(2)
const rgb=(r,g,b,t)=>'rgb('+[r,g,b].map(s=>Math.min(255,Math.round(s*t))).join(',')+')'
const pick=cs=>cs[Math.floor(roll(0,cs.length))]
const draw=(d,c)=>ink+='<path fill="'+c+'" d="'+d+'"/>'
function twig(x,y,a,l,w,end=.22,c='#4e3e24'){
 let u=sin(a),v=-cos(a),x2=x+l*u,y2=y+l*v
 draw(`M${n(x-w*v)} ${n(y+w*u)}L${n(x2-w*v*end)} ${n(y2+w*u*end)}L${n(x2+w*v*end)} ${n(y2-w*u*end)}L${n(x+w*v)} ${n(y-w*u)}Z`,c)
}
function blade(x,y,a,l,w,palette,light){
 const u=sin(a),v=-cos(a),h=l*roll(.4,.77),b=roll(-.71,.71)*w
 const p=(k,j)=>n(x+u*k-v*j)+' '+n(y+v*k+u*j)
 let c=pick(palette)
 for(let f of [-1,1]){
   let tone=rgb(...c,light*(f<0?1.136:.895))
   draw(`M${p(0,0)}Q${p(h,w*f+b)} ${p(l,b)}Q${p(h,b*.5)} ${p(0,0)}Z`,tone)
 }
}
function save(name){
 fs.writeFileSync('bake/'+name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">'+ink+'</svg>')
 ink=''
}
const olive=[[128,139,76],[106,119,68],[96,113,67],[136,145,96],[138,159,98],[93,117,59]]
const pine=[[68,86,56],[62,88,66],[60,79,45],[75,88,55],[51,81,61],[58,88,49]]
const date=[[106,126,61],[86,116,62],[142,158,79],[63,94,49]]
function bough(x,y,a,l,w,depth,conifer=false,tone=1){
 let u=sin(a),v=-cos(a)
 twig(x,y,a,l,w,.3,conifer?'#38432a':'#514126')
 const branches=depth>1?10:conifer?13:9
 for(let j=0;j<branches;j++){
   let t=(j+.7)/branches,X=x+u*l*t,Y=y+v*l*t
   let f=j%2?1:-1
   let ang=a+roll(.39,1.16)*f,len=l*roll(.37,.71)*(1-t*.694)
   let light=tone*roll(.51,1.193)*(.73+t*.37)
   if(depth>0)bough(X,Y,ang,len,w*.44,depth-1,conifer,light*.373+tone*.627)
   else{
     let L=(conifer?18:31)*roll(.517,1.482)
     blade(X,Y,ang,L,L*(conifer?.379:.436),conifer?pine:olive,light*1.19)
     if(conifer)blade(X,Y,ang*.61+a*.39,L*1.14,L*.301,pine,light*1.36)
   }
 }
}
for(let j of [0,1]){
 for(let i=0;i<(j?8:6);i++){
   let a=i*.86+roll(0,.47)
   bough(256,254,a,roll(131,192),3.6,2,j>0,roll(.77,1.41))
 }
 save(j?'needles':'sprig')
}
twig(256,506,0,485,7,.05,'#68703d')
for(let j=0;j<53;j++){
 let s=j/52
 for(let f of [1,-1]){
   let x=256+f*2,y=482-s*445
   let angle=f*(1.593-s*.914+roll(-.13,.13))
   let len=Math.min(232,223*(1-s*.19)*Math.sin((s*.931+.054)*PI)**.584*roll(.922,1.129))
   blade(x,y,angle,len,roll(9.41,16.922),date,roll(.742,1.31))
 }
}
save('frond')

// The hanging pinnate shoots over the garden wall have a separate
// silhouette from the dense olives. The knot at top joins its branch.
const pepper=[[105,128,47],[155,151,65],[109,125,48],[129,142,58],[104,115,43],[82,113,62]]
const stalk='#68512e'
for(let j=0;j<12;j++){
  let gap=(j-5.5)/5.5,W=roll(.623,1)
  let a=gap*roll(.17,1.229),x=256+6*gap,y=7,z=roll(.52,1)
  let ang=roll(0,2.7)
  let shade=roll(.661,1.369)
  for(let i=0;i<14;i++){
     let k=i/14,L=31.33*W
     let A=PI-a*Math.exp(-2.11*k)+.149*cos(ang+6*k)-.17*gap
     let w=1.4*(1.-k*.781)
     twig(x,y,A,L+.61,w,.874,stalk)
     x+=sin(A)*L
     y-=cos(A)*L
     for(let f of [-1,1]){
        let B=A+roll(.489,1.241)*f,Len=roll(51,119)*z*(1.-k*.49)
        let count=Math.max(4,Math.floor(Len/9.36))
        twig(x,y,B,Len,1,.154,stalk)
        for(let n=0;n<count;n++){
           let q=n/count,X=x+sin(B)*q*Len,Y=y-cos(B)*q*Len
           for(let g of [1,-1]){
             let d=roll(8,24)*z*(1.-q*.24)
             blade(X,Y,B+roll(.454,1.106)*g,d,d*roll(.156,.371),pepper,shade*roll(.764,1.218))
           }
        }
     }
  }
}
save('pepper')


// The tall tree beyond the line of roof cells has pinnate leaf clusters.
// A petiole bends over the edge and the paired leaflets taper toward
// the tip. Use two inclinations per three-dimensional terminal shoot.
const leaf=[[74,106,36],[67,101,43],[127,146,49],[106,130,33],[89,115,52],[72,99,36],[68,94,51]]
const dry=[[143,112,53],[157,132,64],[147,102,61],[151,111,53]]
ink+='<g transform="translate(256 22) scale(.66 .877) translate(-256 0)">'
for(let j=0;j<16;j++){
 let z=j/16,f=j%2?1:-1
 let x=256+roll(-2,2),y=19+z*114
 let angle=PI+f*roll(.03,1.991)*(1.-z*.6),length=roll(232,374),u=roll(.37,1.2)
 let col=roll(.705,1.347)
 let stalk='#46471b'
 let amber=j===8
 let gap=length/14
 for(let i=0;i<14;i++){
    let v=i/14
    let a=angle*(1-v*u)+PI*v*u+.076*sin(23*v)
    twig(x,y,a,gap+1,1.772*(1-.79*v),.94,stalk)
    x+=sin(a)*gap
    y-=cos(a)*gap
    let b=Math.pow(Math.sin(.36+2.669*v),.54)
    for(let s of [-1,1]){
       let l=b*roll(52,83)*(.961-.216*v)
       blade(x,y,a+s*roll(.939,1.512),l,l*roll(.251,.395),amber?dry:leaf,col*roll(.719,1.204))
    }
    if(i==13)blade(x,y,a,43,11,leaf,col)
 }
}
twig(256,2,PI,149,3.2,.47,stalk)
ink+='</g>'
save('pinnate')


// Upright sprays of Mediterranean cypress. Repeated leaf scales on
// curving branchlets. Lighting is warmest on the newest growing tips.
const scales=[[72,94,47],[71,102,56],[74,111,75],[69,94,60],[84,111,56],[94,121,61]]
for(let i=0;i<9;i++){
 let s=i/4-1,x=251+22*s,y=492+roll(-32,2)
 let d=.577*s+roll(-.055,.055),l=roll(392,483)-79*Math.abs(s),shade=.89-.137*Math.abs(s)
 for(let k=0;k<12;k++){
   let q=(k+.25)/12,w=(1-q*.841)*3.192,a=d*(1.234-q*.795)
   let step=l/12
   twig(x,y,a,step+1,w,.893,'#454929')
   x+=sin(a)*step;y-=cos(a)*step
   let G=.784+.379*q
   let Y=roll(.892,1.193)*G*shade
   for(let f of [-1,1]){
     let X=x,V=y,B=roll(.267,.822)*f
     let L=roll(42,101)*(1-q*.764)
     for(let j=0;j<7;j++){
       let A=a*1.177+B*(1.237-j*.116)+roll(-.125,.125)
       twig(X,V,A,L/7+.45,1.137-j*.092,.886,'#4d5d35')
       for(let t of [-1,1]){
         let R=roll(9,21)*(1-j*.067)
         let s=A+roll(.183,.716)*t
         blade(X,V,s,R,roll(4.01,7.9),scales,Y*roll(.892,1.142)*(1+j*.052))
         blade(X,V,s*.792+A*.208,R*1.123,roll(2.834,4.17),scales,Y*roll(1.032,1.36))
       }
       X+=sin(A)*L/7;V-=cos(A)*L/7
     }
   }
 }
}
save('cypressTip')

