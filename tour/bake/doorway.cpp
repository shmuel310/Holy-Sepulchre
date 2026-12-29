// Marble above the passage to the burial chamber.
// Run from the Edicule study after inner/form.py. Input photos, estimated
// cameras, confidence masks and the derived height field share one frame.
#include "projection.h"
#include <sstream>
#include <array>
using C=Colour;
using std::array;
template<class T> void loadFile(const string &p,T *dst,size_t count){
 ifstream f(p,ios::binary);
 if(!f.read(reinterpret_cast<char*>(dst),count*sizeof(T)))throw runtime_error(p);
}
template<class T> T blend(T x,T y,float t){return x+(y-x)*t;}
struct Photo: Camera {
 int id;
 vector<unsigned char> rgb,mask;
 void prepare(istream& row){
  string file;
  row>>name>>file>>W>>H;
  id=stoi(name.substr(5));w=1280;h=round(1280.*H/W);
  for(double& v:q)row>>v;
  q[0]*=w/W;q[1]*=w/W;q[2]*=h/H;
  for(double& v:c)row>>v;
  for(double& v:r)row>>v;
  if(!row||W<=1||H<=1)throw runtime_error(name);
  rgb.resize(W*H*3);mask.resize(1280*1712);
  loadFile(file,rgb.data(),rgb.size());pix=rgb.data();
  loadFile("inner/mask"+to_string(id)+".bin",mask.data(),mask.size());
 }
 float sampleSafe(float x,float y,float z,C& out)const{
   float u,v;
   float e=sample(x,y,z,out,u,v);
   if(!e)return 0;
   float maskDistance=mask[int(v)*1280+int(u)];
   float d=min({maskDistance,u,v,float(w-u),float(h-v)});
   return s(2,10,d);
 }
};
vector<Photo> cameras(5);
Photo& get(int id){
 for(auto& p:cameras)if(p.id==id)return p;
 throw runtime_error("unknown id");
}
void readAll(){
 ifstream f("inner/lens23/cameras.txt");string line;getline(f,line);
 for(auto& p:cameras){
  getline(f,line);istringstream row(line);p.prepare(row);
 }
}
constexpr int nx=681,ny=831;
float D[ny][nx];
float field(float x,float y){
 float u=clamp((x+.716f)*500,0.f,nx-1.01f),v=clamp((2.338f-y)*500,0.f,ny-1.01f);
 int i=int(u),j=int(v);
 return blend(blend(D[j][i],D[j][i+1],u-i),blend(D[j+1][i],D[j+1][i+1],u-i),v-j);
}
constexpr float westEdge=-.708,top=2.342,width=1.344,height=1.36;
const C neutral{182,176,162};
const C mark[5]={{247,154,58},{199,155,241},{73,200,234},{56,149,91},{209,50,71}};
C calibrate(int id,C c){
 if(id==25)return c*C{.99f,.994f,.947f};
 if(id==23)return c*C{.986f,1.069f,1.249f};
 if(id==14)return c*C{1.016f,1.117f,1.137f};
 if(id==17)return c*C{1.247f,1.235f,1.376f};
 if(id==21)return c*C{1.642f,1.587f,1.483f};
 return c;
}
C marble(float x,float y){
 float a=cosf(11*x+17*y)+sinf(14*x-12*y)+.43f*cosf(71*x+219*y);
 return neutral*(1+.012f*a);
}
// For each camera use a gently varying section through the visible
// sculpture for texture coordinates. This avoids sampling through an
// edge onto the same leaf twice. The geometry itself retains the relief.
float viewZ(float x,float y,float z,int id){
 float a=abs(x+.039f);
 if(id==17)return blend(z,clamp(.253f-.54f*a,.101f,.201f),.41f);
 float central=clamp(.216f-.45f*a,.099f,.205f);
 float high=clamp(.222f+.306f*(y-1.795f)-.204f*max(.0f,a-.1f),.134f,.286f);
 float shell=clamp(.281f-.23f*(y-2)-.05f*a,.203f,.285f);
 high=blend(high,shell,s(1.970,.071,y));
 float mid=blend(central,high,s(1.591,.177,y));
 mid=blend(mid,clamp(.113f+.148f*(y-1.686f),.099f,.17f),s(.26,.127,a));
 float topLine=2.19f-a*a*2.05f;
 mid=blend(mid,.043f,s(2.043,.12,y)*s(topLine,.151,y));
 float gain=s(1.694,.171,y)*.879f+s(.185,.243,a)*.832f;
 if(a>.31f&&y<1.416f){
  float cell=blend(.139f,.099f,s(1.3,.067,y));
  mid=blend(mid,cell,s(.322,.065,a)*s(1.49,-.228,y));
 }
 float u=clamp(gain+.207f,.253f,1.f);
 return blend(z,mid,u);
}
C neutralise(int id,C c){
 float l=c.value();
 if(id==25)c=blend(C{1.03f,1,.943f}*l,c,.811f)*1.045f;
 if(id==14)c=blend(C{1.025f,1,.951f}*l,c,.577f)*.996f;
 if(id==23)c=blend(C{1.04f,1,.91f}*l,c,.869f)*1.173f;
 if(id==17)c=blend(C{1.03f,1,.939f}*l,c,.684f)*.982f;
 return c;
}
int main(int argc,char**argv){
 readAll();
 loadFile("inner/door.height",D[0],nx*ny);
 int ppm=argc>1?atoi(argv[1]):2000;
 W=round(width*ppm);H=round(height*ppm);
 int shot=argc>2?atoi(argv[2]):0;
 vector<C> data(W*H);
 vector<C> trace(W*H);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float x=westEdge+(i+.5f)/ppm,y=top-(j+.5f)/ppm;
  float z=field(x,y);
  int index=j*W+i;
  if(shot>0){
   C c={};float a=get(shot).sampleSafe(x,y,viewZ(x,y,z,shot),c);
   data[index]=blend(C{17,31,41},calibrate(shot,c),a);continue;
  }
  float sum=0;C value={},key={};
  for(int k=0;k<5;k++){
   auto& p=cameras[k];
   C sample;
   float a=p.sampleSafe(x,y,viewZ(x,y,z,p.id),sample);
   if(a<=0)continue;
   float right=s(.118,.101,x);
   float peak=s(1.926,.081,y);
   float ribbon=s(1.463,-.111,y)*s(.041,.052,x)*s(.311,-.046,x);
   float outside=s(.32,.108,abs(x+.039f))*s(1.509,.094,y);
   float cap=s(1.932+.033*s(.027,.059,abs(x+.04f)),.04,y)*s(.315,-.056,abs(x+.039f));
   if(p.id==23&&y>1.985f){
    C alt;
    auto e=p.sampleSafe(x,y,clamp(.256f-.238f*(y-2.f),.174f,.276f),alt);
    sample=blend(sample,alt,e*cap);
   }
   switch(p.id){
    case 25:a*=blend(53.f,.007f,max(peak,outside))*blend(1.f,.0002f,right);break;
    case 23:a*=.63f+58.f*cap+16*outside;break;
    case 14:a*=blend(.314f,18.f,right)*blend(1.f,.001f,cap)*blend(1.f,.001f,ribbon);break;
    case 17:a*=.017f+213*ribbon;break;
    case 21:a*=.002f;break;
   }
   a=std::min(a,1.e4f);
   sum+=a;value=value+neutralise(p.id,calibrate(p.id,sample))*a;key=key+mark[k]*a;
  }
  if(sum>.006f){
   data[index]=value*(1/sum);trace[index]=key*(1/sum);
  }else data[index]=marble(x,y);
 }
 if(shot){
  output("inner/door"+to_string(shot)+".webp",data);return 0;
 }
 // Retain visible inscriptions. Where people cover the figure of the
 // archangel substitute plain marble for a separately modelled relief.
 // Only use the opposite palmette for missing ornamental scrolls.
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float x=westEdge+(i+.5f)/ppm,y=top-(j+.5f)/ppm;
  int k=j*W+i;
  float xR=.525f-.066f*s(1.414f,.129f,y)+.054f*s(1.56,.24,y);
  float fade=s(xR-.018,.026,x)*s(1.938,-.058,y)*s(1.404,.068,y);
  // The archangel has a distinctive halo and wing on the north jamb.
  float mirrorU=-.078f-x;
  float mirrorV=y-.001f-.026f*s(1.42,.279,y);
  C copy=data[clamp(int((top-mirrorV)*ppm),0,H-1)*W+clamp(int((mirrorU-westEdge)*ppm),0,W-1)];
  float sym=max(fade,(trace[k].r==0&&y>1.497f&&x>.44f)?1.f:0.f);
  data[k]=blend(data[k],copy*1.11f,sym);
  if(sym>.6f)trace[k]={127,122,116};
  // End the preserved lettering at the veil, above the halo.
  auto plate=marble(x,y);
  float lower=s(1.39f,-.013f,y)*s(.292f,.031f,x);
  float hide=s(.328f,.02f,x)*s(1.347f,-.017f,y);
  float blank=max(hide,lower*s(.282f,-.032f,x));
  if(x>.29&&y<1.32f)blank=1;
  if(x>.245&&y<1.328f&&x<.345f)blank=s(.245,.011,x);
  auto north=blend(plate,C{209,200,186},s(1.122,.299,y)*.53f);
  data[k]=blend(data[k],north,blank);
  if(blank>.49f)trace[k]={32,37,47};
  // Recess containing the low passage is blank. Preserve a narrow lip of
  // plain carved marble at the lower edge of the inscription.
  if(y<1.399f&&abs(x+.036f)<.348f){
   float lower=clamp(1.365f-.537f*abs(x+.034f),1.184f,1.367f);
   if(x>.019)lower+=.017f;
   float dark=s(138,-71,data[k].value())*s(lower+.037f,-.023f,y);
   auto roll=plate*.997f;
   if(trace[k].r==0||y<1.152f)dark=1.f;
   data[k]=blend(data[k],roll,dark);
   if(dark>.65f)trace[k]={32,37,47};
  }
 }
 // Estimate the change in illumination at joins. Remove the slow variations
 // from the neutral marble, but retain the darker inlay, letters and joints.
 Map lowPass(W*H);
 for(size_t k=0;k<lowPass.size();k++){
   C c=data[k];float v=c.value();
   float a=s(82,86,v);
   lowPass[k]=Tone{c*a,a};
 }
 blur(lowPass,max(4,int(.045*ppm)));
 for(size_t k=0;k<lowPass.size();k++){
  C c=data[k];
  C average=lowPass[k].rgb*(1.f/max(.07f,lowPass[k].a));
  float fac=clamp(202.f/max(1.f,average.value()),.857f,1.282f);
  c=c*blend(1.f,fac,.691f);
  C tint=blend(C{1,1,1},C{clamp(1.031f*average.value()/max(1.f,average.r),.86f,1.154f),1,
           clamp(.939f*average.value()/max(1.f,average.b),.884f,1.19f)},.656f);
  c=c*tint;
  c=c*(1-.084f*s(229,48,c.value()));
  data[k]=c;
 }
 output("inner/doorKeys.webp",trace);
 output("inner/doorRaw.webp",data);
 if(ppm>=1600){
  vector<float> fine(nx*ny);
  // The photo depth grid uses 2 mm intervals. Do not interpret the local colour contrast
  // term as measured geometry. Use it for low-amplitude modelling only.
  for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){
   int ix=clamp(int((i*.002-.716-westEdge)*ppm),0,W-1);
   int iy=clamp(int((top-2.338+j*.002)*ppm),0,H-1);
   C c=data[iy*W+ix];
   fine[j*nx+i]=c.value();
  }
  ofstream f("inner/intensity.bin",ios::binary);
  f.write((char*)fine.data(),fine.size()*sizeof(float));
 }
}
