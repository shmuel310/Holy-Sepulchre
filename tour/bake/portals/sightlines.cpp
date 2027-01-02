// Test the close-up cameras against the decoded tour including the
// opposite side of the court. The study ray cache starts at the church
// wall and cannot detect geometry very close to the original camera.
#include "../trace.h"
#include <string>
int main(int argc,char** argv){
 if(argc!=2)return 2;
 const string stem=argv[1];
 auto P=read<v>((stem+".xyz").c_str());
 auto F=read<Tri>((stem+".faces").c_str());
 if(P.size()!=13189409||F.size()!=16110299)return 3;
 auto device=rtcNewDevice("threads=3");
 world=rtcNewScene(device);
 auto g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,P.data(),0,sizeof(v),P.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,F.data(),0,sizeof(Tri),F.size());
 rtcCommitGeometry(g);
 rtcAttachGeometry(world,g);
 rtcReleaseGeometry(g);
 rtcCommitScene(world);
 if(rtcGetDeviceError(device)!=RTC_ERROR_NONE)return 4;
 v eye,dir;
 float near;
 cout.precision(9);
 while(cin>>eye.x>>eye.y>>eye.z>>dir.x>>dir.y>>dir.z>>near){
    auto d=dir.unit();
    RTCRayHit q{};
    q.ray=ray(eye,d,160.f);
    q.ray.tnear=near;
    q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(world,&q);
    int k=q.hit.geomID==RTC_INVALID_GEOMETRY_ID?-1:int(q.hit.primID);
    cout<<k<<" "<<q.ray.tfar<<" "<<(eye+d*q.ray.tfar).z<<"\n";
 }
 rtcReleaseScene(world);
 rtcReleaseDevice(device);
 return cin.eof()?0:5;
}
