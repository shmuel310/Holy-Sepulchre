// Trace the self-guided spherical views from the full geometry. A positive
// camera yaw turns left in Three.js. The centre meridian here looks along
// -Z, east (+X) is one quarter-turn to its right. Keep verticals upright.
#include "trace.h"
#include "datum.h"
#include <random>
#include <string>
#include <cstdint>
#include <cstring>
#include <filesystem>
#include <utility>
#include <stdexcept>
typedef unsigned U;
extern "C" uint8_t* WebPDecodeRGBA(const uint8_t*,size_t,int*,int*);
extern "C" void WebPFree(void*);
extern "C" size_t WebPEncodeRGB(const uint8_t*,int,int,int,float,uint8_t**);
constexpr float pi=3.14159265358979323846f;
constexpr float root(float f){return __builtin_sqrtf(f);}
inline float ifast(float f){return 1.f/f;}
#define PROBE_GEOMETRY_ONLY
#include "env.h"
constexpr float sat(float d){return d<0?0:d>1?1:d;}
inline float smooth(float l,float h,float d){float q=sat((d-l)/(h-l));return q*q*(3-2*q);}
inline float sq(float a){return a*a;}
inline float fract(float a){return a-floorf(a);}
constexpr v white{1,1,1};
inline v gray(float t){return {t,t,t};}
inline v mix(v a,v b,float t){return a+(b-a)*t;}
inline v ldr(v a){return {sat(a.x),sat(a.y),sat(a.z)};}
inline v positive(v a){return {max(0.f,a.x),max(0.f,a.y),max(0.f,a.z)};}
inline v absolute(v a){return {fabsf(a.x),fabsf(a.y),fabsf(a.z)};}
inline v power(v a,float f){return {powf(max(a.x,0.f),f),powf(max(a.y,0.f),f),powf(max(a.z,0.f),f)};}
inline v vec(Dir p){return {p.x,p.y,p.z};}
inline v film(v c){
 auto tone=[](float x){x=max(0.f,x-.0025f);return powf(sat(x*(1.72f*x+.075f)/(x*(1.54f*x+.777f)+.154f)),.45455f);};
 return {tone(c.x),tone(c.y),tone(c.z)};
}
struct RGBA{uint8_t r,g,b,a;};
struct Data {
 int w=0,h=0;
 vector<RGBA> pixels;
 v texel(int x,int y)const{
  const auto &q=pixels[y*w+x];
  return v{float(q.r),float(q.g),float(q.b)}*(1.f/255.f);
 }
 v sample(float u,float t,bool wrap)const{
   float x=(wrap?fract(u):sat(u))*w-.5f,y=(wrap?fract(1.f-t):sat(1.f-t))*h-.5f;
   int i=int(floorf(x)),j=int(floorf(y)),a=i,b=j,c=i+1,d=j+1;
   if(a<0)a=wrap?w-1:0;
   if(b<0)b=wrap?h-1:0;
   if(c>=w)c=wrap?0:w-1;
   if(d>=h)d=wrap?0:h-1;
   return mix(mix(texel(a,b),texel(c,b),x-i),mix(texel(a,d),texel(c,d),x-i),y-j);
 }
};
struct Texture {
 string name;
 vector<Data> maps;
 int width=0,height=0;
 void load(string key){
   name=key;
   const auto bytes=read<uint8_t>(("assets/"+key+".webp").c_str());
   uint8_t* data=WebPDecodeRGBA(bytes.data(),bytes.size(),&width,&height);
   if(!data)throw runtime_error("Invalid WebP "+key);
   Data t{width,height};
   t.pixels.resize(width*height);
   memcpy(t.pixels.data(),data,t.pixels.size()*4);WebPFree(data);
   maps.push_back(move(t));
   while(maps.back().w>3&&maps.back().h>3){
     const Data &b=maps.back();
     Data next{b.w/2,b.h/2};
     next.pixels.resize(next.w*next.h);
     for(int y=0;y<next.h;y++)for(int x=0;x<next.w;x++){
       const RGBA* a=b.pixels.data()+2*(y*b.w+x);
       RGBA c;
       #define AVG(t) c.t=(a->t+a[1].t+a[b.w].t+a[b.w+1].t+2)/4
       AVG(r);AVG(g);AVG(b);AVG(a);
       #undef AVG
       next.pixels[y*next.w+x]=c;
     }
     maps.push_back(move(next));
   }
 }
 v at(float u,float w,float level=0,bool repeat=true)const{
  level=clamp(level,0.f,(float)maps.size()-1);
  int a=int(level);v x=maps[a].sample(u,w,repeat);
  return (level>a+.01f&&a+1<int(maps.size()))?mix(x,maps[a+1].sample(u,w,repeat),level-a):x;
 }
};
struct Material {
 int first,count,map,detail,flags;
 float kind,bump,metal,glow,variation;
 v mult,base;
 float mosaicX,mosaicY;
 bool art()const{return flags&1;}
 bool clear()const{return flags&2;}
};
struct Camera {string key;v origin,target;float fov,ev;int walk;};
struct Glow {v p;float r;v color;float alpha;};
vector<Camera> stops;
vector<Material> mats;
vector<Texture> maps;
Texture radiance,sky,ridge;
vector<Glow> glows;
vector<Vertex> vertices;
vector<Tri> faces;
vector<v> irradiance;
vector<uint16_t> groups;
Camera view;
float angle,pixelPitch=0;int threads=2;
istream& operator>>(istream& f,v& p){return f>>p.x>>p.y>>p.z;}
void prepare(){
 auto t0=omp_get_wtime();
 ifstream r("bake/spherical.dat");
 if(!r)throw runtime_error("Run node bake/spherical.mjs first.");
 int n;r>>n;maps.resize(n);
 for(auto& s:maps)r>>s.name;
 r>>n;mats.resize(n);
 for(auto& m:mats)r>>m.first>>m.count>>m.map>>m.detail>>m.flags>>m.kind>>m.bump>>m.metal>>m.glow>>m.variation>>m.mult>>m.base>>m.mosaicX>>m.mosaicY;
 r>>n;glows.resize(n);
 for(auto& g:glows)r>>g.p>>g.r>>g.color>>g.alpha;
 r>>n;stops.resize(n);
 for(auto& s:stops)r>>s.key>>s.origin>>s.target>>s.fov>>s.ev>>s.walk;
 if(!r)throw runtime_error("Incomplete material list");
 vertices=read<Vertex>("bake/scene.vert");
 faces=read<Tri>("bake/scene.tri");
 irradiance=read<v>("bake/scene.irr");
 if(irradiance.size()!=vertices.size())throw runtime_error("Rebuild lighting");
 groups.resize(faces.size(),65535);
 for(int i=0;i<mats.size();i++){
  Material &m=mats[i];
  if(m.first+m.count>faces.size())throw runtime_error("Group overflow");
  fill_n(groups.begin()+m.first,m.count,i);
 }
 if(find(groups.begin(),groups.end(),65535)!=groups.end())throw runtime_error("Unassigned triangles");
 RTCDevice device=rtcNewDevice(("threads="+to_string(threads)).c_str());
 world=rtcNewScene(device);
 rtcSetSceneFlags(world,RTC_SCENE_FLAG_ROBUST);
 RTCGeometry g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,vertices.data(),0,sizeof(Vertex),vertices.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 cerr<<"Scene "<<faces.size()<<" triangles in "<<omp_get_wtime()-t0<<" s"<<endl;
 radiance.load("light");sky.load("sky");ridge.load("ridge");
 #pragma omp parallel for schedule(dynamic,1) num_threads(threads)
 for(int i=0;i<maps.size();i++)maps[i].load(maps[i].name);
 cerr<<"Loaded "<<maps.size()<<" maps in "<<omp_get_wtime()-t0<<" s"<<endl;
}

