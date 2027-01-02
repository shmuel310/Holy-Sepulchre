import {inWestern} from './western.mjs'
import {inPassage} from './passage.mjs'
import {shrineWest} from '../model/measures.mjs'
import * as T from 'three'
import {checkGraphics,emulated,slowCanvas} from './graphics.js'
import {reflections} from './reflections.js'
import {createCuts} from './caps.js'
import {createPortable} from './portable.js'
import {manager} from './stream.js'
import {horizon,air,createSky,createGlows} from './air.js'
import {detailedZones,selectedFaces} from './movingDetails.mjs'
import {areaBase} from './surveyRoom/prefix.mjs'
import {ready,openMesh,firstLevel,fineLevel,roomIndex} from './mesh.mjs'
import {placeLamps} from './mountLive.js'
import {drumPackage,drumVisible,isOriginal} from './innerDrum.mjs'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const sun=V(-.54,.855,.63).normalize(), rgb=(r,g,b)=>new T.Color(r,g,b)
export function resource(path){return window.book?.url(path)||window.LOCAL?.[path]||path}
async function loadSurfaceImage(path){
 if(window.book)await window.book.wait(path)
 return loader.loadAsync(resource(path))
}
export async function bytes(path,signal){
 if(window.book)return window.book.bytes(path)
 let uri=resource(path)
 if(uri.startsWith('data:')){
  const chunk=uri.slice(uri.indexOf(',')+1)
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(chunk)
  let str=atob(chunk),b=new Uint8Array(str.length)
  for(let i=0;i<b.length;i++)b[i]=str.charCodeAt(i)
  return b
 }
 let response=await fetch(uri,{signal})
 if(!response.ok)throw Error('Failed to load '+path)
 return new Uint8Array(await response.arrayBuffer())
}
let maps={}
export const def={
 mikaelShell:[84,62,53,.992],tetraShell:[83,61,52,.991],
 galleryStone:[163,154,139,.834],bellFlutes:[168.81,166.81,158.32,.814],
 rotundaRose:[156.7,142.6,125.7,.65],rotundaHoney:[156.6,142.6,125.6,.65],
 alley0:[183.8,164.8,142.5,.655],alley1:[183.4,166.3,144.6,.641],alley2:[186.3,166.4,143.2,.69],
 pantile:[166.13,108.88,89.96,.729],
 jerusalemStone:[179.2,155.7,130.7,.87],limestonePaving:[176.2,151.2,125.,.602],
 flagstone:[148,136,118,.968],setts:[151,138,121,.903],
 pitted:[129,107,85,.813],marble:[198,178,154,.31],wood:[47,28,15,.35],veneer:[179,121,86,.267],
 leadSheet:[114.5,120.25,126.17,.482],metal:[84,73,62,.28],bronzed:[132,84,20,.273],era:[137,104,62,.81],
 burn:[132,127,115,.723],chipping:[153,126,89,.786],smut:[68,64,55,.633],
 spall:[154,137,114,.655],mortar:[128,108,82,.886],buff:[153,136,112,.59],
 ancient:[146,133,104,.793],vintage:[115,103,92,.74],
 ash:[178,163,143,.9],block:[175,155,131,.55],clay:[141,85,54,1],floor:[176,157,121,.46],
 grain:[140,127,106,.58],old:[134,117,97,.91],pave:[127,116,102,.7],rock:[131,105,80,.61],
 rubble:[176,159,132,.76],tile:[139,129,113,.56],wash:[197,165,127,.705]
}
let loader=new T.TextureLoader()
function texture(id,url,wrap){
 if(!maps[id]){
  maps[id]=loadSurfaceImage(url).then(t=>{
    if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping
    if(!wrap)t.anisotropy=4
    return t
  })
 }
 return maps[id]
}
const matrices={mood:{value:0},radial:{value:0},ridge:{value:null},radiance:{value:null},view:{value:0},cut:{value:200},crossCut:{value:200},exposure:{value:1},shadow:{value:null},shadowPV:{value:new T.Matrix4()},streetPV:{value:new T.Matrix4()},streetDepth:{value:null},sun:{value:sun},fogColor:{value:rgb(.926,.867,.776)},edge:{value:0}}
const VS=`
uniform float radial;
attribute vec4 tint;
attribute vec3 localLamp;
uniform float mood;
varying vec3 vP,vN;
varying vec2 vUv;
varying vec4 vC;
void main(){
 vUv=uv;
 vP=position;
 vN=normal;
 vC=vec4(tint.xyz*tint.xyz*4.67,tint.w*1.275);
 if(mood>.5){
   float a=floor(localLamp.x*.25)*(1./31.);a*=a;
   vC.rgb*=mood>1.5?vec3(.145,.212,.418)+a*vec3(1.273,.874,.261):vec3(.755,.646,.684)+a*vec3(.415,.422,.265);
   if(mood>1.5){
     // The two emitter colours use root-compressed irradiance.
     vec2 t=localLamp.yz*localLamp.yz*(8./65025.);
     float court=smoothstep(23.23,23.988,position.z)*(1.-smoothstep(28.6,35.846,position.z))*(1.-smoothstep(5.7,9.184,abs(position.x-20.)));
     float deep=(1.-smoothstep(4.25,6.903,position.y))*smoothstep(0.,.8,position.y)*court;
     float soft=1.-.57*smoothstep(13.4,17.805,position.y);
     float nearDoor=smoothstep(14.5,16.981,position.x)*(1.-smoothstep(23.5,26.695,position.x));
     float bounce=deep*nearDoor*.664;
     float west=.83+.261*smoothstep(19.,24.128,position.x);
     float l=t.x*soft*(.911+.035*court),u=t.y*soft*west;
     vC.b*=1.-.683*court*smoothstep(0.,1.,11.3*(t.x+t.y));
     vC.rgb+=l*vec3(2.02,.793,.118)+u*vec3(1.93,1.597,.602)+bounce*vec3(1.48,.503,.036);
   }
 }
 vec4 eye=viewMatrix*vec4(position,1.);
 if(radial!=0.&&eye.z<-.1){
   vec2 p=eye.xy/eye.z;
   eye.xy*=1.+radial*min(dot(p,p),.5);
 }
 gl_Position=projectionMatrix*eye;
}`
// A second shadow projection handles buildings on distant hillsides.
// The inner 130 m square retains the fine resolution of the church map.
const streetShadow=`
uniform mat4 streetPV;
uniform highp sampler2DShadow streetDepth;
float streetLight(vec3 p){
  vec3 q=(streetPV*vec4(p,1.)).xyz;
  float r=max(abs(q.x),abs(q.y));
  if(r>.997)return 1.;
  float l=texture(streetDepth,q*.5+vec3(.5,.5,.499626));
  return mix(l,1.,smoothstep(.866,.997,r));
}
`
const foliage=`
 if(kind>3.5){
   vec4 leaf=texture2D(img,vUv);
   if(leaf.a<.34||vP.y>cut)discard;
   vec3 normal=normalize(vN);
   float amb=.332+.156*normal.y+.262*sqrt(clamp(vC.g,.07,1.64));
   vec4 q=shadowPV*vec4(vP+sun*.049,1.);
   float lit=1.;
   float wide=max(abs(q.x),abs(q.y));
   if(wide<.997)lit=texture(shadow,q.xyz*.5+vec3(.5,.5,.499889));
   if(wide>.913)lit=mix(lit,streetLight(vP+sun*.139),smoothstep(.913,.997,wide));
   float diff=.55*max(0.,dot(normal,sun))+.137*max(0.,-dot(normal,sun));
   amb*=.73+.27*lit;
   diff*=.13+.87*lit;
   vec3 shade=vec3(amb)+diff*vec3(1.149,.97,.71);
   if(mood>.5)shade*=mood>1.5?vec3(.414,.49,.665):vec3(.971,.783,.644);
   vec3 col=leaf.rgb*vC.w*shade;
   vec3 dir=normalize(vP-cameraPosition);
   float range=length(vP.xz-vec2(11.,7.));
   col=farField(col,dir,range,.756,1.);
   gl_FragColor=vec4(col,1.);
   return;
 }
`
const FSPlant=`
${horizon}
${streetShadow}
uniform sampler2D img;
uniform vec3 sun;
uniform float kind,cut;
uniform mat4 shadowPV;
uniform highp sampler2DShadow shadow;
varying vec3 vP,vN;
varying vec4 vC;
varying vec2 vUv;
void main(){
 ${foliage}
 gl_FragColor=vec4(.32,.36,.22,1.);
}`
// Recesses appear in shade when the eye is adjusted to the larger room.
// Ease out the difference along the actual entrance path. Section views
// and an eye already in the chamber retain the full illumination.
const adapt=`
float throughOpening(vec3 eye,vec3 p,float inside,float plane){
 if(plane<100.||inside<=0.||eye.x>54.&&eye.y>3.5)return 1.;
 float threshold=smoothstep(20.9,25.,eye.z)*(1.-smoothstep(13.,22.6,p.z))*(1.-smoothstep(4.4,6.8,p.y));
 float level=1.-.907*inside*threshold;
 p.x+=${shrineWest};eye.x+=${shrineWest};
 if(eye.x>3.025&&p.x>-3.721&&p.x<4.152&&p.y<4.651&&abs(p.z)<2.424){
   float portal=smoothstep(3.025,6.433,eye.x)*(1.-smoothstep(2.73,4.14,p.x));
   float walls=(1.-smoothstep(1.687,2.399,abs(p.z)))*(1.-smoothstep(3.628,4.65,p.y))*smoothstep(-3.72,-3.013,p.x);
   float nearHinge=smoothstep(2.295,3.69,p.x);
   level*=mix(1.,mix(.042,.602,nearHinge),inside*walls*portal);
 }
 return level;
}
`
const FSLow=`
${reflections}
${adapt}
${horizon}
precision highp sampler2DShadow;
uniform sampler2DShadow shadow;
${streetShadow}
uniform sampler2D img;
uniform mat4 shadowPV;
uniform vec3 sun,baseColor,mult,fogColor;
uniform float glow,metal,kind,cut,crossCut,view,exposure,edge,variation;
varying vec3 vP,vN;
varying vec4 vC;
varying vec2 vUv;
void main(){
 #ifdef SECTION
 if(vP.y>cut||vP.z>crossCut)discard;
 #endif
 vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.);
 vec3 p=(shadowPV*vec4(vP+N*.038,1.)).xyz*.5+.5;
 float wide=2.*max(abs(p.x-.5),abs(p.y-.5));
 float vis=wide>.957?streetLight(vP+N*.119):texture(shadow,p-vec3(0.,0.,.00007));
 float lit=vP.y<-.48&&edge<.5?0.:vis*max(0.,dot(sun,N));
 if(cut<100.)lit=mix(lit,max(.0,N.y),.38);
 vec3 c=texture2D(img,vUv).rgb*mult;
 if(kind>.5&&kind<2.9)c=1.+(c-1.)*.24;
 c=1.+(c-1.)*variation;
 vec3 albedo=c*vC.w*baseColor*(kind>2.96?1.86:1.);
 if(mood>1.5)lit=0.;
 vec3 light=vC.rgb*mix(.71,.477,view)+lit*(mood>.5?vec3(1.68,.82,.363):vec3(2.01,1.56,1.11))+vec3(.033*metal);
 #ifdef OPAL_GLASS
 light+=vec3(.038)+vec3(2.42,1.16,.407)*glow*exp(-115.*pow(abs(vUv.y-.135),2.));
 #else
 light+=vec3(glow);
 #endif
 light*=throughOpening(cameraPosition,vP,view,cut);
 vec3 energy=light*albedo*albedo;
 if(metal>.326&&kind!=2.61||abs(kind-2.94)<.002){
   vec3 V=normalize(cameraPosition-vP);
   float side=clamp(dot(V,N),0.,1.);
   float rim=(1.-side)*(1.-side);
   vec3 ray=reflect(-V,N);
   vec3 env=sampleRoom(vP,ray,clamp(4.75-3.65*metal,1.5,3.82));
   if(mood>.5)env*=mood>1.5?vec3(.61,.545,.632):vec3(.943,.822,.758);
   if(abs(kind-2.94)<.002){
     float wick=exp(-22.*(vUv.y-.718)*(vUv.y-.718));
     energy=albedo*albedo*(.237+glow*(.51+3.16*wick))*(.41+.675*side)
           +env*(.049+.372*rim*rim)+glow*vec3(1.,.481,.119)*wick*pow(side,7.);
   }else{
     vec3 reflectance=mix(albedo*albedo,vec3(1.),.093+.638*rim*rim);
     vec3 luster=env*(.349+.913*metal*metal);
     vec3 room=vP+vec3(${shrineWest},0.,0.);
     if(abs(room.z)<1.831&&room.x<2.97&&room.x> -3.21&&vP.y<4.69){
       float t=smoothstep(.439,.887,metal);
       float key=clamp(dot(vC.rgb,vec3(.381,.36,.11)),0.,1.);
       vec3 lamp=room.x<-.486?vec3(-1.813,2.477,-.273):vec3(1.311,2.74,.074);
       float flash=pow(clamp(dot(ray,normalize(lamp-room)),0.,1.),57.);
       vec3 contrast=env*min(vec3(2.),.185+1.297*env);
       luster=mix(luster,contrast*(.396+key)+vec3(1.428,.987,.487)*flash,t);
       energy*=1.-.642*t;
     }
     float shine=pow(max(0.,dot(ray,sun)),38.)*lit;
     luster+=vec3(2.922,2.25,1.65)*shine;
     energy=energy*(1.-.735*metal)+reflectance*luster*metal*(.37+1.117*metal);
   }
 }
 vec3 x=max(vec3(.0001),energy*exposure-.004);
 vec3 col=sqrt(clamp(x*(x*1.72+.046)/(x*(x*1.48+.79)+.154),0.,1.));
 float hz=smoothstep(53.,233.,length(cameraPosition-vP));
 if(edge>0.5){
  float range=length(vP.xz-vec2(11,7));
  col=farField(col,normalize(vP-cameraPosition),range,hz,edge);
 }
 #ifdef GLAZING
 vec3 E=normalize(cameraPosition-vP);
 vec3 reflection=sampleRoom(vP,reflect(-E,N),2.48);
 gl_FragColor=vec4(.18+.718*sqrt(reflection/(1.+reflection)),.111+.498*pow(1.-max(dot(E,N),0.),4.));
 #else
 gl_FragColor=vec4(col,1.);
 #endif
}`
const FS=`
${adapt}
${horizon}
${air}
${reflections}
precision highp sampler2DShadow;
uniform sampler2DShadow shadow;
${streetShadow}
uniform sampler2D img,detail;
#ifdef MOSAIC
uniform vec2 mosaicSize;
#endif
uniform mat4 shadowPV;
uniform vec3 sun,baseColor,mult,fogColor;
uniform float bump,glow,metal,kind,cut,crossCut,view,exposure,edge,variation;
varying vec3 vP,vN;
varying vec4 vC;
varying vec2 vUv;
// The bright centres in lamps and apertures occupy a fraction of a
// texel of the softened light map. Approximate their specular images
// by a tight core and a broader halo about the same reflection vector.
float catchLamp(vec3 toLight,vec3 reflected,float focus){
 float x=clamp(dot(reflected,normalize(toLight)),0.,1.);
 float a=pow(x,focus),b=a*a;
 return .51*a+1.12*b+4.8*b*b*b*b;
}
vec3 burialGleam(vec3 p,vec3 r){
 // Sources on the slab, the two side shelves and the canopy.
 // Local frame of the shrine. These are the sharper portions of
 // the reflections, independent of the soft room colouring below.
 vec3 l=vec3(.86,.807,.678)*catchLamp(vec3(-.622,1.043,.124)-p,r,43.);
 l+=vec3(1.,.826,.567)*catchLamp(vec3(-1.725,2.443,-.315)-p,r,72.);
 l+=vec3(.922,.614,.374)*catchLamp(vec3(-2.75,2.53,.203)-p,r,52.);
 l+=vec3(.728,.725,.809)*catchLamp(vec3(-2.105,2.397,.594)-p,r,38.);
 vec3 candle=vec3(1.,.53,.199);
 l+=candle*(catchLamp(vec3(-2.395,1.004,-.398)-p,r,79.)+
   .716*catchLamp(vec3(-2.921,1.511,-.451)-p,r,94.)+
   .71*catchLamp(vec3(-1.138,1.48,-.398)-p,r,78.));
 return l;
}
vec3 chapelGleam(vec3 p,vec3 r){
 vec3 warm=vec3(1.,.557,.231);
 vec3 l=vec3(.963,.95,.89)*catchLamp(vec3(3.644,1.881,.027)-p,r,29.);
 l+=vec3(.531,.62,.759)*catchLamp(vec3(1.39,5.312,-.081)-p,r,105.);
 l+=warm*(catchLamp(vec3(1.236,1.126,-.134)-p,r,69.)+
    .786*catchLamp(vec3(1.515,1.089,-.139)-p,r,37.));
 // Centre and outer rows. The other lamps are present in the
 // parallax-corrected room map, including the changing wall images.
 l+=vec3(.873,.571,.195)*(catchLamp(vec3(.517,2.793,.021)-p,r,66.)+
    catchLamp(vec3(2.118,2.801,.021)-p,r,68.));
 l+=vec3(.794,.223,.044)*(catchLamp(vec3(1.195,2.649,-.77)-p,r,44.)+
    catchLamp(vec3(1.195,2.626,.858)-p,r,44.));
 return l;
}
float sunVisibility(vec3 n,float ndl){
 vec4 q=shadowPV*vec4(vP+n*(.017+.023*(1.-ndl)),1.);
 vec3 st=q.xyz*.5+.5;
 st.z-=.000114;
 float wide=max(abs(q.x),abs(q.y));
 if(wide>.996)return streetLight(vP+n*.106);
 vec2 dx=vec2(.00014,.000067);
 float a=texture(shadow,st+vec3(dx,0.));
 float b=texture(shadow,st+vec3(-dx,0.));
 float c=texture(shadow,st+vec3(dx.y,-dx.x,0.));
 float d=texture(shadow,st+vec3(-dx.y,dx.x,0.));
 float light=(a+b+c+d)*.25;
 if(wide>.88)return mix(light,streetLight(vP+n*.106),smoothstep(.88,.994,wide));
 return light;
}
vec3 surfaceNormal(vec3 N,vec3 map){
 vec3 a=dFdx(vP),b=dFdy(vP);
 vec2 p=dFdx(vUv),q=dFdy(vUv);
 vec3 t=cross(b,N),u=cross(N,a);
 vec3 X=t*p.x+u*q.x,Y=t*p.y+u*q.y;
 float f=inversesqrt(max(1e-14,max(dot(X,X),dot(Y,Y))));
 return normalize(N+(map.x*X+map.y*Y)*(f*bump));
}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 film(vec3 x){
 x=max(vec3(0.),x-.0025);
 return pow(clamp((x*(1.72*x+.075))/(x*(1.54*x+.777)+.154),0.,1.),vec3(.45455));
}
void main(){
 #ifdef SECTION
 if(vP.y>cut||vP.z>crossCut)discard;
 #endif
 vec3 eye=cameraPosition-vP;
 float d=length(eye);eye/=d;
 vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.);
 vec3 sampleC=texture2D(img,vUv).rgb*mult;
 vec3 grit=texture2D(detail,vUv).rgb*2.-1.;
 vec3 n=surfaceNormal(N,grit);
 if(kind>.5&&kind<2.9)sampleC=1.+(sampleC-1.)*(kind>2.7?.26:kind<1.5?.54:.53);
 sampleC=1.+(sampleC-1.)*variation;
 vec3 base=baseColor*sampleC*vC.w*(kind>2.96?1.86:1.);
 if(kind>0.5&&kind<1.5){
   // folded marble veins underneath the neighbourhood grain
   vec2 q=vUv+sampleC.r*.082;
   float g=sin(9.*q.y+3.*q.x+sin(q.x*7.)+sampleC.g*2.0);
   base*=1.012-.044*abs(g)-.057*pow(abs(g),12.);
 }else if(kind>1.5&&kind<2.5){
   base*=.946+.071*sin(vUv.x*91.+sampleC.b*7.);
 }
 if(kind<2.6)base*=.972+.059*sin(vP.y*.66+vP.x*.24+sin(vP.z*2.))+.022*sin(vP.x*.71-vP.z*1.41);
 base=pow(max(base,vec3(0.001)),vec3(2.18));
 float nL=max(0.,dot(n,sun));
 float vis=vP.y<-.48&&edge<.5?0.:sunVisibility(N,nL);
 float sunD=nL*vis;
 if(cut<100.)sunD=mix(sunD,max(dot(n,normalize(vec3(.08,1.,.24))),0.),.38);
 vec3 ind=vC.rgb*mix(.743,.489,view);
 vec3 warm=vec3(1.,.774,.543);
 if(mood>.5)warm=mood>1.5?vec3(0.):vec3(.834,.407,.18);
 vec3 key=warm*2.014;
 vec3 light=ind*vec3(.94,.955,1.04)+key*sunD;
 vec3 c=base*(light+vec3(glow*(mood>1.5?1.14:1.)));
 float fres=pow(1.-clamp(dot(n,eye),0.,1.),4.);
 vec3 refl=reflect(-eye,n);
 vec3 halfV=normalize(sun+eye);
 float spec=max(0.,dot(halfV,n));
 c+=warm*(.023+.12*fres)*pow(spec,24.)*vis*nL;
 #ifdef WROUGHT
 // Weathering scatters the exterior reflection across the full sky.
 // The lead has a broad highlight, with a cooler, soft fill at the sides.
 float overhead=smoothstep(-.43,.631,refl.y);
 vec3 roofLight=mix(vec3(.385,.316,.238),vec3(.497,.691,.974),overhead);
 float catchLight=(pow(spec,14.)*.098+pow(spec,59.)*.122)*vis;
 if(mood>1.5){roofLight*=vec3(.18,.23,.367);catchLight=0.;}
 else if(mood>.5){roofLight*=vec3(.902,.747,.7);catchLight*=.625;}
 float deposit=smoothstep(.976,1.253,sampleC.r);
 c=c*(.579+.233*overhead)+roofLight*(.267+.364*fres)*base+vec3(.967,.986,1.)*catchLight*mix(1.1,.723,deposit);
 #else
 // The relief image follows the original full photographic coordinates.
 // Its blue component distinguishes the gilded edges from painted faces.
 float polishLevel=kind==3.125?mix(.063,metal,grit.b*.5+.5):metal;
 if(polishLevel>0.){
  vec3 env=sampleRoom(vP,refl,clamp(4.387-3.989*polishLevel+grit.r*.453,.35,4.1));
  if(mood>.5)env*=mood>1.5?vec3(.61,.545,.632):vec3(.943,.822,.758);
  vec3 reflectance=mix(base,vec3(1.),.096+.61*fres);
  // Preserve broad bands and sharp glints in the hammered vessels.
  vec3 luster=env*(.347+.891*polishLevel*polishLevel);
  luster+=warm*(.391+.88*fres)*pow(spec,18.)*vis;
  luster+=warm*vis*(3.*pow(spec,96.)+2.*pow(spec,306.));
  // The spots over Calvary are smaller than one pixel of the
  // prefiltered radiance map. Their reflected highlights are analytic.
  if(vP.y>4.51&&vP.y<9.32&&vP.x>26.2&&vP.x<38.45&&vP.z>11.6&&vP.z<21.83){
    vec3 a=vP.z>17.28?vec3(35.195,8.461,17.746):vec3(31.758,8.393,14.535);
    vec3 b=vP.z>17.28?vec3(31.169,6.143,21.452):vec3(32.561,6.28,16.238);
    vec3 d=vP.z>17.28?vec3(36.764,6.314,19.296):vec3(36.275,6.565,14.296);
    float first=clamp(dot(normalize(a-vP),refl),0.,1.);
    float second=clamp(dot(normalize(b-vP),refl),0.,1.);
    float third=clamp(dot(normalize(d-vP),refl),0.,1.);
    float smoothness=clamp((polishLevel-.068)*1.9,0.,1.);
    vec3 rim=vec3(1.14,.992,.764)*pow(first,92.)*2.164+vec3(.953,1.062,1.123)*pow(second,43.)*1.63+vec3(2.12,1.625,.688)*pow(third,122.);
    // The narrow lamps around the two cruciform bays sit in deep
  // relief. Sharpen the loss of light at grazing occlusion, and
  // preserve bright specular streaks on the silver bowls.
  float polish=clamp((polishLevel-.51)*2.38,0.,1.);
  float mask=clamp(dot(ind,vec3(.7,.86,.44)),0.,1.);
  vec3 dark=env*sqrt(max(vec3(.03),env*3.35));
  luster=mix(luster,min(vec3(8.),dark)*1.05,polish*.77);
  luster*=mix(1.,.281+.936*mask,polish);
  vec3 hard=vec3(1.,.972,.922);
  float soft=pow(first,11.)*.29+pow(third,23.)*.432;
  vec3 pin=hard*pow(second,265.)*2.492+warm*pow(first,276.)*3.303;
  luster+=rim*(.219+1.043*smoothness);
  luster+=polish*(pin+hard*soft)*(.548+.51*mask);
  if(vP.z<17.28&&vP.y>6.5&&vP.y<8.73&&polish>.012){
    // Reflections of the apertures to the west and north. Their
    // rectangular confines are far smaller in angle than a hemisphere.
    vec3 west=vec3(26.793,6.933,13.981)-vP;
    vec3 north=vec3(29.448,7.112,11.425)-vP;
    float port=pow(max(dot(normalize(west),refl),0.),22.);
    float gallery=pow(max(dot(normalize(north),refl),0.),24.);
    luster+=polish*(hard*port*1.684+vec3(.939,.984,1.)*gallery*.837)*(.162+.974*mask);
  }
  }
  vec3 aedicule=vP+vec3(${shrineWest},0.,0.);
  if(polishLevel>.441&&abs(aedicule.z)<1.761&&aedicule.y<4.52&&(aedicule.x>.035||aedicule.x<-.883&&aedicule.x> -3.03&&abs(aedicule.z)<1.174)&&aedicule.x<2.89){
    float polish=smoothstep(.441,.875,polishLevel);
    float openLight=clamp(dot(ind,vec3(.67,.726,.25)),0.,1.);
    vec3 contrasted=env*min(vec3(2.014),.146+1.286*env);
    vec3 lamp=aedicule.x>.035?chapelGleam(aedicule,refl):burialGleam(aedicule,refl);
    luster=mix(luster,contrasted*(.377+1.076*openLight)+lamp*(.157+.914*openLight),polish);
    if(aedicule.x<-.91&&aedicule.y>2.203&&aedicule.y<3.524){
      // The annealed silver is duller than the vase on the shelf.
      // Diffuse the reflection and keep its narrow highlights.
      vec3 satin=sampleRoom(vP,refl,2.513);
      float frost=smoothstep(.23,.907,polishLevel)*.263;
      luster=mix(luster,.024+.821*satin+.161*lamp,frost);
    }
    c*=1.-.687*polish;
  }
  c=mix(c,c*.25+reflectance*luster*(.37+1.117*polishLevel),polishLevel);
 }
 #endif
 if(kind==2.94){
   float height=vUv.y;
   float side=clamp(dot(N,eye),0.,1.);
   float wick=exp(-22.*(height-.718)*(height-.718));
   vec3 bulb=base*(vec3(.266)+.197*ind+glow*(.591+3.317*wick))*(.46+.666*side);
   vec3 core=vec3(1.,.471,.109)*glow*wick*pow(side,7.78);
   float flash=pow(max(0.,dot(refl,normalize(vec3(.66,-.563,.451)))),53.);
   vec3 room=sampleRoom(vP,refl,1.591);
   c=bulb+core+room*(.051+.403*fres)+vec3(1.,.813,.415)*flash;
   // In the small chamber many of the lamps are seen at once, edge
   // on, through the lower fluting. Give the clear glass a dark foot
   // and an oil line, with the brightest light inside the vessel.
   if(vP.x< -1.65){
     vec3 transmitted=sampleRoom(vP,refract(-eye,N,.688),1.74);
     vec3 dye=pow(base,vec3(.827));
     float band=smoothstep(.082,.295,height)*(1.-smoothstep(.836,.954,height));
     float centre=pow(side,3.35);
     float caustic=exp(-301.*(height-.367)*(height-.367));
     float layer=exp(-83.*(height-.634)*(height-.634));
     float speck=pow(max(0.,dot(refl,normalize(vec3(-.414,.566,.703)))),147.);
     float pale=smoothstep(.554,.858,dye.g);
     vec3 through=dye*(.059+transmitted*.733+.13*ind);
     vec3 inside=dye*glow*(.022+.269*caustic+
       band*(.114+layer*.827))*(.197+1.489*centre);
     vec3 opal=dye*glow*(.215+band*(.379+wick*.844))*(.537+.573*side);
     vec3 tintLight=mix(through+inside,opal,pale);
     vec3 pin=vec3(1.,.524,.138)*layer*glow*pow(side,12.33);
     c=tintLight+pin+room*(.087+.474*fres)+
        vec3(1.,.89,.691)*(.93*flash+4.31*speck);
   }
 }
 #ifdef OPAL_GLASS
 // Diffusion through the opaline bodies and a blurred reflection at grazing angles.
 float facing=clamp(dot(eye,N),0.,1.);
 float wick=(vUv.y-.101+.073*(glow-.43));
 float band=.081+.099*glow;
 float diffuse=exp(-(wick*wick)/(band*band));
 float frost=.95-.31*pow(1.-facing,.751);
 float edgeGlow=pow(1.-facing,2.144);
 vec3 transmitted=base*(light*.582+vec3(.098,.122,.161))*frost;
 transmitted+=glow*diffuse*(vec3(.108,.052,.031)+facing*vec3(.848,.371,.156));
 transmitted+=glow*vec3(3.015,1.60,.713)*pow(facing,5.)*exp(-656.*(vUv.y-.112)*(vUv.y-.112));
 c=transmitted+sampleRoom(vP,refl,1.56)*(.043+.62*edgeGlow);
 c+=vec3(.98,.975,1.06)*pow(max(0.,dot(refl,normalize(vec3(-.12,.53,1.)))),42.)*.12;
 #endif
 #ifdef MOSAIC
 // Glass tesserae. Use the dominant face for flat walls, but keep
 // the texture field continuous as it bends around the vaults.
 vec2 wall=abs(N.x)>abs(N.z)?vec2(vP.z,vP.y):vP.xy;
 vec2 coord=mosaicSize.x>0.?mosaicSize*vUv:wall;
 vec2 tile=coord*vec2(108.,112.);
 tile.x+=floor(tile.y)*.386;
 float coverage=1.-smoothstep(.41,1.53,length(fwidth(coord*108.)));
 vec2 tc=floor(tile);
 vec2 q=vec2(hash(tc),hash(tc+vec2(10.,76.)))-.5;
 vec3 U=normalize(cross(abs(N.y)<.915?vec3(0.,1.,0.):vec3(1.,0.,0.),N));
 vec3 V=cross(N,U);
 vec3 shard=normalize(N+.289*(U*q.x+V*q.y));
 vec3 spark=reflect(-eye,shard);
 float beam=pow(max(0.,dot(spark,normalize(N-.457*V+.119*U))),28.);
 float au=smoothstep(.034,.187,sampleC.r-sampleC.b)*smoothstep(.17,.68,sampleC.g);
 vec2 dist=abs(fract(tile)-.5);
 c*=1.+(.135*q.x-.159*smoothstep(.421,.486,max(dist.x,dist.y)))*coverage;
 c+=vec3(.461,.325,.165)*(.111+.943*au)*beam*(.059+.7*coverage)*min(1.,length(light)*1.3);
 #endif
 #ifdef TESSERA
 // Cut glass and gold leaf return tiny moving glints. Fade below
 // one screen pixel to avoid scintillation at the entrance.
 vec2 tile=vP.xy*vec2(98.,103.);
 tile.x+=floor(tile.y)*.427;
 float coverage=1.-smoothstep(.36,1.03,length(fwidth(tile)));
 vec2 tc=floor(tile);
 vec2 delta=vec2(hash(tc),hash(tc+vec2(15.,23.)))-.5;
 vec3 shard=normalize(vec3(delta*.318,1.));
 vec3 r=reflect(-eye,shard);
 vec3 target=normalize(vec3(.13,.46,1.));
 float facet=pow(max(0.,dot(r,target)),43.)+.32*pow(max(0.,dot(r,vec3(-.31,.28,.909))),54.);
 float Au=smoothstep(.032,.193,sampleC.r-sampleC.b)*smoothstep(.267,.67,sampleC.g);
 c+=vec3(.47,.296,.127)*(.31+Au)*coverage*facet;
 vec2 v=abs(fract(tile)-.5);
 float seam=smoothstep(.426,.499,max(v.x,v.y));
 c*=1.+coverage*(.12*delta.y-.124*seam);
 #endif
 if(kind==1.0||kind==3.05){
   vec3 env=sampleRoom(vP,refl,3.68);
   if(mood>.5)env*=mood>1.5?vec3(.61,.545,.632):vec3(.943,.822,.758);
   float gloss=.038+.437*fres;
   if(vP.y>4.603&&vP.y<4.701&&n.y>.84&&vP.z>11.581&&vP.z<21.582&&vP.x>26.211&&vP.x<37.569){
     float g=clamp(.492*grit.b+.035*grit.r,-.233,.261);
     vec3 reflected=sampleRoom(vP,normalize(refl+vec3(.054*grit.xy,.013*g)),2.86+.32*g);
     env=mix(env,reflected,.869);
     gloss=(.084+.403*fres)*(1.+g);
     c*=.84;
   }
   c=mix(c,env,gloss);
 }
 if(kind==2.0)c+=sampleRoom(vP,refl,3.82)*(.021+.18*fres);
 if(!gl_FrontFacing&&cut<100.){
   // The side of the cut is only a pigment on unlit backing surfaces.
   // The study views preserve the shape of each thin cupola on both sides.
   vec3 face=base*(vec3(.316)+mix(vec3(.681,.647,.564),vec3(.895,.884,.811),max(0.,N.z))*(.22+.56*max(0.,dot(N,sun))));
   c=crossCut<100.?mix(face,c,.22):vec3(.127,.082,.052);
 }
 if(view>.1&&cut>100.&&length(cameraPosition.xz)<17.8&&cameraPosition.y<33.91){
   if(mood<1.5)c+=(mood>.5?vec3(.719,.391,.215):vec3(1.,.863,.635))*inscatter(-eye,d);
 }
 // The vault beyond the sunlit parvis looks dark until the eye enters.
 c*=throughOpening(cameraPosition,vP,view,cut);
 vec3 col=film(c*exposure);
 col=mix(col,col*vec3(1.018,.994,1.003)+vec3(-.008,.003,.018),.82);
 float hz=smoothstep(57.,211.,d);
 if(edge>.5){
  float r=length(vP.xz-vec2(11.,7.));
  float reach=smoothstep(28.,151.,r);
  col=mix(col,vec3(dot(col,vec3(.299,.587,.114))),.061+reach*.11);
  col=farField(col,-eye,r,hz,edge);
 }
 float aerial=clamp(view,0.,1.);
 if(edge<.5){
  col=mix(col,tintAir(horizonColor(-eye),-eye),hz*.085*(1.-aerial));
 }
 col=mix(col,tintAir(vec3(.817,.838,.889),-eye),aerial*smoothstep(18.,111.,d)*.22);
 #ifdef GLAZING
 vec3 glaze=film(sampleRoom(vP,refl,1.256)*exposure);
 gl_FragColor=vec4(mix(vec3(.67,.779,.808),glaze,.75),clamp(.105+.567*fres,.1,.62));
 #else
 gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.005,1.);
 #endif
}`
function shader(m,edge,initial){
 let {rgb:albedo,texture:id,metal=0,glow=0,art=false}=m
 let kind=m.cup?2.94:m.sheet?2.61:m.plant?4:id==='marble'?1:id==='wood'?2:art?(m.relief?3.125:m.stone?3.05:3):id==='metal'||id==='bronzed'?2.8:0
 let key=m.chart||(id==='plain'?'grain':id)
 let ps=def[key],amp=1
 if(id==='metal')amp=.64
 if(id=='plain')amp=.05
 if(kind==1)amp=.4
 if(m.matte)amp=m.matte
 let color=ps?ps.slice(0,3).map(v=>255/v):[1,1,1]
 let tex=initial(key,kind<3),nTex=initial(m.relief?key+'N':kind>=3?'grainN':key+'N',!m.relief)
 let vars={baseColor:V(...albedo),mult:V(...color),kind,variation:m.variation??1,bump:m.relief||(ps?ps[3]*amp:.04),glow,metal,edge}
 const uniforms={...matrices,img:tex,detail:nTex,...(m.mosaic?{mosaicSize:{value:new T.Vector2(...m.mosaic)}}:{}),...Object.fromEntries(Object.entries(vars).map(([k,v])=>[k,{value:v}]))}
 return [FS,FSLow,FS,FSLow].map((fs,i)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:m.plant?FSPlant:fs,side:T.DoubleSide,uniforms,transparent:!!m.clear,depthWrite:!m.clear,forceSinglePass:true,defines:{...(m.tessera?{TESSERA:1}:{}),...(m.mosaic?{MOSAIC:1}:{}),...(m.opalglass?{OPAL_GLASS:1}:{}),...(m.clear?{GLAZING:1}:{}),...(i>=2?{SECTION:1}:{}),...(m.sheet?{WROUGHT:1}:{})}}))
}
// Visibility zones follow the same metric axes as the walking surface.
export function visibility(p,inside,open){
 if(open)return -1
 if(!inside)return 0
 const {x,y,z}=p
 if(y>8&&x<13&&z<16&&x>0&&z>0)return 5
 if(inPassage(x,y,z))return 17
 if(inWestern(x,y,z))return 18
 if(x>54&&y>3.5)return 13
 if(x>47.2&&Math.abs(z-5.962)<2.365&&x<61.674)return 10
 if(x>77.51&&z<5.437&&y<1.047)return 16
 if(x>77.593||x>68.4&&z>8.712&&y< -4.11)return 12
 if(x>54.5)return 11
 if(z>23.04)return 1
 if(z>8.2&&x>19.94&&y>2.17)return 3
 if(z>12.51&&z<19.4&&x>23.13)return 4
 if(x>23.03&&x<25.42&&z>19.4)return 2
 if(z< -20.15&&x<10.91)return 14
 if(z< -10.31&&x>31.07)return 15
 if(z< -10.03&&x>1.997)return 8
 if(x>30||(x>23.39&&z>7.1))return 9
 if(x>11.3&&Math.abs(z)<6.97)return 7
 if(z< -6&&x>5.42)return 8
 if(x+shrineWest<4.48&&x+shrineWest> -3.75&&Math.abs(z)<1.91&&y<3.8)return 6
 if(z>7.199&&x>6.89)return 2
 return 5
}
function selectedIndex(mesh,zone){
 if(mesh.selected?.[zone])return mesh.selected[zone]
 const array=selectedFaces(mesh.name,zone,mesh.high.array)
 mesh.selected??=[]
 return mesh.selected[zone]=array===mesh.high.array?mesh.high:new T.BufferAttribute(array,1)
}
function indicesFor(mesh,zone){
 if(zone<0)return mesh.low
 if(mesh.cache[zone])return mesh.cache[zone]
 let spans=mesh.visibility,bit=1<<zone,n=0
 for(let j=0;j<spans.length;j+=2)if(spans[j]&bit)n+=spans[j+1]
 if(n===mesh.low.count)return mesh.cache[zone]=mesh.low
 let a=mesh.low.array,indices=new a.constructor(n),pos=0,offset=0
 for(let j=0;j<spans.length;j+=2){
  let code=spans[j],count=spans[j+1]
  if(code&bit){indices.set(a.subarray(offset,offset+count),pos);pos+=count}
  offset+=count
 }
 return mesh.cache[zone]=new T.BufferAttribute(indices,1)
}
export async function unpack(path,signal){
 const packed=await bytes(path,signal)
 if(path.endsWith('stone.bin'))performance.mark('geometry-received')
 if(packed[0]!==31||packed[1]!==139)return packed
 let stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(stream).arrayBuffer())
}
function surface(entry,packed,index){
 const {center,scale,us}=entry
 const b=packed,s=new Int16Array(b.buffer,b.byteOffset,b.byteLength/2),count=b.byteLength/16
 const direct=new Uint8Array(count),pos=new Float32Array(count*3),normal=new Int8Array(count*3),uv=new Float32Array(count*2),tint=new Uint8Array(count*4)
 for(let j=0;j<count;j++){
   let a=j*8,t=j*3
   pos[t]=center[0]+scale[0]*s[a];pos[t+1]=center[1]+scale[1]*s[a+1];pos[t+2]=center[2]+scale[2]*s[a+2]
   let x=b[a*2+6]/127-1,y=b[a*2+7]/127-1,z=1-Math.abs(x)-Math.abs(y)
   if(z<0){let nx=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(x))*(y<0?-1:1);x=nx}
   let f=127/Math.sqrt(x*x+y*y+z*z)
   normal[t]=Math.round(x*f);normal[t+1]=Math.round(y*f);normal[t+2]=Math.round(z*f)
   uv[j*2]=s[a+4]/us;uv[j*2+1]=s[a+5]/us
   for(let l=0;l<3;l++)tint[j*4+l]=b[a*2+12+l]
   let alpha=b[a*2+15];tint[j*4+3]=(alpha&127)*2;direct[j]=alpha>>7
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('tint',new T.BufferAttribute(tint,4,true))
 g.setIndex(new T.BufferAttribute(index,1))
 g.boundingBox=new T.Box3(V(...entry.lo),V(...entry.hi))
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 g.direct=direct
 return g
}
function previewTable(image,names,tile,columns){
 const canvas=document.createElement('canvas')
 canvas.width=image.width;canvas.height=image.height
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(image,0,0)
 const out=new Map(),stride=tile*4
 for(let i=0;i<names.length;i++){
   const x=i%columns*tile,y=Math.floor(i/columns)*tile
   const pixels=ctx.getImageData(x,y,tile,tile).data
   const bytes=new Uint8Array(pixels.length)
   for(let row=0;row<tile;row++){
     bytes.set(pixels.subarray(row*stride,(row+1)*stride),(tile-row-1)*stride)
   }
   let t=new T.DataTexture(bytes,tile,tile)
   t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
   t.generateMipmaps=true;t.needsUpdate=true;t.name=names[i]
   out.set(names[i],{value:t,key:names[i],small:t})
 }
 canvas.width=canvas.height=1
 return out
}
const pause=()=>new Promise(fn=>setTimeout(fn,1))
let drumStudy=null,mounted=null
export function currentMount(){return mounted}
export function currentDrum(){return drumStudy}
// Retain just the prefix streams for these studies before releasing
// the original compressed geometry. A study may also be opened first.
const studies=new Map()
let initialMesh
function sourceMesh(){
 // Opening a study from a link can precede the first frame of the
 // tour. Closing that panel must not cancel the world's download.
 return initialMesh??=unpack('data/stone.bin').catch(e=>{
   initialMesh=null
   throw e
 })
}
async function studyStreams(area,signal){
 if(studies.has(area))return studies.get(area)
 const source=location.search.includes('stills')
   ?await unpack('data/stone.bin',signal):await sourceMesh()
 if(signal?.aborted)throw new DOMException('Closed architectural study','AbortError')
 if(!studies.has(area))studies.set(area,areaBase(openMesh(source),area))
 return studies.get(area)
}
export const roomStreams=signal=>studyStreams('helena',signal)
export const portalStreams=signal=>studyStreams('facade',signal)
export const ediculeStreams=signal=>studyStreams('edicule',signal)
async function loadModel(scene,progress){
 performance.mark('geometry-start')
 const sheet=loadSurfaceImage('data/materials.webp')
 const model=openMesh(await sourceMesh())
 initialMesh=null
 for(const area of ['helena','facade','edicule']){
   if(!studies.has(area))studies.set(area,areaBase(model,area))
 }
 // Start the optional packet only once the main model has arrived.
 // Transfer it while decoding the original geometry and its materials.
 const stopDrum=new AbortController()
 const pendingDrum=unpack('data/inner-drum.bin',stopDrum.signal)
   .then(data=>({data})).catch(error=>({error}))
 let {textures,details,glows,sections,names,tile,columns,body}=model
 performance.mark('geometry-inflated')
 progress(.42)
 await ready
 const atlas=await sheet,maps=previewTable(atlas.image,names,tile,columns)
 atlas.dispose()
 function initial(key,repeat){
   let slot=maps.get(key)
   if(!slot)throw Error('Missing preview for '+key)
   slot.repeat=repeat
   if(repeat)slot.value.wrapS=slot.value.wrapT=T.RepeatWrapping
   return slot
 }
 let mats={},objects=[],groups=new Map(),last=performance.now()
 async function attach(entries){
  for(let k=0;k<entries.length;k++){
    const entry=entries[k],{area,part,m,packet}=entry
    const id=m+(area==='saviour'?'!':part==='context'?'~':'')
    const shaders=mats[id]??=shader(textures[m],area==='saviour'?2:+(part==='context'),initial)
    for(const material of shaders)material.defaultAttributeValues.localLamp=[0,0,0]
    const {packed,index}=firstLevel(entry,entry.drum?drumStudy.geometry:body)
    let g=surface(entry,packed,index)
    let mesh=new T.Mesh(g,shaders[0])
    mesh.entry=entry;mesh.originalDrum=isOriginal(entry)
    mesh.packed=entry.drum?null:packed
    mesh.shaders=shaders;mesh.cache=[];mesh.visibility=entry.vis
    mesh.high=mesh.low=g.index;mesh.coarse=g;mesh.fine=null
    mesh.name=[area,part,m].join('.');mesh.userData={area,part,m}
    mesh.detailedZones=0
    scene.add(mesh);objects.push(mesh)
    if(!groups.has(packet))groups.set(packet,{id:packet,meshes:[],maps:new Set(),colors:new Set()})
    let group=groups.get(packet)
    if(!entry.drum){
      group.meshes.push(mesh)
      group.bytes=(group.bytes||0)+entry.count*28+entry.ic*(entry.count>65534?4:2)
    }
    group.maps.add(shaders[0].uniforms.img)
    group.colors.add(shaders[0].uniforms.img)
    group.maps.add(shaders[0].uniforms.detail)
    if(!(k%16)&&performance.now()-last>32){
      if(entries===details)progress(.42+.34*k/details.length)
      await pause()
      last=performance.now()
    }
  }
 }
 await attach(details)
 // A cached or interrupted installation can still open 5.1.
 const cancelDrum=setTimeout(()=>stopDrum.abort(),1800)
 try{
   const {data,error}=await pendingDrum
   if(error)throw error
   drumStudy=drumPackage(model,data)
 }catch(e){
   drumStudy=null
   console.warn('Using the original Rotunda profile.',e.message)
 }finally{clearTimeout(cancelDrum)}
 if(drumStudy){
   Object.assign(textures,drumStudy.textures)
   await attach(drumStudy.details)
 }
 model.body=body=null
 performance.mark('geometry-ready')
 return {objects,glows,sections,groups,initial}
}
export async function createWorld(canvas,progress=()=>{},refresh=()=>{}){
 const mobile=matchMedia('(pointer:coarse)').matches
 const print=location.search.includes('beauty'),prefetch=print||location.search.includes('preload')
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(37,innerWidth/innerHeight,.07,520)
 progress(.06)
 const roomPromise=texture('light','data/light.webp',true)
 const ridgePromise=texture('ridge','data/ridge.webp',true)
 const skyPromise=texture('sky','data/sky.webp',true)
 // A graphics driver can block the browser compositor even in a worker.
 // Keep it out of the opening interaction on slow downloads. On local
 // copies let the check start once the mesh is ready.
 const mesh=loadModel(scene,progress)
 const check=Promise.race([mesh,new Promise(done=>setTimeout(done,4800))]).then(checkGraphics)
 const [{objects,glows,sections,groups,initial},portableOnly]=await Promise.all([mesh,check])
 let probe=null
 if(!portableOnly)try{
   probe=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'})
 }catch{}
 const id=probe?.getExtension('WEBGL_debug_renderer_info')
 const software=!probe||!!id&&emulated(probe.getParameter(id.UNMASKED_RENDERER_WEBGL))||slowCanvas(probe,portableOnly)
 // Software WebGL can block input for minutes compiling and drawing fine
 // surfaces during streaming. Use the dedicated CPU rasterizer for the
 // entire visit on these devices, including the highest-detail setting.
 // Keep hybrid rendering available for equivalence tests and studio output.
 const mixed=print||new URLSearchParams(location.search).has('dual')
 const fallback=!probe||software&&!mixed
 probe?.getExtension('WEBGL_lose_context')?.loseContext()
 let aa=(!software&&!location.search.includes('noaa'))||location.search.includes('msaa')
 let renderer=fallback?null:new T.WebGLRenderer({canvas,alpha:true,antialias:aa,powerPreference:'high-performance',preserveDrawingBuffer:true})
 renderer?.setClearColor(0xebe4d5,0)
 if(fallback)for(const group of groups.values())group.maps=group.colors
 let density=Math.min(mobile?1.52:1.72,devicePixelRatio)
 function resize(scale=1){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  let size=Math.min(density,Math.sqrt(3480000/(innerWidth*innerHeight)))*scale
  renderer?.setSize(Math.round(innerWidth*size),Math.round(innerHeight*size),false)
 }
 resize()
 const motionData=software&&!print?bytes('data/motion.wasm'):null
 progress(.79)
 const shadowSize=Math.min(renderer?.capabilities.maxTextureSize||2048,print?4096:mobile||software?2048:4096)
 const rt=new T.WebGLRenderTarget(shadowSize,shadowSize,{depthBuffer:true})
 const dt=new T.DepthTexture(shadowSize,shadowSize,T.UnsignedIntType)
 dt.magFilter=dt.minFilter=T.LinearFilter;dt.compareFunction=T.LessEqualCompare
 rt.depthTexture=dt
 let cam=new T.OrthographicCamera(-65,65,65,-65,4,251)
 let origin=V(25,10,6)
 cam.position.copy(sun).multiplyScalar(129).add(origin)
 cam.lookAt(origin);cam.updateMatrixWorld()
 matrices.shadowPV.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const farSize=print?3072:Math.min(shadowSize,mobile?1024:2048)
 const streetRT=new T.WebGLRenderTarget(farSize,farSize,{depthBuffer:true})
 const streetDT=new T.DepthTexture(farSize,farSize,T.UnsignedIntType)
 streetDT.magFilter=streetDT.minFilter=T.LinearFilter;streetDT.compareFunction=T.LessEqualCompare
 streetRT.depthTexture=streetDT
 const streetCam=new T.OrthographicCamera(-247,247,247,-247,8,736)
 const target=V(9,12,4)
 streetCam.position.copy(sun).multiplyScalar(369).add(target)
 streetCam.lookAt(target);streetCam.updateMatrixWorld()
 matrices.streetPV.value.multiplyMatrices(streetCam.projectionMatrix,streetCam.matrixWorldInverse)
 const shadowMat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 let drumOn=false,shadowsReady=false
 function useDrum(request){
   const active=!!(drumStudy&&request)
   if(active!==drumOn){
     drumOn=active
     shadowsReady=false
   }
   return active
 }
 let fittings=false,study,loading
 // Store only a fully decoded study. Concurrent requests share one load.
 // A failed load can be retried without rebuilding the church.
 async function loadFittings(){
   if(study)return
   if(loading)return loading
   loading=placeLamps({objects,glows,unpack,loadSurfaceImage,initial,surface,shader,portable,mobile,renderer,pause})
     .then(({mount,placed})=>{
       study=mounted=mount
       for(const m of placed){
         relight(m,m.coarse);relight(m,m.fine)
         objects.push(m);scene.add(m)
       }
     })
   try{await loading}finally{loading=null}
 }
 function useFittings(request){
   const active=!!(study&&request)
   if(fittings!==active){
     // The flame and its bloom move as a pair. Keep the original
     // location in the untouched release data for exact restoration.
     const index=study.halo,xyz=active?study.candle:glows[index].slice(1,4)
     const p=halo.geometry.attributes.position
     for(let j=0;j<4;j++)p.setXYZ(index*4+j,...xyz)
     p.needsUpdate=true
     portable?.positionGlow(index,xyz)
     study.showBacking(active)
     fittings=active
     shadowsReady=false
   }
   return fittings
 }
 function castShadows(){
  const restore=[]
  // The sky, glows and temporary cut caps never cast a shadow.
  for(let m of scene.children)if(!m.shaders){restore.push([m,m.visible]);m.visible=false}
  for(let m of objects){
   const {part,area,m:id}=m.userData
   m.visible=(!m.entry.fittings||fittings)&&drumVisible(m,drumOn)&&(part!=='furnish'||area==='edicule'||area==='chamber')&&area!=='helena'&&area!=='vartan'&&!texturesExcluded.includes(id)
   const {kind,img}=m.shaders[0].uniforms
   if(kind.value>3.5){
     if(!m.leafDepth)m.leafDepth=new T.MeshBasicMaterial({side:T.DoubleSide,map:img.value,alphaTest:.44,colorWrite:false})
     m.leafDepth.map=img.value
     m.material=m.leafDepth
   }else m.material=shadowMat
   m.geometry=software&&!print?m.coarse:(m.fine||m.coarse)
   const index=software&&!print?m.low:m.high
   m.geometry.setIndex(fittings?study.clean(m,index,m.geometry===m.coarse,T.BufferAttribute):index)
   if(!m.geometry.index.count)m.visible=false
  }
  renderer.setRenderTarget(rt);renderer.render(scene,cam)
  // Buildings in this outer square can cast onto other buildings.
  // The interior, undercroft and small objects never reach that far.
  for(let m of objects)if(m.userData.part!=='context')m.visible=false
  renderer.setRenderTarget(streetRT);renderer.render(scene,streetCam);renderer.setRenderTarget(null)
  matrices.streetDepth.value=streetRT.depthTexture
  for(let m of objects)m.visible=true
  for(let [m,v] of restore)m.visible=v
  matrices.shadow.value=rt.depthTexture
 }
 const texturesExcluded=['glass','opal','amber','flame','garnet','oil']
 matrices.radiance.value=await roomPromise
 matrices.ridge.value=await ridgePromise
 const clouds=await skyPromise
 let sky=createSky(scene,clouds,matrices.ridge.value),halo=createGlows(scene,glows,matrices.mood)
 const cuts=createCuts(scene,sections)
 let portable,layer
 if(software&&!print){
  try{
    layer=fallback?canvas:document.createElement('canvas')
    portable=await createPortable(layer,objects,motionData,fallback,clouds.image,matrices.ridge.value.image,glows,matrices.radiance.value.image,mobile)
    if(!fallback){
     layer.className='motion';layer.style.cssText='position:fixed;inset:0;pointer-events:none;display:none'
     canvas.after(layer)
    }
  }catch(e){if(fallback)throw e;else console.warn(e.message)}
 }
 // Load the extra lighting only on request. The byte includes a three-ray
 // visibility value for the lower sun and the local-light share for the
 // hardware and portable paths. Keep the original midday shadow bit.
 let lightingData,waitingLight
 function relight(mesh,g){
   if(!lightingData||!g||g.userData.hasLight)return
   const count=g.attributes.position.count
   const start=g===mesh.coarse?mesh.localCoarse:mesh.localFine
   const source=mesh.entry.fittings?(g===mesh.coarse?study.draft:study.fine).light:
     mesh.entry.drum?drumStudy.light:lightingData
   const values=source.subarray(start,start+count)
   const normals=g.attributes.normal
   if(normals.isInterleavedBufferAttribute&&normals.data.stride===4){
     const bytes=normals.data.array
     for(let i=0,j=3;i<count;i++,j+=4)bytes[j]=(bytes[j]&1)|(values[i]<<1)
   }
   const extra=g===mesh.coarse?mesh.courtCoarse:mesh.courtFine
   if(extra){
     const pools=g.userData.parvis=lightingData.subarray(extra,extra+2*count)
     if(renderer){
       const rgb=new Uint8Array(3*count)
       for(let i=0;i<count;i++){
         rgb[3*i]=values[i];rgb[3*i+1]=pools[2*i];rgb[3*i+2]=pools[2*i+1]
       }
       g.setAttribute('localLamp',new T.BufferAttribute(rgb,3))
     }
   }else if(renderer)g.setAttribute('localLamp',new T.BufferAttribute(values,1))
   g.userData.hasLight=true
 }
 async function lightFields(){
   if(lightingData)return
   if(waitingLight)return waitingLight
   waitingLight=unpack('data/rt/lighting.bin').then(data=>{
     if(data[0]!==86||data[1]!==76||data[2]!==84||data[3]!==50)throw Error('Unknown lighting edition')
     let offset=4,extra=0
     for(const mesh of objects){
       if(mesh.entry.fittings)continue
       const {initial,count}=mesh.entry
       if(mesh.entry.drum){
         mesh.localCoarse=mesh.localFine=extra+1
         extra+=1+count
         continue
       }
       const court=data[offset++]
       if(court!==0&&court!==1)throw Error('Unknown lighting layout')
       mesh.localCoarse=offset
       offset+=initial
       mesh.localFine=count===initial?mesh.localCoarse:offset
       if(count!==initial)offset+=count
       mesh.courtCoarse=court?offset:0
       if(court)offset+=initial*2
       mesh.courtFine=court?(count===initial?mesh.courtCoarse:offset):0
       if(court&&count!==initial)offset+=count*2
     }
     if(offset!==data.length||extra!==(drumStudy?.light.length||0))throw Error('This lighting file needs the matching model.')
     lightingData=data
     for(const m of objects){relight(m,m.coarse);relight(m,m.fine)}
   })
   try{await waitingLight}finally{waitingLight=null}
 }
 // Keep the complete motion meshes resident. A fine mesh is attached once
 // its entire packet has decoded. Coarse and fine motion indices use
 // separate visibility lists and caches.
 async function install(group){
   const data=await unpack('data/zones/'+group.id+'.bin'),staged=[]
   let last=performance.now()
   for(const m of group.meshes){
     const {packed,index}=fineLevel(m.entry,data,m.packed)
     const g=surface(m.entry,packed,index)
     portable?.upload(m,g)
     const extra=roomIndex(m.entry,data)
     const moving=extra&&{cache:[],low:new T.BufferAttribute(extra.index,1),visibility:extra.vis}
     staged.push([m,g,moving])
     if(performance.now()-last>12){await pause();last=performance.now()}
   }
   for(const [m,g,moving] of staged){
     m.fine=g;m.high=g.index;m.moving=moving;relight(m,g)
     m.detailedZones=detailedZones(m.name,m.high.array)
     if(!mobile||prefetch)m.packed=null
   }
   if(!software)shadowsReady=false
   performance.mark('zone-'+group.id)
 }
 const material=async(slot,cap)=>{
    const path='data/'+slot.key+'.webp'
    const image=await loadSurfaceImage(path)
    const picture=image.image,big=Math.max(picture.width,picture.height)
    if(big>cap){
       const sheet=document.createElement('canvas')
       sheet.width=Math.max(1,Math.round(picture.width*cap/big))
       sheet.height=Math.max(1,Math.round(picture.height*cap/big))
       const ctx=sheet.getContext('2d')
       ctx.imageSmoothingQuality='high'
       ctx.drawImage(picture,0,0,sheet.width,sheet.height)
       image.image=sheet
    }
    slot.extent=Math.min(big,cap)
    slot.bytes=image.image.width*image.image.height*4
    if(slot.repeat){
      image.wrapS=image.wrapT=T.RepeatWrapping
      if(/^(alley|pantile|leadSheet|jerusalemStone|clay|limestonePaving|setts)/.test(slot.key))image.anisotropy=4
    }
    else image.anisotropy=4
    image.name=slot.key
    const old=slot.value
    slot.value=image
    portable?.paint(slot)
    if(fallback&&portable){
      // The software path samples its private mip pyramid. Keep the small
      // handle for the shared material and release the source pixels.
      slot.value=slot.small;image.dispose()
    }
    if(old!==slot.small)old.dispose()
    return big>cap?cap:0
 }
 // Mobile GPUs keep a copy of buffers and texture mips in addition to
 // the decoded CPU arrays. Dispose distant resources and reuse the resident
 // packed bases for revisits. Software motion has a fixed address space.
 const release=mobile&&!prefetch?{
   group(group){
     for(const m of group.meshes){
       if(!m.fine)continue
       if(m.geometry===m.fine)m.geometry=m.coarse
       // Restore the full index before releasing the Three.js geometry.
       m.fine.setIndex(m.high);m.fine.dispose()
       m.fine=null;m.high=m.low;m.moving=null;m.selected=null;m.detailedZones=0
       m.coarse.setIndex(m.low)
     }
     if(!software)shadowsReady=false
   },
   surface(slot,cap){
     const old=slot.value
     if(cap&&old!==slot.small){
       const img=old.image
       const scale=cap/Math.max(img.width,img.height)
       const canvas=document.createElement('canvas')
       canvas.width=Math.max(1,Math.round(img.width*scale))
       canvas.height=Math.max(1,Math.round(img.height*scale))
       canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
       const reduced=new T.Texture(canvas)
       reduced.name=old.name;reduced.wrapS=old.wrapS;reduced.wrapT=old.wrapT
       reduced.anisotropy=old.anisotropy;reduced.needsUpdate=true
       slot.value=reduced;slot.extent=cap;slot.bytes=canvas.width*canvas.height*4
     }else if(cap&&fallback&&portable){
       slot.extent=cap
     }else{
       slot.value=slot.small;slot.bytes=slot.extent=0
       portable?.paint(slot)
     }
     if(old!==slot.small)old.dispose()
   }
 }:null
 const stream=manager(groups,install,material,refresh,mobile,software?3:5,release,fallback)
 if(prefetch)await stream.full()
 if(renderer&&!software){castShadows();shadowsReady=true}
 performance.mark('renderer-ready')
 progress(.95)
 const liveCamera=camera
 function render({mood=0,cut=200,walk=0,exposure=1,fast=false,context=true,cpu=false,scale=1,captureCamera=null,rulerNear=0,onlyShrine=false,archDetail=false,uncapped=false,cleared=false,roomsOnly=false,crossCut=200,enhanced=false}={}){
  const camera=captureCamera||liveCamera,pos=camera.position
  if(!lightingData)mood=0
  const low=mood===1
  if((matrices.mood.value===1)!==low){
    if(low)sun.set(-.91,.31,.41).normalize()
    else sun.set(-.54,.855,.63).normalize()
    cam.position.copy(sun).multiplyScalar(129).add(origin)
    cam.lookAt(origin);cam.updateMatrixWorld()
    matrices.shadowPV.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    streetCam.position.copy(sun).multiplyScalar(369).add(target)
    streetCam.lookAt(target);streetCam.updateMatrixWorld()
    matrices.streetPV.value.multiplyMatrices(streetCam.projectionMatrix,streetCam.matrixWorldInverse)
    shadowsReady=false
  }
  sky.material.uniforms.mood.value=matrices.mood.value=mood
  const open=cut<100
  const exterior=!walk&&!open&&pos.distanceTo(V(14,8,6))>40
  const stage=open?2:0
  const region=visibility(pos,walk,open),lean=stream.lean()
  // The surrounding church remains in view. During a fixed close-up the
  // high-resolution queue serves the Edicule before any other room.
  stream.priority(pos,region,cut,onlyShrine||archDetail)
  if(!fast)stream.presented()
  const terrace=region===13
  sky.visible=context&&!open&&(!walk||pos.z>14||terrace)
  halo.visible=walk>.1&&!open&&!terrace
  camera.near=walk?.045:Math.max(.074,Math.min(3,(pos.distanceTo(V(14,8,6))-58)*.066))
  if(rulerNear>camera.near)camera.near=rulerNear
  if(captureCamera?.userData.clip)camera.near=captureCamera.userData.clip
  matrices.radial.value=captureCamera?.userData.warp||0
  camera.updateProjectionMatrix()
  // The print harness and browsers without WASM also use WebGL in motion.
  // Initialise the depth samplers before the first such frame, even if fast.
  if(renderer&&!shadowsReady&&!(portable&&(fast||cpu||fallback))){castShadows();shadowsReady=true}
  const caps=cuts?.update(uncapped?200:cut,onlyShrine,cleared,uncapped?200:crossCut)
  matrices.cut.value=cut
  matrices.crossCut.value=crossCut
  matrices.view.value=terrace?0:walk;matrices.exposure.value=exposure
  for(let m of objects){
   let {area,part}=m.userData
   m.visible=false
   if(m.entry.fittings&&!fittings||!drumVisible(m,drumOn))continue
   const bb=m.geometry.boundingBox
   // Once a room has arrived, retain its finer silhouettes while walking.
   // Keep the first level for low power, site overviews and cut sliders.
   const useRoom=fast&&walk&&enhanced&&!lean&&region>0&&m.moving
   // Retain the complete silhouettes of nearby railings, mouldings
   // and stone facings when their original room has finished loading.
   const keep=fast&&!lean&&m.fine&&region>=0&&(m.detailedZones&(1<<region))
   let index=keep?selectedIndex(m,region):fast?indicesFor(useRoom||m,region):lean?m.low:m.high
   if(bb.min.y>cut||bb.min.z>crossCut||!index.count)continue
   if(cleared&&part==='portable'||roomsOnly&&(area!=='chamber'||part==='packing'))continue
   if(onlyShrine&&(part==='apron'||area!=='chamber'&&area!=='edicule'))continue
   if(part=='context'&&(!context||open))continue
   if(area==='redeemer'&&Math.hypot(pos.x-68.711,pos.z-82.08)<20.5)continue
   if(open&&cut<-.5&&area!=='helena'&&area!=='vartan'&&area!=='east')continue
   if(exterior&&(part=='furnish'||part==='portable'||part==='packing'||part==='apron'||area=='helena'||area=='vartan'))continue
   if(terrace){
    if(part==='furnish'&&area!=='passage'||part==='portable'||part==='packing'||part==='apron'||bb.max.y<3.125&&area!=='helena'&&area!=='vartan')continue
   }else if(walk&&region===18){
    if(!['westgroup','chapels','facade','court','grounds','tower','abutments','precinct','passage','calvary','south','stone'].includes(area)&&part!=='context')continue
    if(bb.distanceToPoint(pos)>59||part==='context'&&pos.x<10.5)continue
   }else if(walk&&region===17){
    if(!['passage','chapels','facade','court','grounds','tower','precinct','abutments','cloister','calvary','east','south','stone'].includes(area)&&part!=='context')continue
    if(bb.distanceToPoint(pos)>64||part==='context'&&pos.x>35&&pos.x<52)continue
    if(pos.x>43&&['tower','stone','calvary','south','court','facade'].includes(area))continue
    if(pos.x<40&&['east','cloister'].includes(area))continue
   }else if(walk){
    if(area==='westgroup'&&(pos.z<20.9||pos.x>29.4))continue
    let deep=pos.x>54.41
    if(deep&&!['helena','vartan','east','cloister'].includes(area))continue
    if(!deep){
     if(pos.x<27&&['helena','vartan','cloister'].includes(area))continue
     if(pos.z<0&&['chapels','tower'].includes(area))continue
     if(pos.z>25&&!['facade','court','tower','chapels','stone','south','cath','grounds','calvary','rotunda','passage','westgroup'].includes(area)&&part!=='context')continue
     if(part=='context'&&(pos.z<18||area=='skyline'||area=='saviour'))continue
     if(bb.distanceToPoint(pos)>57)continue
    }
   }
   m.visible=true
   m.geometry=keep||useRoom?m.fine:fast||lean?m.coarse:m.fine||m.coarse
   m.material=m.shaders[stage+(fast?1:0)]
   m.geometry.setIndex(fittings?study.clean(m,index,m.geometry===m.coarse,T.BufferAttribute):index)
   m.renderOrder=(part=='context'?2000:0)+Math.round(bb.distanceToPoint(pos)*2)
  }
  if(portable&&(fast||fallback||cpu)){
   let info=portable.draw(camera,cut,terrace?0:walk,exposure,fast,scale,caps,sky.visible,crossCut,mood)
   layer.style.display='block'
   if(!fallback)canvas.style.opacity=0
   return info
  }
  if(layer)layer.style.display='none'
  canvas.style.opacity=1
  renderer.render(scene,camera)
  return renderer.info.render
 }
 return {loadFittings,useFittings,get fittings(){return fittings},get hasFittings(){return !!study},
   useDrum,get drum(){return drumOn},hasDrum:!!drumStudy,lightFields,get readyLight(){return !!lightingData},camera,renderer,scene,render,resize,castShadows,glows,objects,T,software,portable,cuts,stream,
   prepare({cut,walk}){stream.priority(camera.position,visibility(camera.position,walk,cut<100),cut)}}
}
