// Bake a second outdoor walk area directly from the arch and cupola mesh.
// All rays start above the fitted paving. A single upward ray can miss a
// vertical face, so test the sides separately at three body heights.
#include "trace.h"
int main(int argc,char**argv){
 string src=argc>1?argv[1]:"bake/scene";
 auto V=read<Vertex>((src+".vert").c_str());
 auto F=read<Tri>((src+".tri").c_str());
 auto Y=read<short>("bake/grades.bin");
 RTCDevice dev=rtcNewDevice("threads=4");world=rtcNewScene(dev);
 auto g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,V.data(),0,sizeof(Vertex),V.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,F.data(),0,sizeof(Tri),F.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 const int nx=601,nz=881;
 vector<unsigned char> state(nx*nz,0);
 #pragma omp parallel for num_threads(4) schedule(dynamic,8)
 for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){
   float x=i*.05f-16.f,z=j*.05f-15.f;
   int a=(i/2+40)+(j/2+50)*401,b=i%2,c=401*(j%2);
   float y=3.93f+(Y[a]+Y[a+b]+Y[a+c]+Y[a+b+c])*.00025f;
   v p={x+68.294f,y+.159f,z+5.61f};
   if(visible(p,{0,-1,0},.259f)){state[i+nx*j]=1;continue;}
   if(!visible(p,{0,1,0},1.859f)){state[i+nx*j]=2;continue;}
   for(float u:{.244f,1.16f,1.661f}){
     v q={p.x,y+u,p.z};
     if(!visible(q,{1,0,0},.069f)||!visible(q,{-1,0,0},.069f)||
        !visible(q,{0,0,1},.069f)||!visible(q,{0,0,-1},.069f)){
       state[i+nx*j]=3;break;
     }
   }
 }
 ofstream dst("bake/court.field",ios::binary);
 dst.write((char*)state.data(),state.size());
 rtcReleaseScene(world);rtcReleaseDevice(dev);
}
