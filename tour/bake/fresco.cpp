// Radial disk of the ellipsoidal painted vault. The light and chain
// positions change between views. Avoid their cones along the surface.
// f/angle warp and pole location correspond to model/helenaCupola.mjs.
#include "projection.h"
#include <array>
constexpr double pi=M_PI;
using Four=array<Camera,4>;
float coverage(int j,float r,float x,float y,float z,Colour& v0,Four& views,bool drum){
 float u,v;
 float q=views[j].sample(x,y,z,v0,u,v);
 if(q==0)return 0;
 float w=0;
 if(j==0){
   float d=abs(u-(593-.149f*(v-260)));
   float cable=s(242,9,v)*(1-s(4.f+4.f*s(260,289,v),8,d));
   w=(1.03f+s(.2,1.21,-z)*.06f)*s(1.58,-1.15,z)*(1-cable);
 }
 if(j==1){
   float d=abs(u-(680+.114f*(v-151)));
   float cable=s(148,16,v)*(1-s(5.f,14,d));
   w=(.823f+.358f*s(.55,1,z))*s(-1.75,2.35,z)*(1-cable);
   float f=s(183,-92,v)*(.41f+.59f*s(120,27,v));
   v0=v0*Colour{1.084f-.045f*s(188,79,v),1.09f,1.071f}+Colour{12,10,12}*f;
 }
 if(j==2){
   float d=abs(u-(662-.118f*(v-252)));
   float cable=s(229,13,v)*(1-s(10,10,d));
   w=.914f*s(192,79,v)*(1-cable);
   v0=v0*Colour{.982,.994,1.01};
 }
 if(j==3){
   float d=abs(u-653);
   w=.32f*s(198,77,v)*s(6.5,11,d);
   v0=v0*Colour{1.55,1.57,1.61};
 }
 return w*q;
}
int main(int argc,char** argv){
 if(argc<3)return 1;
 W=H=atoi(argv[2]);
 string dst=argv[1];
 ifstream f("bake/helena.cameras");
 Four views;
 for(auto& v:views)v.read(f);
 vector<Colour> map(W*H),index; vector<float> M(W*H);
 int missing=0; Map common(map.size());vector<float> patch(map.size());
 if(argc>3)index.resize(map.size());
 #pragma omp parallel for schedule(dynamic,15) reduction(+:missing)
 for(int i=0;i<H;i++)for(int j=0;j<W;j++){
  int id=i*W+j;
  float X=(i+.5f-H*.5f)/(.48f*H),Z=(j+.5f-W*.5f)/(.48f*W);
  float r=hypot(X,Z);
  if(r>1.043)continue;
  float a=min(1.f,r)*acos((10.631-10.0771)/2.964);
  float q=(2.4459-.03f*pow(r,4.f))*sin(a)/max(r,.00001f);
  float x=X*q-.0448f,y=10.0771f+2.964f*cos(a),z=Z*q-.0065f;
  float n=0;Colour m{},src{},dark{},bright{};float wb=0,wd=0;
  for(int k=0;k<4;k++){
   Colour tile{};
   float val=coverage(k,r,x,y,z,tile,views,false);
   float score=val*val;score=score*score*score;
   if(k==1&&score>0){
     // Balance the dark exposure across the north half against the
     // two 2019 views. Use common features on both sides of the chain.
     float w=s(.134,-.521,z)*s(-2.2,1.2,z);
     float albedo=tile.value();
     float shadow=s(81,-61,albedo);
     tile=tile+Colour{45,11,11}*(shadow*w)+tile*(.26f*shadow*w);
   }
   if(k==1){dark=tile;wd=score;}
   else if(k<=2){bright=bright+tile*score;wb+=score;}
   m=m+tile*score;n+=score;
   src=src+Colour{k==0?255.f:0,k==1?255.f:0,k==2?255.f:0}*score;
  }
  if(n>1.e-10f&&wd>0){
    float how=s(1.1,-.81,z)*s(-1.46,.73,z);
    float wt=s(.075,.4,wb)*s(.00004,.00153,wd)*how;
    auto residual=(bright*(1.f/max(1.e-7f,wb)))-dark;
    common[id]={residual*wt,wt};patch[id]=how*wd/n;
  }
  M[id]=pow(n,1.f/6.f);if(n>1.e-12f){
    map[id]=m*(1.f/n);if(!index.empty())index[id]=src*(1.f/n);
  }else{missing++;map[id]={246,0,150};}
 }
 cerr<<"Uncovered pixels "<<missing<<" of "<<W*H<<endl;
 for(auto& v:views)WebPFree(v.pix);
 blur(common,max(3,int(W*.019)));
 for(size_t id=0;id<map.size();id++){
   float a=common[id].a;
   if(a>1.e-5f)map[id]=map[id]+common[id].rgb*(patch[id]*s(.002,.04,a)/a);
 }
 // Narrow occlusion (the chain in view 1) just over a radial join.
 // Sample immediately on either side of that ray at a constant polar
 // distance. This preserves the circles flanking the anthemion border.
 vector<Colour> src=map;
 auto norm=[&](int i,int j){return (i<0||j<0||i>=W||j>=W)?0:M[i*W+j];};
 int bad=0;
 for(int i=0;i<H;i++)for(int j=0;j<W;j++){
   auto id=i*W+j;
   if(M[id]>.314f)continue;
   float dx=i+.5-W*.5,dz=j+.5-W*.5,l=hypot(dx,dz);
   if(l>.5004f*W)continue;
   float a=atan2(dx,dz);
   float m=s(.093,.221,M[id]);
   Colour t{};float tot=0;
   for(int sign=-1;sign<=1;sign+=2){
    for(int k=1;k<=int(W*.091)+5;k++){
      float theta=a+sign*k/max(1.f,l);
      int u=round(W*.5+l*sin(theta)-.5),v=round(W*.5+l*cos(theta)-.5);
      if(norm(u,v)<.299f)continue;
      float h=1.f/(k+1.f);
      t=t+src[u*W+v]*h;tot+=h;break;
    }
   }
   if(tot<1.e-7f){bad++;continue;}
   map[id]=t*((1-m)/tot)+src[id]*m;
 }
 cerr<<"Dominated by attachment "<<bad<<endl;
 output(dst+"/cupola.webp",map);
 if(!index.empty())output(dst+"/views.webp",index);
}