// Radiance probes use the same centres, padded octaves and inverse
// display curve as the WebGL material. The low doorway separates 0 and 1.
inline v lightProbe(v p,v ray,float blur){
 const int j=siteOf({p.x,p.y,p.z});
 v lo=vec(rooms[j].lo),hi=vec(rooms[j].hi),centre=vec(rooms[j].eye);
 if(j<3){lo.x-=shrineWest;hi.x-=shrineWest;centre.x-=shrineWest;}
 if(p.x>lo.x&&p.y>lo.y&&p.z>lo.z&&p.x<hi.x&&p.y<hi.y&&p.z<hi.z){
   auto plane=[](float x,float a,float b,float d){return fabsf(d)<1e-8f?1e8f:((d<0.f?a:b)-x)/d;};
   float k=min(plane(p.x,lo.x,hi.x,ray.x),min(plane(p.y,lo.y,hi.y,ray.y),plane(p.z,lo.z,hi.z,ray.z)));
   ray=mix(ray,(p+ray*max(.022f,k)-centre).unit(),.89f).unit();
 }
 float u=fract(.5f+atan2f(ray.x,ray.z)*(.5f/pi)),t=.5f+asinf(clamp(ray.y,-1.f,1.f))/pi;
 v q=radiance.at(((j%4)*512+16+480*u)/2048.f,((6-j/4)*272+16+240*t)/1904.f,blur,false);
 auto decode=[](float x){x*=x;return min(5.72f,x/max(.043f,1-x));};
 return {decode(q.x),decode(q.y),decode(q.z)};
}
inline v horizonColor(v d){
 float a=sat(.219f+powf(sat(d.dot(v{-.86f,.23f,.39f}.unit())),3.f));
 return mix({.814f,.839f,.866f},{1.f,.876f,.719f},a);
}
inline v rooftop(v dir){
 v haze=horizonColor(dir);
 float y=dir.y/max(.07f,root(dir.x*dir.x+dir.z*dir.z))+clamp((view.origin.y-37.f)*.00241f,-.077f,.616f);
 float elevation=(y+.047f)*1.123f;
 float q=smooth(-.344f,-.235f,elevation)*(1-smooth(.117f,.192f,elevation));
 if(q<.001f)return haze;
 v s=ridge.at(.5f+atan2f(dir.x,-dir.z)*(.5f/pi),clamp((.345f+elevation)/.551f,.005f,.995f));
 s=mix(gray(s.dot({.28f,.61f,.11f})),s,.908f)*v{1.062f,1.016f,.957f}+v{.026f,.016f,.013f};
 return mix(haze,s,(.362f+.251f*(1.f-smooth(-.194f,.056f,elevation)))*q);
}
inline v background(v q){
 const float ht=asinf(clamp(q.y,-1.f,1.f))+.412f*powf(1.f-max(0.f,q.y),1.61f);
 v c=sky.at(.715f-atan2f(q.x,q.z)*(.5f/pi),.5f+ht/pi);
 c=c*v{1.0576f,1.04992f,1.04224f}+v{.08f,.069f,.022f}*sat(-q.x*.5f+.12f);
 c=mix(c*v{.947f,1.03f,1.084f},mix({.713f,.823f,.901f},{.296f,.497f,.762f},root(sat(q.y))),.389f);
 return mix(rooftop(q),c,smooth(-.021f,.107f,q.y));
}
inline float inscatter(v d,float distance){
 v pos=view.origin;
 float a=pos.x-(34.68f-pos.y)*.118f,b=pos.z+(34.68f-pos.y)*.068f;
 float x=d.x+.118f*d.y,y=d.z-.068f*d.y,k=x*x+y*y+.011f;
 float t=clamp(-(a*x+b*y)/k,0.f,distance);
 float h=pos.y+d.y*t,w=1.47f+.016f*fabsf(34-h);
 float l=root(sq(a+x*t)+sq(b+y*t))/w;
 float shaft=(1-smooth(.48f,1.42f,l))*.52f+.3f*expf(-.36f*l*l);
 return .118f/(.53f+root(k))*smooth(.1f,9.f,h)*shaft*(.28f+.72f*sat((distance-t)*root(k)/w));
}
inline float adapt(v p){
 const v eye=view.origin;
 if(!view.walk||eye.x>54&&eye.y>3.5)return 1;
 float level=1-.907f*smooth(20.9f,25.f,eye.z)*(1-smooth(13.f,22.6f,p.z))*(1-smooth(4.4f,6.8f,p.y));
 float x=eye.x+shrineWest;p.x+=shrineWest;
 if(x>3.025f&&p.x>-3.721f&&p.x<4.152f&&p.y<4.651f&&fabsf(p.z)<2.424f){
   float portal=smooth(3.025f,6.433f,x)*(1-smooth(2.73f,4.14f,p.x));
   float walls=(1-smooth(1.687f,2.399f,fabsf(p.z)))*(1-smooth(3.628f,4.65f,p.y))*smooth(-3.72f,-3.013f,p.x);
   level*=1+(-.958f+.56f*smooth(2.295f,3.69f,p.x))*walls*portal;
 }
 return level;
}
inline float sparkle(v a,v r,float k){
 float b=powf(sat(a.unit().dot(r)),k),x=b*b;
 return .51f*b+1.12f*x+4.8f*x*x*x*x;
}
inline v vessel(v p,v r){
 auto spot=[=](v a,float f){return sparkle(a-p,r,f);};
 if(p.x<.035f){
   const v candle{1,.53f,.199f};
   return v{.86f,.807f,.678f}*spot({-.622f,1.043f,.124f},43)+v{1,.826f,.567f}*spot({-1.725f,2.443f,-.315f},72)+v{.922f,.614f,.374f}*spot({-2.75f,2.53f,.203f},52)+v{.728f,.725f,.809f}*spot({-2.105f,2.397f,.594f},38)+candle*(spot({-2.395f,1.004f,-.398f},79)+.716f*spot({-2.921f,1.511f,-.451f},94)+.71f*spot({-1.138f,1.48f,-.398f},78));
 }
 return v{.963f,.95f,.89f}*spot({3.644f,1.881f,.027f},29)+v{.531f,.62f,.759f}*spot({1.39f,5.312f,-.081f},105)+v{1,.557f,.231f}*(spot({1.236f,1.126f,-.134f},69)+.786f*spot({1.515f,1.089f,-.139f},37))+v{.873f,.571f,.195f}*(spot({.517f,2.793f,.021f},66)+spot({2.118f,2.801f,.021f},68))+v{.794f,.223f,.044f}*(spot({1.195f,2.649f,-.77f},44)+spot({1.195f,2.626f,.858f},44));
}
inline v panelMetal(v p,v r,float metal,v env,v ind,v luster){
 v q=p;q.x+=shrineWest;
 if(metal>.441f&&fabsf(q.z)<1.761f&&q.y<4.52f&&(q.x>.035f||(q.x<-.883f&&q.x>-3.03f&&fabsf(q.z)<1.174f))&&q.x<2.89f){
   float polish=smooth(.441f,.875f,metal),level=sat(ind.dot({.67f,.726f,.25f}));
   v contrast=env*ldr(gray(.146f/2.014f)+env*(1.286f/2.014f))*2.014f;
   v lamp=vessel(q,r);
   luster=mix(luster,contrast*(.377f+1.076f*level)+lamp*(.157f+.914f*level),polish);
   if(q.x<-.91f&&q.y>2.203f&&q.y<3.524f){
      v satin=lightProbe(p,r,2.513f);
      luster=mix(luster,gray(.024f)+satin*.821f+lamp*.161f,smooth(.23f,.907f,metal)*.263f);
   }
 }
 if(p.y>4.51f&&p.y<9.32f&&p.x>26.2f&&p.x<38.45f&&p.z>11.6f&&p.z<21.83f){
   v a=p.z>17.28f?v{35.195f,8.461f,17.746f}:v{31.758f,8.393f,14.535f};
   v b=p.z>17.28f?v{31.169f,6.143f,21.452f}:v{32.561f,6.28f,16.238f};
   v d=p.z>17.28f?v{36.764f,6.314f,19.296f}:v{36.275f,6.565f,14.296f};
   float first=sat((a-p).unit().dot(r)),second=sat((b-p).unit().dot(r)),third=sat((d-p).unit().dot(r));
   v rim=v{1.14f,.992f,.764f}*powf(first,92.f)*2.164f+v{.953f,1.062f,1.123f}*powf(second,43.f)*1.63f+v{2.12f,1.625f,.688f}*powf(third,122.f);
   float polish=sat((metal-.51f)*2.38f),mask=sat(ind.dot({.7f,.86f,.44f}));
   v dark=env*power(env*3.35f+gray(.003f),.5f);
   luster=mix(luster,ldr(dark*.125f)*8.4f,polish*.77f)*(1+(-.719f+.936f*mask)*polish);
   v hard{1,.972f,.922f};
   luster+=rim*(.219f+1.043f*sat((metal-.068f)*1.9f));
   luster+=(hard*(powf(second,265.f)*2.492f+powf(first,11.f)*.29f+powf(third,23.f)*.432f)+v{1,.774f,.543f}*powf(first,276.f)*3.303f)*(polish*(.548f+.51f*mask));
 }
 return luster;
}


