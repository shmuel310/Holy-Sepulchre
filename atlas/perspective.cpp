// First surface of the full-resolution model at the nine illustrated camera poses.
#include "trace.h"
#include <iomanip>
#include <stdexcept>
int main(int argc,char** argv) {
 if(argc!=4)return 1;
 string base=argv[1];
 auto verts=read<Vertex>((base+"/bake/scene.vert").c_str());
 auto tri=read<Tri>((base+"/bake/scene.tri").c_str());
 if(verts.size()!=13209333 || tri.size()!=16110299)throw runtime_error("Unexpected model revision");
 auto dev=rtcNewDevice("threads=3");
 auto build=[&](const vector<Tri>& faces){
  auto s=rtcNewScene(dev);auto g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
  rtcSetSceneFlags(s,RTC_SCENE_FLAG_ROBUST);
  rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
  rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
  rtcCommitGeometry(g);rtcAttachGeometry(s,g);rtcReleaseGeometry(g);rtcCommitScene(s);
  if(rtcGetDeviceError(dev)!=RTC_ERROR_NONE)throw runtime_error("Scene build");
  return s;
 };
 auto normal=build(tri);
 vector<Tri> shrine;
 ifstream ranges("sections.txt");int a,b;
 while(ranges>>a>>b)shrine.insert(shrine.end(),tri.begin()+a,tri.begin()+b);
 if(shrine.empty())return 2;
 auto interior=build(shrine);
 ifstream in(argv[2]);string key;
 constexpr int w=720,h=480;
 vector<float> img(w*h);
 while(in>>key){
  if(key.find('/')!=string::npos||key.find("..")!=string::npos)return 3;
  v eye,right,up,forward;
  for(v* p:{&eye,&right,&up,&forward})in>>p->x>>p->y>>p->z;
  float f,near,cut;int section;
  if(!(in>>f>>near>>cut>>section))return 4;
  int valid=0;
  #pragma omp parallel for reduction(+:valid) num_threads(3)
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){
   const v dir=forward+right*((i+.5f-w*.5f)/f)+up*((h*.5f-j-.5f)/f);
   RTCRayHit q={};
   q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
   auto &r=q.ray;
   r.org_x=eye.x;r.org_y=eye.y;r.org_z=eye.z;
   r.dir_x=dir.x;r.dir_y=dir.y;r.dir_z=dir.z;
   r.mask=~0u;r.tnear=near;r.tfar=710.f;
   if(section&&dir.z<0)r.tnear=max(near,(cut-eye.z)/dir.z);
   rtcIntersect1(section?interior:normal,&q);
   bool hit=q.hit.geomID!=RTC_INVALID_GEOMETRY_ID;
   img[j*w+i]=hit?r.tfar:0;valid+=hit;
  }
  ofstream file(string(argv[3])+"/"+key+".f32",ios::binary);
  file.write((char*)img.data(),img.size()*sizeof(float));if(!file)return 5;
  cout<<key<<" "<<valid<<endl;
 }
 rtcReleaseScene(normal);rtcReleaseScene(interior);rtcReleaseDevice(dev);
}
