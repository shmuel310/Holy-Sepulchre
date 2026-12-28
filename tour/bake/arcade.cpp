// Recover the UV surface of the north face of the ruined southern arcade.
// The central two bays overlap five independently posed oblique images.
// Their projections are made after displacement so the chamfers line up.
#include "courtPhotometry.h"
float soft(float a,float b,float t){return s(a,b-a,t);}
float mix(float a,float b,float t){return a+t*(b-a);}
const float spring=4.574f;
const float bays[]={-8.034f,-2.936f,2.238f},width[]={2.549f,2.549f,2.625f};
const float base=-10.583f,length=15.446f;
float level(float x){
 return 8.687f-.071f*x+.037f*cos(x*1.564f)+.020f*sin(x*4.81f)+.017f*cos(20.f*x)+.036f*sin(3.899f*x);
}
int main(int argc,char**argv){
 Eye cameras[6];
 const char *names[]={"yardLights","yardSide","yardGroin","yardRun","yardRibs","yardEnd"};
 for(int k=0;k<6;k++)cameras[k].open(names[k]);
 Relief<241,177> relief("bell",-7.5f,3.625f,32);
 W=argc>1?atoi(argv[1]):2960; H=round(W*9.75/length);
 vector<Colour> col(W*H);int miss=0;
 Colour gain[6]={{1.07,1.068,1.074},{1.174,1.161,1.133},{.924,.939,.953},{1.023,1.036,1.051},{1.127,1.132,1.136},{1.163,1.143,1.109}};
 #pragma omp parallel for reduction(+:miss)
 for(int i=0;i<W*H;i++){
   float x=base+length*(.5f+i%W)/W,y=9.5f-9.75f*(.5f+i/W)/H;
   bool low=y<4.478f;int b=x< -5.485?0:x<-.387?1:2;
   float h=level(x),D;
   float u=x,v=y;
   float X0=bays[b];
   if(!low){
     // Use the same measured profile as the mesh. Avoid sampling bright sky.
     if(u< -9.769f)u=-9.769f+(-9.769f-u);
     if(u>4.424f)u=4.424f+(4.424f-u);
     if(v>h-.164f)v=h-.164f+.97f*(h-.164f-v);
     float U=-2.936f+(u-X0)*2.549f/width[b];
     float V=spring+(v-spring)*(9.018f-spring)/(h-spring);
     D=relief(U,V);float t=soft(-1.227,-.392,U);
     D=mix(D,relief(-5.485+(U+.387f),V),t);
     D*=1.f-soft(4.826f,4.594f,v)*soft(2.217f,1.871f,abs(u-X0));
     D*=soft(-.001f,.127f,max(abs(u-X0)-.644f,v-7.832f));
     if(b==0){
       float y0=5.774f+.621f*soft(-6.578f,-8.711f,u);
       if(v<y0)v=y0+(y0-v)*.818f;
     }
   }else{
     // The outer bays and the missing masonry behind the lane are infill.
     if(u< -4.615f)u=-4.615f+fmod(-4.615f-u,1.918f);
     if(u> -2.613f)u=-2.613f-fmod(u+2.613f,1.979f);
     if(v<2.934f)v=2.934f+fmod(2.934f-v,1.163f);
     if(v<3.36f&&u>-2.95f)u=-2.986f-.66f*(u+2.95f);
     D=.037f;
   }
   float blend=soft(-6.827f,-5.156f,u),west=soft(.183f,-1.15f,u),f=soft(7.917f,8.459f,v);
   float wt[6]={(1.f-blend)*.64f,(1.f-blend)*1.14f,blend*west*.19f,blend*(1.f-.83f*f)*soft(4.22f,2.88f,u),blend*(1.f-west)*1.173f+f*.634f,0.f};
   if(low){
      wt[0]=.024f;wt[1]=.31f;wt[2]=.12f;wt[3]=1.349f;wt[4]=.365f;wt[5]=.816f*soft(-2.966f,-3.5f,u);
   }
   Colour c{};float sum=0;
   for(int j=0;j<6;j++){
       float A,B; Colour q{};
       float w=cameras[j].look(u,v,29.441f+.0864f*u-D,q,A,B);
       if(w==0)continue;
       if(j==0&&A<259)continue;
       if(j==1&&A>417&&B>433)continue;
       if(j==2&&B>874&&A<366)continue;
       if(j==3&&!low)w*=max(.516f,1.f-soft(959,1088,A)*soft(802,939,B));
       if(j==3&&A<217&&B<783)continue;
       if(j==4&&A>1093&&B>728)continue;
       if(j==5&&A<158)continue;
       float g=wt[j]*w+.000003f;
       c=c+q*gain[j]*g;sum+=g;
   }
   if(!sum)miss++;else col[i]=c*(1.f/sum);
 }
 cerr<<miss<<" of "<<col.size()<<" missing"<<endl;
 for(auto &k:cameras)WebPFree(k.pix);
 auto saved=col;
 for(int i=0;i<W*H;i++){
    float x=base+length*(.5f+i%W)/W,y=9.5f-9.75f*(.5f+i/W)/H;
    auto adjacent=[&](float x0,float x1,float y0,float y1,float a,float b,float fade,float f=1.f){
       float t=soft(x0-fade,x0,x)*soft(x1+fade,x1,x)*soft(y0-fade,y0,y)*soft(y1+fade,y1,y);
       if(t<1.e-6f)return;
       int j=clamp(i%W+int((a-x)*W/length),0,W-1)+clamp(i/W-int((b-y)*H/9.75f),0,H-1)*W;
       col[i]=col[i]*(1.f-t)+saved[j]*(t*f);
    };
    adjacent(.317,1.57,4.57,5.83,-1.721f-x*.211f,y+.173f,.189f);
    adjacent(3.365,4.981,4.56,5.21,-3.949f-.583f*(x-3.361f),y+.336f,.16f);
    adjacent(3.613,4.978,6.59,9.5,3.362f-(x-3.613f)*.29f,y-.195f,.276f);
    adjacent(-10.679,-8.669,4.53,6.406,-16.116f-x,y+.15f,.105f);
    adjacent(-10.731,-8.829,6.225,9.585,-16.021f-x,y-.032f,.202f);
 }
 balance(col,.614f,{161,142,123},W/22,.75,1.273f);
 output(argc>1?"../research/projection/arcade.webp":"assets/arcadeFace.webp",col);
}
