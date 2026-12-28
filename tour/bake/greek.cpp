// Upper Calvary. UV development on a pair of skew groin vaults.
// Surface is model/greekSurface.mjs. Only the geometric reference grid
// is shared between the lighting and offline sampling passes.
#include "projection.h"
#include <map>
#include <array>
#include <sstream>
#include <cstring>
using namespace std;
using C=Colour;
struct Pt {
 float x,y,z;
 Pt operator+(Pt b)const{return {x+b.x,y+b.y,z+b.z};}
 Pt operator*(float k)const{return {x*k,y*k,z*k};}
};
map<string,Camera> refs;
static Pt grid[401*401];
Pt pos(float a,float b){
 float X=clamp(200+200*a,0.f,400.f),Y=clamp(200+200*b,0.f,400.f);
 int i=min(399,int(X)),j=min(399,int(Y)),k=i+401*j;
 float p=X-i,q=Y-j;
 return (grid[k]*(1-p)+grid[k+1]*p)*(1-q)+(grid[k+401]*(1-p)+grid[k+402]*p)*q;
}
void sources(){
 ifstream input("bake/greek-grid.bin",ios::binary);
 if(!input.read((char*)grid,sizeof grid))throw runtime_error("surface grid");
 ofstream more("../scratch/latin/extra.camera");
 more<<"golVault 1280 930 0 0 0 1 0 0 0 1 0 0 0 1 1 1 1 0\n";
 more<<"golGoldVault 1280 2271 28.1228303 6.25446451 13.5282986 .301101163 .0598321881 .951713297 .639743905 -.752781131 -.15507516 .707153326 .655546091 -.264940552 2597.66323 640 1135.5 .0337984899\n";
 for(string k:{"ArchW","ArchN","SideW","PierW","ArchL","ArchTip","Chandelier","Eagle","Chair"})
  more<<"gol"<<k<<" 1280 "<<(k=="PierW"?2775:k=="ArchL"||k=="ArchTip"?853:k=="Eagle"||k=="Chair"?1707:960)<<" 0 0 0 1 0 0 0 1 0 0 0 1 1 1 1 0\n";
 more.close();
 for(string path:{"bake/calvary.cameras","../scratch/latin/extra.camera"}){
  ifstream tab(path);
  string line;
  while(tab.peek()!=EOF){
   auto start=tab.tellg();string k;tab>>k;tab.seekg(start);
   if(k=="golGate"||k=="golRise"||k=="golArch"||k=="golGarland"||k=="golCrossing"||k=="golStar"||k=="golPass"||k=="golArchS"||k=="golAmbo"||k=="golPierS"||k=="golLampsOil"||path[0]=='.'){
    Camera c;c.read(tab,"assets/");refs[c.name.substr(3)]=c;
   }
   getline(tab,line);
  }
 }
}
C colour0={45,31,24};
float smooth(float a,float b,float x){return s(a,b-a,x);}
float band(float a,float b,float aa,float x){return smooth(a-aa,a+aa,x)*(1-smooth(b-aa,b+aa,x));}
float mix(float a,float b,float t){return a+(b-a)*t;}
C mix(C a,C b,float t){return a+(b-a)*t;}
struct Sample {C c;float e,u,v;};
Sample from(string name,float x,float y,C w={1,1,1}){
 const auto &a=refs.at(name);C o{};
 float e=a.point(o,x,y);
 return {o*w,e,x,y};
}
Sample at(string name,Pt p,C gain={1,1,1}){
 const auto &a=refs.at(name);
 float u=0,v=0;C o{};
 float e=a.sample(p.x,p.y,p.z,o,u,v);
 return {o*gain,e,u,v};
}
C blend(C a,Sample b,float r=1.f){return mix(a,b.c,b.e*r);}
// Four painted webs meet at the black suspension ring. In the source
// image east is right, south is up. The curves follow the edges of
// the gilt borders, including foreshortening beyond the apex.
// The image turns at every ridge. C is the boss, m is the
// horizontal centre of the fan and w follows the diagonal rib.
struct V {
 float x,y;
 V operator+(V b)const{return {x+b.x,y+b.y};}
 V operator*(float f)const{return {x*f,y*f};}
};
V blend(V a,V b,float f){return a*(1-f)+b*f;}
template<class... Args>
V line(float x,Args...args){
 V p[]={args...};float f=clamp(x,0.f,1.f)*(sizeof...(args)-1);
 int i=min(int(f),int(sizeof...(args))-2);
 return blend(p[i],p[i+1],f-i);
}
V mix2(V l,V r,V b,V c,float u,float v){
 return blend(blend(l,r,u),blend(b,c,u),v);
}
Sample fragment(string name,V pt,C mult={1,1,1}){
 auto c=from(name,clamp(pt.x,4.f,1276.f),clamp(pt.y,4.f,float(refs.at(name).h)-4),mult);
 c.e=1;return c;
}
// Over the transverse arch Christ carries the cross, followed
// by Simon. The V-shaped patches below the figures contain Greek
// quotations. The part not visible in this photograph is taken from
// the detail looking towards the gallery rail.
Sample reference(float a,float b){
 float x=abs(a),z=abs(b),d=max(x,z),t=min(x,z)/max(.00001f,d);
 float i=d*(1.10f-.10f*d);
 V P{366,384},Q,R;
 float w=t;
 if(x>=z){
   if(a>=0){
      Q=line(i,P,V{595,389},V{810,384},V{1007,381},V{1203,378});
      if(b<=0){
        R=line(i,P,V{559,561},V{728,737},V{851,884},V{932,923});
        float bottom=smooth(.62,.995,i);
        R.x+=124.f*bottom;
        w=t*(1.f+.095f*(1-t)*i);
        auto pt=blend(Q,R,w);
        pt.x+=.191f*i*i*w*(.757f-w)*419;
        return fragment("Vault",pt,{1.08,1.009,.934});
      }
      R=line(i,P,V{543,239},V{741,112},V{932,24},V{1191,14});
   }else{
     Q=blend(P,{36,379},i);
     R=blend(P,b<0?V{24,756}:V{17,199},i);
     w=t*(1.329f-.329f*t);
   }
 }else{
   if(b<0){
     Q=line(i,P,V{393,516},V{415,618},V{437,731},V{451,811});
     if(a>0){
       R=line(i,P,V{548,569},V{709,754},V{821,873},V{865,926});
     }else{
       R=line(i,P,V{267,491},V{140,614},V{26,756},V{16,881});
     }
   }else{
     Q=blend(P,V{319,14},i);
     R=blend(P,a<0?V{23,201}:V{948,6},i);
   }
 }
 return fragment("Vault",blend(Q,R,w),{1.056,1.012,.967});
}
C trailing(float t,float v){
 // A narrowing branch of scrollwork under the writing.
 V l=line(v,V{152,478},V{159,584},V{163,696},V{170,818});
 V r=line(v,V{239,484},V{217,584},V{199,694},V{188,818});
 return fragment("ArchW",blend(l,r,t),{1.034,1.09,1.151}).c;
}
C broadBorder(float a,float b){
 // Return of the cherub and cross pattern below the northern span.
 V l=line(b,V{11,881},V{47,680},V{88,527},V{129,386});
 V r=line(b,V{170,892},V{192,684},V{229,529},V{264,386});
 return fragment("ArchN",blend(l,r,a),{1.14,1.167,1.224}).c;
}
C triangle(float a,float b){
 float x=abs(a),z=abs(b),d=max(x,z),r=min(x,z);
 float t=r/max(d,.00001f);
 float k=(d-.253f)/.747f, q=clamp(k,0.f,1.f);
 
 C o=reference(a,b).c;
 if(a<0&&x>=z){
   if(b>0){
     // Western lunette. Keep the short Greek caption to the left.
     V top=line(q,V{516,16},V{414,20},V{224,29},V{80,77},V{113,241});
     V bottom=line(q,V{571,32},V{422,141},V{346,216},V{273,351},V{193,470});
     V s=blend(top,bottom,t);
     s.x+=37.f*t*(1-t)*sin(q*4.81f);
     auto sample=fragment("ArchW",s,{1.491,1.625,1.612});
     float mask=1.f-smooth(314,342,s.x)*smooth(60,95,s.y);
     o=blend(o,sample,smooth(.292,.423,x)*mask);
   }else{
     V top=line(q,V{22,246},V{14,273},V{45,358},V{52,455},V{54,755});
     V bottom=line(q,V{27,112},V{118,199},V{156,333},V{166,535},V{158,797});
     auto sample=fragment("ArchW",blend(top,bottom,t),{1.795,1.87,1.937});
     o=blend(o,sample,smooth(.462,.581,x)*smooth(.734,.954,t));
   }
   auto ornament=trailing(.516f+.453f*sin(3.14159f*t),q);
   o=mix(o,ornament,smooth(.631,.748,d)*smooth(.837,.967,t));
 }else if(a<0&&x<z){
   if(b<0){
     V top=line(q,V{829,45},V{912,23},V{1065,19},V{1175,76},V{1269,117});
     V side=line(q,V{853,125},V{991,245},V{1048,405},V{1149,518},V{1249,612});
     V s=blend(top,side,t);
     auto sample=fragment("ArchN",s,{1.835,1.956,1.899});
     float hide=1.f-band(974,1006,23,s.x)*smooth(66,121,s.y);
     o=blend(o,sample,hide*smooth(.385,.593,x)*smooth(.494,.709,t));
     o=mix(o,trailing(t,q),smooth(.645,.778,x)*smooth(.794,.955,t));
   }else{
     o=mix(o,broadBorder(1-t,(1-d)*1.26f),smooth(.537,.832,x)*smooth(.54,.865,t)*.83f);
   }
 }
 if(a>=0){
  auto P=pos(a,b);
  auto A=at("Arch",P,{1.121,1.117,1.176});
  auto G=at("Gate",P,{1.081,1.072,1.093});
  auto D=at("GoldVault",P,{1.021,.959,.958});
  auto B=at("Garland",P,{3.234,2.986,2.819});
  if(x>z&&b>=0){
    // Passage towards the eastern arch. Sample clear of the chain
    // and the silver lamp under it in the Garlands view.
    float blue=smooth(.186,.308,x)*smooth(.099,.231,z);
    auto sub=reference(a,-.338f*z-.039f);
    o=mix(o,sub.c,blue*(1-smooth(.342,.479,x))*.08f);
    float f=smooth(981,1051,A.u)*smooth(770,664,A.v);
    o=blend(o,A,f);
    float valid=smooth(531,604,B.u)*smooth(330,247,B.v)*smooth(33,73,B.v);
    float layer=smooth(96,166,B.u-B.v-382.f);
    float rim=smooth(552,697,B.u)*smooth(342,201,B.v);
    float v=(B.u-600)/610.f;
    float ceiling=272+87*v+95*v*v;
    auto bright=at("Garland",P,{3.41,3.28,3.146});
    o=blend(o,bright,max(valid*layer,rim)*smooth(ceiling+11,ceiling-15,B.v));
    // Legible scripture below the carrying of the cross.
    if(t>.58f&&d>.538f)o=blend(o,A,smooth(992,1026,A.u)*smooth(.567,.696,t)*smooth(.552,.622,d));
    o=blend(o,G,smooth(.768,.85,x)*smooth(951,1037,G.u)*smooth(340,362,G.v));
  }
  if(z>x&&b>0){
    // Golden figures and the lower parts of the scene seen in the
    // view through the upper gallery. Mask the suspended oil lamp.
    auto P1=at("Pass",P,{1.652,1.51,1.446});
    float u=P1.u,v=P1.v;
    float gate=smooth(943,975,u)*smooth(267,150,v);
    float open=(1-smooth(1127,1161,u));
    auto H=at("ArchS",P,{1.941,1.738,1.592});
    float th=smooth(247,298,H.u)*smooth(367,329,H.v)*smooth(834,713,H.u)*smooth(102,180,H.v);
    float mask=(1-band(310,586,38,H.u)*smooth(343,259,H.v));
    o=blend(o,H,th*mask);
    o=blend(o,P1,gate*open);
    float validA=(1-smooth(1192,1228,A.u))*smooth(818,751,A.v);
    o=blend(o,A,validA);
    o=blend(o,at("Garland",P,{1.14,1.06,1.14}),smooth(1276,1191,B.u)*smooth(376,304,B.v)*smooth(845,893,B.u));
    o=mix(o,trailing(t,q),smooth(.617,.721,x)*smooth(.846,.984,t));
  }
  if(b<=0){
    float f=smooth(325,254,G.u)*smooth(410,346,G.v)*smooth(162,198,G.u);
    o=blend(o,G,f);
    o=blend(o,A,smooth(295,223,A.u)*smooth(675,518,A.v));
    // Limit the gold leaf panel to the edge of the portrait and
    // leave a narrow margin before the lamp obscuring the wall.
    float valid=smooth(28,148,D.u)*smooth(2155,1899,D.v);
    float wire=1-band(224,435,51,D.u)*smooth(722,837,D.v);
    if(x<z+.032f) {
       
       float b0=wire*smooth(286,378,D.u)*smooth(1960,1838,D.v);
       o=blend(o,D,valid*b0);
    }
    if(x>=z){
       o=blend(o,D,smooth(2066,1812,D.v)*smooth(731,850,D.u)*smooth(.563,.689,x));
       o=blend(o,A,smooth(235,197,A.u)*smooth(.727,.811,t));
    }
    if(z>x)o=mix(o,trailing(t,q),smooth(.684,.798,x)*smooth(.802,.944,t));
  }
 }
 if(max(x,z)>.782f){
    if(a>=0&&x>=z){
       auto fill=reference(.78f+.18f*smooth(.82f,1.f,x),b);
       o=mix(o,fill.c,smooth(.772,.852,x)*smooth(.552,.319,z));
       o=mix(o,broadBorder(.117f+.802f*sin(7*z)*sin(7*z),.093f+.89f*smooth(.741,1,x)),smooth(.812,.938,x)*smooth(.226,.397,z));
    }
    if(z>x&&(b>0||a>=0)){
       o=mix(o,broadBorder((d-.8)*4.9f,.05f+.90f*abs(sin(7.4*r))),smooth(.846,.961,z)*smooth(.049,.21,x));
    }
    if(r>.718f)o=mix(o,trailing(.5f+3.2f*(z-x),.021f+.94f*smooth(.713,1,d)),smooth(.718,.821,r));
 }
 return o;
}
C development(float a,float b){
 const float x=abs(a),z=abs(b),d=max(x,z),r=min(x,z);
 C o=triangle(a,b);
 // Narrow floral borders cover the join at the apex and at the
 // corners where the photographs are less well registered.
 if(d>.043f){
   
   float u=.5f+(x-z)/(.095f-.041f*d);

   if(r<.046f){
     float p=.5f+.5f*(x>z?b:a)/.046f;
     auto S=fragment("Vault",{436.f+629.f*d,381.f+(p-.5f)*119.f},{1.f,.929f,.825f});
     o=mix(o,S.c,smooth(.041,.014,r)*smooth(.053,.102,d));
   }
   if(abs(x-z)<.073){
     float sep=abs(x-z),w=.048f-.019f*d;
     V g=line(d,V{441,337},V{493,308},V{601,240},V{730,155},V{880,67});
     float m=(u-.5f)*1.049;
     auto h=fragment("Vault",g+V{40.f,61.f}*m,{1.191,1.118,1.025});
     C c=mix(h.c,C{33,39,37},.162f);
     o=mix(o,c,smooth(w,w*.322f,sep)*smooth(.056,.113,d));
   }
 }
 return o;
}
void vault(const string key){
 vector<C> out(W*H);
 #pragma omp parallel for
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   float a=2*(i+.5f)/W-1,b=1-2*(j+.5f)/H;
   C c=colour0;
   if(key.empty())c=development(a,b);
   else if(key=="Base")c=blend(c,reference(a,b));
   else{
     float k=key=="Garland"?2.84f:key=="Rise"?2.87f:key=="ArchS"?2.23f:key=="Pass"?1.725f:1.067f;
     c=blend(c,at(key,pos(a,b),{k,k,k}));
   }
   out[j*W+i]=c;
 }
 if(key.empty()){
   Map t(W*H);for(int i=0;i<W*H;i++)t[i]={out[i],1};
   blur(t,W/31);
   for(int i=0;i<W*H;i++)out[i]=out[i]*clamp(115.f/max(1.f,t[i].rgb.value()),.7f,1.52f);
 }
 output(key.empty()?"assets/golCeiling.webp":"../scratch/latin/g"+key+".webp",out);
}
int main(int argc,char**argv){
 sources();
 W=H=argc>1?atoi(argv[1]):780;
 if(argc>2)for(int i=2;i<argc;i++)vault(argv[i]);else vault("");
}
