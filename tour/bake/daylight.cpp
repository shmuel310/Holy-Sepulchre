// An optional byte per vertex for low sun and lamplight. Build using
// the exact geometry and irradiance used for light.cpp. Does not change
// the baseline irradiance, embedded movement mesh or room packets.
#include "trace.h"

static float localShare(const Light &l){
 // Warm small sources stand for lamps. Large diffuse emitters and the
 // cool fill at openings represent daylight. No measured photometry.
 float t=clamp((.846f-l.col.z/max(.001f,l.col.x))/.389f,0.f,1.f);
 float r=clamp((2.31f-l.r)/1.61f,0.f,1.f);
 return (t*t*(3-2*t))*r;
}

int main(int argc,char **argv){
 if(argc!=2){cerr<<"Expected a destination file\n";return 2;}
 double t0=omp_get_wtime();
 auto verts=read<Vertex>("bake/scene.vert");
 auto faces=read<Tri>("bake/scene.tri");
 auto lights=read<Light>("bake/scene.light");
 auto ir=read<v>("bake/scene.irr");
 if(verts.size()!=ir.size())throw runtime_error("Irradiance mismatch");
 vector<Tri> walls;
 vector<v> offsets(verts.size());
 vector<float> offsetWeights(verts.size());
 for(auto f:faces){
  auto& a=verts[f.a];auto& b=verts[f.b];auto& c=verts[f.c];
  if(a.mode!=2&&a.mode!=4)walls.push_back(f);
  auto p=(a.p+b.p+c.p)*(1.f/3);
  for(auto i:{f.a,f.b,f.c}){
   auto d=p-verts[i].p; offsets[i]+=d.unit()*min(.03f,d.size()*.18f);offsetWeights[i]++;
  }
 }
 auto dev=rtcNewDevice("threads=2");
 world=rtcNewScene(dev);
 RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,walls.data(),0,sizeof(Tri),walls.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 vector<Light> local;
 vector<float> contribution;
 for(auto l:lights)if(localShare(l)>.001f){local.push_back(l);contribution.push_back(l.col.x*localShare(l));}
 cerr<<walls.size()<<" occluders, "<<local.size()<<"/"<<lights.size()<<" lights have a warm component\n";
 // The low sun has a small angular size. Record visibility at three
 // points across its disk so the portable renderer can soften edges too.
 v sun2=v{-.91f,.31f,.41f}.unit();
 v U=sun2.cross({0,1,0}).unit(),V=U.cross(sun2);
 v disk[]={(sun2+V*.0068f).unit(),(sun2+U*.00589f-V*.0034f).unit(),(sun2-U*.00589f-V*.0034f).unit()};
 vector<float> warm(verts.size());
 vector<unsigned char> out(verts.size());
 #pragma omp parallel for schedule(dynamic,768) num_threads(2)
 for(size_t i=0;i<verts.size();++i){
  const auto& vert=verts[i];
  v n=vert.n,p=vert.p+offsets[i]*(1.f/max(1.f,offsetWeights[i]))+n*.0075f;
  float color=0;
  for(size_t k=0;k<local.size();++k){
   auto& l=local[k];
   v dir=l.p-p;
   float dp=dir.dot(n); if(dp<-l.r)continue;
   float d2=dir.dot(dir);
   if(d2>l.col.x*284)continue;
   float d=sqrtf(d2);
   float nl=clamp((.49f*l.r+dp)/max(d,.031f),.05f,1.f);
   float weight=nl/(l.r*l.r+d2+.001f);
   if(weight*l.col.x<.0035f)continue;
   int shadows=0,smp=weight*l.col.x>.12f?4:1;
   for(int j=0;j<smp;j++){
    v dir2=dir;
    if(smp>1)dir2+=v{j&1?1.f:-1.f,j&2?.79f:-.79f,j==1||j==2?.93f:-.93f}*min(d*.41f,l.r*.342f);
    float f=dir2.size();
    if(f<.05f||visible(p,dir2*(1.f/f),f-.042f))++shadows;
   }
   color+=contribution[k]*(weight*(.025f+.975f*shadows/smp));
  }
  warm[i]=color;
  if((p.y>-.42f||p.x*p.x+p.z*p.z>96.f*96.f)&&n.dot(sun2)>-.18f){
    for(v s:disk)if(visible(p,s,230.f))++out[i];
  }
 }
 // Match the local smoothing of the regular daylight pass.
 vector<float> smooth(verts.size()),weights(verts.size());
 for(auto f:faces)for(auto [i,j]:{pair{f.a,f.b},pair{f.b,f.c},pair{f.c,f.a}}){
    float d=(ir[i]-ir[j]).size();
    float w=.57f/(1.f+6.f*d+1.7f*(verts[i].p-verts[j].p).size());
    smooth[i]+=warm[j]*w;smooth[j]+=warm[i]*w;weights[i]+=w;weights[j]+=w;
 }
 int partial=0,late=0,lamps=0;
 for(size_t i=0;i<verts.size();i++){
   float r=(warm[i]+smooth[i])/(1+weights[i]);
   float ratio=clamp(r/max(.0001f,ir[i].x),0.f,1.f);
   if(out[i])++late;
   if(out[i]&&out[i]<3)++partial;
   if(ratio>.18f)++lamps;
   out[i]|=int(31*sqrtf(ratio)+.5f)<<2;
 }
 ofstream file(argv[1],ios::binary);
 file.write((char*)out.data(),out.size());file.close();
 if(!file||!late||!lamps)throw runtime_error("Missing lighting samples");
 rtcReleaseScene(world);rtcReleaseDevice(dev);
 cerr<<verts.size()<<" samples, "<<late<<" reached by low sun ("<<partial<<" partial), "<<lamps<<" with >18% local light. "<<omp_get_wtime()-t0<<" s\n";
}