#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <vector>
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
using namespace std;
using Byte=unsigned char;
constexpr int U=96,V=128,W=U*16,H=V*12,N=W*H;
static float relief[N];
static Byte surface[N*3],normal[N*3];
float sat(float x){return min(1.f,max(0.f,x));}
float ease(float x){x=sat(x);return x*x*(3-2*x);}
float lerp(float a,float b,float x){return a+(b-a)*x;}
float gauss(float x){return expf(-x*x);}
float salt(int x,int y,int s=0){
 uint32_t a=uint32_t(x)*1360781303u^uint32_t(y)*2276132117u^uint32_t(s)*132713951u;
 a^=a>>16;a*=1972937489u;a^=a>>13;a*=2199246301u;a^=a>>15;
 return float(a)*(2.f/4294967296.f)-1;
}
float noise(float x,float y,int s=1){
 int a=floorf(x),b=floorf(y);
 float u=ease(x-a),v=ease(y-b);
 return lerp(lerp(salt(a,b,s),salt(a+1,b,s),u),lerp(salt(a,b+1,s),salt(a+1,b+1,s),u),v);
}
Byte byteVal(float x){return Byte(max(0,min(255,int(x+.5f))));}
void write(const char *path,Byte *data,float q){
 uint8_t *p=nullptr;size_t n=WebPEncodeRGB(data,W,H,W*3,q,&p);
 FILE *f=fopen(path,"wb");fwrite(p,1,n,f);fclose(f);WebPFree(p);
 double sum[3]={};
 for(int i=0;i<N;i++)for(int j=0;j<3;j++)sum[j]+=data[i*3+j];
 printf("%s  %zu bytes, averages %g %g %g\n",path,n,sum[0]/N,sum[1]/N,sum[2]/N);
}

// Interlocking clay tiles in the slopes facing the parvis. One repeat
// covers 16 x 12 exposed faces, approximately 3.85 metres square.
// Sloping sidelaps and rolled-over end lips with individual weathering.
int main(){
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  int k=i+W*j;
  float a=i+.5f,b=H-j-.5f;
  float dust=salt(i,j,15),groove=noise(a*.63f,b*.2f,31),rain=noise(a*.084f,b*.021f,4);
  float big=noise(a*.0034f,b*.0047f,85),chalk=noise(a*.061f,b*.082f,591);
  float rough=noise(a*.4f,b*.39f,66);
  float yy=b+.772f*chalk+1.254f*noise(a*.015f,b*.0014f,83);
  int row=int(floorf(yy/V));
  float y=(yy-row*V)/V;
  float xx=a+1.627f*salt(0,row,52)+.22f*rough+1.389f*(y-.5f)+.493f*rain;
  int col=int(floorf(xx/U));
  float x=(xx-col*U)/U;
  row=(row+12)%12;col=(col+16)%16;
  // The curve across one pan also gives the lower edge its scallop.
  float roll=gauss((x-.157f)*7.4f)+gauss((x+.843f)*7.4f)+gauss((x-1.157f)*7.4f);
  float side=gauss((x-.327f)*38.f),drain=gauss((x-.42f)*13.8f);
  float rim=gauss((x-.352f)*56.f),bump=gauss((x-.916f)*23.f)-.55f*gauss((x-.941f)*38.f);
  float v=y+.057f*roll;
  v-=floorf(v);
  float lip=gauss((v-.028f)*45.f),bottom=gauss(v*48.f)+gauss((1-v)*26.f);
  float shade=gauss((1-v)*9.27f);
  float per=salt(col,row,3),unit=salt(col,row,38),streak=rain*.514f+groove*.275f;
  float warm=per*2.6f+big*4.83f+unit*4.8f-.774f*rain;
  float burn=2.5f*dust+2.41f*rough+4.992f*streak+3.415f*chalk+8.345f*per+6.853f*big;
  burn+=2.91f*salt(0,row,57)+6.592f*unit+3.721f*rain;
  float soot=ease((streak*.496f+big*.74f-chalk*.372f-.226f)*1.836f);
  float lime=ease((-rain*.392f+.312f*dust+.672f*chalk-.355f*big+.581f*per-.646f)*2.926f);
  float value=burn-11.75f*soot+14.f*lime+12.f*roll+3.f*bump;
  value+=16.f*lip-72.f*bottom-43.5f*shade-15.f*drain-39.42f*side+12.f*rim;
  surface[3*k]=byteVal(174.661f+value+.479f*warm);
  surface[3*k+1]=byteVal(116.42f+.934f*value-.38f*warm);
  surface[3*k+2]=byteVal(95.761f+.811f*value-.998f*warm+5.7f*lime);
  relief[k]=16.f*roll-1.89f*drain-1.419f*side+1.58f*bump+2.474f*lip-1.255f*bottom-5.f*shade+
          (9.7f+1.234f*per)*(1.f-v)+.253f*groove+.335f*rain+.156f*rough+.127f*dust;
 }
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  int k=i+j*W;
  float x=(relief[W*j+(i+W-1)%W]-relief[W*j+(i+1)%W])*.483f;
  float y=(relief[W*((j+1)%H)+i]-relief[W*((j+H-1)%H)+i])*.469f;
  float m=127.5f/sqrtf(1.f+x*x+y*y);
  normal[3*k]=byteVal(127.5f+m*x);
  normal[3*k+1]=byteVal(127.5f+m*y);
  normal[3*k+2]=byteVal(127.5f+m);
 }
 write("assets/pantile.webp",surface,88);
 write("assets/pantileN.webp",normal,81);
}

