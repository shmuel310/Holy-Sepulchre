// Opaque surface comparison, from the same packed vertices on both sides.
// Reads output from capture.mjs. All input files are local build products.
#include <embree4/rtcore.h>
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;
using U=uint32_t;
struct Vec{
 float x,y,z;
 Vec operator+(Vec q)const{return {x+q.x,y+q.y,z+q.z};}
 Vec operator*(float k)const{return {x*k,y*k,z*k};}
 float dot(Vec q)const{return x*q.x+y*q.y+z*q.z;}
 Vec unit()const{return *this*(1/sqrtf(max(1.e-22f,dot(*this))));}
};
struct Tri{U a,b,c;};
struct Camera{U id,w,h,groups;Vec eye,d,x,y;float near;};
struct Hit{float t=0;Vec n={};U id=RTC_INVALID_GEOMETRY_ID;};
struct Stats{U visible=0,changed=0,large=0,missing=0,wrong=0,tilted=0,far=0,hidden=0;};
static_assert(sizeof(Camera)==68&&sizeof(Vec)==12&&sizeof(Tri)==12);
template<class T> void get(istream& f,T* data,size_t n=1){
 if(!f.read(reinterpret_cast<char*>(data),n*sizeof(T)))throw runtime_error("Short data in mesh");
}
struct World{
 RTCScene scene;
 vector<Vec> vertices;
 vector<Tri> triangles;
 vector<U> entry;
 World(istream& f,RTCDevice dev,U total,bool reference){
  scene=rtcNewScene(dev);
  if(!total||total>16384)throw runtime_error("Group count");
  vertices.reserve(reference?13200000:1200000);
  triangles.reserve(reference?16110299:800000);
  entry.reserve(reference?16110299:800000);
  for(U k=0;k<total;k++){
    U id=k,n,m;
    if(!reference)get(f,&id);
    get(f,&n);get(f,&m);
    if(n>4194304||m>24000000||m%3||vertices.size()+n>13200000||triangles.size()+m/3>16110299)throw runtime_error("Group size");
    if(!m)continue;
    U off=vertices.size(),base=triangles.size();
    vertices.resize(off+n);triangles.resize(base+m/3);
    get(f,vertices.data()+off,n);
    get(f,triangles.data()+base,m/3);
    for(size_t i=base;i<triangles.size();i++){
      auto& t=triangles[i];
      if(max({t.a,t.b,t.c})>=n)throw runtime_error("Group index out of range");
      t.a+=off;t.b+=off;t.c+=off;
    }
    entry.resize(triangles.size(),id);
  }
  if(vertices.empty()||triangles.empty())throw runtime_error("Empty geometry");
  vertices.reserve(vertices.size()+1); // Embree SIMD reads need four trailing bytes.
  auto mesh=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
  if(!reference){
    rtcSetGeometryBuildQuality(mesh,RTC_BUILD_QUALITY_LOW);
    rtcSetSceneBuildQuality(scene,RTC_BUILD_QUALITY_LOW);
    rtcSetSceneFlags(scene,RTC_SCENE_FLAG_DYNAMIC);
  }
  rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,vertices.data(),0,sizeof(Vec),vertices.size());
  rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,triangles.data(),0,sizeof(Tri),triangles.size());
  rtcCommitGeometry(mesh);rtcAttachGeometry(scene,mesh);rtcReleaseGeometry(mesh);rtcCommitScene(scene);
  if(rtcGetDeviceError(dev)!=RTC_ERROR_NONE)throw runtime_error("Failed to build comparison scene");
 }
 Hit trace(Vec origin,Vec d,float near)const{
   RTCRayHit q={};
   q.ray={origin.x,origin.y,origin.z,near,d.x,d.y,d.z,0,500,~0u,0,0};
   q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
   rtcIntersect1(scene,&q);
   if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID)return {};
   return {q.ray.tfar,Vec{q.hit.Ng_x,q.hit.Ng_y,q.hit.Ng_z}.unit(),entry[q.hit.primID]};
 }
 ~World(){rtcReleaseScene(scene);}
};
ostream& operator<<(ostream& s,const Stats& a){
 return s<<a.visible<<' '<<a.changed<<' '<<a.large<<' '<<a.missing<<' '<<a.wrong<<' '<<a.tilted<<' '<<a.far<<' '<<a.hidden;
}
int main(int argc,char** argv){
 if(argc!=2){cerr<<"Expected reference.bin\n";return 2;}
 ios::sync_with_stdio(false);cin.tie(nullptr);
 ifstream file(argv[1],ios::binary);
 U n;get(file,&n);
 auto dev=rtcNewDevice("threads=2");
 if(!dev)throw runtime_error("Could not open Embree");
 {
  World full(file,dev,n,true);
  if(full.triangles.size()!=16062337)throw runtime_error("Unexpected reference triangle count");
  Camera c;
  while(cin.peek()!=EOF){
    get(cin,&c);
    if(!c.w||!c.h||c.w>6000||c.h>6000)throw runtime_error("Bad camera");
    World view(cin,dev,c.groups,false);
    map<U,Stats> stats;
    Stats total={};U extra=0;
    auto add=[&](Stats& r,Hit a,Hit b){
      r.visible++;
      auto delta=b.t-a.t;
      if(!b.t||fabsf(delta)>.02f)r.changed++;
      if(!b.t||fabsf(delta)>.10f)r.large++;
      if(!b.t)r.missing++;
      if(a.id!=b.id)r.wrong++;
      if(!b.t||fabsf(a.n.dot(b.n))<.8660254f)r.tilted++;
      if(delta>.10f)r.far++;
      if(b.t&&delta<-.10f)r.hidden++;
    };
    for(U y=0;y<c.h;y++)for(U x=0;x<c.w;x++){
      auto d=(c.d+c.x*((x+.5f)*2/c.w-1)+c.y*((y+.5f)*2/c.h-1)).unit();
      auto a=full.trace(c.eye,d,c.near),b=view.trace(c.eye,d,c.near);
      if(!a.t){extra+=(b.t!=0);continue;}
      add(total,a,b);add(stats[a.id],a,b);
    }
    cout<<c.id<<' '<<c.w*c.h<<' '<<total<<' '<<extra<<' '<<stats.size()<<'\n';
    for(const auto& [id,r]:stats)cout<<id<<' '<<r<<'\n';
    cout.flush();
  }
 }
 rtcReleaseDevice(dev);
}
