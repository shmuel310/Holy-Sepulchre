// Cylindrical, tile-free albedo. The southwest bands follow the heights of
// several dark seams on the aisle face in photographs. Elsewhere this is a
// procedural continuation, not a photograph of the unobserved stone.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <stdexcept>
#include <vector>
using namespace std;
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
constexpr int width=960,height=1104,guard=10,W=2*(width+2*guard),H=2*(height+2*guard);
constexpr float pi=3.14159265358979323846f;
inline float mix(float a,float b,float k){return a+(b-a)*k;}
inline float sat(float a){return max(0.f,min(a,1.f));}
inline float ease(float x){x=sat(x);return x*x*(3.f-2.f*x);}
inline float bell(float x){return expf(-x*x);}
inline float salt(int x,int y,int z){
 uint32_t n=uint32_t(x)*975274519U^uint32_t(y)*2960440511U^uint32_t(z)*425030871U;
 n=(n^(n>>16))*0xf8f51b93U;n=(n^(n>>13))*0x48bbd5e5U;
 return float(n^(n>>15))*(2.f/4294967296.f)-1.f;
}
inline float field(float x,float y,float z){
 int a=int(floorf(x)),b=int(floorf(y)),c=int(floorf(z));
 float u=ease(x-a),v=ease(y-b),w=ease(z-c);
 auto at=[&](int i,int j){return mix(salt(a,i,j),salt(a+1,i,j),u);};
 return mix(mix(at(b,c),at(b+1,c),v),mix(at(b,c+1),at(b+1,c+1),v),w);
}
struct Band{float y,d,w;};
constexpr Band seams[]={{.491f,19,.028f},{.57f,12,.016f},{.731f,16,.022f},{.861f,9,.029f},
 {1.09f,18,.024f},{1.186f,6,.031f},{1.322f,11,.023f},{1.451f,8,.017f},{1.606f,21,.019f},
 {1.769f,31,.031f},{1.879f,8,.013f},{1.989f,19,.027f},{2.12f,21,.023f},{2.255f,18,.019f},
 {2.374f,24,.024f},{2.481f,19,.026f},{2.594f,12,.017f}};
int main(){
 vector<unsigned char> dest(W*H*3);
 const float start[]={.659f,.467f,.656f,.656f},end[]={2.627f,2.696f,2.494f,2.489f};
 const float body[][3]={{143,117,97},{144,140,132},{98,93,94},{106,101,98}};
 #pragma omp parallel for schedule(static)
 for(int v=0;v<H;v++)for(int u=0;u<W;u++){
  int j=2*(v/(height+2*guard))+u/(width+2*guard);
  float s=(u%(width+guard*2)-guard+.5f)/width,t=1.f-(v%(height+2*guard)-guard+.5f)/height;
  float a=2*pi*s,Y=mix(start[j],end[j],t);
  float x=.299f*sinf(a),z=.299f*cosf(a),y=Y;
  auto stone=[&](float f,float b=1,float offset=0){
    return field(x*f+2.751f-j*17,y*f*b+11.256f+j*39,z*f+7.285f+offset);
  };
  float n0=stone(2.15f),n1=stone(5.7f),n2=stone(12.1f),n3=stone(29),n4=stone(69),n5=stone(145),n6=stone(344);
  float sand=salt(u%(width+guard*2),v,j);
  float vein=0.f;
  float cloud=13*n0+11*n1+7*n2+7*n3+7*n4+6*n5+7*n6+6*sand;
  float warm=4*n0+2*n1+3*n4;
  if(j==1){
    float t0=y-.305f*(x*cosf(-2.07f)-z*sinf(-2.07f))+.022f*n1+.013f*n2+
            .005f*n3+.004f*n4+.0028f*n5+.0018f*n6;
    cloud*=.62f;
    for(auto band:seams){
      float w=(t0-band.y+.006f*sinf(y*23.f+a*2.f))/(band.w*(1+.403f*n3));
      if(fabsf(w)>7)continue;
      float grain=stone(11.f,2.5f,band.y*11.f)+.44f*n4+.54f*n6;
      vein+=band.d*(.969f+grain*.466f)*(-.73f*bell(w)-.49f*bell((w-.44f)*2.9f)+.264f*bell((w+1.5f)*1.5f)-.23f*bell(.54f*w));
    }
    vein+=7*n6+7*stone(19,4)+6*stone(48,2.1f);
    warm*=.42f;
  }else if(j==0){
    vein+=6*stone(12,3.5f)-16*ease((n1+n3*.55f+n5*.3f-.36f)*2.5f);
    cloud+=16*stone(80,2.5f)*n6+8*n5;
    warm+=3*n2;
  }else{
    cloud=.68f*cloud+14*n6+13*sand+7*stone(214);
    vein=26*ease((n4*.4f+n5*.6f+n6*.7f-.692f)*4)-17*ease((n3+n5*.46f-.7f)*3);
    warm*=.66f;
  }
  // Small interruption in polish at the ends and mineral pinholes.
  float edge=min(y-start[j],end[j]-y);
  float worn=1-ease((edge+n4*.012f+n3*.022f+n5*.009f)/.109f);
  float fleck=-34*ease((sand*.51f-n6-.92f)*5)+27*ease((sand*.7f+n5*.55f-.91f)*4);
  float gray=cloud+vein+fleck+worn*(19*n5+18*n3-15)+8*expf(-4.5f*edge);
  for(int k=0;k<3;k++)
   dest[(v*W+u)*3+k]=uint8_t(clamp(body[j][k]+gray+warm*(1-k)+.5f,18.f,239.f));
 }
 unsigned char* bytes=nullptr;
 size_t n=WebPEncodeRGB(dest.data(),W,H,W*3,89,&bytes);
 if(!n)throw runtime_error("Could not encode column stone");
 ofstream out("assets/shaftstone.webp",ios::binary);out.write((char*)bytes,n);WebPFree(bytes);
 if(!out)throw runtime_error("Could not save texture");
}
