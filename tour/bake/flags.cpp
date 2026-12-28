// Perspective correction for the rectangular stone apron and south lane.
// For each camera use the same sloped surface as the model and the walk.
#include "courtPhotometry.h"
Relief<401,501>* grade=nullptr;
void check(string name,float X,float Z,float a,float b,float density){
 W=round(a*density); H=round(b*density);
 vector<Colour> col(W*H); Eye source;source.open(name);
 #pragma omp parallel for
 for(int k=0;k<W*H;k++){
    float u,v,x=X+float(k%W)/density,z=Z+float(k/W)/density;
    Colour c={};
    float e=source.look(x,(*grade)(x,z),z,c,u,v);
    if(e<=0)c={42,42,50};
    if((k%W)%int(density)==0 || (k/W)%int(density)==0)c=c*.5f+Colour{114,33,0};
    col[k]=c;
 }
 output("bake/"+name+"-test.webp",col);
}
// Work in orthogonal coordinates close to the alignment of the long beds.
// Four alternatives bridge the boundary of the sample. Damp low-frequency
// changes in viewing exposure before deriving the normal map.
float lrp(float a,float b,float t){return a+(b-a)*t;}
float frac(float a){return a-floorf(a);}
float grainId(int a,int b){
   unsigned x=unsigned(a)*0x9e3779b9U+unsigned(b)*0x4210c085U;
   x^=x>>15; x*=2246822519U; x^=x>>13;return float(x%65536U)/65536.f;
}
void flags(string target,string name,float X,float Z,float A,float B,float angle,int w,int h,bool lane){
 W=w;H=h;
 Eye cam;cam.open(name);
 vector<Colour> px(W*H);Map avg(W*H);
 int holes=0;
 #pragma omp parallel for reduction(+:holes)
 for(int n=0;n<W*H;n++){
   float u=(.5f+n%W)/W,v=(.5f+n/W)/H;
   float x=(u-.5f)*A,z=(v-.5f)*B;
   float edge=.043f;
   float weight=0;Colour col{};
   for(int i=-1;i<=1;i++){
     float a=x+i*A,du=s(.5f+edge,-2*edge,abs(a)/A);
     if(du<.0001f)continue;
     for(int j=-1;j<=1;j++){
       float b=z+j*B,dv=s(.5f+edge,-2*edge,abs(b)/B);
       if(dv<.0001f)continue;
       float x0=X+a*cos(angle)-b*sin(angle),z0=Z+b*cos(angle)+a*sin(angle);
       Colour p{};float ox,oy;
       float k=cam.look(x0,(*grade)(x0,z0),z0,p,ox,oy);
       float m=du*dv*(k>0?1:0);
       col=col+p*m;
       weight+=m;
     }
   }
   if(weight<=.001f){holes++;col={123,119,108};}
   else col=col*(1.f/weight);
   px[n]=col;avg[n]={col,1.f};
 }
 cerr<<target<<" unobserved "<<holes<<" of "<<W*H<<endl;
 blur(avg,int(W*.084f));
 vector<float> heights(W*H);
 #pragma omp parallel for
 for(int i=0;i<W*H;i++){
   float r=(.5f+i%W)/W,t=(.5f+i/W)/H;
   float k=avg[i].rgb.value(),l=px[i].value(),v=clamp((l-k)/max(k,31.f),-.7f,.6f);
   // A restrained contrast boost restores joint profiles at normal walking distance.
   float gain=lane?1.21f:1.86f;
   float cover=lane?(.91f+.09f*clamp(k/146,.35f,1.51f)):(.95f+.05f*k/130);
   Colour c={149,138,120};
   float pepper=grainId(i%W,i/W)+.65f*grainId((i%W)/2,(i/W)/2)-.825f;
   float tone=1+gain*v+pepper*.041f;
   px[i]=c*(tone*cover)+(px[i]-avg[i].rgb+Colour{-v*k,-v*k,-v*k})*.991f;
   heights[i]=min(.071f,v)*(lane?.019f:.024f)+.00023f*pepper;
 }
 output("assets/"+target+".webp",px);
 for(int i=0;i<W*H;i++){
    auto a=[&](int x,int z){return heights[((i%W+x+W)%W)+((i/W+z+H)%H)*W];};
    float du=(a(-1,0)-a(1,0))*.5f*W/A,dv=(a(0,1)-a(0,-1))*.5f*H/B;
    float inv=126.f/sqrt(1+du*du+dv*dv);
    px[i]={128+du*inv,128+dv*inv,128+inv};
 }
 output("assets/"+target+"N.webp",px);
}
int main(int argc,char**argv){
 Relief<401,501> ground("../bake/grades",-20,-20,10);
 grade=&ground;
 if(argc==1){
   check("yardBlocks",-14,-6,8,9,128);
   check("yardWall",-14,-6,8,9,128);
   check("yardPaving",-8,9,7,7,152);
   check("yardLow",-8,9,7,7,152);
   return 0;
 }
 flags("flagstone","yardBlocks",-10.213f,-.622f,2.752f,4.141f,.148f,916,1316,false);
 flags("setts","yardPaving",-4.679f,12.386f,2.604f,1.863f,-.05f,902,632,true);
}
