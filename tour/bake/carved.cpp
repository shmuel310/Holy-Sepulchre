// Reproject an overall photograph of the khachkar and a close detail
// onto a 1.003 m by 2.204 m grid. See the geometry in helenaCross.mjs.
#include "projection.h"
Camera load(const string& file){
 string path="assets/"+file+".webp";
 ifstream f(path,ios::binary|ios::ate);
 if(!f)throw runtime_error(path);
 Camera c;
 vector<unsigned char> b(f.tellg());f.seekg(0);
 f.read((char*)b.data(),b.size());c.pix=WebPDecodeRGB(b.data(),b.size(),&c.W,&c.H);
 if(!c.pix)throw runtime_error("RGB decoder");
 return c;
}
Colour at(const Camera& c,float x,float y){
 x=clamp(c.W*x-.5f,0.f,c.W-1.001f);y=clamp(c.H*y-.5f,0.f,c.H-1.001f);
 int i=x,j=y;
 float k=x-i,l=y-j;
 return (c.at(i,j)*(1-k)+c.at(i+1,j)*k)*(1-l)+(c.at(i,j+1)*(1-k)+c.at(i+1,j+1)*k)*l;
}
int main(){
 auto slab=load("wheel"),cross=load("khachkar");
 W=908;H=1996;vector<Colour> out(W*H);
 Map a(W*H),b(W*H);
 for(int i=0;i<W*H;i++){
   float r=(i%W+.5f)/W,t=1-(i/W+.5f)/H;
   float u=144+(306+12*t)*r,v=881-t*(696-5*r);
   float q=1+.0001749f*u-.0000586f*v;
   float x=(1.5437384f*u-.0519632f*v-105.978925f)/q;
   float y=(.1010156f*u+1.4770509f*v-282.657042f)/q;
   float l=s(182,19,u)*s(419,-21,u)*s(210,26,v)*s(693,-11,v);
   auto A=at(slab,u/620,v/1100),B=at(cross,x/620,y/827);
   a[i]={A,1};
   b[i]={B,l};
 }
 // Preserve the broad modelling of each side. Suppress the blue
 // reflection off the underside of a lamp and the sunlight on the left.
 Map ac=a,bc=b;
 for(auto &c:bc)c.rgb=c.rgb*c.a;
 blur(ac,42);blur(bc,38);
 
 for(int i=0;i<W*H;i++){
    auto A=a[i].rgb,B=b[i].rgb;
    auto L=ac[i].rgb,R=bc[i].rgb*(1/max(.00001f,bc[i].a));
    const Colour base={176,157,125};
    auto ratio=[](Colour c,Colour d){
      return Colour{c.r/max(45.f,d.r),c.g/max(45.f,d.g),c.b/max(38.f,d.b)};
    };
    auto reference=(L*Colour{.984,1.031,1.049})*.61f+base*.39f;
    auto c1=A*ratio(reference,L);
    auto c2=(B+(B-R)*.103f)*ratio(reference,R);
    float f=b[i].a;
    out[i]=c1*(1-f)+c2*f;
 }
 output("assets/crossStone.webp",out);
 WebPFree(slab.pix);WebPFree(cross.pix);
}
