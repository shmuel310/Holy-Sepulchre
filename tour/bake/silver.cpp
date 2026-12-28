// Two repoussé figures. The close frame has no lamp suspended in
// front of either face. In the lower part the edge of the altar crosses
// each view. Use the farther views to complete the fall of each robe.
#include "projection.h"
#include <cstdint>
#include <map>
#include <cassert>
using C=Colour;
map<string,Camera> cams;
C mix(C a,C b,float t){return a*(1-t)+b*t;}
int main(){
 ifstream info("bake/calvary.cameras");
 string line;
 while(info.peek()!=EOF){
   if(char(info.peek())=='g'){
     Camera c;c.read(info,"assets/");
     if(c.name=="golRelief"||c.name=="golCirclet"||c.name=="golBookend"||c.name=="golWide")cams[c.name]=c;
     else WebPFree(c.pix);
   }
   getline(info,line);
 }
 W=620;H=1538;
 for(bool j:{false,true}){
   vector<C> out(W*H);
   float mean=j?37.456:37.4157,side=j?15.525:12.842;
   #pragma omp parallel for
   for(int y=0;y<H;y++)for(int x=0;x<W;x++){
     float u=73+(x+.5f)*.545f,v=51+(y+.5f)*.555f,a=(u-224.5f)/440,b=(479.5f-v)/440;
     auto P=[&](const char* c,float du=0,float dv=0){
        auto& cam=cams.at(c);
        float ma=a+du/440,mb=b-dv/440;
        float X=mean+ma*(j?.1058f:-.0225f)+mb*(j?.0271f:.0199f);
        C p{};float i,k;cam.sample(X,6.12f+mb,side+ma,p,i,k);
        return p;
     };
     C main=P("golRelief");
     if(j){
        // Candlestick at left, just touching the outside of his sleeve.
        auto side=P("golCirclet",.5f,-1.1f)*C{1.089f,1.018f,.989f};
        float m=(1-s(142,22,u))*s(264,40,v);
        main=mix(main,side,m);
        float t=s(511+.205f*(u-85),72,v);
        auto low=P("golBookend")*C{.685f,.639f,.609f};
        main=mix(main,low,t);
        main=main*C{1.017f,1.059f,1.094f};
     }else{
        auto low=P("golWide",min(0.f,(303-u)*.13f),-.35f)*C{.876f,.841f,.811f};
        float t=s(729,68,v);
        if(u>335 && v<766)t*=s(748,18,v);
        main=mix(main,low,t);
        main=main*C{1.05f,1.099f,1.116f};
     }
     out[y*W+x]=main;
   }
   output(j?"assets/golJohn.webp":"assets/golMother.webp",out);
 }
}
