// Glazed exposures of the rock of Calvary. Combine registered
// views in model coordinates, with moderate adaptation for camera
// white balance. The diffuse part of the signal is wanted here.
// Gold rails, flowers, internal lamps and glare are treated separately.
#include "projection.h"
#include <cstdint>
#include <map>
#include <sstream>
#include <cassert>
using C=Colour;
struct Stone{
 uint16_t n,m;float x1,x2,z1,z2;
 vector<uint16_t> y;
 void read(ifstream& f){
  f.read((char*)&n,2);f.read((char*)&m,2);
  for(auto t:{&x1,&x2,&z1,&z2})f.read((char*)t,4);
  y.resize((n+1)*(m+1));f.read((char*)y.data(),2*y.size());
  assert(f);
 }
 float height(float x,float z)const{
   float a=clamp((x-x1)/(x2-x1),0.f,1.f)*n,b=clamp((z-z1)/(z2-z1),0.f,1.f)*m;
   int i=min(int(n)-1,int(a)),j=min(int(m)-1,int(b)),index=j*(n+1)+i;
   return 4.f+.0001f*((y[index]*(i+1-a)+y[index+1]*(a-i))*(j+1-b)+(y[index+n+1]*(1+i-a)+y[index+n+2]*(a-i))*(b-j));
 }
};
map<string,Camera> cams;
vector<C> photo(const Stone& g,string name){
 const Camera &cam=cams.at(name);
 vector<C> out(W*H);
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   float z=g.z1+(i+.5f)*(g.z2-g.z1)/W,x=g.x2-(j+.5f)*(g.x2-g.x1)/H;
   float y=g.height(x,z),u,v;C p={};
   cam.sample(x,y,z,p,u,v);
   out[j*W+i]=p;
 }
 return out;
}
C mix(C a,C b,float f){return a*(1.f-f)+b*f;}
// For each point on the model, estimate colour and micro-contrast
// independently. In the north, a moving occluding bar is masked in
// each source photograph by ray intersection at its known height.
struct Frame{
 Camera* im; string key;float gain,w;
 float albedo(C& p,float x,float y,float z,int k)const{
   float i=0,j=0,wt=im->sample(x,y,z,p,i,j);
   if(!wt)return 0;
   float t=(5.108f-y)/(im->c[1]-y),h=x+t*(im->c[0]-x),u=z+t*(im->c[2]-z);
   if(k==0){
     float t2=(4.69f-y)/(im->c[1]-y);float frame=35.658f-.048f*(u-12.129f);
     wt*=s(.087,.036,abs(h-frame))*s(.167,.088,abs(35.641-(x+t2*(im->c[0]-x))));
     wt*=s(12.12,.146,u)*s(13.48,-.081,u);
     if(key=="Far")wt*=s(.4,.25,(z-12.1f))*s(37.26,-.21,x);
   }else{
     wt*=s(.03,.056,abs(h-35.532f))*s(14.931,.088,u)*s(16.381,-.084,u);
     if(key=="Flash")wt*=s(36.731,-.316,x)*s(15.248,.083,z);
     if(key=="Angle")wt*=s(37.448,-.211,x)*s(35.884,.138,x);
     if(key=="Fissure")wt*=s(37.38,-.315,x)*s(35.618,.146,x);
     if(key=="Grey")wt*=s(15.591,-.118,z);
   }
   float mask=1.f-s(219,32,p.value());
   if(k==0)mask=max(.031f,mask);
   float sat=(p.r-p.b)/max(45.f,p.value());
   if(key=="Fissure"||key=="StoneA")p=p*C{.914f,1.006f,1.234f};
   else if(key=="Ash"||key=="West"||key=="WestHigh")p=p*C{.931f,1.009f,1.176f};
   else if(key=="Angle")p=p*C{.959f,1.f,1.104f};
   else if(key=="Flash")p=p*C{1.059f,1.007f,.965f};
   p=p*gain;
   if(abs(sat)>.687)mask*=.113f;
   wt*=w*mask*mask;
   return wt;
 }
};
Frame frame(string k,float g,float w){return {&cams.at("gol"+k),k,g,w};}
float vf(float a){return a-floor(a);}
void mapStone(const Stone&g,int k){
 vector<Frame> a;
 if(k==0)a={frame("Ash",.918,1.3),frame("WestHigh",.885,.59),frame("West",.85,.163),frame("Far",1.345,.112)};
 else a={frame("Angle",1.247,1.7),frame("Fissure",1.094,.96),frame("StoneA",1.174,.43),frame("Grey",1.349,.053),frame("Flash",1.272,1.23)};
 vector<Tone> ref(W*H),B(W*H);vector<C> out(W*H);
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float z=g.z1+(i+.5f)*(g.z2-g.z1)/W,x=g.x2-(j+.5f)*(g.x2-g.x1)/H;
  float y=g.height(x,z);
  C sum={};float wt=.0f;
  for(auto &im:a){
    C c={};float v=im.albedo(c,x,y,z,k);
    sum=sum+c*(v*v);
    wt+=v*v;
  }
  C neutral={155,144,127};
  C colour=wt>1.e-9f?sum*(1.f/wt):neutral;
  float conf=wt<1.e-9?0.f:clamp(pow(wt,.18f),.126f,1.f);
  // Exclude lettering and metallic highlights at the frame edge.
  if(!k)conf*=s(35.747,.283,x)*s(37.439,-.324,x)*s(12.165,.221,z)*s(13.396,-.133,z)*s(92,36,colour.value());
  else conf*=s(35.683,.221,x)*s(37.566,-.263,x)*s(14.932,.074,z)*s(16.313,-.107,z);
  ref[i+j*W]={colour,conf};B[i+j*W]={colour*conf,conf};
 }
 blur(B,max(3,W/37));
 auto detail=[&](int id){
    float original=ref[id].rgb.value(),local=(B[id].rgb.value()+.05f*original)/(B[id].a+.05f);
    float gain=clamp(original/max(11.f,local)-1.f,-.62f,.53f);
    float exposure=clamp((local-143.f)*.279f,-30.f,28.f);
    C p=ref[id].rgb,q=p-C{original,original,original};
    return C{165+exposure,155+exposure,142+exposure}*(1.f+gain*1.143f)+q*.344f;
 };
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   float u=(i+.5f)/W,v=(j+.5f)/H;
   float x=g.x2-v*(g.x2-g.x1),z=g.z1+u*(g.z2-g.z1);
   int id=i+j*W;
   float f=ref[id].a;
   // Diffuse limestone detail from the neighbouring ledge is an
   // approximation on the shaded underside and under the brackets.
   float a=u+.039f*sin(14*v+7*u),b=v+.03f*cos(15*u);
   float du=k?.636f+.177f*(.5f+.5f*sin(15*a)):.237f+.386f*(.5f+.5f*sin(6*a));
   float dv=.247f+.212f*(.5f+.5f*cos(9.918f*b));
   int j2=int(du*W)+int(dv*H)*W;
   // Add local detail to the low-confidence area at this scale.
   // Sample a visible patch of the same stone. Reflect at seams.
   auto surface=[&](float a){return abs(2.f*vf(.5f*a)-1.f);};
   C r0=detail(id),r2=detail(j2);
   float du0=surface(u*4.61f+.072f*sin(v*9.17f));
   float dv0=surface(v*5.47f+.131f*cos(u*7.49f));
   C replace{};
   if(k){
     cams.at("golAngle").point(replace,736.f+du0*264,943.f+dv0*318);
     replace=replace*C{1.033,1.077,1.138};
   }else{
     cams.at("golAsh").point(replace,579.f+du0*118,203.f+dv0*93);
     replace=replace*C{.911,.966,1.073};
   }
   replace=replace*(157/max(76.f,replace.value()*.52f+76.f));
   C natural=mix(C{167,152,135},r2,.245f)*.406f+replace*.594f;
   float c1=s(.026,.59,f);
   C c=mix(natural,r0,c1);
   if(k==0){
     if(c1>.65f&&c.value()<107.f)c=mix(c,natural,s(107,-46,c.value()));
     float blend=s(.07,.14,u)*s(.858,-.183,u);
     c=mix(c,natural,.416f*blend);
   }
   if(k)c=mix(c,natural,.138f);
   out[id]=c;
 }
 output(k?"assets/calSouth.webp":"assets/calNorth.webp",out);
}
int main(int argc,char**argv){
 ifstream info("bake/calvary.cameras");
 string line;
 while(info.peek()!=EOF){
   if(char(info.peek())=='g'){
     Camera c;c.read(info,"assets/");cams[c.name]=c;
   }
   getline(info,line);
 }
 ifstream input("model/golgotha.bin",ios::binary);
 Stone g[2];g[0].read(input);g[1].read(input);
 W=argc>1?atoi(argv[1]):448;
 for(int k=0;k<2;k++){
   auto &t=g[k];H=round(W*(t.x2-t.x1)/(t.z2-t.z1));
   if(argc==2)mapStone(t,k);
   if(argc>=3&&atoi(argv[2])==k)for(int i=3;i<argc;i++)output("../scratch/latin/"+string(argv[i])+".webp",photo(t,"gol"+string(argv[i])));
 }
}
