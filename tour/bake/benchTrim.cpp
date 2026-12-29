// Four visible returns at the head of the white marble bench.
// Source views at 1280 px width, ordered from the west end to the east.
// The dimensions follow the published plan. Curvature, wear and the
// extent behind the central cloth are interpretive. See the Edicule study.
#include "projectTile.h"
const Source NW("tomb46",2560,1920),NE("tomb48",2560,1920),
             SW("tomb12",3024,4032),SE("tomb11",4032,3024);
const Quad western[]={
 {{207,632},{498,616},{501,638},{212,654}},
 {{218,672},{506,646},{515,687},{225,728}},
 {{228,732},{507,690},{512,746},{234,792}}};
const Quad alternate[]={
 {{5,309},{365,269},{364,305},{5,354}},
 {{3,376},{368,327},{370,398},{4,468}},
 {{4,479},{370,406},{371,519},{4,594}}};
const Quad altarW[]={
 {{372,266},{600,315},{597,351},{374,303}},
 {{380,320},{590,378},{590,459},{384,391}},
 {{388,406},{590,467},{589,584},{395,504}}};
const Quad altarE[]={
 {{906,218},{1130,184},{1125,226},{894,267}},
 {{895,289},{1110,254},{1106,336},{880,386}},
 {{876,396},{1100,350},{1091,438},{875,511}}};
const Quad eastern[]={
 {{1141,194},{1276,219},{1276,267},{1133,239}},
 {{1136,256},{1278,289},{1279,375},{1120,338}},
 {{1119,365},{1276,403},{1275,504},{1110,453}}};
// The camera looking across the slabs sees the full rounded profile at
// the east end. An older frontal image records the underlying courses.
const Quad eastTop{{1060,178},{1247,418},{1174,492},{1030,211}};
float sat(float t){return clamp(t,0.f,1.f);}
float reflected(float f){return 1.f-abs(fmodf(f+4.f,2.f)-1.f);}
C read(const Source& I,const Quad& q,float u,float v){
 auto p=q.map(u,v)*(I.w/1280.f);
 return I.pt(p.x-.5f,p.y-.5f);
}
float gray(C p){return .44f*p.r+.43f*p.g+.13f*p.b;}
C base(int j,float u,float v,int k){
 if(!j){
   C a=read(SW,western[k],u,v);
   float r=u-.027f*v;
   if(k!=0){
     // The same marble is visible from the other side of the candle.
     float fade=s(.537f,.118f,r);
     C b=read(NW,alternate[k],.096f+.502f*u,v);
     if(k==2)b=read(NW,alternate[k],.197f+.266f*u,v);
     a=mix(a,b*C{1.107f,.882f,.714f},fade);
   }
   if(k==0){
     C other=read(NW,alternate[k],.02f+.493f*u,v);
     a=mix(a,other,.33f+.55f*s(.366f,-.131f,v));
   }
   return a;
 }
 if(j==1)return read(NW,altarW[k],u,v);
 if(j==2)return read(NE,altarE[k],u,v);
 if(!k){
   C b=read(SE,eastTop,u,v);
   return mix(read(NE,eastern[k],sat(u/.47f),v),b,s(.218f,.146f,u));
 }
 float s=reflected(2.821f*u+.026f*sin(11.82f*u)+v*.036f);
 return read(NE,eastern[k],s,.039f+.928f*v+.021f*sin(8.341f*u));
}
int main(){
 W=1728;H=1560;
 // Each column is a side of the bench. Each row has its own colour
 // normalization, from the projecting roll down to the dado at the base.
 vector<C> out(W*H);
 for(int j=0;j<4;j++)for(int k=0;k<3;k++){
   Map orig(W*H/12),broad;
   W/=2;H/=6;
   #pragma omp parallel for
   for(int i=0;i<W*H;i++){
      float u=sat((i%W-8.f)/(W-17.f)),v=sat((i/W-8.f)/(H-17.f));
      C c=base(j,u,v,k);
      orig[i]=Tone{c,gray(c)};
   }
   broad=orig;blur(broad,35);
   #pragma omp parallel for
   for(int i=0;i<W*H;i++){
     float value=broad[i].a,L=orig[i].a;
     float slope=clamp(160.f/max(29.f,value),.812f,2.f);
     C tint=k==0?C{228,181,142}:k==1?C{182,138,100}:C{211,210,202};
     if(k==0&&j==3)tint=C{240,199,165};
     if(k==1&&j==0)tint=C{174,144,112};
     float ref=k==0?130.f:k==1?93.f:158.f;
     float delta=(L-value)*slope+(value-ref)*(k==0?.37f:.229f);
     float con=k==0?.937f:k==1?.817f:k==2&&j==0?1.156f:.762f;
     float f=1+con*clamp(delta,-124.f,77.f)/183.f;
     C variation=(orig[i].rgb-broad[i].rgb)-C{1,1,1}*(L-value);
     auto a=tint*f+variation*.55f;
     out[(j/2*3*H+k*H+i/W)*W*2+j%2*W+i%W]=a;
   }
   W*=2;H*=6;
 }
 output("inner/benchTrim.webp",out);
}