#ifdef CUT_PAGES
// A parallel cut needs its own visibility set. Keep the full, uncut
// church for sunlight so a missing roof does not introduce daylight.
struct SectionSpace {
 bool vertical=false;
 RTCScene scene=nullptr;
 vector<Tri> triangles;
 vector<unsigned> source;
 int selection=0;
 void clear(){
  if(scene)rtcReleaseScene(scene);
  scene=nullptr;triangles.clear();source.clear();selection=0;
 }
 void set(int mask){
  if(mask==selection)return;
  clear();
  if(!mask)return;
  auto type=read<uint8_t>("bake/survey.groups");
  if(type.size()!=mats.size())throw runtime_error("Run node bake/survey.mjs for this scene");
  for(size_t i=0;i<mats.size();i++)if(type[i]&mask){
   const auto& m=mats[i];
   for(int j=m.first;j<m.first+m.count;j++){triangles.push_back(faces[j]);source.push_back(j);}
  }
  if(triangles.empty())throw runtime_error("No geometry in section");
  auto device=rtcGetSceneDevice(world);
  scene=rtcNewScene(device);
  rtcSetSceneFlags(scene,RTC_SCENE_FLAG_ROBUST);
  RTCGeometry geom=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
  rtcSetSharedGeometryBuffer(geom,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,vertices.data(),0,sizeof(Vertex),vertices.size());
  rtcSetSharedGeometryBuffer(geom,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,triangles.data(),0,sizeof(Tri),triangles.size());
  rtcCommitGeometry(geom);rtcAttachGeometry(scene,geom);rtcReleaseGeometry(geom);rtcCommitScene(scene);
  rtcReleaseDevice(device);
  selection=mask;
 }
} sectionSpace;
#endif

