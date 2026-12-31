// Nearest point on the architectural mesh for each aerial camera. We
// evaluate the triangle interiors as well as edges and degenerate faces.
// Run node bake/fly.mjs | ./bake/clearance after building the mesh.
#include "trace.h"
#include <string>
struct Test {
  const vector<Vertex>& points;
  const vector<Tri>& faces;
  int index=-1;
  v hit;
};
static v closest(v p,v a,v b,v c){
  auto edge=[&](v x,v y){
    v d=y-x;
    return x+d*clamp((p-x).dot(d)/max(1e-20f,d.dot(d)),0.f,1.f);
  };
  const v u=b-a,w=c-a,n=u.cross(w);
  if(n.dot(n)>1.e-20f){
     const v q=p-n*((p-a).dot(n)/n.dot(n));
     if(u.cross(q-a).dot(n)>=0&&(c-b).cross(q-b).dot(n)>=0&&(a-c).cross(q-c).dot(n)>=0)return q;
  }
  v x=edge(a,b),y=edge(b,c),z=edge(c,a);
  if((p-x).dot(p-x)>(p-y).dot(p-y))x=y;
  if((p-x).dot(p-x)>(p-z).dot(p-z))x=z;
  return x;
}
static bool query(RTCPointQueryFunctionArguments* args){
  Test& d=*reinterpret_cast<Test*>(args->userPtr);
  const auto f=d.faces[args->primID];
  auto q=args->query;
  v p={q->x,q->y,q->z};
  v s=closest(p,d.points[f.a].p,d.points[f.b].p,d.points[f.c].p);
  float gap=(s-p).size();
  if(gap>=q->radius)return false;
  q->radius=gap;
  d.index=int(args->primID);
  d.hit=s;
  return true;
}
int main(){
 auto P=read<Vertex>("bake/scene.vert");
 auto F=read<Tri>("bake/scene.tri");
 const auto device=rtcNewDevice("threads=4");
 world=rtcNewScene(device);
 auto g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,P.data(),0,sizeof(Vertex),P.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,F.data(),0,sizeof(Tri),F.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 int errors=0;
 string id;v p;float threshold;
 int count=0;
 float minimum=2,limit=.5f;
 while(cin>>id>>p.x>>p.y>>p.z>>threshold){
  Test result{P,F};
  RTCPointQuery t{p.x,p.y,p.z,0.f,limit};
  RTCPointQueryContext ctx;
  rtcInitPointQueryContext(&ctx);
  rtcPointQuery(world,&t,&ctx,query,&result);
  if(t.radius<threshold)errors++;
  minimum=min(minimum,t.radius);
  ++count;
  cout<<id<<" "<<t.radius<<" "<<result.index<<" "<<result.hit.x<<" "<<result.hit.y<<" "<<result.hit.z<<"\n";
 }
 cerr<<count<<" eye positions, "<<errors<<" below threshold. Closest surface "<<minimum<<" m (search radius "<<limit<<" m).\n";
 rtcReleaseScene(world);rtcReleaseDevice(device);
 return errors>0||!count;
}
