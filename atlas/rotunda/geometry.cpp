// First visible hits through the calibrated radial lenses. Use the same glass
// and alpha behaviour as the baked panorama. Store samples at pixel centres.
#define STUDY_GEOMETRY
#include "sight.cpp"
#include <iomanip>
#include <limits>
struct Sample {float t=0;v n{},p{};};
inline Sample surface(const Lens& l,float x,float y){
 const auto d=l.ray(x,y);
 Hit h;
 if(!cast(d,.045f,h,l.eye))return {};
 if(h.part->clear()&&!cast(d,h.distance+.002f,h,l.eye))return {};
 return {h.distance,h.n,h.p};
}
inline float feature(const Sample& a,const Sample& b){
 if(!a.t||!b.t)return (a.t||b.t)?1.f:0.f;
 float shortest=min(a.t,b.t);
 float crease=1.f-clamp(a.n.dot(b.n),0.f,1.f);
 // Normal component of the displacement rejects false silhouettes at
 // grazing angles on a single plane. Require a real step in range as well.
 float separation=fabsf(a.t-b.t);
 const auto delta=b.p-a.p;
 float gap=max(fabsf(delta.dot(a.n)),fabsf(delta.dot(b.n)));
 float px=shortest*angle;
 float dl=min(separation*.46f,gap)/max(.008f,px);
 float silhouette=sat((dl-.9f)/2.35f);
 float corner=.63f*sat((crease-.215f)*3.16f);
 return max(silhouette,corner);
}
void writeFile(const string& name,const void* p,size_t n){
 ofstream f(name+".tmp",ios::binary);f.write(static_cast<const char*>(p),n);f.close();
 if(!f)throw runtime_error("Write failed");
 filesystem::rename(name+".tmp",name);
}
void geometry(const Lens &l,string folder,int step){
 const int width=l.w,height=l.h,n=width*height;
 const auto start=omp_get_wtime();
 view={l.label,l.eye,l.eye+l.forward,54,l.ev,1};
 pixelPitch=0;angle=1.f/l.f;
 vector<Sample> field(n);
 #pragma omp parallel for schedule(dynamic,6) num_threads(threads)
 for(int y=0;y<height;y++)for(int x=0;x<width;x++)
  field[y*width+x]=surface(l,x+.5f,y+.5f);
 // One pixel per step. Quantised strengths simplify lossless compression.
 vector<uint8_t> mark(n);
 #pragma omp parallel for schedule(dynamic,8) num_threads(threads)
 for(int y=1;y<height-1;y++)for(int x=1;x<width-1;x++){
  int i=y*width+x;
  const auto &p=field[i];
  float f=max(feature(p,field[i+1]),feature(p,field[i+width]));
  mark[i]=f>.8f?255:f>.49f?156:f>.25f?84:0;
 }
 const string path=folder+"/"+l.label;
 writeFile(path+".edges",mark.data(),mark.size());
 int w=(width+step-1)/step,h=(height+step-1)/step;
 vector<uint16_t> distances(w*h);
 vector<v> positions(w*h);
 #pragma omp parallel for schedule(dynamic,8) num_threads(threads)
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){
  float u=(i+.5f)*width/w,t=(j+.5f)*height/h;
  const Sample q=step==1?field[j*width+i]:surface(l,u,t);
  unsigned k=j*w+i;
  float mm=q.t*1000;
  distances[k]=isfinite(mm)&&mm>0&&mm<65534.5f?uint16_t(roundf(mm)):0;
  if(distances[k])positions[k]=q.p;
 }
 writeFile(path+".depth",distances.data(),2*distances.size());
 // Independent reference positions to check projection back into 3D.
 ofstream checks(path+".witness");
 checks<<setprecision(9);
 for(int k=0;k<96;k++){
  int i=(k*53327U+8353U)%(w*h);
  v p=positions[i];
  checks<<i<<" "<<distances[i]<<" "<<p.x<<" "<<p.y<<" "<<p.z<<"\n";
 }
 checks.close();if(!checks)throw runtime_error("Witness output");
 cerr<<l.label<<" "<<width<<"x"<<height<<" to "<<w<<"x"<<h<<" "<<omp_get_wtime()-start<<" s"<<endl;
}
int main(int argc,char **argv){
 if(argc!=4){cerr<<"geometry cameras.txt directory grid-step"<<endl;return 2;}
 int step=atoi(argv[3]);if(step<1||step>8)return 3;
 threads=clamp(omp_get_max_threads(),1,4);
 ifstream file(argv[1]);if(!file)throw runtime_error("Camera list missing");
 filesystem::create_directories(argv[2]);
 prepare();
 if(faces.size()!=16110299||vertices.size()!=13209333)throw runtime_error("Unexpected model");
 Lens l;
 while(file>>l.label){
  if(l.label.find_first_not_of("abcdefghijklmnopqrstuvwxyz0123456789-_")!=string::npos)return 4;
  file>>l.w>>l.h>>l.eye>>l.right>>l.down>>l.forward>>l.f>>l.x>>l.y>>l.k>>l.ev;
  if(!file||l.w<100||l.w>4096||l.h<100||l.h>3*l.w||l.f<1||!isfinite(l.ev))return 5;
  if(getenv("CONTINUE")&&filesystem::exists(string(argv[2])+"/"+l.label+".witness"))continue;
  geometry(l,argv[2],step);
 }
 rtcReleaseScene(world);
}
