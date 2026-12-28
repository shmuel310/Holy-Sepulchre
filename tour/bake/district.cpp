// Seamless rows of limestone houses. Approximate 3.1 m bays, a 0.35 m
// course and recessed openings. Each repeat represents four bays on four
// separate floors. Used on street walls outside the monumental precinct.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <vector>
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
using namespace std;
using Byte=unsigned char;
constexpr int U=256,V=256,W=4*U,H=4*V,N=W*H;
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
float rect(float x,float y,float r,float y0,float y1){
 return max(abs(x)-r,max(y0-y,y-y1));
}
float nearest(float x){return abs(x-floorf(x+.5f));}
struct RGB{
 float r,g,b;
 RGB operator*(float v)const{return {r*v,g*v,b*v};}
 RGB operator+(float v)const{return {r+v,g+v,b+v};}
 RGB operator+(RGB c)const{return {r+c.r,g+c.g,b+c.b};}
};
void pane(int id,int i,int j){
 int k=i+j*W;
 float a=i+.5f,b=H-j-.5f;
 int C=i/U,R=(H-1-j)/V,seed=501+id*531;
 float x=(a/U-C-.5f)*3.25f,y=(b/V-R)*3.53f;
 float dust=salt(i,j,22),pore=noise(a*.35f,b*.35f,162),weather=noise(a*.033f,b*.021f,172),stain=noise(.011f*a,.007f*b,13),line=noise(.135f*a,.012f*b,175);
 float v=noise(.22f*a,.12f*b,42);
 float Y=b*10/V+.042f*v+.026f*pore;
 int row=int(floorf(Y));
 float X=a*5/U+.45f*(row&1)+.09f*noise(.082f*a,.13f*row)+.022f*v;
 int col=int(floorf(X));
 float gap=1-ease((min(nearest(X)*1.7f,nearest(Y))-.014f)*17.14f);
 gap*=1+.4f*pore+.25f*dust;
 float value=14*salt(col,row,37)+12*weather+13.7f*stain+4.2f*line+7.2f*pore+4.8f*dust-37*gap;
 RGB stone={185,164,141},trim={205,187,162};
 if(id==1)value=9.2f*weather+17.f*stain+6.6f*pore+7*dust+5*line;
 RGB color=stone+value;
 float z=3.575f*pore+1.29f*dust-8.3f*gap+4.5f*line;
 bool arched=(id==2||id==1&&R==2||id==0&&R==3),paired=id==2&&(R==1||R==3);
 float r=paired?.328f:(id==2?.596f:.47f)+.065f*salt(id,R,7);
 float u=paired?abs(x)-r-.082f:x;
 float bottom=(R==0?.464f:.781f)+.102f*salt(id,R,281);
 float height=2.686f+.107f*salt(R,id,37),spring=height-(arched?r:0);
 float ax=abs(u),dx=ax-r,dy=y-bottom;
 float df=y<=spring?max(dx,-dy):arched?hypotf(u,y-spring)-r:max(dx,y-spring);
 float rim=.126f;
 bool blank=salt(C,R,seed)>.76f&&R!=2;
 if(!blank){
  float dark=1-.17f*(1-ease((df-.117f)*14));
  if(df>rim)color=color*dark;
  if(df<=rim){
   z+=12; color=trim+(value*.694f-8);
   if(df<.018f||df>.113f)color=color*.818f;
   if(df<0){
    z-=49;
    float uv=salt(C,R,99);
    RGB glass={41+9*uv,42+7*uv,45+6*uv};
    RGB mould=id==2?RGB{112,84,62}:RGB{153,142,127};
    color=glass+11*noise(.027f*a,.05f*b,43);
    bool blind=salt(C,R,102+id*37)<-.446f;
    if(blind){
     color=(id==0?RGB{102,73,59}:RGB{62,81,76})+(uv*26+5*sinf(y*106)+14*line);
     if(nearest(dy*11.83f)<.116f)color=color*.656f;
    }
    if(df>-.071f||ax<.019f||abs(y-2.103f)<.025f||(!blind&&abs(y-1.572f)<.022f)){
      color=mould+weather*6;z+=9;
    }
    if(y>spring&&arched&&(nearest(atan2f(y-spring,u)*1.5715f)<.053f))color=mould;
    if(x<.123f-r||df>-.089f||height-y<.238f)color=color*.647f;
    if(y<bottom+.069f)color=color*.41f;
    if(!blind&&R==0&&y<spring-.383f){
     if(nearest(x*8.73f)<.093f||nearest((y-bottom)*2.5f)<.061f)color={36,31,25};
    }
    color=color+3.82f*dust;
   }
  }
  if(!paired&&salt(C,R,848+id)>.111f&&id!=2){
   float s=abs(x)-r-.39f,t=rect(s,y,.223f,bottom-.021f,spring);
   if(t<.092f&&y<spring-.077f)color=color*.733f;
   if(t<0){
    RGB shutter=id==1?RGB{111,127,113}:RGB{125,80,64};
    color=shutter*(1.07f+.17f*salt(C,R,77));
    color=color+(8*line+7*pore-21*(nearest(y*12.f)<.145f&&abs(s)<.185f));
    if(abs(s)>.194f||t>-.047f||abs(y-1.52f)<.041f)color=color*1.23f;
    z+=26;
   }
  }
  float extent=r*(paired?2:1)+.238f;
  if(rect(x,y,extent,bottom-.365f,bottom-.111f)<0)color=color*(.682f+.172f*ease((bottom-y-.133f)*5.06f));
  if(rect(x,y,extent,bottom-.158f,bottom-.048f)<0){
   color=trim+(weather*9+dust*7+pore*8);z=31;
   if(y<bottom-.138f)color=color*.71f;
  }
  if(!arched&&rect(x,y,extent,height+.096f,height+.189f)<0){color=trim+9.f;z=23;}
 }
 if(y>3.291f){
  if(y<3.359f)color=color*.684f;
  else if(y<3.417f){z+=14; color=trim+value*.6f;}
  else color=color*.923f;
 }
 float soot=ease((noise(a*.019f,.005f*b,597)+.33f*line+.18f*v-.312f)*1.71f);
 color=color*(1-.156f*soot);
 relief[k]=z;
 surface[k*3]=byteVal(color.r);surface[k*3+1]=byteVal(color.g);surface[k*3+2]=byteVal(color.b);
}
int main(){
 for(int id=0;id<3;id++){
  for(int j=0;j<H;j++)for(int i=0;i<W;i++)pane(id,i,j);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   int k=i+j*W;
   float x=(relief[W*j+(i+W-1)%W]-relief[W*j+(i+1)%W])*.047f;
   float y=(relief[W*((j+1)%H)+i]-relief[W*((j+H-1)%H)+i])*.047f;
   float m=127.5f/sqrtf(1.f+x*x+y*y);
   normal[3*k]=byteVal(127.5f+m*x);normal[3*k+1]=byteVal(127.5f+m*y);
   normal[3*k+2]=byteVal(127.5f+m);
  }
  char path[128];sprintf(path,"assets/alley%d.webp",id);write(path,surface,87);
  sprintf(path,"assets/alley%dN.webp",id);write(path,normal,65);
 }
}
