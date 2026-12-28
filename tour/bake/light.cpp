#include "trace.h"
#include "pigment.h"
#include "reflection.h"
int main(int argc,char** argv){
 const int N=argc>1?max(0,atoi(argv[1])):32;
 double t0=omp_get_wtime();
 auto verts=read<Vertex>("bake/scene.vert");
 auto palette=pigments(verts);
 auto faces=read<Tri>("bake/scene.tri");
 auto lights=read<Light>("bake/scene.light");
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
 RTCDevice device=rtcNewDevice("threads=4");world=rtcNewScene(device);
 RTCGeometry g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,walls.data(),0,sizeof(Tri),walls.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 vector<v> result(verts.size());vector<unsigned char> sunlight(verts.size());
 const v sky={.435f,.522f,.652f},indoor={.089f,.078f,.071f},sand={1.f,.87f,.713f};
 #pragma omp parallel for schedule(dynamic,768) num_threads(4)
 for(size_t i=0;i<verts.size();++i){
  const auto& vert=verts[i];
  v n=vert.n, p=vert.p+offsets[i]*(1.f/max(1.f,offsetWeights[i]))+n*.0075f;
  v u=n.cross(fabs(n.x)<.8?v{1,0,0}:v{0,0,1}).unit(),v2=n.cross(u);
  int count=vert.mode==2?min(N,10):vert.mode==3?min(N,24):N;
  v color={0,0,0};
  float ao=0,reach=0;
  float alpha=hashN(i+60)*6.2831853f;
  if(!count){color=v{.38,.43,.5}*(.65f+.35f*n.y);ao=1;}
  else{
   for(int k=0;k<count;k++){
    float t=(k+.5f)/count,r=sqrtf(t),a=alpha+k*2.39996323f;
    v d=u*(cosf(a)*r)+v2*(sinf(a)*r)+n*sqrtf(1-t);
    RTCRayHit q;
    q.ray=ray(p,d,170.f);q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(world,&q);
    float distance=q.ray.tfar;
    if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID){
     color+=d.y>0?sky*(.76f+.29f*d.y):sand*.283f;
     ao+=1;reach+=1;
    }else{
     float d2=distance*distance;
     float oc=distance/(distance+.35f);
     ao+=oc;reach+=distance/(distance+2.6f);
     auto &m=verts[walls[q.hit.primID].a];
     v p2=p+d*distance;
     v norm=v{q.hit.Ng_x,q.hit.Ng_y,q.hit.Ng_z}.unit();
     if(norm.dot(d)>0)norm=norm*(-1);
     float lit=norm.dot(sun);
     float kt=min(1.f,oc*1.4f);
     v base=m.color*m.color;
     if(palette.group[walls[q.hit.primID].a]){
       auto& face=walls[q.hit.primID];
       const float u=q.hit.u,t=q.hit.v;
       v p=palette.bounce[face.a]*(1-u-t)+palette.bounce[face.b]*u+palette.bounce[face.c]*t;
       base=base*p;
     }
     if(lit>.012f&&visible(p2+norm*.005f,sun,140))color+=base*v{.92f,.737f,.57f}*(lit*kt);
     color+=base*(.055f*oc+.045f*distance/(distance+5));
    }
   }
   ao/=count;reach/=count;color=color*(1.f/count);color+=indoor*(.106f+.74f*ao+.67f*reach);
  }
  for(auto& l:lights){
   v dir=l.p-p;
   float dp=dir.dot(n); if(dp<-l.r)continue;
   float d2=dir.dot(dir);
   if(d2>l.col.x*284)continue;
   float d=sqrtf(d2);
   float nl=clamp((.49f*l.r+dp)/max(d,.031f),.05f,1.f);
   float weight=nl/(l.r*l.r+d2+.001f);
   if(weight*l.col.x<.0035f)continue;
   int shadows=0,smp=N>0&&weight*l.col.x>.12?4:1;
   for(int j=0;j<smp;j++){
    v dir2=dir;
    if(smp>1)dir2+=v{j&1?1.f:-1.f,j&2?.79f:-.79f,j==1||j==2?.93f:-.93f}*min(d*.41f,l.r*.342f);
    float f=dir2.size();
    if(f<.05f||visible(p,dir2*(1.f/f),f-.042f))++shadows;
   }
   color+=l.col*(weight*(.025f+.975f*shadows/smp)*(.21f+.79f*ao));
  }
  result[i]=color;
  sunlight[i]=((p.y>-.42f||p.x*p.x+p.z*p.z>96.f*96.f)&&n.dot(sun)>-.18f&&visible(p,sun,230.f))?1:0;
 }
 // Local denoise for vertices on smooth faces, preserving architectural corners.
 if(N>0){
  vector<v> smooth(result.size());vector<float> weights(verts.size(),0);
  for(auto f:faces)for(auto [i,j]:{pair{f.a,f.b},pair{f.b,f.c},pair{f.c,f.a}}){
    float d=(result[i]-result[j]).size();
    float w=.57f/(1.f+6.f*d+1.7f*(verts[i].p-verts[j].p).size());
    smooth[i]+=result[j]*w;smooth[j]+=result[i]*w;weights[i]+=w;weights[j]+=w;
  }
  for(size_t i=0;i<verts.size();i++)result[i]=(result[i]+smooth[i])*(1.f/(1.f+weights[i]));
 }
 ofstream direct("bake/scene.sun",ios::binary);direct.write((char*)sunlight.data(),sunlight.size());
 ofstream out("bake/scene.irr",ios::binary);out.write((char*)result.data(),result.size()*sizeof(v));
 rtcReleaseScene(world);
 // Include luminous glass surfaces in the reflected view.
 world=rtcNewScene(device);
 for(auto& f:faces)if(verts[f.a].mode==4)f.b=f.c=f.a;
 RTCGeometry all=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(all,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(all,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
 rtcCommitGeometry(all);rtcAttachGeometry(world,all);rtcReleaseGeometry(all);rtcCommitScene(world);
 bakeProbes(verts,faces,result,sunlight,palette);
 for(auto& item:palette.maps)if(item.p)WebPFree(item.p);
 rtcReleaseScene(world);rtcReleaseDevice(device);
 cerr<<walls.size()<<" shadow triangles • "<<N<<" spp • "<<omp_get_wtime()-t0<<"s\n";
}
