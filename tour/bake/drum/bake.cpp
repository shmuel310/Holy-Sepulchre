// Irradiance for proposed replacement batches. Include the entire
// church in the acceleration structure but sample only the new vertices.
// The light model and field encoding follow light.cpp and daylight.cpp.
#include "trace.h"
#include "pigment.h"
#include <string>
using std::string;
template<typename T> void save(string file, const vector<T>& values){
 ofstream f(file,ios::binary);
 f.write(reinterpret_cast<const char*>(values.data()),sizeof(T)*values.size());
 f.close();
 if(!f)throw runtime_error("Could not write "+file);
}
static float localShare(const Light& l){
 float t=clamp((.846f-l.col.z/max(.001f,l.col.x))/.389f,0.f,1.f);
 float r=clamp((2.31f-l.r)/1.61f,0.f,1.f);
 return t*t*(3-2*t)*r*r*(3-2*r);
}
int main(int argc,char**argv){
 if(argc!=6&&argc!=7){
   cerr<<"Run in tour with prefix, first face, last face, sample count, threads [omission mask]\n";
   return 1;
 }
 const string dir=argv[1];
 const size_t start=stoul(argv[2]),stop=stoul(argv[3]);
 const int count=stoi(argv[4]),threads=stoi(argv[5]);
 if(count<1||threads<1)throw runtime_error("Invalid light settings");
 const double begin=omp_get_wtime();
 auto verts=read<Vertex>("bake/scene.vert");
 const unsigned base=verts.size();
 auto added=read<Vertex>((dir+".vert").c_str());
 const unsigned size=added.size();
 verts.insert(verts.end(),added.begin(),added.end());
 auto palette=pigments(verts);
 auto walls=read<Tri>("bake/scene.tri");
 if(start>=stop||stop>walls.size())throw runtime_error("Invalid face range");
 auto faces=read<Tri>((dir+".tri").c_str());
 auto lights=read<Light>("bake/scene.light");
 auto opaque=[&](Tri f){int id=verts[f.a].mode;return id!=2&&id!=4;};
 size_t n=0;
 // The Rotunda replaces a contiguous range. Interleaved furnishings
 // need a per-face mask to retain the wall and adjacent lamps.
 vector<unsigned char> omit;
 if(argc==7){
   omit=read<unsigned char>(argv[6]);
   if(omit.size()!=stop-start||!all_of(omit.begin(),omit.end(),[](unsigned k){return k<=1;}))
     throw runtime_error("Invalid mask for replacement geometry");
   // The fitted vigil has a different position in the photograph. Only
   // move its light for the new layer. Keep the original wattage and hue.
   auto point=read<v>((dir+".centre").c_str());
   if(point.size()!=1||lights.size()!=783||
     (lights[585].p-v{3.598f,2.238f,.043f}).size()>.00001f||
     (point[0]-lights[585].p).size()>.18f)throw runtime_error("Vigil lamp not found");
   lights[585].p=point[0];
 }
 for(size_t j=0;j<walls.size();j++){
   if(j>=start&&j<stop&&(omit.empty()||omit[j-start]))continue;
   if(opaque(walls[j]))walls[n++]=walls[j];
 }
 walls.resize(n);
 vector<v> shifts(size);
 vector<float> weights(size);
 for(auto f:faces){
   if(max({f.a,f.b,f.c})>=size)throw runtime_error("Invalid replacement index");
   Tri g{base+f.a,base+f.b,base+f.c};
   if(opaque(g))walls.push_back(g);
   v p=(added[f.a].p+added[f.b].p+added[f.c].p)*(1.f/3);
   for(auto i:{f.a,f.b,f.c}){
     auto d=p-added[i].p;
     shifts[i]+=d.unit()*min(.03f,d.size()*.18f);
     weights[i]++;
   }
 }
 RTCDevice dev=rtcNewDevice(("threads="+to_string(threads)).c_str());
 world=rtcNewScene(dev);
 RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,walls.data(),0,sizeof(Tri),walls.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 if(rtcGetDeviceError(dev)!=RTC_ERROR_NONE)throw runtime_error("BVH creation failed");
 cerr<<walls.size()<<" occluders, "<<lights.size()<<" light sources\n";
 const v sky={.435f,.522f,.652f},lampRoom={.089f,.078f,.071f},sand={1.f,.87f,.713f};
 const v late=v{-.91f,.31f,.41f}.unit();
 const v A=late.cross({0,1,0}).unit(),B=late.cross(A);
 const v disk[]={(late+B*.0068f).unit(),(late+A*.00589f-B*.0034f).unit(),(late-A*.00589f-B*.0034f).unit()};
 vector<v> ir(size),blur(size);
 vector<float> lamp(size),soft(size),norm(size);
 vector<unsigned char> sunlight(size),fields(size);
 #pragma omp parallel for schedule(dynamic,128) num_threads(threads)
 for(unsigned i=0;i<size;i++){
   if(!omit.empty()&&!weights[i])continue;
   const Vertex &a=added[i];
   // Gold wires are often only a few mm thick.
   v N=a.n,p=a.p+shifts[i]*(1.f/max(1.f,weights[i]))+N*(omit.empty()?.0075f:.0012f);
   v u=N.cross(fabs(N.x)<.8?v{1,0,0}:v{0,0,1}).unit(),e=N.cross(u);
   float ao=0,reach=0,phase=hashN(i+60)*6.2831853f;
   v color={};
   for(int k=0;k<count;k++){
     float t=(k+.5f)/count,r=sqrtf(t),phi=phase+k*2.39996323f;
     v d=u*(cosf(phi)*r)+e*(sinf(phi)*r)+N*sqrtf(1-t);
     RTCRayHit q;
     q.ray=ray(p,d,170.f);q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
     rtcIntersect1(world,&q);
     if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID){
       color+=d.y>0?sky*(.76f+.29f*d.y):sand*.283f;
       ao++;reach++;continue;
     }
     const float distance=q.ray.tfar,oc=distance/(distance+.35f);
     ao+=oc;reach+=distance/(distance+2.6f);
     auto &face=walls[q.hit.primID];
     auto &m=verts[face.a];
     v norm=v{q.hit.Ng_x,q.hit.Ng_y,q.hit.Ng_z}.unit();
     if(norm.dot(d)>0)norm=norm*(-1);
     float lit=norm.dot(sun);
     v albedo=m.color*m.color;
     if(palette.group[face.a]){
       const float x=q.hit.u,y=q.hit.v;
       albedo=albedo*(palette.bounce[face.a]*(1-x-y)+palette.bounce[face.b]*x+palette.bounce[face.c]*y);
     }
     if(lit>.012f&&visible(p+d*distance+norm*.005f,sun,140)){
       color+=albedo*v{.92f,.737f,.57f}*(lit*min(1.f,oc*1.4f));
     }
     color+=albedo*(.055f*oc+.045f*distance/(distance+5));
   }
   ao/=count;reach/=count;color=color*(1.f/count)+lampRoom*(.106f+.74f*ao+.67f*reach);
   for(const auto& l:lights){
     v dir=l.p-p;
     float dp=dir.dot(N),dist=dir.dot(dir);
     if(dp<-l.r||dist>l.col.x*284)continue;
     float d=sqrtf(dist),nl=clamp((.49f*l.r+dp)/max(d,.031f),.05f,1.f);
     float weight=nl/(l.r*l.r+dist+.001f);
     if(weight*l.col.x<.0035f)continue;
     int lit=0,samples=weight*l.col.x>.12?4:1;
     for(int j=0;j<samples;j++){
       v D=dir;
       if(samples>1)D+=v{j&1?1.f:-1.f,j&2?.79f:-.79f,j==1||j==2?.93f:-.93f}*min(d*.41f,l.r*.342f);
       float f=D.size();
       if(f<.05f||visible(p,D*(1.f/f),f-.042f))++lit;
     }
     weight*=.025f+.975f*lit/samples;
     color+=l.col*(weight*(.21f+.79f*ao));
     lamp[i]+=l.col.x*weight*localShare(l);
   }
   ir[i]=color;
   sunlight[i]=(N.dot(sun)>-.18f&&visible(p,sun,230.f))?1:0;
   if(N.dot(late)>-.18f)for(v s:disk)if(visible(p,s,230.f))fields[i]++;
 }
 for(auto f:faces)for(auto [i,j]:{pair{f.a,f.b},pair{f.b,f.c},pair{f.c,f.a}}){
   float w=.57f/(1.f+6.f*(ir[i]-ir[j]).size()+1.7f*(added[i].p-added[j].p).size());
   blur[i]+=ir[j]*w;blur[j]+=ir[i]*w;norm[i]+=w;norm[j]+=w;
 }
 for(unsigned i=0;i<size;i++)ir[i]=(ir[i]+blur[i])*(1.f/(1.f+norm[i]));
 fill(norm.begin(),norm.end(),0);
 for(auto f:faces)for(auto [i,j]:{pair{f.a,f.b},pair{f.b,f.c},pair{f.c,f.a}}){
   float w=.57f/(1.f+6.f*(ir[i]-ir[j]).size()+1.7f*(added[i].p-added[j].p).size());
   soft[i]+=lamp[j]*w;soft[j]+=lamp[i]*w;norm[i]+=w;norm[j]+=w;
 }
 for(unsigned i=0;i<size;i++){
   float share=(lamp[i]+soft[i])/(1+norm[i])/max(.0001f,ir[i].x);
   fields[i]|=int(31*sqrtf(clamp(share,0.f,1.f))+.5f)<<2;
   if(!isfinite(ir[i].size()))throw runtime_error("Non-finite lighting");
 }
 save(dir+".irr",ir);save(dir+".sun",sunlight);save(dir+".day",fields);
 for(auto& item:palette.maps)if(item.p)WebPFree(item.p);
 rtcReleaseScene(world);rtcReleaseDevice(dev);
 cerr<<size<<" vertices lit at "<<count<<" spp in "<<omp_get_wtime()-begin<<" seconds\n";
}
