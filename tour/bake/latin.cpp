// Inverse projection of the two vaults of the Chapel of the Nailing.
// The photographic directions and locations are estimates from a
// registration of the 11th, 12th and 13th Stations of the Cross.
#include "projection.h"
#include <map>
#include <array>
#include <cstring>
using namespace std;
using C=Colour;
map<string,Camera> refs;
struct Pt {
 float x,y,z,nx,ny,nz;
 Pt operator+(const Pt &b)const{return {x+b.x,y+b.y,z+b.z,nx+b.nx,ny+b.ny,nz+b.nz};}
 Pt operator*(float t)const{return {x*t,y*t,z*t,nx*t,ny*t,nz*t};}
};
int N;
array<vector<Pt>,2> sections;
Pt pos(float u,float v,int idx){
  const auto &g=sections[idx];
  float a=u*(N-1),b=v*(N-1);
  int i=min(N-2,int(a)), j=min(N-2,int(b));
  float p=a-i,q=b-j; int k=i+j*N;
  return (g[k]*(1-p)+g[k+1]*p)*(1-q)+(g[k+N]*(1-p)+g[k+N+1]*p)*q;
}
struct Ref {
 Camera *im;
 float r,g,b,w;
 float sample(const Pt &a,C &c)const{
   float u,v;
   float gate=im->sample(a.x,a.y,a.z,c,u,v);
   if(gate==0)return 0;
   float x=im->c[0]-a.x,y=im->c[1]-a.y,z=im->c[2]-a.z;
   float d=sqrtf(x*x+y*y+z*z);
   float ang=-(x*a.nx+y*a.ny+z*a.nz)/d;
   float dot=max(0.f,-ang);
   c=c*C{r,g,b};
   return gate*w*dot*dot*min(3.3f,5.f/d);
 }
};
Ref ref(string key,float gain=1.f,float w=1.f,C rgb={1,1,1}){
  return {&refs.at("nave"+key),rgb.r*gain,rgb.g*gain,rgb.b*gain,w};
}
C mix(C a,C b,float f){return a*(1-f)+b*f;}
const C dark={37,31,25};
void vault(int idx,string key){
 string outkey=idx?"naveVaultE":"naveVaultW";
 vector<Ref> images;
 if(idx==0){
   images={ref("Four",1.11f,5),ref("Leaf",1.52f,3),ref("West",1.65f,1),
           ref("NW",1.045,1.22),ref("Wide",1.31f,.45f),ref("Inlay",2.14f,.5f),ref("Isaac",1.42f,.7f)};
 }else{
   images={ref("Rib",1.337f,5),ref("Round",1.535f,3),ref("Path",1.854f,2),
           ref("Altar",1.795f,1.26),ref("Band",1.417f,1),ref("Window",1.33f,.67),
           ref("Med",1.5f,.53),ref("Figures",1.07f,.45),ref("South",1.82f,.53)};
 }
 if(!key.empty())images={ref(key)};
 vector<C> out(W*H);
 vector<float> lift(W*H);
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   float u=(i+.5f)/W,v=1.f-(j+.5f)/H;
   auto p=pos(u,v,idx);
   C o=dark;
   float best=.001f;
   for(Ref &r:images){
     C c;auto t=r.sample(p,c);
     if(t>best){o=c;best=t;}
   }
   if(key.empty()){
    auto get=[&](int n,float a,float b,C scaling,float f=1.f){
      auto t=pos(clamp(a,0.f,1.f),clamp(1.f-b,0.f,1.f),idx);C col={};
      float m,l;
      float has=images[n].im->sample(t.x,t.y,t.z,col,m,l);
      return make_pair(col*scaling,s(0,.96f,has)*f);
    };
    auto smooth=[](float a,float b,float v){return s(a,b-a,v);};
    auto in=[&](float a,float b,float w,float v){return smooth(a-w,a,v)*smooth(b+w,b,v);};
    float a=u,b=1-v;
    auto repeat=[](float x){return 1.f-abs(1.f-2*(x-floor(x)));};
    float dx=min(1-a,a),dy=min(1-b,b);
    float xs=.689f+.167f*repeat(a*3.037f);
    float ys=.327f+.092f*repeat(b*4.94f);
    Pt p0=pos(xs,1-ys,0);
    C fill={}; float m,l;
    refs.at("naveFour").sample(p0.x,p0.y,p0.z,fill,m,l);
    fill=fill*C{1.457,1.474,1.505};
    // Use a mirrored run of vinework only where the web is hidden
    // behind ribs or lies outside the common fields of view.
    if(idx==0){
     float l=abs(.503f-a),g=abs(.501f-b);
     float aa=.504f+l,bb=.501f-g;
     auto A=get(0,aa,bb,{1.16f,1.17f,1.236f});
     auto D=get(1,aa,bb,{1.35f,1.36f,1.56f});
     auto E=get(2,1-aa,bb,{1.43f,1.417f,1.527f});
     auto F=get(3,a,b,{1.19,1.453,1.996});
     auto G=get(0,a,b,{1.125,1.129,1.18});
     auto H=get(1,a,b,{1.34,1.35,1.45});
     auto I=get(2,a,b,{1.32,1.365,1.496});
     // Four original medallions and the shell of a pendant chain.
     auto T=get(0,.707f-.163f*cos(31*l),.226f+.143f*cos(16*g),{1.08f,1.073f,1.143f});
     float left=1-smooth(.233,.348,a);
     o=fill;
     o=mix(o,E.first,E.second*in(.264,.371,.048,1-aa)*in(.195,.362,.052,bb));
     o=mix(o,D.first,D.second*in(.214,.411,.063,bb));
     o=mix(o,A.first,A.second);
     o=mix(o,F.first,F.second*left*in(.485,.672,.176,b)*in(.146,.488,.061,a));
     o=mix(o,I.first,I.second*left*in(.258,.44,.123,a)*in(.222,.573,.046,b));
     float wire=1.f-in(.483,.502,.034,b)*smooth(.429,.597,a);
     o=mix(o,H.first,H.second*wire*in(.095,.954,.033,a));
     o=mix(o,G.first,G.second);
     float edge=min(dx,dy);
     float open=smooth(.042,.124,edge)*smooth(.279,.392,dx+dy);
     o=mix(fill,o,open);
    }else{
     // High oblique photograph for the Western heavenly figure.
     // Avoid the two electric lights at the lip of the arch.
     auto A=get(0,a,b,{1.066,1.04,1.045});
     auto B=get(1,a,b,{1.25,1.29,1.425});
     auto Cc=get(2,a,b,{1.69,1.531,1.382});
     auto D=get(4,a,b,{1.8,1.74,1.695});
     auto E=get(6,a,b,{1.327,1.394,1.5});
     float aa=a<.5f?.495f+(.5f-a)*.601f:min(a,.931f),bb=min(b,1-b);
     auto F=get(2,aa,.5f-abs(.5f-b),{1.573,1.49,1.37});
     auto G=get(0,.48f+sin(a*5.8f)*.24f,.522f-.344f*cos(b*5.8f),{1.05,1.04,1});
     o=fill;
     o=mix(o,F.first,F.second*in(.62,.792,.055,aa));
     o=mix(o,E.first,E.second*in(.105,.91,.075,b)*in(.025,.691,.05,a));
     o=mix(o,A.first,A.second*in(.065,.788,.095,b)*in(.0,.879,.095,a));
     o=mix(o,Cc.first,Cc.second*in(.495,.936,.062,a)*in(.078,.878,.061,b));
     o=mix(o,B.first,B.second*in(.066,.409,.078,a)*in(.257,.631,.025,b));
     if(b>.588f&&a>.123f){
       float illum=in(.382,.577,.039,a)*in(.741,.878,.058,b);
       auto shade=get(2,a,.954f-b,{1.69,1.531,1.382});
       o=mix(o,shade.first,illum*shade.second);
       o=mix(o,D.first,D.second*in(.188,.577,.055,a)*in(.687,.782,.085,b));
     }
     float open=smooth(.044,.122,dx)*smooth(.047,.121,dy)*smooth(.378,.45,dx+dy);
     float right=1.f-smooth(.738,.803,a)*(1.f-smooth(.218,.291,b));
     float left=1.f-(1.f-smooth(.299,.378,a))*(1.f-smooth(.217,.305,dy));
     float far=1.f-smooth(.694,.807,a)*(1-smooth(.098,.241,dy));
     float flare=1.f-in(.286,.55,.054,a)*in(.788,.957,.054,b);
     o=mix(fill,o,open*right*left*far*flare);
    }
   }
   out[j*W+i]=o;
 }
 if(key.empty()){
   // Equalise the broad lighting differences left by the flashes.
   Map m(W*H);
   for(int i=0;i<W*H;i++)m[i]={out[i],1.f};
   for(int j=0;j<2;j++)blur(m,max(4,W/22));
   for(int i=0;i<W*H;i++){
     float level=m[i].rgb.value()/max(m[i].a,.00001f);
     out[i]=out[i]*clamp(114.f/max(level,.01f),.71f,1.54f);
   }
 }
 output(key.empty()?"assets/"+outkey+".webp":"../scratch/latin/"+key+to_string(idx)+".webp",out);
}
// Develop the south and east walls in metres. In the full-height
// photographs the lamps & candles stand in front of the lower edge.
// The narrow lines directly behind them repeat adjacent tesserae.
void panel(int n,int size){
 const string key[]={"naveSacrifice","naveJohn","naveNailing"};
 const float l[]={27.445,32.512,17.57},r[]={32.255,36.923,20.897},
             lo[]={6.69,6.69,6.031},hi[]={9.031,8.801,8.69};
 W=size;H=round(size*(hi[n]-lo[n])/(r[n]-l[n]));
 const auto &A=*::ref(n==0?"Isaac":n==1?"Figures":"Mosaic").im;
 const auto &B=*::ref(n==0?"Ram":n==1?"Women":"Crown").im;
 const auto &D=*::ref(n==0?"Ram":n==1?"Band":"Mary").im;
 vector<C> out(W*H);
 auto quart=[](float a,float f,float b){return s(a,f,b);};
 auto edge=[](float x0,float x1,float w,float x){return s(x0-w,w,x)*s(x1+w,-w,x);};
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   float u=l[n]+(r[n]-l[n])*(i+.5f)/W,y=hi[n]+(lo[n]-hi[n])*(j+.5f)/H;
   auto projected=[&](const Camera& im,float a,float b){
     float m,f;C col={};
     float k=n==2?im.sample(37.411,b,a,col,m,f):im.sample(a,b,21.447,col,m,f);
     return make_pair(col,k);
   };
   auto at=[&](float a,float b){
     auto am=projected(A,a,b);
     auto bm=projected(B,a,b);
     C Sm=bm.first;
     float weight=am.second;
     if(n==0){
       Sm=Sm*C{1.535,1.565,1.677};
       auto sh=projected(*::ref("Sheep").im,a,b);
       if(a<29.09f)Sm=mix(Sm,sh.first*C{1.47,1.512,1.469},.966f*s(29.09,-.58,a)*s(.0003,.227,sh.second));
       weight=s(0.f,.74f,weight);
       if(a<27.94&&bm.second<.16)Sm=projected(B,27.982f+(27.982f-a)*.61f,b).first*C{1.4,1.48,1.55};
     }else if(n==1){
       Sm=Sm*C{1.467,1.582,1.883};
       float v=s(33.608f,.347f,a);
       weight=s(.01f,.942f,weight)*v;
       if(a<33.557&&bm.second<.014)Sm=projected(B,33.197f+(33.197f-a)*.61f,b).first*C{1.333,1.558,1.747};
     }else{
       Sm=Sm*C{.882,.867,.838};
       weight=max(s(.01f,.534f,weight),s(8.638f,-.43f,b));
     }
     return mix(Sm,am.first,weight);
   };
   C col=at(u,y);
   if(n==2){
      // A clear view of the hand predates the tall candlesticks.
      float m,f;C colRaw;
      A.sample(37.411,y,u,colRaw,m,f);
      auto hand=[&](float x,float y){
        return projected(*::ref("Hand").im,x,y).first*C{1.082,1.096,1.087};
      };
      if(f>684 && m>257 && m<1100){
         C bare=hand(u,y);
         auto t0=s(689,12,f)*edge(276,1084,11,m);
         // Limit use of this angle to either side of its brass finial.
         t0*=1.f-edge(602,686,12,m)*s(689,36,f);
         col=mix(col,bare,t0);
         // Unseen strip covered by the centre of both crosses
         if(m>596&&m<744&&f>712){
          float t=s(714,14,f)*edge(612,731,14,m);
          C x=at(19.144f+.043f*sin((u+y*.14f)*37.f),6.303f+.089f*sin((y-u*.215f)*16.f));
          col=mix(col,x,t);
         }
      }
      if(f<45){
       auto d=projected(D,u,y);
       col=mix(col,d.first*C{.763,.742,.829},(1.f-s(14,24,f))*s(0,.038,d.second));
      }
   }
   if(n==1){
      // The arrays at the edge of the arch hide small sections of gold.
      // Match unlit end to the other end, including the border of the
      // lunette. The five figures are from the central photograph.
      if(u<33.913){
        float dy=(y-6.69f);
        float t=1.f-s(33.594f,.302f,u);
        float a=36.819f-abs(36.819f-35.035f-(35.035f-u)*.945f);
        auto r=at(a,6.69f+dy*.991f);
        col=mix(col,r,t);
        if(u<33.704&&y<7.249){
          float fade=(1.f-s(7.037f,.227f,y))*(1-s(33.54f,.172f,u));
          col=mix(col,at(a,6.89f+.341f*abs(sin(y*4.35f))),.64f*fade);
        }
      }
      if(y<6.91f&&u<34.202f)col=mix(col,at(34.095f+.138f*abs(sin(u*6.1f)),6.949f+.048f*sin(y*4.1f)),edge(33.452,33.977,.112,u)*s(6.927,-.154,y));
      float decay=min(s(6.71,.285,y),s(8.68,-.093,y));
      col=col*(.68f+.333f*decay);
   }
   if(n==0)col=col*(.695f+.314f*s(6.69f,.19f,y));
   out[j*W+i]=col;
 }
 if(n==0||n==1){
   Map m(W*H);
   for(int i=0;i<W*H;i++)m[i]={out[i],1.f};
   for(int j=0;j<2;j++)blur(m,max(4,W/18));
   for(int i=0;i<W*H;i++){
     float lum=m[i].rgb.value()/max(m[i].a,.00001f);
     float k=(n==0?126.f:129.f)/max(lum,1.f);
     out[i]=out[i]*(.19f+.81f*clamp(k,.381f,1.953f));
   }
 }
 output("assets/"+key[n]+".webp",out);
}
// Contact sheets of the unwrapped pavement. Plane through the floor
// points, from x 27 to 37, z 16.5 to 21.5, 1m grid.
void flagstone(const string key){
 H=2*W;
 auto &I=*::ref(key).im;vector<C> out(W*H);
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   float x=37.f-(j+.5f)*5.f/W,z=16.5f+(i+.5f)*5.f/W;
   C a=dark;float u,v;float a0=I.sample(x,4.649f,z,a,u,v);
   if(a0){
     if(key=="South"||key=="Inlay"||key=="Wide")a=a*2.27f;
     else if(key=="NW")a=a*1.474f;
     if(key=="West")a=a*1.5f;
   }
   if((2*i)%int(W*.4f)<2||(2*j)%int(W*.4f)<2)a=mix(a,{154,23,45},.8f);
   out[j*W+i]=a;
 }
 output("../scratch/latin/p"+key+".webp",out);
}
int main(int argc,char**argv){
 ifstream tab("bake/calvary.cameras");
 for(int j=0;j<25;j++){
  Camera cam;cam.read(tab,"assets/");refs[cam.name]=cam;
 }
 ifstream file("bake/latin-grid.bin",ios::binary);
 file.read((char*)&N,4);
 for(auto &v:sections){v.resize(N*N);file.read((char*)v.data(),v.size()*sizeof(Pt));}
 W=argc>1?atoi(argv[1]):648; H=round(.91f*W);
 if(argc==3&&string(argv[2])=="study"){for(string q:{"South","Pier","Window","West","Wide","Path","Altar","Inlay","NW","Med"})flagstone(q);return 0;}
 if(argc==3&&string(argv[2])=="panels"){int width=W;for(int n=0;n<3;n++)panel(n,width);return 0;}
 if(argc>=3){
  int index=atoi(argv[2]);
  for(int j=3;j<argc;j++)vault(index,argv[j]);
 }else{vault(0,"");vault(1,"");}
}
