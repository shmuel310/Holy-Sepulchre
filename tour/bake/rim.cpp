#include "projection.h"
#include <map>
#include <set>
#include <sstream>
using C=Colour;
C mix(C a,C b,float t){return a*(1-t)+b*t;}
map<string,Camera> cam;
void openPhotos(int n,char** args){
 ifstream info("bake/calvary.cameras");string text;
 set<string> keys;
 for(int i=0;i<n;i++)keys.insert("gol"+string(args[i]));
 while(info.peek()!=EOF){
   auto i=info.tellg();getline(info,text);
   auto key=text.substr(0,text.find(" "));
   if(!keys.count(key))continue;
   info.seekg(i);Camera c;c.read(info,"assets/");cam[c.name]=c;
   getline(info,text);
 }
}
constexpr float pi=3.141592653589793f;
C colour(const Camera& p,float t,float d){
 // Distance t is measured from the key of the arch. Continue down
 // the jambs once the profile reaches the line of the springing.
 float x=37.695f+d;
 float A=clamp(t,-pi*.5f,pi*.5f),r=1.751f-.037f*d;
 float y=6.392f+r*cosf(A)-abs(t-A)*1.75f,z=14.246f+r*sinf(A);
 C c{};float a,b;
 p.sample(x,y,z,c,a,b);return c;
}
int main(int argc,char** argv){
 openPhotos(argc-1,argv+1);
 if(argc==3){
  W=3488;H=244;vector<C> a(W*H);
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){
    // Avoid the hanging lamps, two crowns and arms across the keystone.
    float u=1004.f*(i+.5f)/W,d=(j+.5f)/H;
    float p=502.f-abs(u-502);
    if(p<66)p=132-p;
    if(p>417)p=414-fmodf(1.116f*(p-417),85);
    if(p>193&&p<255)p=193-(p-193);
    float v=25+d*(p>277.f?77:44);
    auto sample=[&](string key,float t){return colour(cam.at(key),(t/1004-.5f)*4.486f,(v/148-.5f)*.845f);};
    auto f=sample("golCirclet",p);
    auto g=sample("golRelief",1004-p)*C{.953f,.976f,.982f};
    float frac=s(266,31,p)*s(511,48,u);
    a[W*j+i]=mix(f,g,frac)*(1.055f+.54f*(1-s(181,127,p)));
  }
  output("assets/golVine.webp",a);
  return 0;
 }
 W=1004;H=148;
 for(auto& [k,c]:cam){
  vector<C> a(W*H);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    a[y*W+x]=colour(c,((x+.5f)/W-.5f)*4.486f,((y+.5f)/H-.5f)*.845f);
  }
  output("../scratch/latin/rim"+k+".webp",a);
 }
}
