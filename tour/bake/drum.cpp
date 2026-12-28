// Six fields, unwrapped from the exterior cameras relative to the
// cylinder fit at St Helena. The common set of camera stations from
// yard.cameras is in the frame of the west side of the cloister.
#include "projection.h"
int main(int argc,char**argv){
 Camera cams[6];string names[6]={"yardDomeSE","yardDomeSE","yardDome","yardDomeN","drumwall","yardDomeSW"};
 for(int k=0;k<6;k++){
    ifstream in("bake/yard.cameras");string line;
    while(in){
      auto pos=in.tellg();
      getline(in,line);
      if(line.find(names[k]+" ")==0){in.clear();in.seekg(pos);cams[k].read(in);break;}
    }
    if(!in)throw runtime_error(names[k]);
 }
 int d=argc>1?atoi(argv[1]):1232,hh=d*5/8;
 W=d*3;H=hh*2;vector<Colour> col(W*H);
 float a0[]={27.68,86.05,147.36,206.51,266.47,325.51};
 float widths[]={.488,.446,.527,.503,.519,.518};
 float sill[]={.412,.432,.472,.408,.392,.418};
 float spring[]={.886,.876,.875,.861,.909,.91};
 float peak[]={1.348,1.384,1.428,1.398,1.418,1.405};
 Map a(W*H);int miss=0;
 #pragma omp parallel for reduction(+:miss)
 for(int i=0;i<W*H;i++){
   int k=(i%W)/d+3*((i/W)/hh);
   auto &cam=cams[k];
   float angle=((i%W%d+.5f)/d-.5f)*1.103f;
   float y=1.933f-2.168f*((i/W%hh+.5f)/hh);
   float x=abs(sin(angle)*3.186f),ex=widths[k],strength=s(1.21,-.67,x);
   float sY=clamp((y-.439f)/.47f,0.f,1.f),aY=clamp((y-.909f)/.535f,0.f,1.f);
   float Y0=sill[k]-.439f+(spring[k]-.909f-sill[k]+.439f)*sY+(peak[k]-1.444f-spring[k]+.909f)*aY;
   float Y=y+Y0*(.823+.177*strength);
   float V=s(.765,-.23,x);
   Y+=(s(.914,.459,y)*.049f-s(.463,-.049,y)*.044f)*V;
   float ground=k==1||k==2?.091f:.028f;
   if(Y<ground)Y=ground+(.029f+ground-Y)*.638f;
   if(Y>1.748f)Y=1.748f-(Y-1.748f);
   Y=min(Y,1.755f);
   x=x+(.047f+ex-.498f)*strength*s(.24,.22,y)*s(1.729,-.229,y)*min(1.f,x/.18f);
   float g=asin(x/3.186f);
   // Carries the last visible stones into the short return hidden
   // behind the engaged supports. Preserve the centre of every bay.
   const float limit[6][2]={{.429f,.366f},{.371f,.384f},{.382f,.421f},{.404f,.407f},{.406f,.413f},{.402f,.41f}};
   float start=.217f,edge=limit[k][angle>0],l=edge-start;
   if(g>start&&argc<3){
     float u=(g-start)/l;
     g=start+l*(.839f*tanh(u)+.102f*u);
   }
   float A=a0[k]*(M_PI/180.f)+(angle>0?g:-g);
   float X=3.186f*sin(A)+13.472f,Z=3.186f*cos(A),cs=cos(1.496f),sn=sin(1.496f);
   float u=0,v=0;
   if(!cam.sample(X*cs-Z*sn,Y,X*sn+Z*cs,col[i],u,v))miss++;
   float grey=col[i].value();
   float inside=s(.537,-.067,x)*s(.388,.089,Y)*s(peak[k],-.069,Y);
   float valid=s(41,65,grey)*s(1.79f,-.23f,Y)*(1-inside*.96f);
   a[i]={col[i]*valid,valid};
 }
 cerr<<"Missing "<<miss<<" of "<<W*H<<endl;
 for(auto&cam:cams)WebPFree(cam.pix);
 blur(a,d/8);
 #pragma omp parallel for
 for(int i=0;i<W*H;i++){
  float p=col[i].value(),v=s(.004,.276,a[i].a);
  auto near=a[i].rgb*(1.f/max(.003f,a[i].a));
  auto adj=[&](float c,float t){
    return clamp(1.f+.968f*v*(c/max(t,1.f)-1),.681f,1.903f);
  };
  float x=(i%W%d+.5f)/d;
  float y=(i/W%hh+.5f)/hh;
  auto t=col[i]*Colour{adj(167,near.r),adj(154,near.g),adj(136,near.b)};
  float local=t.value(),r=1.f-.114f*s(203,74,local);
  t=t*r;
  col[i]=t;
 }
 output(argc>1?"../research/projection/drum.webp":"assets/drumSkin.webp",col);
}
