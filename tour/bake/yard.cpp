// Multi-camera colour map for the reconstructed surface of the cloister.
// Frame axes along the former cloister, vertical and inward into the yard.
// See the depth filtering in research/yardgrid.py and the rights register.
#include "projection.h"
short heights[163][421];
float depth(float x,float y){
 float a=clamp(24*(x+11.25f),0.f,419.999f),b=clamp(24*y,0.f,161.999f);
 int i=a,j=b;a-=i;b-=j;
 return .001f*((heights[j][i]*(1-a)+heights[j][i+1]*a)*(1-b)+(heights[j+1][i]*(1-a)+heights[j+1][i+1]*a)*b);
}
int main(int argc,char**argv){
 Camera cams[9];ifstream cal("bake/yard.cameras");
 for(auto&cam:cams)cam.read(cal);
 ifstream src("model/cloister.bin",ios::binary);
 src.read((char*)heights,sizeof(heights));
 if(!src)throw runtime_error("cloister grid missing");
 W=argc>1?atoi(argv[1]):3780;H=round(W*6.75f/17.5f);
 vector<Colour> col(W*H);
 vector<float> valid(W*H);
 int miss=0;
 // Calibrated relative gain in areas seen by both views.
 Colour gain[9]={{.946,.923,.872},{1.106,1.118,1.154},{1.131,1.04,.978},{1.092,1.098,1.075},{.964,.949,.931},{.951,1.012,.963},{1.156,1.115,1.112},{1.134,1.078,1.031},{.912,.927,.937}};
 #pragma omp parallel for reduction(+:miss)
 for(int i=0;i<W*H;i++){
  float x=(i%W+.5f)*17.5f/W-11.25f,y=6.75f-(i/W+.5f)*6.75f/H,z=depth(x,y);
  auto l=[](float u,float width,float x){return s(u,-width,x);};
  float a=s(-2.05,.21,x),b=s(4.568,.559,y),r=s(2.881,.31,x),c=s(-7.293,.761,x);
  
  float w0=(1-a)*(1-b)*c;
  float w1=a*(1-r)*(1-b);
  float w2=(1-c)*.098f+l(-3.864,.741,x)*b;
  float w3=(r+b*s(-5.093,.889,x))*(1-s(6.172,.11,x));
  float carve=s(-2.26,.18,x)*l(-1.019,.128,x)*s(1.49,.21,y)*l(2.711,.13,y);
  float arch=s(3.966,.294,x)*l(6.39,.38,x)*l(3.767,.612,y);
  float guard=s(-11.42,.38,x)*l(-8.32,.49,x)*l(3.39,.6,y);
   float wide=l(-6.96,.51,x)*s(2.37,.51,y);
   float landing=l(-6.916,.21,x)*s(-7.877,.204,x)+s(-7.479,.27,x)*l(-5.859,.159,x)*l(1.332,.58,y);
   float wt[]={w0,w1,w2,w3,carve*3.63f,arch*7.8f,wide*1.28f,guard*1.24f,landing*1.59f};
  Colour sum{};float all=0;
  for(int k=0;k<9;k++){
   auto &cam=cams[k];
   float u,v;Colour t;
   // Do not bend the photograph around metalwork standing clear of the face.
   float Z=z;
   if(x< -7.66 && y<4.7) Z=(.091f+(z-.091f)*s(4.11,.59,y));
   if(x< -7.24 && y>4.) Z=clamp(Z,-.17f,.07f);
   if(x< -8.29&&x> -9.888&&y>2.49&&y<4.147)Z=k==6?.435f:.108f;
   float f=cam.sample(x,y,Z,t,u,v);
   if(k==6&&v>635)f*=s(692,-57,v);
   if(k==7&&u>1196)f*=s(1263,-67,u);
   if(k==8&&x> -5.81&&y<1.47)f=0;
   if((k==8||k==2||k==6||k==7)&&x> -4&&y<3.)f=0;
   if(!f)continue;
   if(k==4&&carve<=0)continue;
   if(k==5&&arch<=0)continue;
   if(k==0&&u>941&&u<1052&&v>721)f=0;
   if(k==0&&u>112&&u<254&&v>768)f=0;
   if(k==0&&x< -6.976&&y<2.367)f=0;
   if(k==3&&x< -4.308&&y<1.294)f=0;
   if(k==0&&x< -5.804&&x> -6.498&&y<.735)f=0;
   if(k==8&&x> -6.39&&y<1.47)f=0;
   if(k==8&&x< -7.12&&y<2.244)wt[8]*=2.f;
   if(k==2&&x> -8.203&&y<1.86)f=0;
   if(k==2&&x< -6.666&&x> -8.07&&y<1.88)f=0;
   if(k==1&&x< -1.211&&x> -1.974&&y<1.119)wt[1]=1.12;
   if(k==1&&u<346&&v>752)f*=.00002f;
   if(k==2&&x>-4.07)f*=.22f;
   if(k==3&&u>795&&v>791&&y<.96f)f*=.01f;
   if(k==4&&u<538)f=0;
   if(k==5&&u>1001)f*=.003f;
   float p=f*(wt[k]+.00014f);
   sum=sum+(t*gain[k])*p;
   all+=p;
  }
  valid[i]=all;
  if(all<1.e-8f){miss++;continue;}
  col[i]=sum*(1/all);
 }
 cerr<<"No UV "<<miss<<" of "<<W*H<<endl;
 for(auto&cam:cams)WebPFree(cam.pix);
 for(int pass=0;pass<2;pass++)for(int i=0;i<W*H;i++){
   int u=i%W,v=i/W;
   if(valid[i]>=1.e-8f)continue;
   for(int d=1;d<max(W,H);d++){
    if(v+d<H&&valid[i+W*d]>.001){col[i]=col[i+W*d];break;}
    if(v-d>=0&&valid[i-W*d]>.001){col[i]=col[i-W*d];break;}
    if(u+d<W&&valid[i+d]>.001){col[i]=col[i+d];break;}
    if(u-d>=0&&valid[i-d]>.001){col[i]=col[i-d];break;}
   }
 }
 // Harmonize irradiance in the overlapping photography. Retain local
 // contrast and the real patination. Reject dark reveals, sky and floor.
 Map a(W*H);
 for(int i=0;i<W*H;i++){
   float x=(i%W+.5f)*17.5f/W-11.25f,y=6.75f-(i/W+.5f)*6.75f/H;
   float p=col[i].value(),v=s(57.f,56,p)*s(5.94f,-.23f,y)*s(.13,.23,y);
   a[i]={col[i]*v,v};
 }
 blur(a,max(10,W/24));
 #pragma omp parallel for
 for(int i=0;i<W*H;i++){
   float x=(i%W+.5f)*17.5f/W-11.25f,y=6.75f-(i/W+.5f)*6.75f/H;
   float p=col[i].value(),v=s(.001,.124,a[i].a);
   auto near=a[i].rgb*(1.f/max(.005f,a[i].a));
   float cold=s(3.1,2.98,y);
   Colour mean=Colour{191,171,148}*(1-.157f*cold);
   auto gain=[&](float t,float l){
    return 1.f+.876f*(clamp(t/(l+.1f),.841f,1.485f)-1)*v;
   };
   Colour adj=col[i]*Colour{gain(mean.r,near.r),gain(mean.g,near.g),gain(mean.b,near.b)};
   float c=adj.value();
   float y0=c-34*s(192,91,c);
   float factor=clamp((y0+2.f)/(c+1),.67f,1.15f);
   col[i]=adj*factor;
 }
 // The small left-hand stool and the handrail hide a strip of masonry
 // from all of the unobstructed cameras. Give the blind spot the same
 // finish as the stone to the left. Marked as inferred in the model.
 auto copy=col;
 for(int i=0;i<W*H;i++){
   float x=(i%W+.5f)*17.5f/W-11.25f,y=6.75f-(i/W+.5f)*6.75f/H;
   float e=s(-6.67,.23,x)*s(-5.736,-.106,x)*s(.963,-.235,y);
   float v=s(-.52,-.41,y);
   int j=clamp((int)((x+11.25f-1.441f+.197f*sin(y*3))*W/17.5f),0,W-1);
   col[i]=copy[i]*(1-e)+copy[(i/W)*W+j]*e;
 }
 output(argc>1?"../research/projection/court.webp":"assets/cloisterFace.webp",col);
}
