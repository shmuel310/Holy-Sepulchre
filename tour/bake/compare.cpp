// Intersect the model with original photographic sightlines through a PLY
// point sample. Signed deviations are parallel to the facade normal.
// An internal consistency diagnostic, not independent survey validation.
#include "trace.h"
#include <string>
#include <sstream>
#pragma pack(push,1)
struct Datum{float x,y,z;unsigned char red,green,blue;float score;};
#pragma pack(pop)
struct Check{float depth;int face;};
int main(int argc,char** argv){
 if(argc!=9&&argc!=10)throw runtime_error("usage: ./bake/compare source.ply output.bin ox oy oz cx cy cz [east]");
 ifstream src(argv[1],ios::binary);
 size_t count=0;
 string line;
 while(getline(src,line)){
   if(line=="end_header")break;
   if(line.find("element vertex ")==0)count=stoull(line.substr(15));
 }
 if(!count||count>50000000||!src)throw runtime_error("Expected a binary point set");
 vector<Datum> points(count);
 src.read((char*)points.data(),count*sizeof(Datum));
 if(!src)throw runtime_error("Incomplete point set");
 const bool east=argc==10&&string(argv[9])=="east";
 v origin{stof(argv[3]),stof(argv[4]),stof(argv[5])};
 v eye{stof(argv[6]),stof(argv[7]),stof(argv[8])};
 // Optional packed, browser-decoded mesh. Its positions are a sequence
 // of XYZ triples, without the master file's additional attributes.
 const char* prefix=getenv("DECODED");
 vector<Vertex> verts;
 vector<v> xyz;
 if(prefix)xyz=read<v>((string(prefix)+".xyz").c_str());
 else verts=read<Vertex>("bake/scene.vert");
 auto faces=read<Tri>(prefix?(string(prefix)+".faces").c_str():"bake/scene.tri");
 RTCDevice device=rtcNewDevice("threads=4");world=rtcNewScene(device);
 RTCGeometry g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 if(prefix)rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,xyz.data(),0,sizeof(v),xyz.size());
 else rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 vector<Check> data(count);
 #pragma omp parallel for schedule(dynamic,512) num_threads(4)
 for(size_t i=0;i<count;i++){
  auto& a=points[i];v p{a.x,a.y,a.z};
  v step=(p-eye)*(1.f/(eye.z-p.z));
  v start=p+step*(p.z-1.1f);
  if(east){
    start={start.z,start.y,-start.x};
    step={step.z,step.y,-step.x};
  }
  RTCRayHit q;q.ray=ray(start+origin,step,3.5f);
  q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
  rtcIntersect1(world,&q);
  data[i]=q.hit.geomID==RTC_INVALID_GEOMETRY_ID?Check{-8.f,-1}:Check{1.1f-q.ray.tfar,(int)q.hit.primID};
 }
 ofstream out(argv[2],ios::binary);
 out.write((char*)data.data(),count*sizeof(Check));
 rtcReleaseScene(world);rtcReleaseDevice(device);
}
