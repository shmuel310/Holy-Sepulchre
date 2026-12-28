// Rectify the face of the rock on a shared depth grid. Use the predicted
// position of a ray at the glass to exclude the frame, hinge and latch.
// The lettered frame and the source credits are retained in the gallery.
#include "projection.h"
#include <array>
#include <cstdint>
constexpr int W0=155,H0=137;
array<int16_t,W0*H0> depth;
float relief(float u,float v){
 const float x=u*(W0-1),y=v*(H0-1);
 int a=min(W0-2,int(x)),b=min(H0-2,int(y)),i=b*W0+a;
 float s=x-a,t=y-b;
 return .001f*((1-t)*((1-s)*depth[i]+s*depth[i+1])+t*((1-s)*depth[i+W0]+s*depth[i+W0+1]));
}
struct View:Camera{
 float vis(float x,float y,float z){
  // The door is inclined in plan and fractionally out of plumb.
  float a=c[0]+.353f*c[2]+.031f*c[1];
  float t=(1.543f-a)/(x+.353f*z+.031f*y-a);
  float Y=c[1]+t*(y-c[1]),Z=c[2]+t*(z-c[2]);
  float margin=min({Z-.063f,.796f-Z,Y-1.254f,1.984f-Y});
  if(name=="fissureN")margin=min(margin,hypotf(Z-.211f,Y-1.905f)-.042f);
  float handle=max(Z-.125f,abs(Y-1.626f)-.097f);
  return s(.0,.063,min(margin,handle));
 }
};
int main(int argc,char**argv){
 W=argc>1?stoi(argv[1]):1460;H=round(W*(1.120/1.245));
 ifstream grid("model/adamRock.bin",ios::binary);
 if(!grid.read((char*)depth.data(),depth.size()*sizeof(int16_t)))return 1;
 ifstream f("bake/adam.cameras");
 array<View,10> cam;
 for(auto& q:cam)q.read(f,"assets/");
 vector<Colour> plate(W*H);
 Map layer(W*H);
 int missing=0;
 #pragma omp parallel for reduction(+:missing)
 for(int i=0;i<W*H;i++){
   float u=(i%W+.5f)/W,v=1.f-(i/W+.5f)/H;
   float x=relief(u,v),y=1.053f+v*1.12f,z=-.093f+1.245f*u;
   float w=0;Colour c{};
   for(int j:{5,6,7,8,0,1,2,3}){
    View& a=cam[j];
    float t=a.vis(x,y,z);
    if(t<=0)continue;
    float U,V;Colour q{};
    t*=a.sample(x,y,z,q,U,V);if(t<=0)continue;
    if(j==5){
     // Steeper shadows toward the top of the window.
     q=q*Colour{1.24f,1.21f,1.32f}*(.844f+.301f*s(1.3f,.66f,y));
     t*=4.f+12.f*s(.157f,.29f,z);
    }else if(j==6){
     q=q*Colour{1.119f,1.123f,1.247f};
     t*=2.337f;
    }else if(j==7){
     q=q*Colour{.839f,.792f,.728f};t*=1.514f;
    }else if(j==8){
     q=q*Colour{1.02f,.941f,.92f};t*=2.12f;
    }else if(j==3){
     q=q*Colour{1.21f,1.216f,1.32f};t*=.923f;
    }else {
     q=q*Colour{.785f,.814f,.936f};t*=.328f;
    }
    c=c+q*t;w+=t;
   }
   if(w>0){
    c=c*(1.f/w);
    c=c*(.956f+min(.211f,15.f/max(.1f,c.value())));
    layer[i]={c,1.f};
   }else missing++;
 }
 cerr<<"Projected "<<W*H-missing<<" / "<<W*H<<" incl masked perimeter."<<endl;
 // Extend local rock colours into the shadowed margins without duplicating
 // the fissure. These surfaces lie behind the frame at the centre view.
 for(int n:{2,5,12,27,61,123,245}){
   Map prev=layer;
   blur(prev,n);
   #pragma omp parallel for
   for(int i=0;i<W*H;i++){
    if(layer[i].a>0||prev[i].a<.023f)continue;
    layer[i]={prev[i].rgb*(.96f/prev[i].a),1.f};
   }
 }
 for(int i=0;i<W*H;i++)plate[i]=layer[i].rgb;
 output("assets/adamStone.webp",plate);
}