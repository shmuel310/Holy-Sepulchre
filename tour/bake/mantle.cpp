// Sample the robe and dark lining in the measured image plane.
// There is a real 3D sword in front of this surface. Repeat the colour
// of adjacent folds within the silhouette to avoid a second blade.
#include "projection.h"
#include <sstream>
float cut(float x,float r){return 1-s(r-1.2f,1.7f,abs(x));}
int main(){
 ifstream file("bake/calvary.cameras");
 string line;
 Camera c{};
 while(getline(file,line)){
  if(line.substr(0,9)=="veilFace "){
   auto n=file.tellg();file.seekg(n-streamoff(line.size()+1));c.read(file,"assets/");break;
  }
 }
 if(!c.W)return 1;
 W=1140;H=2068;
 vector<Colour> a(W*H);
 auto sample=[&](float u,float v){
    Colour c0={};c.point(c0,min(925.2f,u),v);return c0;
 };
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   float u=364+(x+.5f)*.5f,v=244+(y+.5f)*.5f;
   auto p=sample(u,v);
   float h=(v-713.4f)*.784f-(u-893.7f)*.621f;
   float b=(u-893.7f)*.784f+(v-713.4f)*.621f;
   b-=.35f+.026f*max(h,0.f);
   // Blade, pommel and gilt cross guard have different widths.
   float r=8.85f-1.05f*s(25,206,h)+.45f*s(133,53,h);
   if(h< -34)r=14.2;
   if(abs(h)<11)r=41;
   float mask=s(-71,4,h)*(1-s(237,9,h))*cut(b,r);
   if(mask>0){
      // Sample across the blade, leaving real highlights and shading
      // in the exposed velvet and the gold heart.
      float t=s(-r,r*2,b);
      float l=r+2.8f+.22f*(r-abs(b));
      auto off=[&](float d){return sample(u+.784f*(d-b),v+.621f*(d-b));};
      auto c0=off(-l),c1=off(l);
      if(h<20||u+.784f*(l-b)>922)c1=c0;
      if(abs(h)<19){float ratio=s(13,6,abs(h));auto velvet=sample(842.5f+.33f*b,717.f+h*.76f+.23f*b);c1=c0=c0*ratio+velvet*(1.f-ratio);}
      if(h< -14&&u>914){c1=c0=sample(u-38,v-10);}
      auto paint=c0*(1-t)+c1*t;
      p=p*(1-mask)+paint*mask;
   }
   a[y*W+x]=p;
 }
 output("assets/veilLining.webp",a);
 WebPFree(c.pix);
}
