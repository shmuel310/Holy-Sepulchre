// Check edges in both directions. Report the material, church triangle and
// point at which the proposed fitting crosses an existing surface.
#include "trace.h"
#include <string>
#include <iomanip>
using std::string;
struct Part {vector<Vertex> vtx;vector<Tri> tris;vector<unsigned> id;};
int main(int argc,char**argv){
 if(argc!=3){cerr<<"Usage: contacts scenePrefix archPrefix\n";return 1;}
 string src=argv[1],code=argv[2];
 auto base=read<Vertex>((src+".vert").c_str());
 auto mesh=read<Tri>((src+".tri").c_str());
 auto skip=read<unsigned char>((code+".omit").c_str());
 auto tags=read<unsigned char>((code+".tags").c_str());
 Part walls,newwork;
 newwork.vtx=read<Vertex>((code+".vert").c_str());
 newwork.tris=read<Tri>((code+".tri").c_str());
 if(newwork.tris.size()!=tags.size()||skip.size()!=456727||mesh.size()!=16110299)
    throw runtime_error("Wrong comparison mesh");
 walls.vtx.swap(base);
 for(unsigned j=0;j<mesh.size();++j){
   if(j>=10312147&&j<10312147+skip.size()&&skip[j-10312147])continue;
   const auto f=mesh[j];
   v a=walls.vtx[f.a].p,b=walls.vtx[f.b].p,c=walls.vtx[f.c].p;
   if(max({a.x,b.x,c.x})<2.3f||min({a.x,b.x,c.x})>4.9f||
      max({a.y,b.y,c.y})<1.6f||min({a.y,b.y,c.y})>3.9f||
      max({a.z,b.z,c.z})<-1.5f||min({a.z,b.z,c.z})>1.5f)continue;
   walls.tris.push_back(f);
   walls.id.push_back(j);
 }
 cerr<<walls.tris.size()<<" adjacent faces, "<<tags.size()<<" replacement faces\n";
 const auto dev=rtcNewDevice("threads=2");
 ofstream file(code+".crossings");
 file<<setprecision(9);
 for(bool rev:{false,true}){
   auto& A=rev?walls:newwork;
   auto& B=rev?newwork:walls;
   world=rtcNewScene(dev);
   RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
   rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,B.vtx.data(),0,sizeof(Vertex),B.vtx.size());
   rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,B.tris.data(),0,sizeof(Tri),B.tris.size());
   rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
   if(rtcGetDeviceError(dev)!=RTC_ERROR_NONE)throw runtime_error("BVH creation failed");
   unsigned long long n=0;
   for(unsigned j=0;j<A.tris.size();j++){
     Tri t=A.tris[j];
     unsigned k=t.c;
     for(auto l:{t.a,t.b,t.c}){
       v a=A.vtx[k].p,d=A.vtx[l].p-a;
       k=l;
       if(d.dot(d)<1e-18f)continue;
       float start=0;
       for(int i=0;i<160;i++){
          RTCRayHit q;
          q.ray=ray(a,d,1.f);q.ray.tnear=start;q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
          rtcIntersect1(world,&q);
          if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID)break;
          auto hit=q.hit.primID;
          v p=a+d*q.ray.tfar;
          unsigned ix=rev?hit:j;
          file<<int(tags[ix])<<' '<<ix<<' '<<walls.id[rev?j:hit]<<' '<<p.x<<' '<<p.y<<' '<<p.z<<'\n';
          n++;
          start=nextafterf(q.ray.tfar,2.f);
          if(start>1.f)break;
       }
     }
   }
   cerr<<n<<" edge intersections\n";
   rtcReleaseScene(world);
 }
 rtcReleaseDevice(dev);
 file.close();if(!file)throw runtime_error("Could not save intersections");
}
