// Spherical coverage from the reachable space. Use this test in a
// partial build to locate sky leaks behind the high narrow openings.
#include "trace.h"
#include <string>
int main(int argc,char** argv){
 auto P=read<Vertex>("bake/scene.vert");auto F=read<Tri>("bake/scene.tri");
 vector<Tri> faces;
 for(auto f:F)if(P[f.a].mode!=4) faces.push_back(f);
 int n=argc>1?atoi(argv[1]):50000;
 RTCDevice device=rtcNewDevice("threads=4");world=rtcNewScene(device);
 auto g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,P.data(),0,sizeof(Vertex),P.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 string name;v a;
 while(cin>>name>>a.x>>a.y>>a.z){
    int fail=0;
    for(int i=0;i<n;i++){
       float h=(i+.5f)*2.f/n-1,b=i*2.39996323f,r=sqrtf(1-h*h);
       v d{r*cosf(b),h,r*sinf(b)};
       if(visible(a,d,80.f)){
         if(fail++<8)cout<<name<<" leak "<<d.x<<" "<<d.y<<" "<<d.z<<"\n";
       }
    }
    cout<<name<<" "<<fail<<" of "<<n<<"\n";
 }
 rtcReleaseScene(world);rtcReleaseDevice(device);
}
