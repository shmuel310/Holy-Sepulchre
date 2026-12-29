// Check the movement layer from cameras on the actual routes.
// Geometry is intersected double-sided, including fine fittings. Keep
// per-patch coverage and maximum fraction of a single reference view.
#include "trace.h"
#include <iomanip>
#include <string>
struct Patch{unsigned high,low;};
struct Probe{string id;int zone;v eye,d,x,y;};
struct Group{unsigned base,start,count;};
struct Record{unsigned mask,count,worst;};
struct Result{int hits=0,moved=0,lost=0,far=0,close=0,skin=0;};
int main(int argc,char**argv){
 string path=argc>1?argv[1]:"bake/guided";
 int width=argc>2?atoi(argv[2]):112,height=width*5/8;
 auto vert=read<Vertex>("bake/scene.vert");
 auto idx=read<Tri>("bake/scene.tri");
 string lowPrefix=getenv("MOVEMENT")?getenv("MOVEMENT"):"bake/scene";
 auto lod=read<Tri>((lowPrefix+".lod").c_str());
 auto patch=read<Patch>((lowPrefix+".ids").c_str());
 auto mask=read<unsigned>((lowPrefix+".vis").c_str());
 if(patch.size()!=mask.size())throw runtime_error("inconsistent patch metadata");
 auto groups=read<Group>((path+".groups").c_str());
 for(auto& g:groups)for(unsigned j=g.start;j<g.start+g.count;j++){
    auto& t=lod[j];t.a+=g.base;t.b+=g.base;t.c+=g.base;
 }
 vector<unsigned> names(idx.size()),low(lod.size());
 for(size_t i=0;i<patch.size();i++){
   auto& a=patch[i];
   size_t h=i+1<patch.size()?patch[i+1].high:idx.size(),l=i+1<patch.size()?patch[i+1].low:lod.size();
   for(size_t j=a.high;j<h;j++)names[j]=i;
   for(size_t j=a.low;j<l;j++)low[j]=i;
 }
 for(auto& t:idx)if(vert[t.a].mode==4)t.b=t.c=t.a;
 for(auto& t:lod)if(vert[t.a].mode==4)t.b=t.c=t.a;
 RTCDevice dev=rtcNewDevice("threads=3");
 auto build=[&](const vector<Tri>& faces){
  RTCScene s=rtcNewScene(dev);
  auto g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
  rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,vert.data(),0,sizeof(Vertex),vert.size());
  rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
  rtcCommitGeometry(g);rtcAttachGeometry(s,g);rtcReleaseGeometry(g);rtcCommitScene(s);
  return s;
 };
 auto scene=build(idx);
 ifstream f(path+".probes");
 vector<Probe> probes;
 Probe p;auto get=[&](v& a){return (bool)(f>>a.x>>a.y>>a.z);};
 while(f>>p.id>>p.zone&&get(p.eye)&&get(p.d)&&get(p.x)&&get(p.y))probes.push_back(p);
 if(probes.empty())throw runtime_error("no cameras");
 auto hit=[&](RTCScene s,v eye,v d,int& face){
  RTCRayHit q;q.ray=ray(eye,d,135);q.ray.tnear=.045f;
  q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
  rtcIntersect1(s,&q);
  face=q.hit.geomID==RTC_INVALID_GEOMETRY_ID?-1:(int)q.hit.primID;
  return q.ray.tfar;
 };
 vector<Result> result(probes.size());
 const int T=3;double start=omp_get_wtime();
 vector<vector<Record>> reports(T,vector<Record>(mask.size()));
 vector<vector<unsigned>> pop(T,vector<unsigned>(mask.size()));
 // Track overhangs separately. A coarse face across a recess can
 // obscure a route even when the detailed surface is fully visible.
 vector<vector<Record>> obstruction(T,vector<Record>(mask.size()));
 // Stone courses, mosaic skins and metal inlays can be separated from
 // a dark backing by millimetres. Track changes of the frontmost patch
 // independently of the large displacements in the depth comparison.
 vector<vector<Record>> skin(T,vector<Record>(mask.size()));
 vector<vector<unsigned>> bySkin(T,vector<unsigned>(mask.size()));
 for(int region=0;region<16;region++){
   vector<int> views;
   for(int i=0;i<probes.size();i++)if(probes[i].zone==region)views.push_back(i);
   if(views.empty())continue;
   vector<Tri> layer;vector<unsigned> owner;
   for(size_t i=0;i<lod.size();i++)if(mask[low[i]]&(1u<<region)){
     layer.push_back(lod[i]);owner.push_back(low[i]);
   }
   auto proxy=build(layer);
   #pragma omp parallel for schedule(dynamic) num_threads(T)
   for(int j=0;j<views.size();j++){
    auto i=views[j];auto& u=probes[i];
    auto& trace=reports[omp_get_thread_num()];
    auto& cnt=pop[omp_get_thread_num()];
    auto& block=obstruction[omp_get_thread_num()];
    auto& local=result[i];
    vector<unsigned> list,changed;
    auto& sc=bySkin[omp_get_thread_num()];
    auto& surf=skin[omp_get_thread_num()];
    for(int y=0;y<height;y++)for(int x=0;x<width;x++){
      v d=u.d+u.x*((2*x+1-width)/(float)height)+u.y*((height-1-2*y)/(float)height);
      int a=-1,b=-1;
      float s=hit(scene,u.eye,d,a),t=hit(proxy,u.eye,d,b);
      if(a<0)continue;
      local.hits++;
      auto k=names[a];
      auto& r=trace[k];
      r.mask|=1u<<region;
      if(s>48.f)continue;
      if(b<0)local.lost++;
      if(b>=0&&owner[b]!=k&&fabsf(t-s)>max(.002f,s*.00017f)&&fabsf(t-s)<=max(.061f,s*.015f)){
        local.skin++;
        auto& m=surf[k];m.mask|=1u<<region;
        if(!sc[k]++)changed.push_back(k);
        // A simplified overhang may project in front of a piece of
        // intact trim. Record the intruder as well as the hidden face.
        if(t<s&&!sc[owner[b]]++)changed.push_back(owner[b]);
      }
      if(t-s>max(.061f,s*.015f)){
        local.moved++;
        if(t-s>max(.42f,s*.17f))local.far++;
        if(!cnt[k]++)list.push_back(k);
      }
      if(s-t>max(.061f,s*.015f)){
        local.close++;
        auto& oc=block[owner[b]];
        oc.mask|=1u<<region;oc.count++;
        if(s-t>max(.42f,s*.17f))oc.worst++;
      }
    }
    for(auto k:changed){
       auto& r=surf[k];r.mask|=1u<<region;
       r.count+=sc[k];r.worst=max(r.worst,sc[k]);
       sc[k]=0;
    }
    for(auto k:list){
       auto& r=trace[k];
       r.count+=cnt[k];
       r.worst=max(r.worst,cnt[k]);
       cnt[k]=0;
    }
   }
   rtcReleaseScene(proxy);
 }
 vector<Record> total(mask.size());
 for(auto& a:reports)for(size_t i=0;i<mask.size();i++){
    auto& r=total[i];r.count+=a[i].count;r.mask|=a[i].mask;r.worst=max(r.worst,a[i].worst);
 }
 ofstream out(path+".coverage",ios::binary);
 out.write((char*)total.data(),total.size()*sizeof(Record));
 vector<Record> front(mask.size());
 for(auto& a:obstruction)for(size_t i=0;i<mask.size();i++){
    auto& r=front[i];r.count+=a[i].count;r.mask|=a[i].mask;r.worst+=a[i].worst;
 }
 ofstream obstructionFile(path+".front",ios::binary);
 obstructionFile.write((char*)front.data(),front.size()*sizeof(Record));
 vector<Record> surfaces(mask.size());
 for(auto& a:skin)for(size_t i=0;i<mask.size();i++){
    auto& r=surfaces[i];r.count+=a[i].count;r.mask|=a[i].mask;r.worst=max(r.worst,a[i].worst);
 }
 ofstream skinFile(path+".skin",ios::binary);
 skinFile.write((char*)surfaces.data(),surfaces.size()*sizeof(Record));
 ofstream report(path+".tsv");
 report<<"camera\tregion\thits\tgap\tlost\tfar\tnear\tskin\n";
 long long sum=0,bad=0,far=0,lost=0,close=0,changed=0;
 for(size_t i=0;i<result.size();i++){
    auto& u=probes[i];auto& r=result[i];sum+=r.hits;bad+=r.moved;lost+=r.lost;far+=r.far;close+=r.close;changed+=r.skin;
    report<<u.id<<"\t"<<u.zone<<"\t"<<r.hits<<"\t"<<r.moved<<"\t"<<r.lost<<"\t"<<r.far<<"\t"<<r.close<<"\t"<<r.skin<<"\n";
 }
 cerr<<probes.size()<<" cameras • "<<width<<" x "<<height<<" • "<<sum<<" hits • "<<bad<<" behind • "<<lost<<" lost • "<<far<<" far • "<<close<<" too close • "<<changed<<" surface changes • "<<omp_get_wtime()-start<<"s\n";
 rtcReleaseScene(scene);rtcReleaseDevice(dev);
}