import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'
// Roof junctions, exterior abutments, and coverings over the unmodeled rooms.
// Extents between the principal measured outlines are interpolated.
function northEast(){
 // The flat connected roofs alongside the eastern ambulatory.
 for(let f of [-1,1]){
   const wall=(m,x1,x2,y1,y2,z1,z2)=>block(m,x1,x2,y1,y2,f<0?-z2:z1,f<0?-z1:z2)
   // On the north side the stepped roof encloses the Chapel of the Bonds.
   if(f>0){
   wall('ash',38.119,42.96,-.034,10.24,11.563,16.604)
   wall('ash',40.832,46.89,-.119,10.154,13.914,15.584)
   wall('terrace',40.21,47,10.148,10.355,13.344,15.69)
   wall('terrace',37.463,42.968,10.121,10.394,11.592,16.651)
   wall('ash',39.122,42.611,10.177,10.89,15.29,16.418)
   wall('ash',41.626,46.911,10.312,10.639,15.218,15.622)
   }
   wall('ash',49.132,51.956,-.02,10.256,8.654,10.674)
   wall('terrace',47.313,52.008,10.13,10.397,8.5,10.797)
 }
 block('ash',37.997,42.537,-.34,10.481,16.274,23.388)
 block('terrace',37.494,42.68,10.357,10.594,16.37,23.383)
 for(let f of [-1,1]){
   box('block',40.125,10.651,17.903+f*5.3,5.08,.469,.407)
   box('lime',40.101,10.921,17.891+f*5.3,5.139,.113,.429)
 }
 for(let j=0;j<3;j++)group(42.572,0,14.401+j*3.218,PI/2,()=>windowArch(0,6.187,0,1.297,2.227,{m:'wash',nx:4}))
 windowArch(40.169,6.04,23.442,1.401,2.423,{m:'lime',nx:4})
 windowArch(40.17,.254,23.448,1.746,3.189,{glass:'walnut',nx:0})
 // facing over the Calvary bays
 block('ash',27.521,37.63,6.47,11.419,23.241,23.557)
 block('ash',37.627,38.107,10.016,11.716,12.376,23.369)
 block('ash',37.611,38.107,5.471,10.462,17.634,23.369)
 block('ash',13.187,14.587,15.11,19.061,17.795,21.599)
 block('ash',13.889,16.037,14.792,18.762,18.373,18.898)
 block('ash',24.331,27.37,14.885,18.918,19.786,22.921)
 block('ash',27.096,29.513,14.024,17.432,17.379,19.633)
 block('terrace',11.708,15.199,15.461,15.948,8.645,20.214)
 block('ash',12.337,15.994,10.812,15.654,7.851,8.651)
 block('ash',27.28,32.313,10.091,15.722,7.631,12.764)
 block('terrace',26.93,37.713,15.624,15.959,7.38,12.913)
 block('ash',32.289,37.552,10.177,15.756,7.354,12.687)
 block('terrace',37.437,42.277,10.478,10.686,11.977,12.967)
 // Haunches along the junction of the square crossing and circular gallery
 for(let f of [-1,1]){
   box('wash',11.87,15.669,9.417*f,7.65,.426,5.64)
   box('terrace',11.96,15.924,9.592*f,7.75,.221,5.426)
 }
 // corner under the west transept
 block('ash',-.378,2.58,0,15.971,17.223,21.786)
 block('ash',.04,3.877,10.355,16.094,16.193,22.174)
 block('terrace',.093,6.342,15.77,16.215,16.227,22.228)
 // at the west end, far side of the belfry
 block('ash',1.776,3.245,-.374,15.971,21.419,32.061)
 block('wash',1.702,3.106,15.691,16.097,21.491,32.117)

}
function substructure(){
 // Tighten the lower edge without capping the flight down to St Helena.
 grain(2.16,()=>{
  poly('base',[[-18,-21],[0,-22],[35.854,-20.992],[35.852,-15.347],[45,-12.776],[45,13],[42,23],[2,23],[-16,8]],-1.974,-.212,'B')
  block('base',31.866,36.422,-1.531,-.098,21.225,49.643)
  block('rough',1.957,12.491,-1.841,-.11,21.478,47.431)
  block('base',44.734,47.728,-1.813,-.226,-12.65,2.604)
  block('base',44.71,46.68,-1.877,-.193,5.994,13.133)
  for(let [z,d] of [[-.797,6.582],[10.671,5.237]])box('base',51.71,-1.221,z,10.965,2.163,d)
 })
}
function rooftop(){
 // Flashings, outlets, downpipes, vents and the ironwork on the flat terraces.
 const vents=[[-12.45,7.143,16.16],[2.933,14.533,16.206],[5.612,14.203,16.196],[17.145,-13.676,21.901],[41.783,-14.359,10.466]]
 for(let [x,z,y] of vents){
   box('rough',x,y+.322,z,.724,.697,.721,'B')
   lintel('lime',x,y+.657,z,.829,.119,.833)
   cyl('rough',x,y+.641,z,.192,.446,9)
   tube('clay',x,y+1.077,z,.245,.219,.093,9)
   disk('night',x,y+1.142,z,.215,9)
 }
 for(let [x,z,l,h,a] of [[7.829,21.987,9.56,16.344,0]]){
  group(x,h,z,a,()=>{
   railing('iron',0,.091,0,l,.691,ceil(l/.411))
   for(let f of [-1,1])rod('iron',[f*l*.499,.781,0],[f*l*.499,.04,-.411],.027,5)
  })
 }
 for(let [x,y,z,w,d,h] of [[-6.945,16.142,12.705,1.619,1.619,.872]]){
  box('block',x,y+h*.36,z,w,h*.734,d,'B')
  lintel('lime',x,y+h*.721,z,w+.08,.106,d+.164)
  box('lead',x,y+h*.861,z,w-.06,h*.217,d-.06)
  for(let i=0;i<5;i++)box('iron',x+(i-2)*w*.239,y+h,z,.069,.064,d)
  box('seam',x,y+h,z,w,.064,.061)
 }
 for(let [x,y,z,a] of [[13.061,19.193,24.291,0],[27.324,17.621,23.822,0],[37.455,18.024,23.591,0]]){
  group(x,0,z,a,()=>{
   let drop=x>27.33&&y>20?y-17.38:x>28?y-11.3:y-.64
   coil('lead',[[0,y,-.606],[0,y,.02],[0,y-.643,.38],[0,y-drop,.38],[0,y-drop-.296,.61]],.074,7)
   for(let j=0;j<floor(drop/1.94);j++)cyl('iron',0,y-1.02-1.94*j,.381,.098,.067,8)
  })
 }
}
export function junctions(){
 zone('grounds',()=>tag('ground',substructure))
 zone('abutments',()=>{northEast();tag('roof',rooftop)})
}
