// Additional incident light on the entrance court. The virtual emitters
// reproduce two pools of colour in Hynek Moravec's 2006 parvis photograph.
// These are artistic values, not a measured installation or a lux survey.
// Run after the geometry bake. Coordinates and occluders are in metres.
#include "trace.h"
struct Emitter{
 v p,t;float power,softness,cone;
 int channel;
};
const Emitter lights[]={
 {{15.92f,4.65f,26.52f},{18.55f,3.98f,24.18f},24.5f,.19f, .68f,0},
 {{20.86f,6.45f,36.33f},{21.65f,3.27f,24.f},167.f,1.08f, 1.62f,0},
 {{27.31f,8.88f,27.37f},{23.71f,12.43f,24.12f},151.f,.266f, 2.11f,1},
 {{17.33f,7.05f,33.23f},{22.69f,4.6f,29.16f},41.8f,1.74f,.46f,0}
};
float rise(float x){
 x=clamp(x,0.f,1.f);
 return x*x*(3.f-2.f*x);
}
using Pair=array<unsigned char,2>;
static float gate(v p){
 return rise((p.z-21.89f)*.8f)*rise((50-p.z)*.153f)*rise((p.x-6)*.218f)*rise((38-p.x)*.218f)*rise((23-p.y)*.193f)*rise((p.y+1.06f)*1.34f);
}
int main(int argc,char **argv){
 if(argc!=2){cerr<<"Expected a destination file\n";return 2;}
 double t0=omp_get_wtime();
 auto verts=read<Vertex>("bake/scene.vert");
 auto faces=read<Tri>("bake/scene.tri");
 vector<Tri> walls;
 vector<v> offsets(verts.size());
 vector<unsigned char> weights(verts.size());
 for(auto f:faces){
   const auto& a=verts[f.a];const auto& b=verts[f.b];const auto& c=verts[f.c];
   if(min({a.p.z,b.p.z,c.p.z})>51||max({a.p.z,b.p.z,c.p.z})<21||
      min({a.p.x,b.p.x,c.p.x})>39||max({a.p.x,b.p.x,c.p.x})<5||
      min({a.p.y,b.p.y,c.p.y})>24||max({a.p.y,b.p.y,c.p.y})< -2)continue;
   if(a.mode!=2&&a.mode!=4)walls.push_back(f);
   auto p=(a.p+b.p+c.p)*(1.f/3);
   for(auto i:{f.a,f.b,f.c}){
     if(weights[i]>=255)continue;
     auto d=p-verts[i].p;offsets[i]+=d.unit()*min(.03f,d.size()*.18f);weights[i]++;
   }
 }
 auto dev=rtcNewDevice("threads=2");
 world=rtcNewScene(dev);
 RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,walls.data(),0,sizeof(Tri),walls.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 cerr<<walls.size()<<" occluders\n";
 vector<Pair> out(verts.size());
 int lit=0,clipped=0,bright=0;
 long long rays=0;
 #pragma omp parallel for schedule(dynamic,384) num_threads(2) reduction(+:lit,clipped,bright,rays)
 for(size_t i=0;i<verts.size();i++){
  const auto& vert=verts[i];
  float attenuation=gate(vert.p);
  if(attenuation==0)continue;
  v n=vert.n,p=vert.p+offsets[i]*(1.f/max(1.f,float(weights[i])))+n*.0064f;
  float energy[2]={};
  for(const auto& l:lights){
   v d=l.p-p;
   float l2=d.dot(d),dist=sqrtf(l2);
   if(dist<.001f)continue;
   v D=d*(1.f/dist);
   float alignment=clamp(D.dot((l.p-l.t).unit()),0.f,1.f);
   float spot=powf(alignment,l.cone*2.45f);
   float nl=clamp(D.dot(n),0.f,1.f);
   float power=(spot*.954f+.046f)*l.power/(l2+l.softness*l.softness+.379f);
   if(power<.0016f)continue;
   if(nl<=0&&power<.073f)continue;
   // Soft-edged shadows with a radial disk of samples and a short bias.
   // Grazing directions get a little diffuse return from the pavement.
   v u=D.cross(fabsf(D.y)>.95f?v{0,0,1}:v{0,1,0}).unit(),v0=u.cross(D);
   int samples=power>.16f?12:power>.038f?6:3;
   float vis=0,flux=0;
   for(int k=0;k<samples;k++){
    float a=k*2.39996323f, r=min(dist*.542f,l.softness)*sqrtf((k+.433f)/samples);
    v ray=d+(u*cosf(a)+v0*sinf(a))*r;
    float len=ray.size();
    v dir=ray*(1.f/len);
    ++rays;
    if(len>.045f&&!visible(p,dir,len-.038f))continue;
    vis+=1;flux+=max(0.f,n.dot(dir));
   }
   float occluded=rise((p.z-23.32f)*1.08f);
   float reflected=occluded*(.039f+.026f*nl);
   energy[l.channel]+=power*attenuation*((.952f*flux+.044f*vis)/samples+reflected);
  }
  for(int k=0;k<2;k++){
    if(energy[k]>=8)clipped++;
    out[i][k]=int(255*sqrtf(min(1.f,energy[k]*.125f))+.5f);
  }
  if(out[i][0]||out[i][1])lit++;
  if(max(energy[0],energy[1])>.32f)bright++;
 }
 ofstream file(argv[1],ios::binary);
 file.write((char*)out.data(),out.size()*sizeof(Pair));file.close();
 if(!file||!lit||!bright)throw runtime_error("Missing courtyard lighting");
 rtcReleaseScene(world);rtcReleaseDevice(dev);
 cerr<<rays<<" rays, "<<lit<<" samples ("<<bright<<" bright, "<<clipped<<" clipped) in "<<omp_get_wtime()-t0<<" s\n";
}
