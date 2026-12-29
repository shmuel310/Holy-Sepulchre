// Two views of the east wall of the Chapel of the Angel plus details
// on the reverse. Authoring tool only. The measures and photographic
// controls are in inner/eastWall.py, the credits in the Edicule archive.
#include "projectTile.h"
const Source nearWall("angel28",4500,3002),wide("angel9",3024,4032),west("angel14",2288,1712),rim("angel13",2736,3648);
float lum(C a){return .59f*a.r+.34f*a.g+.07f*a.b;}
C wash(C p,float l,float sat=.38f){
 // Estimate the neutral from diffuse marble. Colour is not
 // recoverable in channels below the noise floor.
 float t=max(12.f,lum(p)),w=l/t;
 C d=p-C{1.50f,.81f,.372f}*t;
 return C{1.063f,.972f,.855f}*l+d*(w*sat);
}
template<class Link> void image(string name,int width,int height,Link fn,int extent=15){
 W=width;H=height;
 Map broad(W*H),sample(W*H);
 #pragma omp parallel for
 for(int i=0;i<W*H;i++){
   float u=(i%W+.5)/W,v=(i/W+.5)/H;
   C c=fn(u,v);
   broad[i]=sample[i]=Tone{c,lum(c)};
 }
 blur(broad,extent);
 vector<C> out(W*H);
 #pragma omp parallel for
 for(int i=0;i<W*H;i++){
   C c=sample[i].rgb;
   float d=sample[i].a-broad[i].a;
   out[i]=c+C{1,.96,.86}*(.215f*clamp(d,-44.f,38.f));
 }
 output("inner/"+name+".webp",out);
 // Low-amplitude response to highlights kept apart from the multi-view
 // geometry. A sculptural cue only. Half-centimetre sampling in X,Y.
 if(name=="eastPanel"||name=="portPatina")return;
 int w=name=="vineUrn"?79:name=="trumpets"?277:217;
 int h=name=="vineUrn"?247:name=="trumpets"?137:129;
 blur(sample,2);
 ofstream f("inner/"+name+".bin",ios::binary);
 for(int j=0;j<h;++j)for(int i=0;i<w;++i){
    float u=float(i)*(W-1)/(w-1),v=float(j)*(H-1)/(h-1);
    auto interp=[&](int x,int y){
      int p=clamp(y,0,H-1)*W+clamp(x,0,W-1);
      return sample[p].a-broad[p].a;
    };
    int x=floor(u),y=floor(v);
    float t=mix(mix(interp(x,y),interp(x+1,y),u-x),mix(interp(x,y+1),interp(x+1,y+1),u-x),v-y);
    signed char q=clamp(int(round(t*1.84f)),-124,124);
    f.put(q);
 }
}
void innerGate(){
 // A pair of figures over a low arch and a dark panel. The projecting lip is modelled in marble separately.
 Quad a{{1837,718},{2610,701},{2610,1116},{1844,1122}},
      b{{1588,1597},{2366,1385},{2382,1892},{1622,1985}};
 image("cherubs",854,461,[&](float u,float v){
   auto p=a.map(u,v),q=b.map(u,v);
   C c=nearWall.filter(p.x,p.y,1.67),j=wide.filter(q.x,q.y,1.23);
   float hl=s(.16,-.14,abs(u-.545));
   auto tone=wash(c,clamp(189.f+2.f*(lum(c)-76.f+18.f*u-24.f*hl),57.f,231.f),.29);
   auto tone2=wash(j,clamp(191.f+2.12f*(lum(j)-68.f+9.f*u-5.f*v),51.f,234.f),.16);
   return mix(tone,tone2,s(.407,-.049,abs(u-.548f)));
 });
 Quad c{{1852,33},{2601,27},{2604,624},{1865,629}},
      d{{1590,1058},{2355,672},{2368,1301},{1594,1558}};
 image("eastPanel",756,591,[&](float u,float v){
   auto p=c.map(u,v),q=d.map(u,v);
   auto a=nearWall.filter(p.x,p.y,1.52),b=wide.filter(q.x,q.y,.947);
   // Shift the boundary to the right of the lantern chain in this view.
   float f=s(.273,.034,u)*s(.805,-.182,u)*s(.858,-.121,v)+s(.79,.121,v)*s(.394,-.133,abs(u-.479));
   f*=s(.28,.027,u);
   if(u>.26&&u<.365&&v<.566&&b.g>45)f=0;
   auto one=wash(a,max(22.f,47+2.33f*(lum(a)-9-14*v*v-12*s(.31,-.19,abs(u-.55))*v)),.46);
   auto two=wash(b,max(22.f,49+1.727f*(lum(b)-7-7*v)),.119);
   return mix(one,two,clamp(f,0.f,1.f))*C{1.083f,1.013f,.962f};
 });
}
// Opposite the gate. A pendent lamp obscures part of the left-hand angel.
// Only within its occluded outline, use a reflected proxy from the other
// angel. The column of the cross is continued in geometry above the image.
void crossRelief(){
  Quad rect{{558,0},{1810,0},{1826,518},{531,636}};
  image("trumpets",1254,565,[&](float u,float v){
    P pt=rect.map(u,v);
    float g=abs(pt.x-920.f),rad=99.f+112.f*s(175,-81,pt.y);
    float occ=s(rad+43,-32,g)*s(340,-57,pt.y)*s(1106,-31,pt.x);
    C a=west.filter(pt.x,pt.y,.577);
    P back={2373-pt.x,pt.y*(.772f+.049f*s(0,149,pt.y))};
    C b=west.filter(back.x,back.y,.75);
    float k=s(.263,-.158,u)*.24+.046;
    return mix(a,b*.954f,occ)*(1.178f+k)*C{1,1.05,1.098};
  });
  Quad side{{1174,1249},{1403,1194},{1426,1988},{1193,2017}};
  image("vineUrn",307,857,[&](float u,float v){
    auto p=side.map(u,v);
    C c=wide.filter(p.x,p.y,.882);
    C relief=wash(c,clamp(146+1.86f*(lum(c)-47.f+25*(1-v)),69.f,224.f),.177);
    float w=s(.474,-.139,abs(u-.5f))*s(.489,-.102,abs(v-.5f));
    return mix(C{159,161,156},relief*C{1.013f,1.152f,1.277f},w);
  });
  // Soiled reveal of the Holy Light port. Retain a narrow stone margin.
  image("portPatina",970,944,[&](float u,float v){
    float x=1412+1258*(u-.5f),y=1689+1621*(v-.5f);
    C a=rim.filter(x,y,.851);
    float r=hypot((u-.515f)/.413f,(v-.51f)/.408f);
    float w=s(1.147,-.132,r);
    return mix(C{205,193,178},a*C{1.061f,1.095f,1.1f},w);
  });
}
int main(){innerGate();crossRelief();}
