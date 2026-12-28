// Virtual lens validation. Input is one centre and target per ray.
// The output is the first triangle and distance along the given ray.
#include "trace.h"
#include <string>
int main(){
 auto P=read<Vertex>("bake/scene.vert");
 auto F=read<Tri>("bake/scene.tri");
 RTCDevice device=rtcNewDevice("threads=4");world=rtcNewScene(device);
 auto g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,P.data(),0,sizeof(Vertex),P.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,F.data(),0,sizeof(Tri),F.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 int wrong=0;
 string name;
 v a,b;float near;
 while(cin>>name>>a.x>>a.y>>a.z>>b.x>>b.y>>b.z>>near){
    auto d=(b-a).unit();
    RTCRayHit q;q.ray=ray(a,d,140.f);q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(world,&q);
    int k=q.hit.geomID==RTC_INVALID_GEOMETRY_ID?-1:int(q.hit.primID);
    if(q.ray.tfar<near)wrong++;
    v hit=a+d*q.ray.tfar;
    cout<<name<<" "<<q.ray.tfar<<" "<<k<<" "<<hit.x<<" "<<hit.y<<" "<<hit.z<<"\n";
 }
 rtcReleaseScene(world);rtcReleaseDevice(device);
 return wrong>0;
}
