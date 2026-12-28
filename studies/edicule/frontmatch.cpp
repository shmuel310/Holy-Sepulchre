/* Plane sweep for the courtyard elevation. A calibrated ray is sampled at
   a range of depths. Compare a small fronto-parallel patch with each of
   the other images. The output is a volume of matching scores. No geometry
   comes from the parametric church mesh. CPU implementation, portable C++17.
 */
#include <vector>
#include <array>
#include <iomanip>
#include <fstream>
#include <iostream>
#include <cstdint>
#include <algorithm>
#include <cmath>
#include <cassert>
#include <omp.h>
using namespace std;
template <typename T>
void read(istream& src,vector<T>& out){src.read((char*)out.data(),out.size()*sizeof(T));}
struct Camera {
 int w,h;
 float f,cx,cy,dk;
 float r[9],p[3];
 string key;
 vector<float> L;
 Camera(istream& src){
   string fn;
   src>>key>>fn>>w>>h>>f>>cx>>cy>>dk;
   for(float& u:p)src>>u;
   for(float& u:r)src>>u;
   ifstream in(fn,ios::binary);
   assert(in);
   vector<uint8_t> raw(w*h*3);
   read(in,raw);assert(in);
   L.resize(w*h);
   for(int i=0;i<w*h;i++)L[i]=raw[3*i]*.262f+raw[3*i+1]*.64f+raw[3*i+2]*.098f;
 }
 float sample(float u,float v)const{
   int i=int(u),j=int(v),k=i+j*w;
   float a=u-i,b=v-j;
   return ((1-a)*L[k]+a*L[k+1])*(1-b)+((1-a)*L[k+w]+a*L[k+1+w])*b;
 }
 // Incoming 3D sample points. Integrate four positions for the largest frames.
 float luminance(float X,float Y,float Z,float footprint)const{
   float x=X-p[0],y=Y-p[1],z=Z-p[2];
   float q=1.f/(x*r[6]+y*r[7]+z*r[8]);
   float u=(x*r[0]+y*r[1]+z*r[2])*q,v=(x*r[3]+y*r[4]+z*r[5])*q;
   float g=f*(1+(u*u+v*v)*dk);
   u=cx+u*g-.5f;v=cy+v*g-.5f;
   if(!(u>=3&&v>=3&&u<w-4&&v<h-4))return -100;
   float d=min(2.3f,g*q*footprint*.225f);
   if(d<.375f)return sample(u,v);
   return .25f*(sample(u+d,v+d)+sample(u-d,v+d)+sample(u+d,v-d)+sample(u-d,v-d));
 }
};
struct Sums {
 float x=0,y=0,xx=0,yy=0,xy=0,w=0;
 Sums operator+(const Sums&b)const{return {x+b.x,y+b.y,xx+b.xx,yy+b.yy,xy+b.xy,w+b.w};}
 Sums operator-(const Sums&b)const{return {x-b.x,y-b.y,xx-b.xx,yy-b.yy,xy-b.xy,w-b.w};}
};
int main(int argc,char**argv){
 if(argc<3)return 1;
 const double start=omp_get_wtime();
 ifstream info(argv[1]);
 int w,h,n,K,patch;
 float U,V,F,d0,step;
 info>>w>>h>>F>>U>>V>>d0>>step>>n>>K>>patch;
 cerr<<w<<" x "<<h<<" x "<<n<<" planes, "<<K<<" cameras, radius "<<patch<<"\n";
 vector<Camera> cams;cams.reserve(K);
 while((int)cams.size()<K)cams.emplace_back(info);
 vector<float> weight(K);
 for(int k=1;k<K;k++)info>>weight[k];
 int N=w*h;
 vector<float> A(N);
 const Camera& c=cams.front();
 float footprint=1/F;
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){
  int idx=j*w+i;
  float X=U+i*footprint,Y=V-j*footprint;
  A[idx]=c.luminance(X,Y,0,footprint);
 }
 vector<uint16_t> out(size_t(N)*n);
 int S=(2*patch+1)*(2*patch+1);
 #pragma omp parallel for schedule(dynamic,1)
 for(int t=0;t<n;t++){
  float Z=d0+step*t,l=1-Z/c.p[2];
  vector<float> P(N),W(N),support(N),best(N),best2(N),witness(N),B(N);
  vector<Sums> H(w*(2*patch+1)),acc(w);
  for(int k=1;k<K;k++){
   const Camera& other=cams[k];
   float rel=weight[k];
   if(rel<=0)continue;
   for(int j=0;j<h;j++){
     float Y=c.p[1]+(V-j*footprint-c.p[1])*l;
     for(int i=0;i<w;i++){
        float X=c.p[0]+(U+i*footprint-c.p[0])*l;
        B[j*w+i]=other.luminance(X,Y,Z,footprint*l);
     }
   }
   fill(acc.begin(),acc.end(),Sums{});
   fill(H.begin(),H.end(),Sums{});
   // Sliding patch sum, recomputed periodically to limit roundoff.
   for(int j=0;j<h;j++){
     Sums line;
     auto hit=[&](int i)->Sums{
       int e=j*w+i;float a=A[e],b=B[e];
       if(a<0||b<0)return {};
       a-=128;b-=128;
       return {a,b,a*a,b*b,a*b,1};
     };
     Sums* buf=H.data()+(j%(2*patch+1))*w;
     for(int i=0;i<w;i++){
       if(i>patch*2)line=line-hit(i-patch*2-1);
       line=line+hit(i);
       if(i<2*patch)continue;
       if((i&63)==0){line={};for(int a=i-2*patch;a<=i;a++)line=line+hit(a);}
       acc[i]=acc[i]-buf[i]+line;
       buf[i]=line;
       if((j&63)==0){acc[i]={};for(int a=0;a<=2*patch;a++)acc[i]=acc[i]+H[a*w+i];}
       if(j<patch*2)continue;
       auto e=acc[i];
       if(e.w<S-.5f)continue;
       float inv=1.f/S;
       float a=e.xx-e.x*e.x*inv,b=e.yy-e.y*e.y*inv,z=e.xy-e.x*e.y*inv;
       if(a<S*3||b<S*2.6f)continue;
       int idx=(j-patch)*w+i-patch;
       float score=clamp(z/sqrtf((a+S*1.55f)*(b+S*1.55f)),0.f,1.f);
       // A high-contrast field of similar intensity alone is insufficient.
       // Several mutually consistent views must support this candidate.
       float s=max(0.f,score-.34f)*1.5151515f;
       float q=rel*s*s*s;
       P[idx]+=q;
       W[idx]+=rel;
       if(score>.725f)support[idx]+=1;
       if(rel>.5f&&score>.64f)witness[idx]+=1;
       best2[idx]=max(best2[idx],min(score,best[idx]));
       best[idx]=max(best[idx],score);
     }
   }
  }
  for(int idx=0;idx<N;idx++){
   float merit=P[idx]/(1.35f+W[idx]);
   if(best2[idx]<.71f||witness[idx]<1.5f)merit*=.60f;
   out[size_t(t)*N+idx]=uint16_t(clamp(merit*16380.f+.5f,0.f,16383.f))+(int(min(3.f,support[idx]))<<14);
  }
  if(t%10==0)cerr<<"plane "<<t<<"  "<<omp_get_wtime()-start<<"s\n";
 }
 ofstream dst(argv[2],ios::binary);
 dst.write((char*)out.data(),out.size()*2);
 cerr<<"total "<<omp_get_wtime()-start<<"s\n";
 return 0;
}
