// Independent first-hit test against the original church, without the
// viewer's triangle selection, compaction, projection or depth buffer.
#include <embree4/rtcore.h>
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;
struct Ray {float p[3],d[3],cut,pad;};
static_assert(sizeof(Ray)==32);
static unsigned word(istream& f){
 unsigned n;
 if(!f.read(reinterpret_cast<char*>(&n),4))throw runtime_error("Missing mesh header");
 return n;
}
static RTCScene scene(RTCDevice device,const string& dir){
 ifstream f(dir+"reference.bin",ios::binary),mask(dir+"doorway.mask",ios::binary);
 auto world=rtcNewScene(device);
 rtcSetSceneFlags(world,RTC_SCENE_FLAG_ROBUST);
 const unsigned n=word(f);
 for(unsigned i=0;i<n;i++){
  const unsigned nv=word(f),ni=word(f);
  const int take=mask.get();
  if(take!=0&&take!=1)throw runtime_error("Missing chamber groups");
  if(!take||!ni){f.seekg(12*nv+4*ni,ios::cur);continue;}
  auto g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
  auto p=rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,nv);
  auto t=rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,ni/3);
  if(!f.read(static_cast<char*>(p),12*nv)||!f.read(static_cast<char*>(t),4*ni))
   throw runtime_error("Truncated geometry");
  rtcCommitGeometry(g);
  rtcAttachGeometry(world,g);
  rtcReleaseGeometry(g);
 }
 if(f.peek()!=EOF||mask.peek()!=EOF)throw runtime_error("Unexpected model bytes");
 rtcCommitScene(world);
 if(rtcGetDeviceError(device)!=RTC_ERROR_NONE)throw runtime_error("Geometry failed");
 return world;
}
static float check(const Ray& r,RTCScene world){
 const bool grid=r.cut<0;
 const float low[3]={grid?-.863f:r.cut>0?-1.91f:-1.03f,r.cut>0?.102f:.112f,-.72f};
 const float high[3]={grid?-.465f:-.463f,r.cut>0?r.cut:2.349f,.80f};
 // Enter from the camera side of the box, so that the front of the
 // chamber and newly exposed section plane have the same clear bounds.
 float before=4.f,after=4.f;
 for(int j=0;j<3;j++){
  if(abs(r.d[j])<1.e-7f)continue;
  float a=(low[j]-r.p[j])/r.d[j],b=(high[j]-r.p[j])/r.d[j];
  before=min(before,-min(a,b));after=min(after,max(a,b));
 }
 RTCRayHit h{};
 h.ray.org_x=r.p[0]-r.d[0]*before;
 h.ray.org_y=r.p[1]-r.d[1]*before;
 h.ray.org_z=r.p[2]-r.d[2]*before;
 h.ray.dir_x=r.d[0];h.ray.dir_y=r.d[1];h.ray.dir_z=r.d[2];
 // A walkable slab is exactly on the floor clip. Allow two
 // micrometres past the box for the final float32 intersection.
 h.ray.tnear=0.f;h.ray.tfar=max(0.f,before+after)+.000002f;
 h.ray.mask=0xffffffffu;h.hit.geomID=RTC_INVALID_GEOMETRY_ID;
 rtcIntersect1(world,&h);
 return h.hit.geomID==RTC_INVALID_GEOMETRY_ID?9999.f:1000.f*abs(h.ray.tfar-before);
}
int main(int argc,char** argv){
 if(argc!=2)throw runtime_error("Give the reference directory");
 const string dir=string(argv[1])+"/";
 auto device=rtcNewDevice("threads=3");
 const auto world=scene(device,dir);
 ifstream f(dir+"doorway.rays",ios::binary);
 Ray r;
 vector<float> err[2];
 while(f.read(reinterpret_cast<char*>(&r),sizeof(r))){
  const float mm=check(r,world);
  err[r.cut<0].push_back(mm);
 }
 rtcReleaseScene(world);rtcReleaseDevice(device);
 int fail=0;
 for(int i:{0,1}){
  auto& v=err[i];
  if(v.size()!=(i?304987:249769))throw runtime_error("Missing witness points");
  sort(v.begin(),v.end());
  size_t off=v.end()-upper_bound(v.begin(),v.end(),.1f);
  size_t missing=v.end()-lower_bound(v.begin(),v.end(),9999.f);
  cout<<(i?"Grid":"Picks")<<" n "<<v.size()<<" median "<<v[v.size()/2]<<" mm, p99.9 "
      <<v[v.size()*999/1000]<<" mm, >0.1 mm "<<off<<", misses "<<missing<<"\n";
  fail|=off!=0||missing!=0;
 }
 return fail;
}
