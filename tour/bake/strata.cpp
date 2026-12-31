// Orthographic section drawings through the full-resolution geometry.
// Reuse the guided renderer for the textured surface behind the cut.
#define main sphericalMain
#include "spherical.cpp"
#undef main
struct Rect {float a,b,y,h;};
vector<Rect> masks[2];
v origin;
float ca,sa,z0,z1;
v rot(v p){return {p.x*ca+p.z*sa,p.y,p.z*ca-p.x*sa};}
const v paper{.939f,.916f,.851f},hatch{.361f,.294f,.229f};
void plate(string path,int w,int h,int mode,int samples){
 float start=omp_get_wtime();
 bool side=mode<2,south=mode==1;
 bool plan=mode==2||mode==3;
 const float L=side?-.431f:plan?-.781f:1.522f;
 const float width=side?9.962f:plan?10.345f:.403f;
 const float top=side?8.123f:plan?-.639f:4.299f;
 const float height=side?12.433f:plan?7.756f:.287f;
 const float z=mode==0?z0:mode==1?z1:mode==2?1.59f:mode==3?-.193f:.27f;
 const v dir=rot(plan?v{0,-1,0}:v{0,0,south?1.f:-1.f});
 const bool glyph=mode>=4;
 const float bearing=(mode-7)*pi/6;
 const auto lightDir=rot({sinf(bearing)*.9553f,cosf(bearing)*.9553f,.2955f});
 view={"study",origin+rot({4,1.65f,2}),origin,54,glyph?1.457f:1.534f,1};
 angle=width/w/root(float(samples))*.33f;
 vector<uint8_t> dest(3*w*h);
 vector<vector<Rect>> rows(h);
 if(side)for(int i=0;i<h;i++)for(const auto& q:masks[mode]){
   if(q.h>=top-height*(i+1)/h&&q.y<=top-height*i/h)rows[i].push_back(q);
 }
 #pragma omp parallel for schedule(dynamic,3) num_threads(threads)
 for(int row=0;row<h;row++){
   for(int col=0;col<w;col++){
     const int k=row*w+col;
     const float phase=hashN(17+k*811)*2*pi;
     v sum{};
     for(int j=0;j<samples;j++){
       float sx=fract(.5f+j*.754877666f),sy=fract(.5f+j*.569840296f);
       float u=(col+sx)/w,t=(row+sy)/h;
       float x=L+width*(south?1.f-u:u),b=top+height*(plan?t:-t);
       bool cap=false;
       if(side)for(auto& q:rows[row])if(x>=q.a&&x<q.b&&b>=q.y&&b<q.h){cap=true;break;}
       v c=paper;
       // Leave the unsurveyed space above the western cover as paper.
       const float pitch=x<1.918f?6.151f+.728f*(x+.293f):x<3.931f?7.761f:7.761f-.68f*(x-3.931f);
       const bool blank=side&&((x<5.89f&&b>pitch+.03f)||(x>=5.89f&&b>7.05f-.499f*(x-5.89f)));
       if(cap&&!blank){
         float p=fract((b-x)*7.562f);
         float f=.374f*(p<.146f)+.029f*cosf(x*3188+b*4091)+.02f*sinf(444*x);
         c=hatch+v{.47f,.443f,.411f}*f;
       }else if(!blank){
         v loc=origin+rot(plan?v{x,z,b}:v{x,b,z});
         Hit H;
         if(cast(dir,.0001f,H,loc)){
           // For an orthographic projection the footprint is independent
           // of the ray length. Correct the texture gradients accordingly.
           
           float scale=width/(w*root(float(samples)));
           float shift=log2f(scale/max(H.distance*angle,.000001f));
           if(H.level>0)H.level=max(0.f,H.level+shift);
           if(H.levelN>0)H.levelN=max(0.f,H.levelN+shift);
           H.du=H.du*scale/(angle*H.distance);
           H.dv=H.dv*scale/(angle*H.distance);
           c=shade(H,dir,phase+2*pi*j/samples);
           if(glyph){
             // Raking light to reveal the chisel depths in figure 15.
             // A soft light travels from west to east over the plane of
             // the drum. Test shadows against the incision geometry.
             const float alpha=phase+2*pi*j/samples;
             v rayDir=(lightDir+rot({.057f*sinf(2*alpha),.051f*cosf(alpha),.083f*sinf(alpha)})).unit();
             float k=H.n.dot(rayDir);
             bool lit=k>0&&visible(H.p+H.n*.000116f,rayDir,.073f);
             float light=lit?min(1.539f,.606f+1.36f*k):.567f;
             c=ldr(mix(c,v{.745f,.666f,.574f},.315f)*light);
           }
         }
       }
       sum+=c*c;
     }
     auto byte=[&](float a){return uint8_t(sat(root(max(0.f,a/samples)))*255+.5f);};
     dest[k*3]=byte(sum.x);dest[k*3+1]=byte(sum.y);dest[k*3+2]=byte(sum.z);
   }
 }
 uint8_t* bytes=nullptr;
 auto n=WebPEncodeRGB(dest.data(),w,h,w*3,93,&bytes);
 if(!n)throw runtime_error("Unable to encode "+path);
 ofstream f(path+".tmp",ios::binary);f.write((char*)bytes,n);
 f.close();WebPFree(bytes);
 if(!f)throw runtime_error(path);
 filesystem::rename(path+".tmp",path);
 cerr<<path<<" • "<<w<<" by "<<h<<" • "<<(omp_get_wtime()-start)<<"s\n";
}
int main(int argc,char** argv){
 if(argc<2)return 2;
 string to=argv[1];
 int spp=argc>2?atoi(argv[2]):6;
 int w=argc>3?atoi(argv[3]):1920;
 if(w<312||spp<1||spp>64)return 2;
 filesystem::create_directories(to);
 threads=clamp(omp_get_max_threads(),1,4);
 ifstream f("bake/margins.dat");
 if(!(f>>origin>>ca>>sa>>z0>>z1))throw runtime_error("Run archaeology.mjs");
 int i;Rect s;
 while(f>>i>>s.a>>s.b>>s.y>>s.h)masks[i].push_back(s);
 prepare();
 const char* name[]={"vart-north","vart-south","vart-chapel","vart-below"};
 for(int i=0;i<11;i++){
   string key=i<4?name[i]:"vart-mark"+to_string(i-4);
   int width=i>=4?min(w,1176):w;
   float ratio=i<=1?12.433f/9.962f:i>=4?.287f/.403f:7.756f/10.345f;
   plate(to+"/"+key+".webp",width,lround(width*ratio),i,spp);
 }
}
