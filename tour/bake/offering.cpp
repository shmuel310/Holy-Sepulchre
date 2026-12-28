// Silver setting inside the prothesis. Use views either side of
// the nearest column. Avoid projecting the latter onto the carving.
#include "projection.h"
#include <map>
using C=Colour;
C blend(C a,C b,float t){return a*(1-t)+b*t;}
map<string,Camera> cam;
void openPhotos(){
 ifstream info("bake/calvary.cameras");
 string line;
 while(info.peek()!=EOF){
   auto i=info.tellg();
   getline(info,line);
   auto a=line.substr(0,line.find(' '));
   if(a!="golWide"&&a!="golCirclet"&&a!="golBookend"&&a!="golMiddle"&&a!="golTwoStones"&&a!="golBody")continue;
   info.seekg(i);Camera c;c.read(info,"assets/");cam[c.name]=c;getline(info,line);
 }
}
C photo(const string& key,float x,float y,float strength=1,float sat=1){
 float u=(x-223.5f)*1.064f/447,v=(235-y)*1.118f/470;
 float r,t;C p{};
 cam.at(key).sample(36.852f-.043f*u-.058f*v,6.399f+v,11.453f+u,p,r,t);
 return blend(C{1.035f,1,.942f}*p.value(),p,sat)*strength;
}
C art(float x,float y){
 C a=photo("golWide",x,y,1.174);
 C b=photo("golCirclet",x,y,.983f);
 C c=photo("golBookend",x,y,1.016f);
 C d=photo("golMiddle",x,y,1.37f);
 float shine=s(60,27,y);
 if(y<186.f&&x>179.f){
    C w=photo("golWide",min(x,456.f-x),y,1.142f);
    a=blend(a,w,s(234,24,x));
    a=blend(a,b,s(104,58,y)*s(189,43,x));
 }else{
    a=blend(a,b,s(221,54,x)*(1-s(378,11,x)));
    if(x>373.f)a=blend(a,c,s(373,10,x));
 }
 // The taper crosses the outer border just to the left of the
 // narrow icon. Fill that strip using the view from under the arc.
 if(y>160.f&&y<438.f){
    float t=s(160,11,y)*s(95,9,x)*(1-s(149,8,x));
    a=blend(a,d,t);
 }
 C out=blend(C{1.04f,.998f,.914f}*a.value(),a,y<301.f&&y>206&&x>113.f&&x<335.f?.983f:.562f);
 float l=out.value();
 return out*clamp(1.072f-.164f*s(133,68,l),.86f,1.08f);
}
void tablets(float scale){
 W=round(439*scale);H=round(304*scale);
 vector<C> im(W*H);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
    float u=(i+.5f)/W,v=1-(j+.5f)/H,s0,t;C base{};
    float X=36.139f+1.226f*u,Y=5.169f+.575f*v;
    cam.at("golBookend").sample(X,Y,12.133f,base,s0,t);
    float shade=.991f+.019f*sin(X*17.74f+Y*13.86f+.63f*cos(Y*61));
    float a=(s(.28,.061,u)*(1-s(.725,.054,u)))*s(.059,.101,v)*(1-s(.696,.124,v));
    if(u<.27f&&v<.281f)a=0;
    C stone{211,193,171};
    C ink=blend(stone*shade,C{57,39,28},1-s(51,71,base.value()));
    im[i+j*W]=blend(stone*shade,ink,a);
 }
 output("assets/golNorthSlab.webp",im);
 W=round(579*scale);H=round(107*scale);im.resize(W*H);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
    float u=(i+.5f)/W,v=1-(j+.5f)/H,s0,t;C base{};
    float X=37.259f-1.417f*u,Y=5.12f+.236f*v;
    cam.at("golTwoStones").sample(X,Y,16.356f,base,s0,t);
    C stone=C{213,195,172}*(.987f+.022f*sin(29*X+34*Y));
    C ink=blend(stone,C{64,38,17},1-s(62,85,base.value()));
    im[i+j*W]=blend(stone,ink,s(.002,.032,u)*(1-s(.865,.043,u))*s(.051,.058,v)*(1-s(.836,.082,v)));
 }
 output("assets/golSouthSlab.webp",im);
}
int main(int argc,char**argv){
 openPhotos();float sc=argc>1?atof(argv[1]):1.5;
 float x0=44,y0=19,x1=404,y1=441;
 W=round((x1-x0)*sc);H=round((y1-y0)*sc);
 vector<C>A(W*H);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   float x=x0+(i+.5f)*(x1-x0)/W,y=y0+(j+.5f)*(y1-y0)/H;
   A[j*W+i]=art(x,y);
 }
 output("assets/golOffer.webp",A);tablets(sc);
}
