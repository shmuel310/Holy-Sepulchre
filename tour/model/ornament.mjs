import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

// Photographic surface samples are given as quadrilaterals in source pixels.
// The map follows a physical surface. Each material retains the creator and
// licence of the image in the credits. UV offsets are independent of resizing.
const px={slabend:[1280,960],slabstone:[1280,1707],slabfront:[1280,960],slabframe:[1280,720],slabreturn:[1280,960],stairsign:[1280,854],stairDetail:[1280,2276],vesper:[530,763],stairSaint:[440,520],donation:[864,1152],htwo:[1280,960],habside:[1280,853],hmain:[1280,1920],hlittle:[1280,1920],hking:[1280,1707],wheel:[1280,2271],inscriptionH:[1280,1920],hprocession:[1280,853],sidealtar:[1280,1707],hdoor:[1280,960],drumrock:[1280,850],drumwall:[1280,960],tesserae:[1280,960],hwall:[1280,854],hpanel:[1280,1707],khachkar:[1280,1707],hcorner:[1280,1675],hnorth:[1280,910],hdome:[1280,721],hapse:[1280,960],hlight:[1280,1917],pilgrimcut:[1280,854],pilate:[1280,1707],mocking:[1280,1707],burden:[1280,1707],centurion:[1280,960],garments:[1280,1920],relic:[1280,960],descent:[1280,851],crosscut:[1280,720],standN:[1280,1707],eagle:[1280,1707],seatS:[1280,1707],seatN:[1280,1707],panelN:[1280,960],panelS:[1280,960],southern:[1280,1707],northern:[1280,1707],velvet:[1280,1920],eikonaN:[1280,853],eikonaS:[1280,853],choirwest:[1280,796],choirbishop:[1280,1792],choirmary:[1280,1600],templon:[1280,854],syrwood:[1280,1597],syrpaint:[1280,1509],syrpanel:[1280,2276],syraltar:[1280,852],syrvault:[1280,852],syrstone:[1280,960],panachranta:[1280,1706.667],lantern:[1280,1920],copgate:[1280,1917],copcloth:[1280,1706.667],coplight:[1280,1736],copicon:[1280,782],northstone:[1280,853.333],southstone:[1280,853.333],marblereturn:[1280,1920],portalicon:[1280,1706.667],medallions:[1280,853.333],uppericon:[1280,853.333],lunette:[1280,1012],armenian:[500,750],vineglass:[640,413],gethsemane:[500,667],sideapses:[4928,3264],metochwall:[3264,2448],courtyardface:[1280,943.5859],courteast:[1280,853.33],courtwest:[1280,949.129],courtquatre:[1280,960],eggdart:[1280,960],southface:[1280,1584],carvedarch:[1280,853],portalshaft:[1280,1707],acanthus:[1280,1920],portaldoor:[1280,2271],inscribed:[1280,1707],icon2:[1000,1000],gatepainting:[1280,1917],tombrelief:[1280,960],angelcarving:[1280,958],tombscript:[1280,1707],burial:[1280,854],risen:[1280,854]}
export function projectArt(tex,x,y,z,w,h,corners=[0,0,...px[tex]],gain=1,curve=0,shape=null){
 const size=px[tex], [a,b,c,d]=typeof corners[0]==='number'?[[corners[0],corners[1]],[corners[2],corners[1]],[corners[2],corners[3]],[corners[0],corners[3]]]:corners
 tint(gain,()=>grid(tex,max(4,ceil(w/.112)),max(4,ceil(h/.115)),(s,t)=>{
   const coord=i=>mix(mix(d[i],c[i],s),mix(a[i],b[i],s),t)/size[i]
   const k=(2*s-1)
   const p=shape?shape(s,t):[x+w*(s-.5),y+h*(t-.5),z+curve*(1-k*k)]
   return [p,unit([4*curve*k/w,0,1]),coord(0),1-coord(1)]
 }))
}
export function leafScroll(m,x,y,z,l,w,angle,bend=.2){
 const u=sin(angle),v=cos(angle)
 grid(m,4,6,(s,t)=>{
  const a=2*s-1,k=sin(t*PI),d=l*t,h=w*a*(.07+.43*k)+bend*w*t*t
  const zz=k*w*(.26+.26*(1-abs(a)))+.19*w*t
  return [[x+v*h+u*d,y-u*h+v*d,z+zz],unit([v*a*.63+.2*u*(t-.5),-u*a*.63+.2*v*(t-.5),1]),a*w,d]
 })
}
export function patera(m,x,y,z,r,count=9){
 rod(m,[x,y,z-.016],[x,y,z],r,16,r*.87,true)
 for(let j=0;j<count;j++)leafScroll(m,x,y,z+.001,r*.885,r*.58,tau*j/count,.16)
 ellipsoid(m,x,y,z+r*.154,r*.234,r*.234,r*.153,8,5)
}
export function seasonedFrame(x,y,z,w,h,metal='brass',depth=.03){
 for(let f of [-1,1]){
   const H=h/2,W=w/2
   box('walnut',x,y+f*(H+depth/2),z-.012,w+2*depth,depth,.049)
   box('walnut',x+f*(W+depth/2),y,z-.012,depth,h,.049)
   for(let i=0;i<2;i++){
     let g=depth*(i?.98:.16)
     rod(metal,[x-W-g,y+f*(H+g),z+.011],[x+W+g,y+f*(H+g),z+.011],.197*depth,6)
     rod(metal,[x+f*(W+g),y-H-g,z+.011],[x+f*(W+g),y+H+g,z+.011],.197*depth,6)
   }
   for(let k of [-1,1])patera(metal,x+f*(W+.49*depth),y+k*(H+.49*depth),z+.023,depth*.91,6)
 }
}
export function vigil(x,y,z,drop,r=.063,metal='brass',gl='lacquer',ornate=false){
 // Lower chalice, repoussé band, interlocking links at the three suspension
 // points and a flared oil cup, following the Armenian and Greek fittings.
 group(x,y,z,0,()=>{
   let v=ornate?14:9
   let rings=[[-3.81,.053],[-3.304,.275],[-3.02,.236],[-2.82,.58],[-2.56,.647],[-2.23,.467],[-2.05,.718],[-1.91,.739],[-1.72,.978],[-1.378,1.21],[-1.04,1.24],[-.84,1.159],[-.676,.941],[-.481,.737],[-.367,.881],[-.184,.915]]
   profile(metal,0,0,0,rings.map(([a,b])=>[r*a,r*b]),v)
   tube(gl,0,-r*.28,0,.77*r,.926*r,1.576*r,v,'T')
   tube(metal,0,r*.971,0,.906*r,1.009*r,.229*r,v,'')
   if(ornate){
     ring(0,-1.942*r,0,r*.727,12,()=>{
       ellipsoid(metal,0,.445*r,.191*r,.183*r,.569*r,.318*r,6,4)
     })
     ring(0,0,0,.881*r,8,(i)=>{
      ellipsoid(i%2?'amber':metal,0,.626*r,0,.119*r,.116*r,.064*r,6,3)
      rod(metal,[0,-.193*r,-.116*r],[0,1.15*r,.051*r],.036*r,4)
     })
     for(let n of [-3.013,-2.349,-1.096,-.727,-.07])cyl('gilt',0,r*n,0,r*(n< -2.9?.324:n< -2?.627:n< -1?1.259:1.028),r*.051,v,'')
   }
   const h=min(5.023*r,drop*.934)
   ring(0,0,0,r*1.048,3,()=>{
    let p=[0,-.82*r,0],q=[0,h,-r*1.048]
    rod(metal,p,q,.066*r,5)
    if(ornate)for(let i=1;i<=6;i++){
      const pp=interp(p,q,i/7)
      ellipsoid(metal,...pp,r*.094,r*.129,r*.086,5,3)
    }
   })
   rod(metal,[0,h,0],[0,drop,0],.073*r,5)
   if(ornate||drop>7*r)profile(metal,0,h,0,[[-.45*r,.19*r],[-.05*r,.429*r],[.194*r,.458*r],[.517*r,.185*r]],8)
   if(ornate&&gl==='lacquer')halo(0,.54*r,0,r*3.43,[1,.232,.022],.288)
 })
}
export function altarCandle(x,y,z,h,r=.022,lighting=0,metal='gilt'){
 let k=h*.46
 profile(metal,x,y,z,[[0,2.64*r],[.011,2.72*r],[.036,1.862*r],[k*.32,.59*r],[k*.56,.549*r],[k*.624,1.106*r],[k*.742,.626*r],[k*.89,.641*r],[k*.958,1.998*r],[k,2.043*r]],11)
 cyl(metal,x,y+k-.004,z,2.023*r,.006,12)
 cyl('linen',x,y+k,z,r,h-k,10)
 rod('lead',[x,y+h-.002,z],[x+.003,y+h+.012,z],.002,4)
 if(lighting){
  ellipsoid('flame',x,y+h+.027,z,r*.371,.031,.008,7,5)
  if(lighting===1)lamp(x,y+h+.055,z,.086,.124,[1,.556,.177],.19)
  else halo(x,y+h+.03,z,.17,[1,.515,.11],.64)
 }
}
export function posy(x,y,z,h,r=.036,count=11,metal='silver'){
 // Turned vase with flowering stems
 let u=h*.473
 profile(metal,x,y,z,[[0,r],[.012,1.167*r],[.037,.387*r],[u*.331,.472*r],[u*.493,1.072*r],[u*.682,1.049*r],[u*.914,.61*r],[u,1.09*r]],18)
 disk('night',x,y+u-.004,z,r*.945,12)
 for(let i=0;i<count;i++){
  const a=2.399963*i,t=sqrt((i+.32)/count)
  let C=[x+sin(a)*t*h*.247,y+h*(1.05-.167*t+rand(-.056,.069)),z+cos(a)*t*h*.189],m=pick(['lily','lily','rosebud','terracotta','rosebud']),w=rand(.014,.027)
  rod('leaf',[x,y+.9*u,z],C,.0035,4)
  let p=interp([x,y+u,z],C,rand(.544,.91))
  leafScroll('leaf',...p,h*rand(.149,.279),w*1.39,rand(.433,1.677)*(i%2?-1:1),.46)
  group(...C,a,()=>{
    for(let f=0;f<5;f++){
      let A=f*1.2566
      ellipsoid(m,w*.552*cos(A),w*.368,w*.544*sin(A),w*.611,w*.695,w*.615,5,3)
    }
    sphere('gilt',0,w*.932,0,w*.397,5,3)
  })
 }
}
