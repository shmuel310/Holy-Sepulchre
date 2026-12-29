// Open-line check on the very narrow, slanted openings in the marble facing.
// Each pair A B defines a centre line from the room to the arcade. Check the
// central disc of rays, then test additional outside rays for containment.
#include "trace.h"
#include <string>
#include <iostream>
int main(){
 auto verts=read<Vertex>("bake/scene.vert");
 auto faces=read<Tri>("bake/scene.tri");
 RTCDevice device=rtcNewDevice("threads=4");world=rtcNewScene(device);
 RTCGeometry g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 int wrong=0;
 string name;
 v a,b;float rx,ry,dx,dy;
 while(cin>>name>>a.x>>a.y>>a.z>>rx>>ry>>b.x>>b.y>>b.z>>dx>>dy){
   int clear=0,n=0,leak=0,inc=wrong;
   bool up=name.rfind("up-",0)==0;
   auto radial=[&](float u,float w){return up?v{u,0.f,w}:v{u,w,0.f};};
   for(int j=0;j<302;j++){
     bool open=j<274;
     float angle=j*2.3999632f,r=open?.847f*sqrtf(j/274.f):1.169f,u=r*cosf(angle),w=r*sinf(angle);
     v p=a+radial(u*rx,w*ry),q=b+radial(u*dx,w*dy);
     v step=q-p;
     RTCRayHit raycast;raycast.ray=ray(p-step*.057f,step,1.138f);raycast.hit.geomID=RTC_INVALID_GEOMETRY_ID;
     rtcIntersect1(world,&raycast);
     bool hit=raycast.hit.geomID!=RTC_INVALID_GEOMETRY_ID;
     if(open){n++;if(!hit)clear++;}
     else if(!hit)leak++;
     if(open==hit&&wrong++-inc<4){
        v p1=p+step*(raycast.ray.tfar-.057f);
        cout<<name<<" "<<p1.x<<" "<<p1.y<<" "<<p1.z<<" "<<raycast.hit.primID<<" "<<(open?"blocked":"leak")<<"\n";
     }
   }
   cout<<name<<" "<<clear<<"/"<<n<<" clear, "<<leak<<" leaking beyond frame.\n";
 }
 rtcReleaseScene(world);rtcReleaseDevice(device);
 return wrong?1:0;
}