struct Hit {bool back=false;float distance;v p,n,tex,light;float tint,level,levelN,du,dv;v T,B;const Material* part;};
bool cast(v d,float near,Hit& h,v eye=view.origin){
 for(int pass=0;pass<26;pass++){
   RTCRayHit q;
   // Some matched aerial photographs are taken from over a kilometre away.
   q.ray=ray(eye,d,max(635.f,near+521.f));q.ray.tnear=near;q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
#ifdef CUT_PAGES
   rtcIntersect1(sectionSpace.scene?sectionSpace.scene:world,&q);
#else
   rtcIntersect1(world,&q);
#endif
   if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID)return false;
   unsigned i=q.hit.primID;
#ifdef CUT_PAGES
   if(sectionSpace.scene)i=sectionSpace.source[i];
#endif
   const Material& m=mats[groups[i]];
   auto f=faces[i];
   const Vertex &A=vertices[f.a],&B=vertices[f.b],&C=vertices[f.c];
   const float b=q.hit.u,c=q.hit.v,a=1-b-c;
   const float u=a*A.u+b*B.u+c*C.u,t=a*A.w+b*B.w+c*C.w;
   const float dist=q.ray.tfar;
   if(m.kind>3.5f){
     const auto& map=maps[m.map].maps[0];
     int x=min(int(sat(u)*map.w),map.w-1),y=min(int(sat(1-t)*map.h),map.h-1);
     if(map.pixels[y*map.w+x].a<84){near=dist+.00014f;continue;}
   }
   h.distance=dist;h.part=&m;h.p=eye+d*dist;
   v e=B.p-A.p,z=C.p-A.p;
   v N=e.cross(z);
   float area=max(N.size(),1e-12f);N=N*(1.f/area);
   v normal=(A.n*a+B.n*b+C.n*c).unit();
   h.back=N.dot(d)>0.f;
   if(normal.dot(d)>0.f)normal=normal*-1.f;
   if(normal.dot(normal)<.25f)normal=N.dot(d)<0.f?N:N*-1.f;
   h.n=normal;
   auto grad=[&](float rb,float rc){return (z.cross(N)*rb+N.cross(e)*rc)*(1.f/area);};
   v X=grad(B.u-A.u,C.u-A.u),Y=grad(B.w-A.w,C.w-A.w);
   float sz=angle*dist+pixelPitch,gu=X.size(),gv=Y.size();
   float foreshorten=1.f/root(max(.08f,fabsf(N.dot(d))));
   h.du=gu*sz;h.dv=gv*sz;
   const float s=1.f/max(1e-7f,max(gu,gv));
   h.T=X*s;h.B=Y*s;
   auto level=[&](Texture& map){
     const float footprint=max(1.f,sz*foreshorten*max(gu*map.width,gv*map.height));
     return max(0.f,log2f(footprint)-.89f);
   };
   h.level=level(maps[m.map]);h.levelN=level(maps[m.detail]);h.tex={u,t,0};
   h.tint=(A.color.x*a+B.color.x*b+C.color.x*c)/max(.000001f,m.base.x);
   h.light=irradiance[f.a]*a+irradiance[f.b]*b+irradiance[f.c]*c;
   return true;
 }
 return false;
}
inline v mosaic(v color,const Hit& h,const Material& m,v dir,v sample,v light){
 v p=h.p,N=h.n,axis=fabsf(N.y)<.915f?v{0,1,0}:v{1,0,0};
 v U=axis.cross(N).unit(),V=N.cross(U);
 const bool painted=m.mosaicX>0;
 float x=painted?h.tex.x*m.mosaicX:(fabsf(N.x)>fabsf(N.z)?p.z:p.x);
 float y=painted?h.tex.y*m.mosaicY:p.y;
 float cover=1-smooth(.41f,1.53f,(painted?max(h.du*m.mosaicX,h.dv*m.mosaicY):angle*h.distance+pixelPitch)*108.f);
 x*=108;y*=112;x+=floorf(y)*.386f;
 float dx=fabsf(fract(x)-.5f),dy=fabsf(fract(y)-.5f);
 auto rnd=[](float a,float b){return fract(52.982f*fract(a*.06711056f+b*.00583715f))-.5f;};
 x=floorf(x);y=floorf(y);
 float u=rnd(x,y),t=rnd(x+10,y+76);
 v shard=(N+(U*u+V*t)*.289f).unit();
 v spark=dir-shard*(2*dir.dot(shard));
 float beam=powf(sat(spark.dot((N-V*.457f+U*.119f).unit())),28.f);
 float au=smooth(.034f,.187f,sample.x-sample.z)*smooth(.17f,.68f,sample.y);
 float factor=(1+(.135f*u-.159f*smooth(.421f,.486f,max(dx,dy)))*cover);
 return color*factor+v{.461f,.325f,.165f}*((.111f+.943f*au)*beam*(.059f+.7f*cover)*min(1.f,light.size()*1.3f));
}
inline v shade(const Hit& h,v dir,float sunAngle){
 const auto &m=*h.part;
 const v p=h.p,eye=dir*-1.f,N=h.n;
 const float kind=m.kind,glow=m.glow;
 v sample=maps[m.map].at(h.tex.x,h.tex.y,h.level,kind<3.f)*m.mult;
 v grit=maps[m.detail].at(h.tex.x,h.tex.y,h.levelN,kind!=3.125f)*2.f-white;
 const float metal=kind==3.125f?.063f+(m.metal-.063f)*(.5f*grit.z+.5f):m.metal;
 v n=(N+(h.T*grit.x+h.B*grit.y)*m.bump).unit();
 if(kind>.5f&&kind<2.9f)sample=mix(white,sample,kind>2.7f?.26f:kind<1.5f?.54f:.53f);
 sample=mix(white,sample,m.variation);
 v base=m.base*sample*h.tint;
 if(kind>.5f&&kind<1.5f){
    float u=h.tex.x+sample.x*.082f,t=h.tex.y+sample.x*.082f;
    float g=fabsf(sinf(9*t+3*u+sinf(u*7)+sample.y*2));
    base=base*(1.012f-.044f*g-.057f*powf(g,12.f));
 }else if(kind>1.5f&&kind<2.5f)base=base*(.946f+.071f*sinf(h.tex.x*91+sample.z*7));
 if(kind<2.6f)base=base*(.972f+.059f*sinf(p.y*.66f+p.x*.24f+sinf(p.z*2))+.022f*sinf(p.x*.71f-p.z*1.41f));
 base=power(positive(base),2.18f);
 float nL=sat(n.dot(sun));
 v incident=(sun+v{.0029f*cosf(sunAngle),.00061f,-.0031f*sinf(sunAngle)}).unit();
 float vis=nL>.001f&&p.y>-.5f&&visible(p+N*.003f,incident,240.f)?1.f:0.f;
 v warm{1.f,.774f,.543f},ind=h.light*(view.walk?.489f:.743f);
 float sunD=nL*vis;
#ifdef CUT_PAGES
 // Same reading light as the section viewer, independent of roof removal.
 if(sectionSpace.scene)sunD=.62f*sunD+.38f*max(0.f,n.dot(v{.08f,1.f,.24f}.unit()));
#endif
 v light=ind*v{.94f,.955f,1.04f}+warm*(2.014f*sunD);
 v c=base*(light+gray(glow));
 float side=sat(eye.dot(n)),fres=sq(sq(1-side));
 v refl=dir-n*(2*dir.dot(n));
 float spec=sat((sun+eye).unit().dot(n));
 c+=warm*((.023f+.12f*fres)*powf(spec,24.f)*vis*nL);
 if(kind==2.61f){
   float overhead=smooth(-.43f,.631f,refl.y);
   v sky=mix({.385f,.316f,.238f},{.497f,.691f,.974f},overhead);
   float catchLight=(powf(spec,14.f)*.098f+powf(spec,59.f)*.122f)*vis;
   c=c*(.579f+.233f*overhead)+sky*(.267f+.364f*fres)*base+v{.967f,.986f,1}*(catchLight*(1.1f-.377f*smooth(.976f,1.253f,sample.x)));
 }else if(metal>.0001f){
    v env=lightProbe(p,refl,clamp(4.387f-3.989f*metal+grit.x*.453f,.35f,4.1f));
    v reflectance=mix(base,white,.096f+.61f*fres);
    v luster=env*(.347f+.891f*metal*metal)+warm*(vis*((.391f+.88f*fres)*powf(spec,18)+3*powf(spec,96)+2*powf(spec,306)));
    luster=panelMetal(p,refl,metal,env,ind,luster);
    float x=p.x+shrineWest;
    if(fabsf(p.z)<1.761f&&p.y<4.52f&&(x>.035f||(x<-.883f&&x>-3.03f&&fabsf(p.z)<1.174f))&&x<2.89f)c=c*(1-.687f*smooth(.441f,.875f,metal));
    c=mix(c,c*.25f+reflectance*luster*(.37f+1.117f*metal),metal);
 }
 if(kind==2.94f){
    float y=h.tex.y,s=sat(N.dot(eye));
    float wick=expf(-22*sq(y-.718f));
    v bulb=base*(ind*.197f+gray(.266f+glow*(.591f+3.317f*wick)))*(.46f+.666f*s);
    v core=v{1,.471f,.109f}*(glow*wick*powf(s,7.78f));
    float flash=powf(sat(refl.dot(v{.66f,-.563f,.451f}.unit())),53);
    v room=lightProbe(p,refl,1.591f);
    c=bulb+core+room*(.051f+.403f*fres)+v{1,.813f,.415f}*flash;
    if(p.x<-1.65f){
      float eta=.688f;
      v rdir=dir*eta+N*(eta*s-root(max(0.f,1-eta*eta*(1-s*s))));
      v transmitted=lightProbe(p,rdir,1.74f),dye=power(base,.827f);
      float band=smooth(.082f,.295f,y)*(1-smooth(.836f,.954f,y));
      float centre=powf(s,3.35f),layer=expf(-83*sq(y-.634f)),caustic=expf(-301*sq(y-.367f));
      float speck=powf(sat(refl.dot(v{-.414f,.566f,.703f}.unit())),147);
      v through=dye*(gray(.059f)+transmitted*.733f+ind*.13f);
      v inside=dye*(glow*(.022f+.269f*caustic+band*(.114f+layer*.827f))*(.197f+1.489f*centre));
      v opal=dye*(glow*(.215f+band*(.379f+wick*.844f))*(.537f+.573f*s));
      c=mix(through+inside,opal,smooth(.554f,.858f,dye.y))+v{1,.524f,.138f}*(layer*glow*powf(s,12.33f))+room*(.087f+.474f*fres)+v{1,.89f,.691f}*(.93f*flash+4.31f*speck);
    }
 }
 if(m.flags&8){
   float face=sat(eye.dot(N)),w=(h.tex.y-.101f+.073f*(glow-.43f))/(.081f+.099f*glow);
   v tr=base*(light*.582f+v{.098f,.122f,.161f})*(.95f-.31f*powf(1-face,.751f));
   tr+=(v{.108f,.052f,.031f}+v{.848f,.371f,.156f}*face)*(glow*expf(-w*w));
   tr+=v{3.015f,1.60f,.713f}*(glow*powf(face,5)*expf(-656*sq(h.tex.y-.112f)));
   c=tr+lightProbe(p,refl,1.56f)*(.043f+.62f*powf(1-face,2.144f));
 }
 if(m.flags&(4|16))c=mosaic(c,h,m,dir,sample,light);
 if(kind==1.f||kind==3.05f){
    float gl=.038f+.437f*fres;
    v env=lightProbe(p,refl,3.68f);
    if(p.y>4.603f&&p.y<4.701f&&n.y>.84f&&p.z>11.581f&&p.z<21.582f&&p.x>26.211f&&p.x<37.569f){
       gl=(.084f+.403f*fres)*(1+clamp(.492f*grit.z+.035f*grit.x,-.233f,.261f));
       c=c*.84f;env=mix(env,lightProbe(p,refl,2.86f),.869f);
    }
    c=mix(c,env,gl);
 }
 if(kind==2.f)c+=lightProbe(p,refl,3.82f)*(.021f+.18f*fres);
#ifdef CUT_PAGES
 if(sectionSpace.scene&&h.back){
    v face=base*(gray(.316f)+mix(v{.681f,.647f,.564f},v{.895f,.884f,.811f},max(0.f,N.z))*(.22f+.56f*max(0.f,N.dot(sun))));
    c=sectionSpace.vertical?mix(face,c,.22f):v{.127f,.082f,.052f};
 }
#endif
 if(view.walk&&hypotf(view.origin.x,view.origin.z)<17.8f&&view.origin.y<33.91f)c+=v{1,.863f,.635f}*inscatter(dir,h.distance);
 v col=film(c*(view.ev*adapt(p)));
 col=mix(col,col*v{1.018f,.994f,1.003f}+v{-.008f,.003f,.018f},.82f);
 float hz=smooth(57.f,211.f,h.distance);
 if(m.flags&32){
   float r=hypotf(p.x-11,p.z-7);
   col=mix(col,gray(col.dot({.299f,.587f,.114f})),.061f+.11f*smooth(28,151,r));
   float far=smooth(174,324,r),fog=sat(.048f+.427f*smooth(37,213,r)+.056f*hz+.579f*smooth(222,352,r));
   col=mix(col,mix(horizonColor(dir),rooftop(dir),far),fog);
 }else col=mix(col,horizonColor(dir),view.walk?0.f:hz*.085f);
 if(view.walk)col=mix(col,{.817f,.838f,.889f},.22f*smooth(18.f,111.f,h.distance));
 return ldr(col);
}


