// Course-bound blocks, grey and pale gold fossil limestone.
// Physical sample 8.41 by 8.41 metres, larger beds near the corners.
// The roof has shorter rows and a smaller colour range. Analytic UVs
// avoid reusing a photographic shadow under different lighting.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <vector>
using namespace std;
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
namespace {
using Byte=unsigned char;
inline float clamp01(float x){return max(0.f,min(x,1.f));}
inline float blend(float x){x=clamp01(x);return x*x*(3-2*x);}
inline float mixf(float a,float b,float t){return a+(b-a)*t;}
inline float noise(int u,int v,int seed=0){
 uint32_t t=unsigned(u)*2994383521u ^ unsigned(v)*23023211u ^ unsigned(seed)*3109043509u;
 t^=t>>16;t*=2421139431u;t^=t>>15;t*=2020141171u;t^=t>>16;
 return t*(2.f/4294967296.f)-1.f;
}
inline float cloud(float u,float v,int n,int seed=0,int m=0){
 if(!m)m=n;
 float x=u*n,y=v*m;
 int a=floorf(x),b=floorf(y);
 float p=blend(x-a),q=blend(y-b);
 int A=(a+1+n*5)%n,B=(b+1+m*5)%m;a=(a+n*5)%n;b=(b+m*5)%m;
 return mixf(mixf(noise(a,b,seed),noise(A,b,seed),p),mixf(noise(a,B,seed),noise(A,B,seed),p),q);
}
inline float bell(float x){return expf(-x*x);}
inline uint8_t byteValue(float x){return uint8_t(min(255,max(0,int(x+.5f))));}
void save(const char *file,const vector<Byte>& data,int size,int quality){
 Byte*buf=nullptr;
 auto n=WebPEncodeRGB(data.data(),size,size,size*3,quality,&buf);
 FILE*f=fopen(file,"wb");fwrite(buf,1,n,f);fclose(f);WebPFree(buf);
 double s[3]={};
 for(int i=0;i<(int)data.size();i++)s[i%3]+=data[i];
 printf("%s %zu mean",file,n);
 for(double c:s)printf(" %.3f",c/(size*size));puts("");
}
void make(int W,bool tile){
 const int H=W,N=W*H,num=tile?25:21;
 const float L=tile?8.113f:8.41f;
 vector<Byte> tex(N*3),nm(N*3);
 vector<float> relief(N);
 vector<float> rows{0.f};
 vector<vector<float>> blocks;
 for(int j=0;j<num;j++){
   float e=j+1==num?1.f:(j+1+(tile?.018f:.137f)*noise(j,211,1))/num;
   rows.push_back(e);
   int count=(tile?20:11)+(int)roundf(noise(2,j,38)*(tile?.541f:2.171f));
   vector<float>a;
   float phase=.447f*(j%2)+.193f*noise(170,j,2),offset=phase;
   for(int i=0;i<=count;i++){
      float q=i+(tile?.038f:.239f)*noise(i%count,j,21)+offset;
      a.push_back(q/count);
   }
   blocks.push_back(a);
 }
 #pragma omp parallel for schedule(static)
 for(int k=0;k<N;k++){
   int i=k%W,j=k/W;
   float u=(i+.5f)/W,v=(j+.5f)/H;
   float stain=.566f*cloud(u,v,5,17)+.299f*cloud(u,v,11,3)+.21f*cloud(u,v,21,512);
   float grain=noise(i,j,222);
   float wear=cloud(u,v,129,111)+.561f*cloud(u,v,272,49)+.307f*cloud(u,v,683,2);
   float pores=cloud(u,v,543,8);
   float pits=blend((-pores-.233f*grain-.138f*stain-.638f)*3.865f);
   float g=cloud(u,v,35,4)+.425f*cloud(u,v,67,38)+.371f*wear;
   float chip=blend((.43f*g-.513f*wear+.282f*grain+.121f*pores-.432f)*2.134f);
   float gate=tile?.291f:1.f;
   float x=u+.000553f*gate*(wear+cloud(u,v,56,41))+.000142f*grain;
   float y=v+.000442f*gate*(cloud(u,v,77,8)-.691f*wear)+.000119f*grain;
   y-=floorf(y);
   int r=clamp(int(upper_bound(rows.begin(),rows.end(),y)-rows.begin()-1),0,num-1);
   auto &cuts=blocks[r];
   x=cuts.front()+(x-cuts.front()-floorf(x-cuts.front()));
   int c=clamp(int(upper_bound(cuts.begin(),cuts.end(),x)-cuts.begin()-1),0,(int)cuts.size()-2);
   float dx=min(x-cuts[c],cuts[c+1]-x),dy=min(y-rows[r],rows[r+1]-y);
   float rx=(x-cuts[c])/(cuts[c+1]-cuts[c]),ry=(y-rows[r])/(rows[r+1]-rows[r]);
   // Irregular rounded corners, spalled inner edges, pale mortar,
   // a patina just below the upper course.
   float h=dx*L,l=dy*L,k0=(tile?.003f:.016f)+chip*.005f;
   float radius=k0*(1.f+.796f*noise(c,r,112));
   float d=min(h,l)-.412f*max(0.f,radius-abs(h-l));
   float dd=1000*d-(tile?1.553f:3.614f)-gate*chip*12.f;
   float face=blend(dd/(tile?4.23f:9.752f)),edge=bell((dd-3.814f)/(tile?3.f:6.343f));
   float ad=.741f*cloud(u,v,29,381,147)+.494f*cloud(u+.003f*wear,v,59,91,342);
   float val=noise(c,r,71),tone=noise(c,r,72)+.47f*noise(c,r,53);
   float chalk=blend((g-.513f+.221f*ad-.333f*stain+.559f*val+.345f*noise(c,r,95))*2.388f)*gate;
   float rain=cloud(u,v,81,31,10)*.507f+cloud(u,v,143,57,17)*.281f+.219f*grain;
   float grime=blend((rain-.496f*stain-.106f*wear-.353f)*2.382f);
   float seam=bell((dd-(tile?1.74f:1.02f))/(tile?2.737f:3.378f));
   float lum=(16.f*val+5.4f*noise(c,r,54)+7.632f*noise(18,r,12))*(tile?.77f:1.f);
   lum+=7.81f*ad+6.049f*wear+6.049f*g+4.461f*grain+5.67f*pores-21.f*pits;
   lum-=21.781f*grime+chip*13.531f+5.f*stain+4.318f*(1.f-ry)*rain;
   float hue=5.437f*tone+3.326f*g-1.787f*ad;
   float hgt=1.24f*val+.41f*ad+.865f*noise(c,r,929)*rx+.481f*g+.431f*wear;
   float patch=blend((-.179f+.731f*stain-.417f*g-.287f*pores)*2.597f);
   lum+=-11.11f*patch+.48f*rain;
   float joint=tile?-35.f:9.f;
   float bevel=(tile?3.85f:4.367f)*edge;
   lum=mixf(joint+7.f*wear+5.f*grain-4.f*patch,lum,face)-32.315f*seam+bevel;
   hue=hue*face;
   auto stone=[&](float z,float t,float lighten,float k){
     float l=z+t*hue+lum*.953f;
     l+=k*(1-face);
     return byteValue(mixf(l,lighten+3*grain+4*wear+.23f*lum,chalk*.782f*face));
   };
   tex[3*k+0]=stone(181.f,.818f,201.f,-4.f);
   tex[3*k+1]=stone(155.f,-.14f,188.f,6.f);
   tex[3*k+2]=stone(128.f,-1.22f,172.f,13.f);
   relief[k]=(face*(tile?1.21f:2.579f)+.174f*wear+.086f*grain+.167f*pores-.412f*pits+
      .101f*g+.142f*ad-.432f*chip-.594f*seam+face*hgt*(tile?.452f:1.f));
 }
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  int k=i+j*W;
  float x=(relief[W*j+(i+W-1)%W]-relief[W*j+(i+1)%W])*.24f;
  float y=(relief[W*((j+1)%H)+i]-relief[W*((j+H-1)%H)+i])*.24f;
  float m=127.5f/sqrtf(1.f+x*x+y*y);
  nm[3*k]=byteValue(127.5f+x*m);
  nm[3*k+1]=byteValue(127.5f+y*m);
  nm[3*k+2]=byteValue(127.5f+m);
 }
 save(tile?"assets/limestonePaving.webp":"assets/jerusalemStone.webp",tex,W,87);
 save(tile?"assets/limestonePavingN.webp":"assets/jerusalemStoneN.webp",nm,W,77);
}
}
int main(){make(1792,false);make(1280,true);}
