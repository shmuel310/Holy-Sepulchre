// Surface colour and small form cues for the burial bench, derived
// from oblique photographs. No subsurface interpretation is intended.
// inner/benchImage.py gives the control sets at the 1280 px working size.
#include "projectTile.h"
const Source broad("tomb11",4032,3024),angle("tomb12",3024,4032),
             west("tomb46",2560,1920),east("tomb48",2560,1920);
struct Field {
 const Source& src;
 float a,b,c,d,e,f,g,h;
 C get(float x,float z)const{
   float w=(src.w/1280.f)/(1+g*x+h*z);
   return src.pt(w*(a*x+b*z+c)-.5,w*(d*x+e*z+f)-.5);
 }
};
const Field A{broad,283.19917,-871.65081,424.23578,-159.88222,-7.75167,594.69991,-.55466,-.91186},
 B{angle,72.93255,-1181.87986,371.90582,-342.623,-512.47384,1042.59395,-.77323,-.8106},
 D{west,932.06563,-1327.51459,416.32492,234.68996,-144.51474,1023.96089,-.31492,-.87479},
 E{east,1984.06553,-123.49434,976.70255,-70.7303,-129.53206,1091.39939,.56849,-1.34977};
float L(C a){return .49f*a.r+.42f*a.g+.09f*a.b;}
float zone(float x,float lo,float hi,float r){return s(lo,r,x)*s(hi,-r,x);}
float stone(float x,float z){
  // Top surface only. The lip and transverse joint are separate geometry.
  bool right=x>-.023f*z-.009f;
  if(right) x=.034f+abs(x-.034f);
  else x=-.049f-abs(x+.049f);
  x=clamp(x,-.759f,.755f);
  z=-.627f+abs(z+.627f);
  z=.009f-abs(.009f-z);
  if(right){
    float edge=-.487f+.016f*s(.109,.3,x)-.114f*s(.372,.077,x);
    // Turn the stone back under the cloth to keep the hidden portion dark.
    if(z<edge)z=edge+.307f*(edge-z)+.006f*sin(13.4f*x);
    float z1=z+.005f*x;
    C a=A.get(x,z1);
    // Uneven lighting beyond the edge of the candlelight.
    float shadow=.372*s(.49,.053,x)+.409*s(.481,.232,x);
    float value=(L(a)+22)/(1-shadow*.707f);
    if(x>.485f&&z<-.111f){
      C e=E.get(x,z);
      float wt=zone(x,.492,.763,.065)*s(-.161,-.114,z+.29f*(x-.502f))*s(-.622,.082,z);
      value=mix(value,114+L(e)*.477f,wt);
    }
    return value;
  }else{
    // Much of the west slab in the new view is in shadow. The 2006
    // photograph provides the inclusion and the worn surface immediately
    // around it. Preserve the distinction between the two pieces of stone.
    float u=-x;
    float edge=-.476f+.009f*s(.158,.121,u)-.103f*s(.294,.146,u);
    if(z<edge)z=edge+.307f*(edge-z)+.006f*sin(13.4f*x);
    C a=B.get(x,z);
    float value=31+L(a)*.886f;
    float shadow=s(.215,-.046,hypot(u-.382f,z+.394f));
    value+=38*shadow+22*s(.32,.356,u)+14*s(-.058,.088,z);
    if(u<.343f){
       C d=D.get(x-.026f,z+.02f);
       float wt=zone(u,.062,.336,.082)*zone(z,-.534,-.064,.055);
       value=mix(value,42+L(d)*.766f,wt);
    }
    if(u>.298f){
      float z2=z+.018f*cos(u*12.4f);
      // The cup body projects away from the contact point. Use a different
      // patch of the same marble where both views are obscured.
      float u2=.301f+.133f*fabs(remainderf(3.27f*u+z*.128f,2.f));
      float d=.112f+.092f*fabs(remainderf(5.8f*z+1.65f*u,2.f));
      C alt=D.get(-u2,-d);
      float level=62+L(alt)*.896f;
      float cut=s(.036,.079,u-.339f)*s(-.25,-.082,z2-.66*(u-.441f));
      float w=max(s(.287,.054,u)*s(-.074,-.122,z),cut);
      value=mix(value,level,w)+s(.565,-.137,u)*s(.285,.058,u)*zone(z,-.208,-.052,.056)*14;
    }
    return value;
  }
}
void slab(){
 W=2720;H=1360;
 Map base(W*H);
 #pragma omp parallel for
 for(int i=0;i<W*H;++i){
   float x=(i%W+.5f)*1.68f/W-.84f,z=(i/W+.5f)*.84f/H-.748f;
   base[i]={{x,z,0},stone(x,z)};
 }
 auto broad=base;
 blur(broad,72);
 auto high=base;
 blur(high,5);
 vector<C> pixels(W*H);
 #pragma omp parallel for
 for(int i=0;i<W*H;++i){
   float x=base[i].rgb.r,z=base[i].rgb.g;
   float p=base[i].a,k=broad[i].a;
   float d=p-high[i].a;
   float w=s(.03,.22,abs(x))*s(-.652,.23,z)*s(-.01,-.16,z);
   bool right=x>-.009f-.022f*z;
   float r=right?199+5.5f*s(.4,.188,x):189+6*s(.296,.23,-x);
   float broadShade=clamp(k-(right?161:148),-42.f,39.f);
   float l=r+1.02f*(p-k)+.62f*d+.44f*broadShade-11*w;
   l=clamp(l,98.f,242.f);
   float wear=s(211,-57,l);
   C neutral=mix(C{1.037,.995,.952},C{1.088,.966,.849},wear);
   pixels[i]=neutral*l;
 }
 output("inner/benchStone.webp",pixels);
}
int main(){slab();}