struct Halo {v d;float edge,depth,inv;v tint;};
struct Cell{vector<Halo> entries;};
constexpr int bins=84;
array<Cell,bins*bins/2> bins2;
inline v look(float u,float t){
 float a=2*pi*(u-.5f),b=pi*(.5f-t),c=cosf(b);
 return {sinf(a)*c,sinf(b),-cosf(a)*c};
}
void lightBins(){
 for(auto& cell:bins2)cell.entries.clear();
 if(!view.walk)return;
 for(auto& g:glows){
   v d=g.p-view.origin;float l=d.size();
   if(l<.038f||l>57.f)continue;
   d=d*(1.f/l);
   float radius=1.319f*g.r,dep=max(.01f,l-min(.155f,g.r*.466f)),r=atan2f(radius,dep);
   float limit=cosf(min(pi,r+pi*1.52f/bins));
   Halo h={d,cosf(r),dep,sq(dep/radius),g.color*g.alpha};
   for(int j=0;j<bins/2;j++)for(int i=0;i<bins;i++){
     v q=look((i+.5f)/bins,(j+.5f)*2/bins);
     if(q.dot(d)>limit)bins2[j*bins+i].entries.push_back(h);
   }
 }
}
inline v trace(v d,float u,float t,float seed,float start=.045f){
 Hit h;float depth=1e5f,glass=0;v c,glint;
 if(cast(d,start,h)){
   if(h.part->clear()){
     float k=sat(-h.n.dot(d));glass=.105f+.507f*sq(sq(1-k));
     glint=mix({.67f,.779f,.808f},film(lightProbe(h.p,d+h.n*(2*k),1.256f)*view.ev),.75f);
     if(!cast(d,h.distance+.002f,h))return mix(background(d),glint,glass);
   }
   depth=h.distance;
   c=shade(h,d,seed);
   if(glass)c=mix(c,glint,glass);
 }else c=background(d);
 const auto& local=bins2[min(bins/2-1,int(t*bins*.5f))*bins+min(bins-1,int(u*bins))].entries;
 for(auto& g:local){
   float ct=g.d.dot(d);
   if(ct>g.edge&&ct*depth>g.depth){
      const float r=max(0.f,(1.f/(ct*ct)-1.f)*g.inv);
      const float a=expf(-76*r)*.71f+expf(-9.4f*r)*.34f+expf(-3*r)*.104f;
      c+=g.tint*(a*(1-smooth(.75f,1.f,r)));
   }
 }
 return ldr(c);
}
void drawView(string path,int w,int h,int spp,int quality){
 vector<uint8_t> dest(w*h*3);
 const float inv=1.f/spp;
 auto start=omp_get_wtime();angle=(2*pi/w)*sqrtf(inv);
 lightBins();
 #pragma omp parallel for schedule(dynamic,3) num_threads(threads)
 for(int row=0;row<h;row++){
   for(int col=0;col<w;col++){
      int k=row*w+col;
      v sum{};
      const float phase=hashN(U(k)*2017U+97U);
      for(int j=0;j<spp;j++){
        // Rotated stratified pixels. Preserve the one-ray centre for tests.
        float x=spp==1?.5f:fract(.5f/spp+j*.754877666f);
        float y=spp==1?.5f:fract(.5f/spp+j*.569840296f);
        if(spp==2){x=.25f+.5f*j;y=j==0?.25f:.75f;}
        if(spp==4){x=.125f+.25f*((2*j+1-j/2)&3);y=.125f+.25f*j;}
        if(spp==8||spp==12||spp==16||spp==24){
          // One sample per coordinate stratum, with balanced subpixel means.
          // Change the lattice phase and handedness across neighbouring pixels.
          const int step=spp==8?3:spp==12?5:spp==16?7:11;
          x=(.5f+j)*inv;
          y=(.5f+((step*j+int(phase*spp))%spp))*inv;
          if(phase>.5f)y=1.f-y;
        }
        float u=(col+x)/w,t=(row+y)/h;
        v c=trace(look(u,t),u,t,2*pi*(j*inv+phase));
        sum+=c*c;
      }
      auto px=[&](float c){return uint8_t(min(255.f,root(max(c*inv,0.f))*255+.5f));};
      dest[k*3]=px(sum.x);dest[k*3+1]=px(sum.y);dest[k*3+2]=px(sum.z);
   }
   if(row%256==255)cerr<<view.key<<' '<<(row+1)<<'/'<<h<<" in "<<omp_get_wtime()-start<<" s"<<endl;
 }
 uint8_t* bytes=nullptr;
 const size_t n=WebPEncodeRGB(dest.data(),w,h,w*3,quality,&bytes);
 if(!n)throw runtime_error("Image encoding failed");
 ofstream f(path+".tmp",ios::binary);f.write((char*)bytes,n);f.close();WebPFree(bytes);
 if(!f)throw runtime_error(path);
 filesystem::rename(path+".tmp",path);
 cerr<<"Saved "<<path<<" ("<<n<<" bytes) in "<<omp_get_wtime()-start<<" s"<<endl;
}
int main(int argc,char** argv){
 if(argc<5){cerr<<"spherical output-directory width samples stop...\n";return 2;}
 threads=clamp(omp_get_max_threads(),1,4);int n=atoi(argv[2]),spp=atoi(argv[3]);
 if(n<512||n>16384||n%2!=0||spp<1||spp>40)return 2;
 const int q=getenv("Q")?atoi(getenv("Q")):93;
 filesystem::create_directories(argv[1]);prepare();
 for(int i=4;i<argc;i++){
   auto it=find_if(stops.begin(),stops.end(),[&](Camera& s){return s.key==argv[i];});
   if(it==stops.end())throw runtime_error("Unknown view "+string(argv[i]));
   view=*it;
   string path=string(argv[1])+"/"+view.key+".webp";
   if(getenv("CONTINUE")&&filesystem::exists(path))continue;
   drawView(path,n,n/2,spp,q);
 }
 rtcReleaseScene(world);return 0;
}
