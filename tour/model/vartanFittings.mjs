// Modern furnishings are interpretations. Main table, portrait in profile,
// high candlesticks, vases and trap rail follow Madain Project reference
// photographs. Only short readings from the circular label are suggested.
import fs from 'node:fs'
import {sin,cos,abs,floor,min,max,hypot,PI,tau,clamp,keepGrid,group,box,block,quad,grid,
 cyl,sphere,ellipsoid,withSeed,rand,pick,rod,disk,tint,uv,panel,skin,lamp,halo,profile,unit,
 ring,cutRecord,mix,link} from './geom.mjs'
import {medal,york} from './helenaRail.mjs'
import {rose,stalk,daisy,vase} from './flowers.mjs'
import {guardRail,curvedBar} from './vartanGate.mjs'
import {sheet} from './vartanStone.mjs'
import {table,hatch,faceX,faceZ,shipY,angle} from './vartanFrame.mjs'
const M='varCream',chalk='varRelief',gold='polished',P='varBronze',I='varBlack',ash='varMeleke'
const A='varAlloy',ink='varWire',silver='varSilver'
const height=fs.readFileSync(new URL('./vartan.dat',import.meta.url))
if(height.length!==321*321)throw Error('Missing relief. Run python bake/vartan.py')
function sample(u,v){
 const x=clamp(320*u,.001,319.999),z=clamp(320*(1-v),.001,319.999)
 const i=floor(x),j=floor(z),p=i+j*321
 return mix(mix(height[p],height[p+1],x-i),mix(height[p+321],height[p+322],x-i),z-j)
}
function portrait(x,y,z,r){
 // The height field is tessellated in the model, including the rolled
 // outer border and broad polished highlights on the comb of the helmet.
 group(x,y,z,0,()=>{
   const scale=r*.806
   const F=(s,t)=>{
      const x=s-.5,y=t-.5,d=hypot(x,y)
      const v=(sample(s,t)-88)*.000202
      return [2*scale*x,2*scale*y,.009+v*(1-clamp((d-.459)/.034))-.014*clamp((d-.481)/.011)]
   }
   sheet(chalk,203,203,F,([x,y])=>[x,y],false,34,34)
   // The inscription is an image of type set on arcs in bake/vartan.py.
   keepGrid(42,2,()=>grid('varBand',100,6,(s,t)=>{
      const a=s*tau,u=cos(a),v=sin(a),r0=r*mix(.79,1,t)
      return [[u*r0,v*r0,.0095],[0,0,1],.5+u*r0/(2*r),.5+v*r0/(2*r)]
   },true))
   medal('varRelief',0,0,.007,r*.757,r*.802,.023,84)
   medal(M,0,0,.0068,r*.985,r*1.014,.016,88)
   for(let d of [-1,1]){
      const X=r*.875*d
      rod(chalk,[X,0,.009],[X,0,.015],.0261,23,.0245,true)
      york(X,0,.016,.025,'varBronze')
   }
 })
}
function candles(x,y,z,h){
 group(x,y,z,0,()=>{
   const points=[[0,.065],[.009,.069],[.014,.067],[.022,.051],[.027,.053],[.031,.047],
     [.047,.028],[.073,.013],[.084,.014],[.086,.026],[.098,.027],[.104,.017],[.127,.013],
     [.143,.028],[.174,.031],[.191,.021],[.204,.011],[.226,.012],[.235,.027],[.239,.022],
     [.244,.038],[.253,.057],[.259,.056],[.264,.046],[.274,.029],[.295,.027],[.306,.035],[.31,.029]]
   keepGrid(8,1,()=>profile(gold,0,0,0,points,20))
   for(let j=0;j<8;j++){
      const a=j*PI/4
      sphere(P,.055*sin(a),.013,.055*cos(a),.0048,6,4)
      rod(P,[.018*sin(a),.123,.018*cos(a)],[.028*sin(a),.181,.028*cos(a)],.0026,5)
   }
   cyl('votiveWax',0,.296,0,.0137,h,13)
   rod('burnTip',[0,.296+h,0],[.001,.303+h,0],.0013,5)
   ellipsoid('flame',0,.314+h,0,.0054,.016,.0054,8,6)
   halo(0,.319+h,0,.165,[1,.68,.298],.37)
   lamp(0,.348+h,.009,.066,.196,[1,.629,.339])
 })
}
function flowers(x,y,z){
 group(x,y,z,0,()=>{
   tint([1,.78,.464],vase)
   for(let j=0;j<7;j++){
      const a=j*2.391-.88,r=j?rand(.084,.142):.016
      const p=[r*sin(a),rand(.358,.478)-(j?.049:0),r*cos(a)]
      const v=unit([p[0]*7,.485+(j?.025:1),p[2]*7])
      stalk([0,.224,0],p,.00253,2)
      if(j===0||j%3===1)rose(p,v,rand(.042,.051),j===1?'marguerite':'varLilac')
      else daisy(p,v,rand(.031,.049))
   }
 })
}
// The edge of the table is pierced by two staggered rows of four-petal cells.
function cornice(w,y,z){
 const n=31
 for(let j=0;j<n;j++){
   let x=w*((.5+j)/n-.5)
   let r=w/n
   for(let l=0;l<2;l++){
     let b=x+(l===0?.153:-.133)*r,h=y+.021*(l-.5)
     ellipsoid('varSlab',b,h,z+.002,.0166,.009,.005,9,5)
     for(let i=0;i<4;i++){
        const a=(i+.5)*PI/2
        const C=cos(a),S=sin(a)
        const Q=(s,t)=>{
          let u=(s-.5)*.014*sin(PI*(t*.938+.02)),v=.0015+t*.0179
          let e=sin(PI*t)*(.469+.531*sin(PI*s))
          return [b+u*C+v*S,h-u*S+v*C,z+.0035+.0091*e]
        }
        grid(chalk,3,4,(s,t)=>{
           return [Q(s,t),unit([(s-.5)*C*2+(t-.5)*S,(t-.5)*C-2*(s-.5)*S,1]),s*.018,t*.012]
        })
     }
     sphere(chalk,b,h,z+.013,.004,7,4)
   }
 }
}
function altar(){
 const {x:X,z:Z,length:L,width:W,height:H}=table
 group(X,0,Z,-PI/2,()=>{
    for(let [y,w,d,h,m] of [[.041,.064,.047,.087,'varSalt'],[.084,.042,.016,.033,'varCream'],[.102,.015,.008,.022,'varSlab']]){
       box(m,0,y,0,L+w,h,W+d,'B')
    }
    block(M,-L/2,L/2,.081,H-.082,-W/2,W/2,'B',.255)
    for(let [y,w,d,h,m] of [[-.101,.041,.049,.029,'varSlab'],[-.062,.102,.097,.074,M],[-.016,.116,.108,.032,chalk]]){
       box(m,0,H+y,0,L+w,h,W+d,'B',.21)
    }
    // In the photograph the relief is offset to the right of the line of
    // the upper icon by the oblique view. Centre it on the face of the table.
    portrait(0,.553,W/2,.392)
    cornice(L+.044,H-.061,(W+.098)/2)
    for(let i=0;i<2;i++){
       const Y=H+i*.122
       box('varCream',0,Y+.061,-.241,L-.173-i*.176,.124,.362-i*.071,'B')
       box('varSlab',0,Y+.124,-.244,L-.126-i*.175,.018,.359-i*.057)
    }
    // Painted panel in the recess, using the historic devotional image
    // from the collection as an explicitly illustrative furnishing.
    const Y=H+.69
    box('walnut',0,Y,-.397,.694,.948,.054)
    tint(.859,()=>panel('icon2',0,Y,-.365,.599,.852,.087))
    for(let k of [-1,1]){
       box(P,k*.32,Y,-.361,.052,.936,.071)
       box('bronze',0,Y+k*.45,-.354,.679,.052,.07)
       box(gold,k*.299,Y,-.322,.006,.864,.008)
       box(gold,0,Y+k*.427,-.319,.596,.009,.009)
       for(let j=-4;j<5;j++)sphere('varBronze',k*.319,Y+.092*j,-.327,.01,7,5)
       candles(.783*k,H+.01,.267,.317)
       candles(.691*k,H+.136,-.198,.152)
       flowers(.486*k,H+.263,-.188)
    }
    const y=H+.137
    profile('varBronze',0,y,.115,[[0,.087],[.006,.087],[.016,.054],[.024,.027],[.039,.02],[.043,.057],[.059,.087],[.089,.091],[.112,.095]],19)
    cyl('glassClaret',0,y+.082,.115,.086,.026,22)
    ellipsoid('flame',0,y+.129,.115,.009,.021,.01,7,6)
    halo(0,y+.142,.115,.195,[1,.566,.196],.436)
    lamp(0,y+.143,.17,.057,.143,[1,.604,.304])
    const q=H+1.259
    box(P,0,q,-.39,.023,.282,.032)
    box(P,0,q+.045,-.391,.158,.023,.032)
    york(0,q+.034,-.362,.111,gold)
 })
}
function metal(){
 const [x0,x1,z0,z1]=hatch
 guardRail(x0,z1,x1,z1)
 guardRail(x1,z1,x1,z0)
 for(let f of [-1,1]){
   const z=f===1?z0:z1
   keepGrid(1,1,()=>box(I,(x0+x1)/2,.011,z,x1-x0+.049,.028,.059))
 }
 // Black grated leaf lying back on the tiles by the entry, and the
 // retaining angle on the open edge of the stair.
 const x=3.507
 box(I,x,.014,.642,.91,.031,1.031)
 for(let i=0;i<18;i++){
    const u=3.109+i*.047
    box(ink,u,.027,.658,.016,.012,.953)
 }
 box('varIron',x,.034,1.074,.181,.021,.041)
 for(let z of [.143,.607,1.091])rod(ink,[x-.491,.037,z],[x-.424,.037,z],.019,8,.019,true)
 // Low protective rail against the wall by the frame.
 group(faceX,0,faceZ,PI+angle,()=>{
   const Z=.061
   for(let x of [.117,.878]){
     box(ink,x,.014,Z+.149,.098,.028,.254)
     rod(I,[x,.02,Z+.15],[x,.32,Z+.15],.008,8)
     rod(I,[x,.028,Z+.043],[x,.322,Z+.15],.0064,6)
   }
   rod(I,[.102,.299,Z+.15],[.899,.299,Z+.15],.009,8)
 })
}
function lighting(){
 // Concealed uplighters throw scallops on the upper masonry. The shell
 // is darker than the newer pavement and supports a warm secondary bounce.
 for(let [x,y,z,a] of [[2.315,3.283,.146,0],[5.428,3.283,.186,0],[8.571,3.292,2.719,-PI/2],[4.434,2.352,6.142,PI+angle],[.069,3.051,3.43,PI/2]]){
   group(x,y,z,a,()=>{
      box(ink,0,0,0,.301,.054,.053)
      box('varBronze',0,.011,.081,.271,.042,.177)
      rod('varTube',[-.114,.039,.11],[.114,.039,.11],.013,10)
      lamp(0,.261,.157,.461,.764,[1,.763,.508])
      halo(0,.057,.135,.376,[1,.911,.678],.21)
   })
 }
 lamp(6.126,1.977,2.186,.867,.804,[1,.853,.637])
 lamp(1.653,1.894,4.242,1.434,1.23,[1,.755,.56])
}
export function furnishings(){
 withSeed(41543,altar)
 metal()
 lighting()
}
