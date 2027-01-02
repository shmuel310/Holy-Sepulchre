#include "trace.h"
#include <string>
#include <map>
#include <iomanip>
using namespace std;
struct Part{vector<Tri> tris;vector<unsigned> ids;};
int main(int argc,char**argv){
 if(argc!=2)return 1;
 string src=argv[1];
 auto verts=read<Vertex>((src+".vert").c_str());
 auto mesh=read<Tri>((src+".tri").c_str());
 auto label=read<unsigned char>((src+".tags").c_str());
 if(mesh.size()!=label.size())return 2;
 Part coat,icons;
 map<pair<int,int>,int> hist;
 for(unsigned i=0;i<mesh.size();i++){
    auto &g=label[i]>=80?coat:icons;
    g.tris.push_back(mesh[i]);g.ids.push_back(i);
 }
 const auto dev=rtcNewDevice("threads=2");
 ofstream out(src+".contacts");
 out<<setprecision(9);
 for(bool rev:{false,true}){
    auto &A=rev?icons:coat,&B=rev?coat:icons;
    world=rtcNewScene(dev);
    auto g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
    rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
    rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,B.tris.data(),0,sizeof(Tri),B.tris.size());
    rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
    if(rtcGetDeviceError(dev)!=RTC_ERROR_NONE)throw runtime_error("Could not build BVH");
    for(auto f:A.ids){
      auto t=mesh[f];unsigned i=t.c;
      for(auto j:{t.a,t.b,t.c}){
         v a=verts[i].p,d=verts[j].p-a;i=j;
         if(max(a.y,a.y+d.y)<2.66||d.dot(d)<1e-16f)continue;
         float start=0;
         for(int q=0;q<112;q++){
           RTCRayHit hit;
           hit.ray=ray(a,d,1.f);hit.ray.tnear=start;hit.hit.geomID=RTC_INVALID_GEOMETRY_ID;
           rtcIntersect1(world,&hit);
           if(hit.hit.geomID==RTC_INVALID_GEOMETRY_ID)break;
           int ix=B.ids[hit.hit.primID];
           v p=a+d*hit.ray.tfar;
           auto L=rev?ix:f,R=rev?f:ix;
           hist[{label[L],label[R]}]++;
           out<<(int)label[L]<<' '<<(int)label[R]<<' '<<L<<' '<<R<<' '<<p.x-3.258<<' '<<p.y<<' '<<-p.z<<'\n';
           if((start=nextafterf(hit.ray.tfar,2.f))>1.f)break;
         }
      }
    }
    rtcReleaseScene(world);
 }
 rtcReleaseDevice(dev);
 for(auto [k,n]:hist)cout<<k.first<<" "<<k.second<<" "<<n<<"\n";
 out.close();
 if(!out||!hist.empty())return 3;
 return 0;
}
