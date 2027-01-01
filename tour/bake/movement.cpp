// Compare the packed, quantized room meshes at both moving resolutions.
// Uses movement.mjs output and sampling.mjs --probes-only. Assumes all
// original room packets are resident. Run from the tour directory.
#include "trace.h"
#include <cstdint>
#include <string>
#include <stdexcept>
struct Probe {string id;int zone;v eye,d,x,y;};
struct Stats{
  long long behind=0,far=0,miss=0,near=0;
  void add(float s,float t){
    if(t-s>max(.061f,s*.015f))behind++;
    if(t-s>max(.42f,s*.17f))far++;
    if(t>134.99f)miss++;
    if(s-t>max(.061f,s*.015f))near++;
  }
  void merge(const Stats& s){behind+=s.behind;far+=s.far;miss+=s.miss;near+=s.near;}
};
static unsigned word(ifstream& f){
 unsigned x;
 if(!f.read((char*)&x,4))throw runtime_error("Missing movement data");
 return x;
}
static vector<Tri> faces(ifstream& f,unsigned base,unsigned vertices){
 unsigned n=word(f);
 if(n%3||n>60000000)throw runtime_error("Invalid face count");
 vector<Tri> tris(n/3);
 if(n&&!f.read((char*)tris.data(),n*4))throw runtime_error("Partial index");
 for(Tri& t:tris){
   if(max({t.a,t.b,t.c})>=vertices)throw runtime_error("Invalid vertex");
   t.a+=base;t.b+=base;t.c+=base;
 }
 return tris;
}
int main(int argc,char**argv){
 if(argc<3)throw runtime_error("Expected packed groups and a list of probes");
 const int width=argc>3?stoi(argv[3]):96,height=width*5/8;
 if(width<16||width>1024)throw runtime_error("Choose 16 to 1024 pixels");
 ifstream f(argv[1],ios::binary),c(argv[2]);
 vector<Probe> probes;
 Probe p;
 auto get=[&](v& a){return (bool)(c>>a.x>>a.y>>a.z);};
 while(c>>p.id>>p.zone&&get(p.eye)&&get(p.d)&&get(p.x)&&get(p.y)){
   if(p.zone<0||p.zone>=19)throw runtime_error("Invalid region");
   probes.push_back(p);
 }
 if(probes.empty())throw runtime_error("Missing view list");
 vector<v> vertices;
 vector<Tri> full;
 vertices.reserve(13210000);
 full.reserve(16111000);
 // Lists are grouped by region so only one accelerated room at each
 // resolution must be live alongside the stationary reference.
 vector<array<vector<Tri>,4>> lists(19);
 for(unsigned n=word(f);n;n=word(f)){
   unsigned base=vertices.size();
   if(n>5000000||base+n>20000000)throw runtime_error("Unexpected vertex count");
   vertices.resize(base+n);
   if(!f.read((char*)&vertices[base],n*sizeof(v)))throw runtime_error("Short vertex block");
   auto stationary=faces(f,base,n);
   full.insert(full.end(),stationary.begin(),stationary.end());
   for(auto& region:lists){
     auto ordinary=faces(f,base,n),rich=faces(f,base,n),selected=faces(f,base,n);
     for(int j=0;j<4;j++){
       const auto& chosen=(j%2&&!selected.empty())?selected:j<2?ordinary:rich;
       region[j].insert(region[j].end(),chosen.begin(),chosen.end());
     }
   }
 }
 // Embree requires the last position to be safe for a 16-byte load.
 vertices.emplace_back();
 RTCDevice dev=rtcNewDevice("threads=3");
 auto build=[&](const vector<Tri>& index){
   auto scene=rtcNewScene(dev);
   auto g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
   rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,vertices.data(),0,sizeof(v),vertices.size()-1);
   rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,index.data(),0,sizeof(Tri),index.size());
   rtcCommitGeometry(g);rtcAttachGeometry(scene,g);rtcReleaseGeometry(g);rtcCommitScene(scene);
   if(rtcGetDeviceError(dev))throw runtime_error("Embree build failure");
   return scene;
 };
 auto reference=build(full);
 auto distance=[](RTCScene s,v eye,v d){
   RTCRayHit q;q.ray=ray(eye,d,135);q.ray.tnear=.045f;
   q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
   rtcIntersect1(s,&q);
   return q.ray.tfar;
 };
 array<Stats,4> summary{};
 long long hits=0;
 cout<<"view\tregion\thits";
 for(auto label:{"base","base+","room","room+"})
   for(auto name:{"behind","far","miss","near"})cout<<'\t'<<label<<'.'<<name;
 cout<<'\n';
 for(int region=0;region<19;region++){
   vector<const Probe*> views;
   for(auto& item:probes)if(item.zone==region)views.push_back(&item);
   if(views.empty())continue;
   vector<float> ref(views.size()*width*height);
   vector<array<Stats,4>> result(views.size());
   vector<int> count(views.size());
   for(int layer=-1;layer<4;layer++){
     auto model=layer<0?reference:build(lists[region][layer]);
     #pragma omp parallel for schedule(dynamic) num_threads(3)
     for(size_t i=0;i<views.size();i++){
       const auto& u=*views[i];
       for(int y=0;y<height;y++)for(int x=0;x<width;x++){
         auto d=u.d+u.x*((2*x+1-width)/(float)height)+u.y*((height-1-2*y)/(float)height);
         auto at=(i*height+y)*width+x;
         if(layer<0){
            ref[at]=distance(model,u.eye,d);
            if(ref[at]<=48.f)count[i]++;
         }else if(ref[at]<=48.f)result[i][layer].add(ref[at],distance(model,u.eye,d));
       }
     }
     if(layer>=0)rtcReleaseScene(model);
   }
   for(size_t i=0;i<views.size();i++){
      cout<<views[i]->id<<'\t'<<region<<'\t'<<count[i];
      hits+=count[i];
      for(int layer=0;layer<4;layer++){
        auto& s=result[i][layer];summary[layer].merge(s);
        cout<<'\t'<<s.behind<<'\t'<<s.far<<'\t'<<s.miss<<'\t'<<s.near;
      }
      cout<<'\n';
   }
 }
 cerr<<probes.size()<<" views, "<<width<<" x "<<height<<", "<<hits<<" hits within 48 m\n";
 for(auto& s:summary)cerr<<s.behind<<" behind, "<<s.far<<" far, "<<s.miss<<" missing, "<<s.near<<" too close\n";
 rtcReleaseScene(reference);rtcReleaseDevice(dev);
}
