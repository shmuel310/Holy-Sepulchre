// Unwrap the uneven wall in the lane toward the four bells. Each
// texture coordinate is tied to a ray from a registered camera. The
// hidden and least supported areas are recorded in research/cells.py.
#include "courtPhotometry.h"
int main(int argc,char**argv){
 Eye cameras[7];const char *names[]={"yardCells","yardLow","yardPlaster","yardTank","yardRun","yardPortal","yardHouse"};
 for(int k=0;k<7;k++)cameras[k].open(names[k]);
 Relief<421,88> surface("cells",8.5,-.25,24);
 W=argc>1?atoi(argv[1]):4056;H=round(W*3.625/17.5);
 vector<Colour> col(W*H);int miss=0;
 Colour gain[7]={{.883,.902,.959},{.983,.987,1.012},{.97,.96,.96},{1.099,1.096,1.053},{.954,.973,.946},{1.178,1.17,1.14},{.992,.981,.94}};
 #pragma omp parallel for reduction(+:miss)
 for(int i=0;i<W*H;i++){
  float z=(i%W+.5f)*17.5f/W+8.5f,y=3.375f-(i/W+.5f)*3.625f/H;
  z=max(z,8.686f);
  float crest=3.01f;
  if(z<11.34)crest=2.632f+.053f*sin(z*7);
  if(z>11.33&&z<13.96)crest=3.067f-.25f*pow(z-12.697f,2);
  if(z>13.95)crest=2.873f-1.f*s(14.509,12,z)*.506f;
  if(z>14&&z<15.44)crest+=.081f;
  if(y>crest)y=crest-(y-crest)*.764f;
  // Ignore camera-visible people, furniture, the pump and the canopies.
  float low=s(10.53,.591,z),tank=s(13.253,.429,z),far=s(16.38,.592,z);
  float mid=s(1.421,.798,y)*s(13.07,-1.051,z);
  float edge=s(9.354,-.473,z);
  float wt[7]={(1-low)*(1-.81f*mid),low*(1-tank)+.78f*mid,edge+.62f*mid,tank*(1-far),far,.046f,edge*2.223f+s(9.366,-.46,z)};
  if(z>11.59&&z<16.98&&y<.699){
   y=.699f+(.699f-y)*.616f;
  }
  if(z<11.59&&y<.289f)y=.289f+(.289f-y)*.639f;
  if(y<.158f)y=.158f+.879f*(.158f-y);
  float kZ=z;
  float x=-1.655f-.04615f*kZ-surface(kZ,y);
  Colour c{};float tot=0;
  for(int j=0;j<7;j++){
   float u,v;Colour cp{};
   float weight=cameras[j].look(x,y,kZ,cp,u,v);
   if(!weight)continue;
   if(j==0&&u<153&&v>691)continue;
   if(j==0&&u>747&&v>536)continue;
   if(j==1&&u>673&&v>894)continue;
   if(j==2&&u<187&&v>652)continue;
   if(j==2&&u>1143&&v>713)continue;
   if(j==3&&u>856)continue;
   if(j==4&&u<68&&v>1469)continue;
   if(j==4&&u>706&&v>1479)continue;
   float f=(wt[j]+.00016f)*weight;
   c=c+cp*gain[j]*f;
   tot+=f;
  }
  if(!tot)miss++;
  else col[i]=c*(1.f/tot);
 }
 cerr<<miss<<" of "<<col.size()<<" missing"<<endl;
 for(auto &k:cameras)WebPFree(k.pix);
 // Replace small occlusions with nearby wall, keeping depth and
 // neighbour exposures fixed. No interpretation as measured surface.
 auto before=col;
 auto smoothstep=[](float u,float w,float x){return s(u,w,x);};
 for(int i=0;i<W*H;i++){
    float z=(i%W+.5f)*17.5f/W+8.5f,y=3.375f-(i/W+.5f)*3.625f/H;
    auto fill=[&](float a,float b,float c,float d,float x,float y0,float fuzz){
       float p=s(a-fuzz,fuzz,z)*s(b+fuzz,-fuzz,z)*s(c-fuzz,fuzz,y)*s(d+fuzz,-fuzz,y);
       int j=clamp(i%W+int(x*W/17.5f),0,W-1)+clamp(i/W-int(y0*H/3.625f),0,H-1)*W;
       col[i]=col[i]*(1-p)+before[j]*p;
    };
    fill(15.017,16.167,-.272,1.234,-1.716,.592,.174);
    fill(12.476,13.902,-.35,.599,-.671,.467,.141);
    fill(8.3,9.466,-.223,.856,1.522,.705,.189);
    fill(24.868,26.12,-.3,1.39,-1.21,.383,.174);
    fill(9.596,11.608,1.981,3.55,.406,-1.661,.108);
    fill(10.878,11.833,2.31,2.588,.033,-.423,.141);
    fill(12.094,13.528,2.315,3.61,-.663,-1.467,.096);
    fill(13.758,15.899,2.133,3.461,-1.475,-1.322,.099);
    fill(16.683,18.978,1.164,2.385,-1.684,.269,.127);
    fill(16.647,17.893,1.175,2.311,-4.163,-.56,.122);
    fill(19.313,20.838,1.387,2.272,-.91,.391,.143);
    fill(19.296,20.872,1.373,2.262,-7.454,-.526,.119);
    fill(18.103,19.654,1.266,2.423,-7.394,-.46,.104);
    fill(20.826,21.302,1.265,1.609,-1.081,.966,.123);
 }
 balance(col,.735f,{178,164,142},W/19);
 output(argc>1?"../research/projection/cells.webp":"assets/cellsFace.webp",col);
}
