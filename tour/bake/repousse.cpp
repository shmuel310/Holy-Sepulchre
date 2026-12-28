// Rear panels in the chapel of Calvary. Coordinates are the development
// of the screen at 240 samples/m. Bright specular reflections, the small
// lamps nearest the wall and the shadow from the cross vary in every view.
// Use the available oblique views through the gaps.
#include "projection.h"
#include <map>
#include <set>
#include <sstream>
using C=Colour;
C blend(C a,C b,float t){return a*(1-t)+b*t;}
C metal(C a,float bright,float sat){
 return blend(C{1.026f,.995f,.969f}*a.value(),a,sat)*bright;
}
map<string,Camera> cam;
void openPhotos(){
 ifstream info("bake/calvary.cameras");
 string line;
 set<string> wanted={"golBackdrop","golService","golSaviour","golProfile","golRelief","golCirclet","golWest","golStep"};
 while(info.peek()!=EOF){
   auto i=info.tellg();
   getline(info,line);
   auto key=line.substr(0,line.find(' '));
   if(!wanted.count(key))continue;
   info.seekg(i);Camera c;c.read(info,"assets/");cam[c.name]=c;getline(info,line);
 }
}
C photo(const string& key,float x,float y,float brightness=1,float sat=1){
 float u=(x-504)*(.00416666667f),v=(420-y)*(.00416666667f);
 float s,t;C p{};
 cam.at(key).sample(37.9714f+u*.0007f+v*.0177f,6.5f+v,14.2f+u,p,s,t);
 return metal(p,brightness,sat);
}
float band(float u,float a,float b,float t=6.f){return s(a-t,t*2,u)*(1-s(b-t,t*2,u));}
C art(float x,float y){
 auto main=photo("golRelief",x,y,1.056f,.826f);
 auto far=photo("golCirclet",x,y,1.015f,.91f);
 auto fromSide=photo("golProfile",x,y,1.016f,.725f);
 // Adorned arched top.
 if(y<192){
   if(x<404||x>627)return blend(main,far,.16f);
   if(y<56){float tx=abs(x-514);return photo("golCirclet",666+.817f*tx,152-.57f*y,1.079f,.835f);}
 }
 if(x<249||x>785){
    // Partial edges outside the main panels. Use the clear views just
    // inside the arch. Behind the two side figures use impressions from
    // adjacent silver to avoid duplicating the painted faces.
    bool left=x<249;
    float u=left?x:1031-x;
    auto upper=left?far:main;
    if(y<224)return upper;
    auto strip=photo("golRelief",634+(u-91)*.876f,194.f+.97f*(y-189),.854f,.747f);
    if(y<348){
       if(left){
          upper=blend(upper,main,1-s(123,18,x));
          return blend(upper,strip,s(229,33,y)*(1-s(147,51,x)));
       }
       return blend(upper,strip,s(236,29,y)*s(825,56,x));
    }
    float v=y<513?y:364+(y-514)*.94f;
    auto low=photo("golCirclet",636+(u-91)*.799f,v,.892f,.71f);
    auto near=photo("golRelief",258+(u-91)*.822f,v-156,.866f,.657f);
    if(left){
       auto west=photo("golWest",x,y,.928f,.687f);
       if(y<513)low=blend(low,west,(1-s(115,29,x))*band(y,357,501));
       return y<513?low:near;
    }
    return y<513?near:low;
 }
 if(x<409){
    if(y<350)return main;
    if(y<516){
       auto clear=photo("golBackdrop",x,y,1.358f,.737f);
       auto west=photo("golSaviour",x,y,1.089f,.67f);
       auto p=blend(main,clear,s(336,21,x));
       return blend(p,west,band(x,344,392,9)*s(419,70,y));
    }
    auto west=photo("golWest",x,y,1.392f,.429f);
    auto low=photo("golProfile",x,y,1.138f,.688f);
    auto p=blend(main,west,s(340,16,x));
    p=blend(p,west,s(586,27,y));
    p=blend(p,low,s(345,23,x)*s(565,33,y));
    auto rest=photo("golStep",x<297?298+(296-x)*.64f:x,y,.819f,.724f);
    return blend(p,rest,(1-s(336,21,x))*s(611,27,y));
 }
 if(x>621){
    if(y<350)return main;
    if(y<513)return blend(far,main,s(760,21,x)*.352f);
    auto clean=photo("golSaviour",626+(x-626)*.793f,519+.867f*(y-519),.947f,.665f);
    auto right=blend(main,far,s(676,16,x)*band(x,657,756));
    return blend(right,clean,s(566,21,y));
 }
 // A single tall panel in the centre, broken by a small tie.
 if(y<509){
    auto central=photo("golSaviour",x,y,1.094f,.665f);
    // The face and hands are visible unobstructed from the right. Lighten
    // the shadow of the cross while preserving the dark facial features.
    central=central*C{1.093f,1.018f,1.f};
    float mask=band(x,485,606,8)*s(41,16,y);
    float l=s(345,26,y)*s(493,25,x);
    float shadow=1.025f+band(x,483,578,13)*band(y,103,249,23)*.307f;
    auto p=blend(main,far,s(526,26,x));
    p=blend(p,central*shadow,mask);
    p=blend(p,central,s(478,15,x)*s(196,51,y)*(1-s(566,19,x)));
    p=blend(p,central,l);
    if(x<519&&y>437)p=blend(p,photo("golService",x,y,.781f,.512f),band(x,401,494,14)*s(437,27,y));
    return p;
 }
 // The predella is concealed by the tables in frontal photographs.
 C low=photo("golProfile",x,y,1.377f,.75f);
 return blend(low,photo("golSaviour",x,y,.968f,.673f),s(541,36,x)*.54f);
}
int main(int argc,char**argv){
 openPhotos();float res=argc>1?atof(argv[1]):1;
 W=round(890*res);H=round(695*res);vector<C> a(W*H);
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   float u=68+(x+.5f)/res,v=6+(y+.5f)/res;
   a[y*W+x]=art(u,v);
 }
 // Retain a small value field used to hint at the chased highlights.
 // This affects only the millimetre-scale grain and is not survey data.
 if(res>=2){
   int n=320,m=250;
   vector<unsigned char> g(n*m);
   for(int j=0;j<m;j++)for(int i=0;i<n;i++){
      float sum=0.f;int hits=0;
      for(int y=j*H/m;y<(j+1)*H/m;y++)for(int x=i*W/n;x<(i+1)*W/n;x++){sum+=a[y*W+x].value();hits++;}
      g[j*n+i]=clamp(sum/hits,0.f,255.f);
   }
   ofstream f("model/repousse.bin",ios::binary);f.write((char*)g.data(),g.size());
 }
 output(argc>2?argv[2]:"../scratch/latin/repousse.webp",a);
}
