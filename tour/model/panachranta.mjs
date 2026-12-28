import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {projectArt,leafScroll,patera,seasonedFrame,vigil,altarCandle,posy} from './ornament.mjs'

// Shrine between stations 11 and 12. Painted and inscribed surfaces use
// separate quadrilaterals from Fallaner, P279, 9 May 2022. Depths,
// suspended parts and the unseen rear are inferred from P259.
const icon='panachranta'
function base(){
 const w=2.559
 box('smoke',0,.099,.464,w+.127,.152,.96,'B')
 box('ivory',0,.587,.441,w,.963,.885,'B')
 box('honey',0,1.06,.469,w+.151,.098,1.013)
 box('alabaster',0,1.131,.469,w+.178,.116,1.014)
 box('ivory',0,1.235,.243,w+.116,.154,.563)
 projectArt(icon,0,.598,.889,2.491,.781,[[327,1318],[898,1269],[893,1492],[314,1594]],1.225)
 projectArt(icon,0,1.119,.979,2.65,.104,[[321,1247],[934,1213],[928,1233],[322,1279]],1.147)
 projectArt(icon,0,1.353,.156,1.979,.197,[[444,1105],[822,1112],[827,1164],[432,1174]],1.372)
 box('alabaster',0,1.375,.071,2.151,.164,.156)
 // White relief cross at the centre of the table. The two short wings
 // at its base flank an open book motif.
 box('ivory',0,1.352,.421,.419,.082,.186)
 lintel('alabaster',0,1.396,.436,.364,.053,.167)
 cruciform('alabaster',0,1.381,.428,.527,.336,.049,true)
 for(let f of [-1,1]){
   for(let j=0;j<5;j++){
    let a=f*(.665+.27*j)
    leafScroll('alabaster',f*.068,1.446+j*.018,.494,.149-.014*j,.075,a-.35*f,.022)
    leafScroll('alabaster',0,1.716,.466,.189-.023*abs(2-j),.046,PI*(.125+(j-2)*.064)*f,.01)
   }
   if(f===1)for(let f1 of [-1,1])patera('alabaster',0,1.716+.169*f1,.459,.044,6)
   patera('alabaster',f*.166,1.716,.449,.044,6)
   for(let X of [.42,.948]){
     let x=f*X
     profile('white',x,1.183,.812,[[0,.068],[.017,.069],[.035,.046],[.126,.034],[.14,.048],[.183,.044]],13)
     profile('gilt',x,1.34,.812,[[0,.047],[.028,.045],[.046,.029],[.054,.016],[.073,.021],[.082,.012]],11)
     sphere('gilt',x,1.429,.812,.026)
     cruciform('gold',x,1.443,.812,.064,.051,.01)
   }
 }
 patera('alabaster',0,1.717,.486,.055,9)
}
function crest(){
 // Gilded frame, painted panel, recessed arch and five concentric
 // bands with an undulating leaf crest.
 const y=3.866,r=.882
 box('walnut',0,2.59,.023,2.382,2.536,.25,'B')
 projectArt(icon,0,2.664,.164,1.901,2.289,[[447,527],[828,614],[835,1088],[427,1078]],1.987)
 seasonedFrame(0,2.669,.186,1.871,2.25,'gold',.094)
 for(let f of [-1,1]){
   projectArt(icon,1.026*f,2.669,.204,.104,2.409,[[410,534],[443,532],[425,1107],[389,1119]],1.57)
   if(f===1)for(let j of [0,1])projectArt(icon,0,j?3.852:1.493,.202,1.971,.093,[[419,1077],[820,1088],[825,1105],[421,1104]],1.371)
   let X=1.157*f
   box('claret',X,2.604,.176,.206,2.531,.216)
   box('gilt',X,1.43,.23,.229,.261,.241)
   projectArt(icon,X,1.443,.358,.183,.211,[327,1098,385,1165],1.413)
   for(let s of [-1,1]){
     let x=X+s*.037
     profile('gold',x,1.545,.317,[[.014,.051],[.031,.063],[.065,.058],[.078,.043],[.212,.039],[.227,.061],[.259,.045],[.301,.05],[.359,.034],[1.986,.035],[2.007,.046],[2.074,.038],[2.113,.057],[2.132,.044],[2.186,.055],[2.247,.071]],12)
   }
   for(let j=0;j<3;j++)lintel(j===1?'claret':'gilt',X,3.807+j*.073,.184,.25+j*.044,.061,.385+j*.05,false)
   patera('gilt',X,1.435,.368,.066,8)
   patera('bronze',X,3.883,.466,.067,9)
 }
 lintel('gilt',0,3.879,.195,2.317,.085,.135)
 box('claret',0,3.896,.269,2.306,.057,.036)
 grid(icon,40,13,(s,t)=>{
   let u=2*s-1,v=t*sqrt(max(0,1-u*u))
   let x=(u+.042*v)*181+641,q=531+42*u-v*183
   return [[u*r,y+v*r,.129],[0,0,1],x/1280,1-q/1706.667]
 })
 let rings=[r,r+.053,r+.113,r+.166,r+.255,r+.319,r+.373,r+.412]
 for(let i=0;i<rings.length-1;i++){
    let d=rings[i],e=rings[i+1]
    let h=.221+.04*cos(i*3)
    archBand(i%3===1?'claret':i%2?'gilt':'antique',0,y,0,d,e-d,2*h,0,35,0,1,'')
    mould('gold',0,y,h,d+.012,0,.018,36)
 }
 for(let j=0;j<50;j++){
   let a=PI*(j+.5)/50
   let U=cos(a),V=sin(a)
   sphere('gold',U*1.164,y+V*1.164,.263,.036,6,4)
   leafScroll('gilt',U*1.279,y+V*1.279,.267,.098,.073,PI*.5-a,.205)
 }
 for(let j=0;j<23;j++){
   let a=PI*(j+.5)/23
   let U=cos(a),V=sin(a)
   for(let f of [-1,1])leafScroll('gold',U*.907,y+V*.907,.275,.124,.038,PI*.5-a+f*.466,.285)
 }
 for(let j=0;j<10;j++)leafScroll('gold',0,y+.364,.174,.732,.053,PI*.5-PI*(j+.5)/10,.78)
 for(let i=0;i<2;i++)mould('gilt',0,y+.223,.213,.303+i*.019,0,.013,29)
 cruciform('gilt',0,5.186,.077,.497,.293,.033,true)
 for(let [x,Y] of [[0,5.653],[.144,5.507],[-.144,5.507]])patera('gold',x,Y,.083,.049)
}
export function panachranta(){
 group(10.031,0,7.228,-PI*.538,()=>{
   base()
   crest()
   rod('bronze',[-1.33,7.124,.685],[1.326,7.124,.685],.028,7)
   for(let f of [-1,1])rod('bronze',[f*1.244,7.125,.685],[f*1.244,7.125,-.461],.027,7)
   for(let i of [-2,-1,0,1,2]){
    let y=4.376-.089*abs(i)
    vigil(.476*i,y,.681,7.125-y,.054,i%2===0?'gold':'polished','lacquer',true)
   }
   lamp(0,3.881,1.246,1.626,.773,[1,.816,.525])
   lamp(-1.05,1.814,.814,.52,.533,[1,.75,.443])
 })
}
