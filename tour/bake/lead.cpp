// Rolled lead covering. Eight lanes and six courses, unwrap from
// the eaves upwards. The two domes have different lap joints.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <vector>
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
using namespace std;
using Byte=unsigned char;
constexpr int U=128,V=320,W=U*8,H=V*6,N=W*H;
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
int main(){
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  int k=i+W*j,col=i/U,row=j/V;
  float a=i+.5f,b=H-j-.5f,x=i%U+.5f,y=V-(j%V+.5f);
  float powder=salt(i,j,1),grain=noise(a*.46f,b*.61f,17),scale=noise(a*.114f,b*.077f,63);
  float wave=noise(a*.021f,b*.019f,12),pits=noise(a*.084f,b*.166f,29);
  float stain=noise(a*.048f,b*.008f,21),haze=noise(a*.011f,b*.011f,64);
  float fan=lerp(.9f,1.21f,salt(col,row,73)*.5f+.5f);
  float s=a+stain*1.43f+scale*.96f+powder*.57f+wave*1.36f;
  float thin=noise(s*.41f,b*.014f),stria=noise(s*.21f,b*.008f,19);
  float oxide=sat((noise(s*.092f,b*.0023f,31)+.15f*thin+.14f*stria+.3f*haze-.085f)*2.08f);
  float d=min(x,float(U)-x);
  float dirt=gauss((d-15)*.085f)*(.64f-.16f*grain+.26f*wave+.34f*stain);
  oxide=fan*(oxide*.82f+.25f*dirt+.56f*gauss((d-15-.75f*scale)*.16f));
  float chips=ease(5.f*(powder+.63f*pits+.61f*grain-.97f));
  float level=4.8f*wave+4.3f*scale+3.7f*powder+3.1f*grain+2.4f*pits+3.4f*stain+5.6f*haze;
  level+=chips*(9+18*dirt+8*oxide)+2.28f*thin+3.13f*stria+3.18f*salt(col,row,57);
  // The hem of each higher sheet is crimped over the lower panel.
  float lip=y-.9f*scale-1.45f*noise(a*.047f,float(row),34)-.57f*powder;
  float dr=float(V)-y+.49f*wave+.23f*powder;
  float fold=gauss((lip-3.46f)*.86f),contact=gauss(dr*.426f)+.374f*gauss(dr*.132f);
  level+=29*fold-71*contact-18*gauss(lip*.67f)+5*gauss((dr-3)*.52f);
  float bead=gauss(d*.27f),edge=gauss((d-6-.21f*grain)*.58f);
  level+=12*bead-39*edge-17*gauss((d-8.5f)*.319f)-7*dirt;
  float tint=stain*1.4f+wave*1.2f+4.f*oxide+3*dirt;
  surface[3*k+0]=byteVal(111+level+13*oxide+tint);
  surface[3*k+1]=byteVal(120+level+11*oxide-.23f*tint);
  surface[3*k+2]=byteVal(132+level+6*oxide-2.27f*tint);
  relief[k]=2.77f*wave+1.13f*scale+.39f*pits+.29f*grain+.19f*powder+.36f*stain+
    2.16f*noise(a/15.f,b/53.f)+6.f*bead-edge+2.5f*fold-4.*contact+1.24f*chips;
 }
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  int k=i+W*j;
  float x=(relief[W*j+(i+W-1)%W]-relief[W*j+(i+1)%W])*.19f;
  float y=(relief[W*((j+1)%H)+i]-relief[W*((j+H-1)%H)+i])*.197f;
  float f=127.5f/sqrtf(1+x*x+y*y);
  normal[3*k+0]=byteVal(127.5f+x*f);
  normal[3*k+1]=byteVal(127.5f+y*f);
  normal[3*k+2]=byteVal(127.5f+f);
 }
 write("assets/leadSheet.webp",surface,89);
 write("assets/leadSheetN.webp",normal,79);
}
