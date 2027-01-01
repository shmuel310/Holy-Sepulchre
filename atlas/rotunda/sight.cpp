// Direct perspective ray tracing with the photographic radial distortion model.
// Use the full model and its lighting as built for the panoramic images.
#define main sphericalEntry
#include "spherical.cpp"
#undef main
struct Lens {
 string label;
 int w,h;
 v eye,right,down,forward;
 float f,x,y,k,ev;
 v ray(float u,float t)const{
   float a=(u-x)/f,b=(t-y)/f,radial=k*(a*a+b*b),scale=1;
   // Solve r*(1+k*r*r)=observed radius on the monotonic branch.
   for(int i=0;i<7;i++){
      float r=radial*scale*scale;
      scale-=(scale*(1+r)-1)/max(.1f,1+3*r);
   }
   return (right*(a*scale)+down*(b*scale)+forward).unit();
 }
};
void render(const Lens &l,string out,int width,int samples,int quality){
 const double start=omp_get_wtime();
 int h=round(double(width)*l.h/l.w);
 float s=float(l.w)/width,inv=1.f/samples;
 vector<unsigned char> data(width*h*3);
 view={l.label,l.eye,l.eye+l.forward,54,l.ev,1};
 pixelPitch=0;
 angle=s*sqrtf(inv)/l.f;
 lightBins();
 #pragma omp parallel for schedule(dynamic,4) num_threads(threads)
 for(int y=0;y<h;y++)for(int x=0;x<width;x++){
   int pos=y*width+x;
   float phase=hashN(U(pos)*2017U+97U);
   v sum{};
   for(int i=0;i<samples;i++){
     float u=(i+.5f)*inv,vv=((i*(samples==8?3:samples==12?5:samples==16?7:samples==24?11:1)+int(phase*samples))%samples+.5f)*inv;
     if(phase>.5f)vv=1-vv;
     if(samples==4){u=.125f+.25f*((2*i+1-i/2)&3);vv=.125f+.25f*i;}
     const auto d=l.ray((x+u)*s,(y+vv)*s);
     float a=.5f+atan2f(d.x,-d.z)/(2*pi),b=.5f-asinf(clamp(d.y,-1.f,1.f))/pi;
     const auto c=trace(d,a,b,2*pi*(i*inv+phase));
     sum+=c*c;
   }
   auto channel=[inv](float c){return uint8_t(clamp(root(max(0.f,c*inv))*255+.5f,0.f,255.f));};
   data[3*pos]=channel(sum.x);data[3*pos+1]=channel(sum.y);data[3*pos+2]=channel(sum.z);
 }
 uint8_t* pixels=nullptr;
 auto bytes=WebPEncodeRGB(data.data(),width,h,3*width,quality,&pixels);
 if(!bytes)throw runtime_error("WebP encode failed");
 auto name=out+"/"+l.label+".webp";
 ofstream f(name+".tmp",ios::binary);f.write((char*)pixels,bytes);f.close();
 WebPFree(pixels);
 if(!f)throw runtime_error("Failed to write "+name);
 filesystem::rename(name+".tmp",name);
 cerr<<l.label<<" "<<width<<"x"<<h<<" "<<bytes<<" B, "<<omp_get_wtime()-start<<" s"<<endl;
}
#ifndef STUDY_GEOMETRY
int main(int argc,char**argv){
 if(argc!=6){cerr<<"sight cameras.txt destination width samples quality"<<endl;return 2;}
 int w=atoi(argv[3]),spp=atoi(argv[4]),q=atoi(argv[5]);
 if(w<64||w>4096||spp<1||spp>32||q<40||q>100)return 3;
 threads=clamp(omp_get_max_threads(),1,4);
 ifstream file(argv[1]);if(!file)throw runtime_error("Camera list missing");
 filesystem::create_directories(argv[2]);
 prepare();
 Lens l;
 while(file>>l.label){
   if(l.label.find_first_not_of("abcdefghijklmnopqrstuvwxyz0123456789-_")!=string::npos)return 4;
   file>>l.w>>l.h>>l.eye>>l.right>>l.down>>l.forward>>l.f>>l.x>>l.y>>l.k>>l.ev;
   if(!file||l.w<100||l.h<100||l.h>3*l.w||l.f<1||!isfinite(l.ev))return 5;
   if(getenv("CONTINUE")&&filesystem::exists(string(argv[2])+"/"+l.label+".webp"))continue;
   render(l,argv[2],w,spp,q);
 }
 rtcReleaseScene(world);
}
#endif
