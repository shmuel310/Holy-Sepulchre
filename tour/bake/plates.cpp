// Rectilinear companion plates for archive comparisons. Camera centre,
// lens parameters, rotation and crop come from the independent image solve.
// Share all material, illumination and ray-hit logic with the panorama renderer.
#define CUT_PAGES
#define main sphereMain
#include "spherical.cpp"
#undef main

struct Plate {
 string name;
 int w,h;
 float x0,y0,w0,h0,f,cx,cy,k;
 v eye,r,d,a;
 float ev,zFront=0;
 bool exterior=false,lens=false,section=false;
 v ray(float u,float t) const {
   const float x=(x0+w0*u-cx)/f,y=(y0+h0*t-cy)/f;
   float z=1.f;
   for(int i=0;i<5;i++)z=1.f/(1.f+k*z*z*(x*x+y*y));
   return (r*(x*z)+d*(y*z)+a).unit();
 }
};
static void renderPlate(const string& path,const Plate& p,int spp,int quality){
 const int w=p.w,h=p.h;
 // A zero focal length describes an orthographic survey view. Here
 // x0,y0,w0,h0 are distances in metres in the image plane (r,d).
 const bool ortho=p.f==0;
 if(p.section&&!ortho)throw runtime_error("Section camera must be parallel");
 const int mask=p.section?(p.name.rfind("study",0)==0?1:p.name.find("-lit")!=string::npos?2:4):0;
 sectionSpace.set(mask);
 sectionSpace.vertical=p.cy<100;
 view={p.name,p.eye,p.eye+p.a,75,p.ev,!ortho&&!p.exterior};
 angle=ortho?0.f:(p.w0/(w*p.f))/sqrtf(float(spp));
 pixelPitch=ortho?p.w0/(w*sqrtf(float(spp))):0.f;
 lightBins();
 auto start=omp_get_wtime();
 vector<uint8_t> dest(w*h*3);
 const float inv=1.f/spp;
 #pragma omp parallel for schedule(dynamic,4) num_threads(threads)
 for(int row=0;row<h;row++)for(int col=0;col<w;col++){
   const int k=row*w+col;
   v sum{};
   const float phase=hashN(97U+U(k)*2017U);
   for(int j=0;j<spp;j++){
     float x=.5f,y=.5f;
     if(spp==4){x=.125f+.25f*((2*j+1-j/2)&3);y=.125f+.25f*j;}
     // Stratify each coordinate. Mirroring about the centre avoids
     // displacing the principal point. Alternate the lattice direction.
     if(spp==8||spp==12||spp==16||spp==24){
       const int step=spp==8?3:spp==12?5:spp==16?7:11;
       x=(.5f+j)*inv;
       y=(.5f+((step*j+int(phase*spp))%spp))*inv;
       if(phase>.5f)y=1.f-y;
     }else if(spp>1&&spp!=4){x=fract(.5f+j*.754877666f);y=fract(.5f+j*.569840296f);}
     if(ortho){
       const v o=p.eye+p.r*(p.x0+(col+x)*p.w0/w)+p.d*(p.y0+(row+y)*p.h0/h);
       Hit h;
       v c={.933f,.902f,.842f};
       float start=.01f;
       if(p.section){
        c={238.f/255.f,231.f/255.f,218.f/255.f};
        // The front plane is parallel to the floor for horizontal cuts,
        // or parallel to the long axis for the chamber perspective.
        if(p.a.y<-.000001f)start=max(start,(p.cx-o.y)/p.a.y);
        if(p.a.z<-.000001f)start=max(start,(p.cy-o.z)/p.a.z);
       }
       if(cast(p.a,start,h,o))c=shade(h,p.a,2*pi*(j*inv+phase));
       sum+=c*c;
       continue;
     }
     v q=p.ray((col+x)/w,(row+y)/h);
     float u=fract(.5f+atan2f(q.x,-q.z)*(.5f/pi)),t=.5f-asinf(clamp(q.y,-1.f,1.f))/pi;
     // Where the old camera is now behind a wall or roof, crop away
     // intervening buildings with a plane parallel to the church front.
     // A negative value instead specifies a radial cut in metres.
     float start=p.zFront>0?max(.045f,(p.eye.z-p.zFront)/max(.001f,-q.z)):max(.045f,-p.zFront);
     if(p.lens)start=max(.045f,p.zFront/max(q.dot(p.a),.001f));
     v c=trace(q,u,t,2*pi*(j*inv+phase),start);
     sum+=c*c;
   }
   auto b=[](float value){return uint8_t(sat(sqrtf(max(0.f,value)))*255+.5f);};
   dest[3*k]=b(sum.x*inv);dest[3*k+1]=b(sum.y*inv);dest[3*k+2]=b(sum.z*inv);
 }
 uint8_t* bytes=nullptr;
 const size_t n=WebPEncodeRGB(dest.data(),w,h,w*3,quality,&bytes);
 if(!n)throw runtime_error("WebP encoding failed for "+path);
 ofstream f(path+".tmp",ios::binary);f.write((char*)bytes,n);f.close();WebPFree(bytes);
 if(!f)throw runtime_error(path);
 filesystem::rename(path+".tmp",path);
 cerr<<p.name<<" "<<w<<" × "<<h<<" · "<<(omp_get_wtime()-start)<<" s\n";
}
int main(int argc,char** argv){
 if(argc<4){cerr<<"plates input.txt destination samples [width]\n";return 2;}
 threads=clamp(omp_get_max_threads(),1,4);
 const int spp=atoi(argv[3]),quality=getenv("Q")?atoi(getenv("Q")):94;
 if(spp<1||spp>128||quality>100||quality<1)return 2;
 ifstream file(argv[1]); if(!file)throw runtime_error("No camera file");
 filesystem::create_directories(argv[2]);prepare();
 Plate p;
 while(file>>p.name){
   p.section=p.name.rfind("section:",0)==0;
   p.lens=p.name.rfind("lens:",0)==0;
   p.exterior=p.name.rfind("sky:",0)==0;
   if(p.lens||p.section||p.exterior||p.name.rfind("inside:",0)==0)p.name.erase(0,p.name.find(':')+1);
   if(p.name.empty()||p.name.find('/')!=string::npos)throw runtime_error("Invalid image name");
   if(!(file>>p.w>>p.h>>p.x0>>p.y0>>p.w0>>p.h0>>p.f>>p.cx>>p.cy>>p.k>>p.eye>>p.r>>p.d>>p.a>>p.ev>>p.zFront))throw runtime_error("Bad plate "+p.name);
   if(argc>4){p.w=atoi(argv[4]);p.h=int(p.w*p.h0/p.w0+.5f);}
   if(p.w<=0||p.w>12000||p.h<=0||p.h>12000)throw runtime_error("Bad size");
   const auto path=string(argv[2])+"/"+p.name+".webp";
   if(getenv("CONTINUE")&&filesystem::exists(path))continue;
   renderPlate(path,p,spp,quality);
 }
 sectionSpace.clear();rtcReleaseScene(world);return 0;
}
