// Exact closest surface distance from registered scan samples to the
// browser triangles. Coordinates in the same metric chapel frame.
// Compile with a C++17 compiler, OpenMP and Intel Embree 4.
// Use -ffp-contract=off to avoid CPU-dependent FMA rounding in the mobile packets.
#include <embree4/rtcore.h>
#include <vector>
#include <iostream>
#include <fstream>
#include <cmath>
#include <limits>
#include <stdexcept>
#include <algorithm>
using namespace std;
struct Pt {
 float x=0,y=0,z=0;
 Pt operator*(float f)const{return {x*f,y*f,z*f};}
 Pt operator+(Pt q)const{return {x+q.x,y+q.y,z+q.z};}
 Pt operator-(Pt q)const{return {x-q.x,y-q.y,z-q.z};}
 float dot(Pt q)const{return x*q.x+y*q.y+z*q.z;}
 float norm2()const{return dot(*this);}
 Pt cross(Pt q)const{return {y*q.z-z*q.y,z*q.x-x*q.z,x*q.y-y*q.x};}
};
struct Tri {unsigned a,b,c;};
struct Found {Pt near;float d;unsigned face;};
vector<Pt> verts;
vector<Tri> faces;
template<typename T> vector<T> read(const string& path){
 ifstream f(path,ios::binary|ios::ate);
 if(!f)throw runtime_error(path);
 const size_t n=f.tellg();
 if(n%sizeof(T)!=0||n==0)throw runtime_error(path+" size");
 vector<T> data(n/sizeof(T));
 f.seekg(0);f.read((char*)data.data(),n);
 if(!f)throw runtime_error("short read");
 return data;
}
Pt projection(Pt v,Pt p,Pt q){
 Pt a=q-p;
 return p+a*clamp(a.dot(v-p)/max(a.norm2(),1.e-30f),0.f,1.f);
}
bool closer(RTCPointQueryFunctionArguments* a){
 auto& t=faces[a->primID];auto q=a->query;
 Pt p={q->x,q->y,q->z},A=verts[t.a],B=verts[t.b],C=verts[t.c],u=B-A,v=C-B,w=A-C;
 Pt N=u.cross(C-A),best;
 float s=N.norm2();
 if(s>1.e-26f&&N.dot(u.cross(p-A))>=0&&N.dot(v.cross(p-B))>=0&&N.dot(w.cross(p-C))>=0){
   best=p-N*(N.dot(p-A)/s);
 }else{
   Pt k=projection(p,A,B),l=projection(p,B,C),m=projection(p,C,A);
   best=(k-p).norm2()<(l-p).norm2()?k:l;
   if((m-p).norm2()<(best-p).norm2())best=m;
 }
 float d=(best-p).norm2();
 if(d>=q->radius*q->radius)return false;
 q->radius=sqrtf(d);
 *static_cast<Found*>(a->userPtr)={best,q->radius,a->primID};return true;
}
int main(int argc,char** argv){
 if(argc<4)throw runtime_error("usage: nearest mesh_prefix samples.xyz matches.bin");
 verts=read<Pt>(string(argv[1])+".xyz");faces=read<Tri>(string(argv[1])+".faces");
 auto points=read<Pt>(argv[2]);
 for(Tri i:faces)if(max({i.a,i.b,i.c})>=verts.size())throw runtime_error("bad index");
 verts.push_back({});
 RTCDevice d=rtcNewDevice("threads=2");
 RTCScene s=rtcNewScene(d);
 RTCGeometry g=rtcNewGeometry(d,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Pt),verts.size()-1);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
 rtcCommitGeometry(g);rtcAttachGeometry(s,g);rtcReleaseGeometry(g);rtcCommitScene(s);
 vector<Found> out(points.size());
 #pragma omp parallel for schedule(dynamic,512)
 for(size_t i=0;i<points.size();i++){
  Pt p=points[i];
  RTCPointQueryContext ctx;rtcInitPointQueryContext(&ctx);
  out[i]={{},-1,~0u};
  for(float r:{.086f,.38f,1.64f,128.f}){
   RTCPointQuery query{p.x,p.y,p.z,0,r};
   rtcPointQuery(s,&query,&ctx,closer,&out[i]);
   if(out[i].d>=0)break;
  }
 }
 if(rtcGetDeviceError(d)!=RTC_ERROR_NONE)throw runtime_error("query failed");
 rtcReleaseScene(s);rtcReleaseDevice(d);
 ofstream dst(argv[3],ios::binary);
 dst.write((char*)out.data(),sizeof(Found)*out.size());
 if(!dst)throw runtime_error("short write");
 cout<<"Compared "<<points.size()<<" points to "<<faces.size()<<" triangles\n";
}
