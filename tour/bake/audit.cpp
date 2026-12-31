// Sample the entire reachable area against the same physical mesh used for
// baking, including props. Distances in this check are internal to the model.
#include "trace.h"
#include "datum.h"
struct Error{unsigned i,k,hit;float d;};
int main(int argc,char**argv){
 bool seated=argc>1&&string(argv[1])=="--seated";
 auto verts=read<Vertex>("bake/scene.vert");
 auto faces=read<Tri>("bake/scene.tri");
 auto points=read<v>(seated?"bake/seated.p":"bake/route.p");
 RTCDevice device=rtcNewDevice("threads=4");world=rtcNewScene(device);
 // An entire row of the walk grid coincides with a flagstone joint
 // at z=20.758. Use watertight ray/triangle tests at shared edges.
 rtcSetSceneFlags(world,RTC_SCENE_FLAG_ROBUST);
 RTCGeometry g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 vector<vector<Error>> issues(4);
 vector<unsigned> ground(points.size());
 vector<float> below(points.size());
 #pragma omp parallel for schedule(dynamic,512) num_threads(4)
 for(unsigned i=0;i<points.size();i++){
  auto p=points[i];
  auto check=[&](v dir,float dist,unsigned error,bool missing=false){
   RTCRayHit q;q.ray=ray(p,dir,dist);q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
   rtcIntersect1(world,&q);
   if(error==1&&q.hit.geomID!=RTC_INVALID_GEOMETRY_ID){ground[i]=q.hit.primID;below[i]=q.ray.tfar;}
   if((q.hit.geomID==RTC_INVALID_GEOMETRY_ID)==missing){
    issues[omp_get_thread_num()].push_back({i,error,missing?0:q.hit.primID,q.ray.tfar});
    return true;
   }
   return false;
  };
  if(check({0,-1,0},seated?1.587:2.037,1,true))continue;
  bool kneeling=p.x>34.372&&p.x<35.98&&fabs(p.z-14.204)<.63&&p.y>5.39&&p.y<5.812;
  if(check({0,-1,0},(kneeling||(p.x+shrineWest<5&&p.x+shrineWest>-4&&fabs(p.z)<1.8)||(p.x< -15.28&&p.z>1.515))?.802:(seated?.891:1.154),2))continue;
  if(check({0,1,0},.096,3))continue;
  for(int j=0;j<12;j++){
    if(check({cosf(j*.523599f),0,sinf(j*.523599f)},.152,4))break;
  }
  if(i%34!=0)continue;
  for(int j=0;j<122;j++){
    float a=j*2.3999632f,h=(j+.5f)*(2.f/122)-1,r=sqrtf(1-h*h);
    if(p.z<20&&!(p.x>54&&p.y>3.5)&&check({r*cosf(a),h,r*sinf(a)},138,5,true)){
      issues[omp_get_thread_num()].back().d=j;
      break;
    }
  }
 }
 if(!seated){
   ofstream h("bake/floors.raw",ios::binary);
   h.write((char*)ground.data(),sizeof(unsigned)*ground.size());
   h.write((char*)below.data(),sizeof(float)*below.size());
 }
 ofstream out(seated?"bake/seated.csv":"bake/issues.csv");
 for(auto& v:issues)for(auto& e:v)out<<e.i<<','<<e.k<<','<<e.hit<<','<<e.d<<'\n';
 rtcReleaseScene(world);rtcReleaseDevice(device);
}
