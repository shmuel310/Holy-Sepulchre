// Inlaid floor in the Chapel of the Nailing. Geometric reconstruction
// from projected views of the individual panels. Coordinates in metres.
// The stone species, tessera joins and the parts beneath carpets are
// inferred. Multi-sample the narrow beds between neighbouring stones.
#include "projection.h"
#include <array>
#include <cstdint>
using C=Colour;
const float PI=M_PI;
const C base{194,183,164},cream{227,217,200},ivory{232,224,209},
        ox{112,64,44},ruby{127,68,49},umber{99,72,54},black{46,36,36},
        soot{58,52,51},silver{172,161,151},sage{68,72,62}, line{108,94,84};
float fract(float x){return x-floor(x);}
float rockHash(int x,int y,int z=0){
 uint32_t a=uint32_t(x)*0x337d708bU^uint32_t(y)*0x5e4d2257U^uint32_t(z)*0x9e377921U;
 a=(a^(a>>13))*0x1d1ea9bbU;
 a=(a^(a>>15))*0x177c095bU;
 return int32_t(a^(a>>17))/2147483648.f;
}
float m(float a,float b,float t){return a+(b-a)*t;}
C mix(C a,C b,float t){return a+(b-a)*t;}
float nf(float x,float y){
 int i=floor(x),j=floor(y);
 auto g=[](float f){return f*f*(3-2*f);};
 float u=g(x-i),v=g(y-j);
 return m(m(rockHash(i,j),rockHash(i+1,j),u),m(rockHash(i,j+1),rockHash(i+1,j+1),u),v);
}
float len(float a,float b){return sqrtf(a*a+b*b);}
float fmod1(float a,float b){return (a/b-floor(a/b))*b;}
float rect(float x,float z,float a,float b){return max(abs(x)-a,abs(z)-b);}
float dist(float x,float w){return abs(fmod1(x+.5f*w,w)-.5f*w);}
float grit(float x,float z){return rockHash(floor(44*x),floor(44*z))*.08f+1.f;}
C stone(C c,float x,float z,float d=.01f){
 float a=rockHash(floor(x*70.f),floor(z*79.f));
 c=c*(1.f+.094f*a);
 return (d<.0012f)?mix(c,line,.48f):c;
}
#ifndef ONLY_MARBLE
C triad(float x,float z,float d=.042f){
 int a=floor(x/d),b=floor(z/d);
 float v=abs(fract(z/d)-.5f),u=abs(fract(x/d)-.5f);
 int f=(a+b)&1;
 return stone((u>v)^f?cream:(f?sage:ox),x,z,min(abs(v-u),.5f-max(u,v))*d);
}
C lozenge(float x,float z,float d){
 float u=x/d,v=z/d;
 float a=abs(fract(u)-.5f),b=abs(fract(v)-.5f);
 int f=(int(floor(u))+int(floor(v)))&1;
 C A=f?ruby:soot;
 if(a+b<.51f)A=f?cream:ivory;
 return stone(A,x,z,abs(a+b-.5f)*d);
}
C cord(float t,float w){
 float d=fabsf(w);
 if(d>.069f)return d>.076f?ox:black;
 if(d>.042f)return cream;
 if(d>.037f)return black;
 return lozenge(t,w,.0368f);
}
C band(float t,float w){
 float d=abs(w);
 if(d>.312f)return base;
 if(d>.162f)return cord(t,d-.236f);
 if(d>.131f)return cream;
 if(d>.123f)return black;
 // Alternating red and deep green tesserae form the chevron.
 float a=fmod1(t+dist(w,.122f),.121f);
 return stone(a<.06?ox:black,t,w,min(dist(a,.0605f),dist(w,.0605f)));
}
C circW(float X,float Z,float s,bool tip=false){
 float x=X/s,z=Z/s;
 float d=len(x,z),ang=atan2f(x,z)/(2.f*PI)+.5f;
 if(d<.639f){
    float c=dist(d,.462f);
    return (c<.006f&&d>.35f)||d>.615f?cream*.73f:base*(.963f+.054f*rockHash(int(floor(2*X)),int(floor(Z*2))));
 }
 if(d<.673f)return cream;
 if(d<.705f||d>.911f&&d<.935f)return black*grit(X,Z);
 if(d<.913f){
   float t=ang*(s>.358?44.f:34.f);
   float a=(d-.705f)*9.6f;
   bool border=abs(a-1)<.048;
   int i=int(t);
   bool f=floor(a)<.998;
   C c=i%3==1?soot:(i%3==0?(f?cream:umber):(f?ox:ivory));
   float g=abs(fract(t)-.5f)+abs(fract(a)-.5f);
   if(g<.475f)c=i%3==1?(f?cream:soot):(f?soot:ivory);
   return stone(c,X,Z,border?.0002f:.031f*min(dist(t,1),abs(g-.5f)));
 }
 if(d<1.047)return cream*grit(X*.2,Z*.2);
 if(d<=1.061)return ox;
 if(tip&&min(abs(x),abs(z))<.26f)return cream;
 if(d<1.176)return ivory;
 if(d<1.202)return black;
 return triad(X+Z,Z-X,.047f);
}
C borderDisk(float t,float u,float R,bool reverse){
 float d=len(t,u);
 if(d>.312f&&abs(t)>.312f)return band(t,u);
 if(d<.275f)return circW(u,t,.287f);
 if(d<.294f)return cream;
 bool end=reverse?u>.0:u<.0;
 if(end&&abs(t)<.202f)return black;
 if(d<.316f)return ox;
 if(end)return band(t,u);
 return cream;
}
C opusW(float x,float z){
 float X=x-29.886f,Z=z-19.334f;
 float u=abs(X),v=abs(Z),r=max(u,v),b=min(u,v);
 float s=1.559f;
 if(r>=1.246f){
   float w=r-s;
   if(b<.314f)return borderDisk(v>u?X:Z,w,.297f,true);
   if(b>1.242f){
     float t=b-s;
     return circW(w,t,.282f);
   }
   return band(b,w);
 }
 float D=len(X,Z);
 if(D<.605f){
   float t=atan2f(Z,X)/(PI*2.f);
   if(D<.296f)return cream*(.94f+rockHash(1,1)*.038f);
   if(D<.316f)return ox;
   if(D<.389f)return lozenge(t*2.217f,D-.313f,.0376f);
   if(D<.453f)return triad(t*2.67f,D,.034f);
   if(D<.47f)return cream;
   if(D<.487f)return black;
   if(D<.554f)return lozenge(t*3.301f,D-.484f,.034f);
   return D>.594f?ox:cream;
 }
 float c=.578f;
 if(abs(u-c)<.417f&&abs(v-c)<.417f)return circW(u-c,v-c,.361f,true);
 if(r>1.206f)return r>1.223f?black:ox;
 return cream*(.98f+rockHash(floor((X+.334f)*3.3),floor((Z+.334f)*3.3))*.033f);
}
C star(float X,float Z){
 float a=X/.312f,b=Z/.311f;
 int i=floor(a),j=floor(b);
 float x=abs(fract(a)-.5f),z=abs(fract(b)-.5f),v=max(x,z),u=min(x,z);
 float p=max(v,.7071068f*(u+v)),q=min(v,.7071068f*(u+v));
 C c=black;
 if(q<.328f){
   if(q>.291f)c=ivory;
   else if(p>.286f)c=soot;
   else if(q>.226f)c=ox;
   else if(p>.249f)c=cream;
   else if(q>.175f)c=black;
   else if(p>.17f)c=ruby;
   else if(v*.416f+u<.174f&&q>.105f)c=ivory;
   else c=soot;
   float d=len(x,z);
   if(d<.222f&&d>.107f){
     float angle=atan2f(x,z)*8/PI;
     c=(int(floor(angle))&1)?ivory:soot;
   }
 }else{
   float e=.5f-v,f=.5f-u;
   float diag=abs((u+v)-.582f);
   if(diag<.027f||e<.009f||f<.009f)c=cream;
   if(e+abs(f-.356f)*.78f<.068f)c=umber;
   if(e+f<.149f)c=ivory;
   if(e+f<.106f)c=soot;
   if(e+f<.069f)c=ox;
 }
 return stone(c,X,Z,min(dist(q,.307f),dist(p,.277f))*.151f)*(.985f+.079f*rockHash(i,j));
}
C opusE(float x,float z){
 float X=x-34.088f,Z=z-19.329f,r=abs(Z),v=abs(X);
 if(r>.936f||v>1.902f){
   if(v>1.9&&r>.94)return circW(v-2.05f,r-1.086f,.144f);
   float u=r>.936f?v:r;
   float b=r>.936f?r-1.086f:v-2.05f;
   if(abs(b)>.137f)return abs(b)<.144f?black:cream;
   float t=(u+.026f)/.046f,h=(b+.141f)/.046f;
   float g=abs(fract(t)-.5f),k=abs(fract(h)-.5f);
   int i=floor(t),j=floor(h);
   bool f=(i+j)&1;
   return stone((g>k)^f?(f?black:sage):ivory,u,b,.046f*min(abs(g-k),.5f-max(g,k)));
 }
 if(r<.815f&&v<1.239f){
   float d=max(r-.778f,v-1.212f);
   if(d>0)return triad(x,z,.033f);
   return star(X-.004f,Z+.1555f);
 }
 float a=abs(v-1.56f),b=min(abs(r-.554f),r);
 if(max(a,b)<.226f){
   if(r>.253f){
     float d=len(a,b);
     if(d<.137f)return base;
     if(d<.159)return black;
     if(d<.185f)return circW(a,b,.191f);
     return triad(a,b,.042f);
   }
   float t=abs(dist(a,.116f)+dist(b,.116f));
   return (a>.186f||b>.193f)?black:t<.062?ox:soot;
 }
 return cream*(.984f+rockHash(floor(x*2.2f),floor(z*2.2f))*.025f);
}
C pave(float x,float z){
 if(rect(x-34.088f,z-19.329f,2.212f,1.238f)<0.f)return opusE(x,z);
 if(rect(x-29.886f,z-19.334f,1.871f,1.871f)<0.f)return opusW(x,z);
 float a=dist(x-26.456f,.639f),b=dist(z-17.631f,.634f);
 return min(a,b)<.0018f?line:base*(.991f+.055f*rockHash(floor((x-26.456f)/.639f),floor((z-17.631f)/.634f)));
}
int main(int argc,char **argv){
 W=argc<2?1740:atoi(argv[1]);H=round(W*11.22/4.2);
 int S=argc<3?3:atoi(argv[2]);vector<C> out(W*H);
 #pragma omp parallel for num_threads(4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   C c={};
   float X=37.446f-(j+.5f)*11.22f/H,Z=17.316f+(i+.5f)*4.2f/W;
   float f=nf(3*X,3*Z)+nf(X*18,Z*18)*.4f;
   float a=nf(X*48,Z*50),b=nf(X*174,Z*154);
   float warp=.0008f*a+.00035f*b+.00149f*f;
   for(int k=0;k<S;k++)for(int l=0;l<S;l++){
     float x=X+warp+(k-(S-1)*.5f)*11.22f/(H*S);
     float z=Z-warp+(l-(S-1)*.5f)*4.2f/(W*S);
     c=c+pave(x,z);
   }
   c=c*(1.f/(S*S));
   float g=1.f+.066f*f+.036f*a+.031f*b+.028f*rockHash(i,j);
   float vein=abs(sinf(X*18.1f-Z*12.7f+f*4.f+a*.23f));
   g-=max(.0f,.067f-.659f*vein);
   out[j*W+i]=c*g;
 }
 output("assets/opusLatin.webp",out);
}
#endif
