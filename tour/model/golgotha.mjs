import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {coord,h} from './latin.mjs'
import {readFileSync} from 'node:fs'
import {withSeed} from './geom.mjs'
// Each of the floor cases has its own rail angle and its own
// reconstruction of the exposed face of the rock under the glass.
const gap=[{x:35.653,dx:-.061,x1:37.592,z:12.096,w:1.39,dz:.031,y:5.103},
           {x:35.557,dx:-.033,x1:37.591,z:14.902,w:1.467,dz:.055,y:5.104}]
const brass='calBrass',bronze='latBronze',cream='sugar',white='calDay'
function rocks(){
 let d=readFileSync(new URL('./golgotha.bin',import.meta.url)),a=0,store=[]
 for(let k=0;k<2;k++){
    let cols=d.readUInt16LE(a),rows=d.readUInt16LE(a+2)
    let [x0,x1,z0,z1]=[4,8,12,16].map(n=>d.readFloatLE(a+n));a+=20
    let start=a
    const p=(i,j)=>{
       i=clamp(i,0,cols);j=clamp(j,0,rows)
       let y=d.readUInt16LE(start+2*(i+(cols+1)*j))/1e4+4
       return [mix(x0,x1,i/cols),y,mix(z0,z1,j/rows)]
    }
    a+=2*(cols+1)*(rows+1)
    store.push(p)
    // +u south, +v east. The lookup in the two-dimensional
    // development follows this same convention.
    grid(k?'calSouth':'calNorth',rows,cols,(u,v,j,i)=>{
       let dz=minus(p(i,j+1),p(i,j-1)),dx=minus(p(i+1,j),p(i-1,j))
       return [p(i,j),unit(crossP(dz,dx)),u,v]
    })
    for(let i of [0,cols])grid('adamPlaster',rows,3,(u,v,j)=>{
       let [x,y,z]=p(i,j)
       return [[x,mix(4.158,y,v),z],[i?1:-1,0,0],z,y*v]
    },!!i)
 }
}
function frameWork(k){
 const {x,dx,x1,z,w,dz,y}=gap[k]
 const point=(u,v,h)=>[mix(x+u*dx,x1,v),h,z+w*u+dz*v]
 function square(m,p,q,r,y1,y2){
    const [X,Y,Z]=p,[XX,YY,ZZ]=q
    link(X,Z,XX,ZZ,f=>box(m,0,(y1+y2)*.5,0,f+.003,y2-y1,r,'',.152))
 }
 let at=(u,v)=>point(u,v,0)
 for(let f of [0,1]){
    square(brass,at(f,0),at(f,1),.051,y-.039,y+.002)
    square(bronze,at(f,0),at(f,1),.056,y-.032,y-.027)
    square(cream,at(f,0),at(f,1),.024,4.119,y-.039)
    square('latDark',at(f,0),at(f,1),.022,y-.064,y-.06)
    let sign=1-2*f
    let u=f+sign*.025
    // A light strip lies on the inner face, below the bronze lip.
    square('latDark',at(u,.024),at(u,.986),.02,y-.059,y-.039)
    rod(white,point(u,.024,y-.059),point(u,.986,y-.059),.007,6)
    square('milkglass',at(u,.017),at(u,.989),.022,y-.058,y-.034)
    for(let j=0;j<64;j++){
      let p=point(u+sign*.0076,.023+j*.0151,y-.052)
      ellipsoid(white,...p,.005,.0036,.0044,5,4)
    }
    for(let i=0;i<7;i++){
       let v=.065+.135*i,p=point(u+sign*.049,v,y-.019)
       lamp(...p,k?.265:.251,.241,k?[.943,.971,1.]:[1,.817,.606])
    }
    square(brass,at(f,0),at(f,.003),.034,h+.01,y+.003)
 }
 for(let [a,b,c,m] of [[h+.003,h+.034,.045,brass],[h+.031,h+.041,.042,'latDark'],[y-.035,y+.001,.042,brass],[y-.015,y-.009,.049,'latBronze']]){
   square(m,at(0,0),at(1,0),c,a,b)
 }
 for(let f of [0,1]){
   let u=f?.984:.016
   square(brass,at(f,0),at(u,0),.039,h+.02,y-.009)
   let v=f?.94:.06
   rod(bronze,point(v,0,y-.019),point(v,.21,y-.019),.0095,8)
   ellipsoid(brass,...point(v,0,y-.037),.011,.023,.011,9,4)
 }
 square(brass,at(0,1),at(1,1),.04,y-.034,y)
 quad('plateGlass',point(.01,0,h+.032),point(.99,0,h+.032),point(.99,0,y-.026),point(.01,0,y-.026),.148)
 quad('plateGlass',point(.01,.003,y-.007),point(.99,.003,y-.007),point(.99,.998,y-.007),point(.01,.998,y-.007),.131)
 square(cream,at(0,0),at(1,0),.071,4.136,h-.005)
 square('calPillar',[35.482,4.63,z],[35.485,4.63,z+w],.319,h-.026,h-.004)
 lamp(...point(.463,.483,y+.174),.294,.474,k?[.859,.925,1.]:[1,.878,.792])
 square(cream,at(0,1),at(1,1),.059,4.159,y-.036)
 if(!k){
   // Fragments of worked stone beneath the west edge of the case.
   block('calPillar',35.609,36.155,4.242,4.435,12.088,12.672)
   block('adamFacing',35.723,36.082,4.332,4.464,12.464,12.735)
   block('calPillar',35.732,36.006,4.241,4.467,12.714,13.477)
   block('adamFacing',35.965,36.179,4.289,4.546,12.816,13.473)
   block('adamCornice',36.078,36.125,4.47,4.576,12.862,13.477)
   block('adamFacing',35.638,37.585,4.386,4.588,12.093,12.204)
   block('sugar',35.653,37.592,4.57,4.665,12.121,12.223)
   box('calPillar',35.988,4.48,12.6,.287,.125,.129)
   ellipsoid('roughmarble',35.969,4.543,12.6,.027,.006,.023,8,4)
   lamp(35.917,4.853,12.663,.238,.328,[1,.84,.654])
   box('cassis',35.542,4.721,12.052,.111,.121,.093)
 }else{
    // The lettering on the north lining is visible almost parallel
    // to its surface in most views. Use the close flash photograph.
    let m='golFlash'
    tint(1.443,()=>grid(m,15,10,(u,v)=>{
       let x=35.631+u*.618
       let p=[x,4.496+v*.452,z+.019+dz*(x-35.557)/(x1-35.557)]
       let [s,t]=coord(m,[p[0],p[1],p[2]+.03])
       return [p,[-.023,0,1],s,clamp(t,.691,.952)]
    }))
 }
}
function margins(){
 // Retaining panels outside the illuminated cases.
 block('sugar',35.539,37.628,4.152,5.118,16.388,16.475)
 box('calPillar',35.583,4.893,16.402,.133,.487,.065)
 block('calPillar',35.612,37.634,4.444,5.151,12.069,12.107)
 // Clearances at the rear allow for the stipes and the silver revetment.
 block('adamGrey',37.584,37.895,h,5.187,12.028,16.415)
 block(cream,35.571,37.568,4.459,5.117,13.497,13.548)
 block(cream,35.551,37.612,4.463,5.117,14.867,14.901)
}
export function outcrop(){
 withSeed(3183991,()=>{
   rocks()
   margins()
   frameWork(0);frameWork(1)
 })
}
