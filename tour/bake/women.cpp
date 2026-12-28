// The Armenian mosaic. Project the high resolution photographs onto
// the fitted plane before placing the decoration on the straight wall.
// Camera indices in women.cameras preserve the order of the source views.
#include "projection.h"
#include <array>
array<Camera,10> view;
void plane(float u,float v, float& x, float& y, float& z){
 z=16.12f-4.62f*u;
 y=.873f+7.706f*v;
 x=2.3574f+.0288f*y+.0003f*z;
}
int main(int argc,char**argv){
 ifstream file("bake/women.cameras");
 for(auto& q:view)q.read(file,"assets/");
 W=argc>1?atoi(argv[1]):668;
 H=round(W*7.706f/4.62f);
 vector<Colour> out(W*H);
 #pragma omp parallel for
 for(int i=0;i<W*H;i++){
   float x,y,z,U,V;Colour q{};
   float u=(i%W+.5f)/W, v=1.f-(i/W+.5f)/H;
   plane(u,v,x,y,z);
   float a=u*668,b=(1-v)*1114;
   auto part=[](float lo,float hi,float f,float t){return s(lo-f,f,t)*s(-hi-f,f,-t);};
   auto crop=[&](float l,float t,float r,float d,float f){return part(l,r,f,a)*part(t,d,f,b);};
   auto coord=[&](int j,float a0,float b0){
     float X,Y,Z;Colour t{};
     plane(a0/668.f,1.f-b0/1114.f,X,Y,Z);
     view[j].sample(X,Y,Z,t,U,V);
     return t;
   };
   auto mix=[](Colour a,Colour b,float k){return a*(1-k)+b*k;};
   auto A=coord(0,a,b)*Colour{1.844f,1.786f,1.977f};
   auto B=coord(1,a-1.f,b+1.6f)*Colour{1.151f,1.123f,1.057f};
   auto C=coord(4,a+1.f,b);
   auto D=coord(2,a-.2f,b+1.2f);
   auto E=coord(3,a+1.5f,b+1.1f);
   // The eastern view has the clearest face and shoulders. Use the high
   // side view behind the chain that passes over the second angel.
   float f=crop(266,57,351,364,33);
   f=max(f,crop(287,4,324,285,12));
   f=max(f,crop(57,117,131,420,28));
   f=max(f,crop(83,0,121,131,18));
   auto gain=[](Colour c,float g){return c*(1.f+g/max(38.f,c.value()));};
   Colour result=mix(A,gain(B*Colour{1.f,.969f,.862f},15),f);
   result=mix(result,gain(C*Colour{1.495f,1.575f,1.688f},3),max(crop(231,102,244,467,9),crop(218,414,247,463,12)));
   result=mix(result,D*Colour{.526f,.496f,.449f},crop(232,45,244,228,16));
   result=mix(result,gain(B,13),crop(231,6,250,62,13));
   // The background wall behind the centre of the hanging lamp
   // continues the bands to the right of the cross.
   float h=crop(207,544,262,622,9);
   h=max(h,crop(231,471,243,531,5));
   h=max(h,crop(230,517,241,633,5));
   auto band=coord(0,399.f+(a-231)*.93f,b+3.f);
   result=mix(result,band*Colour{1.846f,1.81f,1.875f},h);
   // Left edge of the photograph falls behind a column.
   auto side=mix(B*Colour{.938f,.841f,.799f},gain(E*Colour{1.78f,1.69f,1.62f},-9),s(638,118,b));
   result=mix(result,side,max(crop(0,512,76,838,21),crop(0,760,24,915,12)));
   // Glare near the lectern and the support rails at the foot.
   result=mix(result,coord(0,max(32.f,a+27),b)*Colour{1.575f,1.508f,1.624f},crop(0,854,27,1097,6));
   float norm=1.f-.146f*s(411,244,a)*s(512,207,b)-.069f*s(833,87,b);
   result=result*norm;
   if(b<470.f){ // compensate the lamps' yellow cast over the deep blue field
     float k=s(-476,12,-b)*s(-.11f,.25f,(result.b-result.r)/max(57.f,result.value()));
     result=mix(result,result*Colour{.73f,.906f,1.24f},k);
   }
   out[i]=result;
 }
 output("assets/watchMosaic.webp",out);
}
