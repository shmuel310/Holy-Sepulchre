// Build the contact mask for the three rooms under the west side of
// the parvis. Sample at 25 mm in the survey frame, then keep the
// component connected to the entrance in bake/chapelFloor.py.
#include "trace.h"
int main(int argc,char**argv){
 string src=argc>1?argv[1]:"bake/scene";
 auto V=read<Vertex>((src+".vert").c_str());
 auto F=read<Tri>((src+".tri").c_str());
 RTCDevice dev=rtcNewDevice("threads=4");world=rtcNewScene(dev);
 auto g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,V.data(),0,sizeof(Vertex),V.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,F.data(),0,sizeof(Tri),F.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);

 constexpr int nx=881,nz=1121;
 constexpr float C=.9988482212f,S=.0479815701f;
 vector<unsigned char> state(nx*nz,0);
 auto hit=[&](v p,v dir,float d){
    RTCRayHit q;q.ray=ray(p,dir,d);q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(world,&q);
    return q.hit.geomID==RTC_INVALID_GEOMETRY_ID?-1.f:q.ray.tfar;
 };
 #pragma omp parallel for num_threads(3) schedule(dynamic,8)
 for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){
   const float u=(i-160)*.025f,w=(j+880)*.025f;
   // The floors are not all at the same height. A floor is required
   // at the centre of every step. A suspended fitting or projecting
   // door leaf can be missed by a single vertical test.
   const v p={C*u-S*w,.191f,S*u+C*w};
   auto& stop=state[i+nx*j];
   float ground=hit(p,{0,-1,0},.291f);
   if(ground<0){stop=1;continue;}
   float floor=.191f-ground;
   // The small arch from St John to St James has a raised sill.
   // Bend to pass here. See the corresponding headroom rule in western.mjs.
   const bool entry=u>6.17f&&u<7.92f&&w>40.226f&&w<42.011f;
   if(floor<-.025f||floor>.185f||!visible(p,{0,1,0},(entry?1.724f:1.948f)-ground)){stop=2;continue;}
   for(float h:{.115f,.334f,.81f,1.176f,1.629f,1.861f}){
      if(entry&&h>1.698f)continue;
      v q={p.x,floor+h,p.z};
      if(!visible(q,{1,0,0},.036f)||!visible(q,{-1,0,0},.036f)||
         !visible(q,{0,0,1},.036f)||!visible(q,{0,0,-1},.036f)){
           stop=3;break;
      }
   }
 }
 ofstream dest(argc>2?argv[2]:"bake/chapel.field",ios::binary);
 dest.write((char*)state.data(),state.size());
 if(!dest)return 2;
 rtcReleaseScene(world);rtcReleaseDevice(dev);
 return 0;
}
