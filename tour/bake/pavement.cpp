// Vertex colour projection for a plane at local floor level. The five
// calibrated pinholes include first-order radial distortion. The printed
// letters at the west end are visible through the chain in view 5.
// Camera names and source licences are recorded in the project credits.
#include "projection.h"
int main(int argc,char** argv){
 string dst=argc<2?"assets/tesserae.webp":argv[1];
 ifstream f("bake/floor.cameras");
 if(argc>2){W=atoi(argv[2]);H=int(W*1.219f);}
 vector<Colour> tile(W*H),sum(W*H);
 vector<float> winner(W*H);
 int missing=0;
 for(int k=0;k<5;k++){
   Camera cam;cam.read(f);
   Map tone(W*H);
   #pragma omp parallel for
   for(int v=0;v<H;v++)for(int u=0;u<W;u++){
     int j=v*W+u;
     float x=2.251f-(v+.5f)/H*5.593f,z=(u+.5f)/W*4.624f-2.354f;
     Colour s0{};float q=cam.surface(x-.002f*z,z,s0,k);
     if(!(q>0))continue;
     tile[j]=s0;
     tone[j]={s0*q,q};
   }
   Map local=tone;blur(local,max(6,W/18));
   Map fine=tone;blur(fine,max(4,W/103));
   #pragma omp parallel for
   for(int j=0;j<W*H;j++){
     float q=tone[j].a;
     if(q<=1.e-5f)continue;
     Colour a=local[j].rgb*(1.f/max(local[j].a,.0001f));
     // Relief and figure detail are kept. The light spread and colour
     // temperature of the older tungsten and flash views differ considerably.
     Colour s0=tile[j],avg={160,137,110};
     Colour scale={avg.r/max(42.f,a.r),avg.g/max(31.f,a.g),avg.b/max(27.f,a.b)};
     Colour b=fine[j].rgb*(1.f/max(fine[j].a,.0001f));
     float dx=float(j/W)/H;
     // High frequency variation in the west inscription is dominated
     // by small highlights. Preserve the dark letters beneath them.
     if(k==4){
       int lo=j%W,hi=j/W;
       Colour t=s0;float n=1;
       for(int u=-3;u<=3;u++){
          int l=j+u;
          if(u==0||lo+u<0||lo+u>=W||tone[l].a<.008f)continue;
          float w=.94f-abs(u)*.153f;
          t=t+tile[l]*w;n+=w;
       }
       Colour a0=t*(1.f/n);
       float c=s(3.f,31.f,s0.value()-a0.value());
       s0=s0*(.61f-.51f*c)+a0*(.39f+.51f*c);
     }
     float m=k==4?.96f:1.09f+.338f*s(.575f,-.53f,dx);
     Colour val=(s0-a)*scale*m+avg+(a-avg)*.123f;
     val=val+(s0-b)*scale*(k==4?.043f:.23f*s(.677f,-.42f,dx));
     float w=q*q*q*q;
     sum[j]=sum[j]+val*w;winner[j]+=w;
   }
   WebPFree(cam.pix);
 }
 for(int j=0;j<W*H;j++){
   if(winner[j]<1.e-8f){tile[j]={255,0,32};missing++;}
   else tile[j]=sum[j]*(1.f/winner[j]);
 }
 cerr<<missing<<" of "<<W*H<<" missing."<<endl;
 output(dst,tile);
 return missing>0;
}
