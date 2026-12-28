// Calibrated surface of the south-facing mosaic, with an image-plane
// correction estimated from bundle observations on this particular wall.
// Only the angular spread of tile reflections is suppressed.
#include "projection.h"
#include <array>
struct Tie {float x,y,u,v;};
constexpr int nx=285,ny=101;
const float x0=16.f,minY=1.5f,dx=.035,dy=.035;
struct Source:Camera{
 vector<Tie> cloud;
 array<Tie,nx*ny> correction;
 void setup(const string& id){
   ifstream f("bake/entrance.cameras");string s;
   bool found=false;
   while(f){
     auto mark=f.tellg();getline(f,s);
     if(s.find(id+" ")==0){
       f.clear();f.seekg(mark);read(f,"assets/");found=true;break;
     }
   }
   if(!found)throw runtime_error(id);
   ifstream t("bake/mosaic.tracks");
   string n;int count;
   while(t>>n>>count){
     cloud.clear();
     for(int j=0;j<count;j++){
       Tie q;t>>q.x>>q.y>>q.u>>q.v;cloud.push_back(q);
     }
     if(n==id)break;
   }
   if(n!=id)throw runtime_error("missing ties");
   float width=.126;
   #pragma omp parallel for
   for(int i=0;i<nx*ny;i++){
     float x=x0+(i%nx)*dx,y=minY+(i/nx)*dy,w=.006,u=0,v=0;
     for(auto q:cloud){
       float a=x-q.x,b=y-q.y,dist=a*a+b*b;
       if(dist>width*width*12)continue;
       float wt=expf(-dist/(width*width))/(1+.064f*(q.u*q.u+q.v*q.v));
       u+=q.u*wt;v+=q.v*wt;w+=wt;
     }
     correction[i]={x,y,u/w,v/w};
   }
 }
 float readWall(float x,float y,Colour &c)const{
   float u=0,v=0;
   float z=7.184f+.0177f*tanhf((x-21.387f)/2.4f)-.0021f*(y-3.f);
   if(!sample(x,y,z,c,u,v))return 0;
   float a=clamp((x-x0)/dx,.0001f,nx-1.001f),b=clamp((y-minY)/dy,.0001f,ny-1.001f);
   int i=int(b)*nx+int(a);
   a-=int(a);b-=int(b);
   auto add=[&](int n,float f){
     u+=correction[n].u*f;v+=correction[n].v*f;};
   add(i,(1-b)*(1-a));add(i+1,(1-b)*a);add(i+nx,b*(1-a));add(i+nx+1,b*a);
   return point(c,u,v);
 }
};
const int N=5;
Source M[N];
const string names[N]={"groupFront","westGroup","centralGroup","groupWall","stairsign"};
float smooth(float a,float b,float x){return s(a,b-a,x);}
int main(int argc,char**argv){
 W=argc>1?atoi(argv[1]):2956;
 float L=16.302f,R=25.476f,A=1.704f,B=4.442f;
 H=lround(W*(B-A)/(R-L));
 bool debug=argc>2;
 for(int i=0;i<N;i++)M[i].setup(names[i]);
 vector<Colour> col(W*H);
 for(int k=debug?0:N;k<=N;k++){
  int miss=0;
  #pragma omp parallel for reduction(+:miss)
  for(int i=0;i<W*H;i++){
    float x=L+(R-L)*((i%W)+.5f)/W, y=B-(B-A)*((i/W)+.5f)/H;
    if(k<N){
      Colour q{};
      if(M[k].readWall(x,y,q))col[i]=q;
      else col[i]={};
      continue;
    }
    // Distances below use the height and width of the 1250-pixel
    // parallel projection. Masks stay fixed for all output resolutions.
    float u=(x-L)/(R-L)*1250.f,v=(B-y)/(R-L)*1250.f;
    float weight=0;Colour c{};
    for(int j=0;j<N;j++){
      Colour o{};float vis=M[j].readWall(x,y,o);
      if(!vis)continue;
      auto g=[](float x,float y,float cx,float cy,float a,float b){
        float X=(x-cx)/a,Y=(y-cy)/b;
        return smooth(.45f,1.f,X*X+Y*Y);
      };
      float wt=vis;Colour adjust={1,1,1};
      float e=smooth(812,1220,u),upper=smooth(153,76,v);
      float west=smooth(442,333,u);
      float centre=smooth(252,399,u)*smooth(782,699,u);
      float bottomRight=smooth(1118,1227,u)*smooth(87,111,v);
      float topRight=smooth(1179,1220,u)*smooth(127,81,v);
      float halo=expf(-powf((u-750)/93,2)-powf((v-73)/112,2));
      switch(j){
       case 0:{
         // South face, including the corners covered by lanterns in 2015.
         // Recover the shadow of the east pier. Lower gain round the lights.
         float a=1.026f- .191f*halo-.144f*expf(-powf((u-390)/109,2));
         a+=.533f*e+.17f*smooth(1167,1249,u);
         adjust=Colour{.992f,1.124f,1.341f}*a;
         wt*=max(.026f,1-.988f*min(1.f,1.24f*west+1.38f*centre+.934f*bottomRight+.74f*topRight));
         wt*=1-.36f*halo;
         break;
       }
       case 1:{
         // West half under softer illumination. Reduce the old chain shadows.
         float q=1.f+upper*(.56f*expf(-powf((u-122)/19,2)-powf((v-51)/61,2))+.63f*expf(-powf((u-277)/21,2)-powf((v-52)/69,2)));
         wt*=west*1.97f;
         adjust=Colour{1.138f,1.124f,1.021f}*q;
         break;
       }
       case 2:{
         wt*=centre*2.16f*(1-smooth(630,726,u)*smooth(157,80,v))+halo*1.691f*smooth(90,131,v);
         float q=1+upper*.536f*expf(-powf((u-434)/21,2)-powf((v-48)/64,2));
         // Prevent the whitish reflections at the foot from covering the inscription.
         wt*=g(u,v,806,386,123,117);
         adjust=Colour{1.11f,1.031f,.906f}*q;
         break;
       }
       case 3:{
         // The lamps are above v = 110. The right edge lies beyond the
         // easternmost suspension and below the bright glint on the robe.
         wt*=1.961f*(bottomRight+topRight)+.75f*halo*smooth(728,781,u)*smooth(14,37,v);
         adjust={1.001f,.99f,1.062f};
         break;
       }
       case 4:wt*=.0015f;adjust={1.12f,1.222f,1.362f};break;
      }
      weight+=wt;c=c+(o*adjust)*wt;
    }
    if(weight>0)col[i]=c*(1.f/weight);
    else{col[i]={14,14,20};miss++;}
  }
  cerr<<k<<" "<<miss<<" missing of "<<W*H<<endl;
  if(k==N){
    Map low(W*H);
    for(int i=0;i<W*(H/2);i++){
      float x=1250.f*(i%W)/W, y=1250.f*(i/W)/W;
      float t=smooth(660,696,x)*smooth(865,810,x)*smooth(120,96,y);
      auto c=col[i];
      // The central reflection contains a clipped white spot. Compress
      // its chroma, preserving light and dark edges around the title.
      float a=t*smooth(130,190,c.value());
      float v=(c.value()-190)*.48f;
      if(x>=652&&x<884){
        // The missing fine frequencies on the specular spot are taken
        // from the uninterrupted field below the inscription on the left.
        int i2=clamp(int(W*(214+fmod(x,41.f))/1250.f)+W*int((63+fmod(y,57.f))*W/1250.f),0,W*H-1);
        v+=.63f*(col[i2].value()-col[i2+2].value());
      }
      col[i]=c*(1-a)+Colour{208+v,169+v,91+v}*a;
    }
    Map tone(W*H);
    for(int i=0;i<W*(H/2);i++){
      auto a=col[i];
      float y=1250.f*(i/W)/W;
      float w=smooth(98,149,a.value())*smooth(-2,21,a.r-a.g)*smooth(23,64,a.g-a.b)*smooth(147,91,y)*smooth(1,6,y);
      tone[i]={a*w,w};
    }
    blur(tone,W/83);
    for(int i=0;i<W*(H/2);i++){
      float x=1250.f*(i%W)/W, y=1250.f*(i/W)/W;
      float high=139.f+30.f*smooth(488,379,abs(x-563));
      // Match the colour of the same material. Exclude lettering, faces
      // and the blue arc of the emblem. Retain the edges of each tessera.
      auto avg=tone[i].rgb*(1.f/max(.002f,tone[i].a));
      auto c=col[i];
      float w=smooth(.045f,.41f,tone[i].a)*smooth(94,127,c.value())*smooth(-1,20,c.r-c.g)*smooth(19,51,c.g-c.b);
      w*=smooth(high,high-64,y)*.926f;
      float b=smooth(611,280,abs(x-627));
      Colour q={185+18*b,147+15*b,78+9*b};
      col[i]=c+(q-avg)*w;
    }
    for(int i=0;i<W*H;i++)low[i]={col[i],1};
    blur(low,max(1,W/2240));
    for(int i=0;i<W*H;i++)col[i]=col[i]+(col[i]-low[i].rgb)*.27f;
  }
  output(k==N?"assets/passion.webp":"bake/group"+to_string(k)+".webp",col);
 }
}
